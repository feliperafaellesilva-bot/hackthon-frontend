"use client";

import { GoogleGenAI, Modality, Type, type FunctionCall, type FunctionDeclaration, type LiveServerMessage, type Part } from "@google/genai";
import { FormEvent, useRef, useState } from "react";

const LIVE_MODEL = "gemini-3.1-flash-live-preview";
const TEXT_MODEL = "gemini-2.5-flash";

const searchProductsTool: FunctionDeclaration = {
  name: "searchProducts",
  description: "Busca produtos em uma base de dados simulada.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: "Descricao curta do produto que o usuario deseja comprar.",
      },
    },
    required: ["query"],
  },
};

type ChatMessage = {
  role: "user" | "model" | "system";
  text: string;
};

type LiveSession = {
  sendClientContent: (input: { turns?: string; turnComplete?: boolean }) => void;
  sendToolResponse: (input: { functionResponses: Array<{ id?: string; name?: string; response?: Record<string, unknown> }> }) => void;
  close: () => void;
};

async function createEphemeralToken() {
  const response = await fetch("/api/live-token", { method: "POST" });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Falha ao criar token efemero.");
  }

  const payload = (await response.json()) as { token: string; model?: string };
  return { token: payload.token, model: payload.model ?? LIVE_MODEL };
}

export default function Home() {
  const [status, setStatus] = useState<"idle" | "connecting" | "connected" | "error">("idle");
  const [highlightBanana, setHighlightBanana] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchStreaming, setSearchStreaming] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "system",
      text: "Base pronta. Agora voce pode conectar o Gemini Live.",
    },
  ]);
  const [currentInput, setCurrentInput] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [streamingText, setStreamingText] = useState("");
  const [textPrompt, setTextPrompt] = useState("");
  const [textResult, setTextResult] = useState("");
  const [textError, setTextError] = useState("");
  const [textLoading, setTextLoading] = useState(false);

  const sessionRef = useRef<LiveSession | null>(null);
  const chunkBufferRef = useRef("");
  const pendingSendRef = useRef<string | null>(null);
  const isConnectedRef = useRef(false);
  const manualCloseRef = useRef(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextAudioTimeRef = useRef(0);
  const searchStreamTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const appendMessage = (message: ChatMessage) => {
    setMessages((prev) => [...prev, message]);
  };

  const closeSession = () => {
    manualCloseRef.current = true;
    isConnectedRef.current = false;
    sessionRef.current?.close();
    sessionRef.current = null;
    chunkBufferRef.current = "";
    setStreamingText("");
    setStatus("idle");
    if (searchStreamTimerRef.current) {
      clearInterval(searchStreamTimerRef.current);
      searchStreamTimerRef.current = null;
    }
  };

  const startSearchStreaming = (value: string) => {
    if (searchStreamTimerRef.current) {
      clearInterval(searchStreamTimerRef.current);
    }
    setSearchStreaming(true);
    setSearchInput("");
    let i = 0;
    searchStreamTimerRef.current = setInterval(() => {
      setSearchInput((prev) => prev + (value[i] || ""));
      i++;
      if (i >= value.length) {
        if (searchStreamTimerRef.current) {
          clearInterval(searchStreamTimerRef.current);
          searchStreamTimerRef.current = null;
        }
        setSearchStreaming(false);
      }
    }, 40);
  };

  const runSearchProductsTool = (query: string) => {
    const normalized = query.trim().toLowerCase();
    const results = normalized.includes("iphone")
      ? [
          { id: "ip14", name: "iPhone 14", price: "R$ 4.199" },
          { id: "ip15", name: "iPhone 15", price: "R$ 5.299" },
        ]
      : [
          { id: "g24", name: "Galaxy A24", price: "R$ 1.499" },
          { id: "moto55", name: "Moto G55", price: "R$ 1.699" },
          { id: "pix8", name: "Pixel 8", price: "R$ 3.599" },
        ];

    return {
      query,
      results,
    };
  };

  const handleToolCalls = (functionCalls: FunctionCall[]) => {
    const responses = functionCalls.flatMap((call) => {
      if (call.name !== "searchProducts") return [];
      const query = String(call.args?.query ?? "celular novo");
      startSearchStreaming(query);
      const output = runSearchProductsTool(query);
      return [
        {
          id: call.id,
          name: call.name,
          response: { result: output },
        },
      ];
    });

    if (!responses.length) return;

    sessionRef.current?.sendToolResponse({
      functionResponses: responses,
    });
  };

  const ensureAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
      nextAudioTimeRef.current = audioContextRef.current.currentTime;
    }

    if (audioContextRef.current.state === "suspended") {
      void audioContextRef.current.resume();
    }

    return audioContextRef.current;
  };

  const decodeBase64ToBytes = (base64: string) => {
    const normalized = base64.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(normalized);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  };

  const parseSampleRate = (mimeType: string | undefined, fallback = 24000) => {
    if (!mimeType) return fallback;
    const match = /rate=(\d+)/i.exec(mimeType);
    return match ? Number(match[1]) : fallback;
  };

  const schedulePcmAudio = (base64: string, mimeType?: string) => {
    const audioContext = ensureAudioContext();
    const bytes = decodeBase64ToBytes(base64);
    const sampleRate = parseSampleRate(mimeType, audioContext.sampleRate);
    const sampleCount = Math.floor(bytes.length / 2);
    if (!sampleCount) return;

    const buffer = audioContext.createBuffer(1, sampleCount, sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      const low = bytes[i * 2];
      const high = bytes[i * 2 + 1];
      let sample = (high << 8) | low;
      if (sample >= 0x8000) sample -= 0x10000;
      channel[i] = sample / 32768;
    }

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    const startTime = Math.max(audioContext.currentTime, nextAudioTimeRef.current);
    source.start(startTime);
    nextAudioTimeRef.current = startTime + buffer.duration;
  };

  const scheduleWavAudio = async (base64: string) => {
    const audioContext = ensureAudioContext();
    const bytes = decodeBase64ToBytes(base64);
    const buffer = await audioContext.decodeAudioData(bytes.buffer);
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    const startTime = Math.max(audioContext.currentTime, nextAudioTimeRef.current);
    source.start(startTime);
    nextAudioTimeRef.current = startTime + buffer.duration;
  };

  const connect = async () => {
    if (status === "connecting" || status === "connected") return;

    setStatus("connecting");
    setErrorMessage("");
    setStreamingText("");
    chunkBufferRef.current = "";
    manualCloseRef.current = false;
    isConnectedRef.current = false;
    ensureAudioContext();

    try {
      const { token, model } = await createEphemeralToken();
      const ai = new GoogleGenAI({ apiKey: token, httpOptions: { apiVersion: "v1alpha" } });

      const session = await ai.live.connect({
        model,
        config: {
          responseModalities: [Modality.AUDIO],
          outputAudioTranscription: {},
          systemInstruction: {
            role: "system",
            parts: [
              {
                text: "Quando o usuario demonstrar intencao de compra, chame a funcao searchProducts com um termo curto. Depois de receber o tool response, responda com opcoes claras e objetivas.",
              },
            ],
          },
          tools: [{ functionDeclarations: [searchProductsTool] }],
        },
        callbacks: {
          onopen: () => {
            isConnectedRef.current = true;
            setStatus("connected");
            appendMessage({ role: "system", text: "Conectado ao Gemini Live." });
            if (pendingSendRef.current) {
              sessionRef.current?.sendClientContent({
                turns: pendingSendRef.current,
                turnComplete: true,
              });
              pendingSendRef.current = null;
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (message.toolCall?.functionCalls?.length) {
              handleToolCalls(message.toolCall.functionCalls);
            }

            const parts = message?.serverContent?.modelTurn?.parts ?? [];
            const text = parts
              .map((part: Part) => ("text" in part ? part.text : ""))
              .filter(Boolean)
              .join("");
            const audioParts = parts
              .map((part: Part) => ("inlineData" in part ? part.inlineData : null))
              .filter((part): part is { data: string; mimeType?: string } => Boolean(part?.data));
            const transcript = message?.serverContent?.outputTranscription?.text ?? "";
            const transcriptFinished =
              message?.serverContent?.outputTranscription?.finished ?? false;

            const combinedText = `${text} ${transcript}`.toLowerCase();
            if (combinedText.includes("banana")) {
              setHighlightBanana(true);
            }

            audioParts.forEach((audioPart: { data: string; mimeType?: string }) => {
              if (audioPart.mimeType?.includes("audio/wav")) {
                void scheduleWavAudio(audioPart.data);
              } else if (audioPart.mimeType?.includes("audio")) {
                schedulePcmAudio(audioPart.data, audioPart.mimeType);
              }
            });

            if (text) {
              chunkBufferRef.current += text;
              setStreamingText(chunkBufferRef.current);
            } else if (transcript) {
              chunkBufferRef.current = transcript;
              setStreamingText(transcript);
            }

            if (message?.serverContent?.turnComplete || transcriptFinished) {
              if (chunkBufferRef.current.trim()) {
                appendMessage({ role: "model", text: chunkBufferRef.current.trim() });
              }
              chunkBufferRef.current = "";
              setStreamingText("");
            }
          },
          onerror: (error) => {
            isConnectedRef.current = false;
            setStatus("error");
            setErrorMessage(error instanceof Error ? error.message : "Falha na conexao.");
          },
          onclose: (event) => {
            sessionRef.current = null;
            isConnectedRef.current = false;
            if (manualCloseRef.current) {
              manualCloseRef.current = false;
              setStatus("idle");
              return;
            }
            const code =
              typeof event === "object" && event && "code" in event
                ? String(event.code)
                : "?";
            const reasonText =
              typeof event === "object" && event && "reason" in event && event.reason
                ? ` - ${event.reason}`
                : "";
            setStatus("error");
            setErrorMessage(`Conexao encerrada pelo servidor (codigo ${code})${reasonText}.`);
          },
        },
      });

      sessionRef.current = session as LiveSession;
      if (pendingSendRef.current && isConnectedRef.current) {
        sessionRef.current.sendClientContent({
          turns: pendingSendRef.current,
          turnComplete: true,
        });
        pendingSendRef.current = null;
      }
    } catch (error) {
      isConnectedRef.current = false;
      setStatus("error");
      setErrorMessage(error instanceof Error ? error.message : "Falha ao conectar.");
    }
  };

  const sendText = (event: FormEvent) => {
    event.preventDefault();

    const text = currentInput.trim();
    if (!text) return;

    appendMessage({ role: "user", text });
    setCurrentInput("");
    setStreamingText("");
    chunkBufferRef.current = "";
    ensureAudioContext();

    if (!sessionRef.current) {
      pendingSendRef.current = text;
      connect();
      return;
    }

    sessionRef.current.sendClientContent({ turns: text, turnComplete: true });
  };

  const runTextTest = async (event: FormEvent) => {
    event.preventDefault();

    const prompt = textPrompt.trim();
    if (!prompt || textLoading) return;

    setTextLoading(true);
    setTextError("");
    setTextResult("");

    try {
      const response = await fetch("/api/text-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { text?: string; error?: string }
        | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Falha ao gerar texto.");
      }

      setTextResult(payload?.text ?? "");
    } catch (error) {
      setTextError(error instanceof Error ? error.message : "Erro inesperado.");
    } finally {
      setTextLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen px-4 py-8 text-zinc-900 md:px-8 ${
        highlightBanana
          ? "bg-[radial-gradient(circle_at_top,_#fff1a8_0%,_#fff6c6_45%,_#fffbe6_100%)]"
          : "bg-[radial-gradient(circle_at_top,_#c8ffd4_0%,_#f3f9f4_45%,_#eef4f8_100%)]"
      }`}
    >
      <main className="mx-auto w-full max-w-4xl rounded-3xl border border-emerald-200 bg-white/85 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.08)] backdrop-blur md:p-8">
        <section className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="mb-2 text-sm font-semibold text-emerald-900">Pesquisa rapida (demo tool)</div>
          <p className="mb-3 text-xs text-emerald-800">
            Quando o Live detecta uma intencao de compra, este campo preenche em streaming.
          </p>
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Ex.: celular novo"
            className="w-full rounded-full border border-emerald-200 bg-white px-4 py-2.5 text-sm text-emerald-900 outline-none ring-emerald-400 transition focus:ring"
            disabled={searchStreaming}
          />
        </section>
        <header className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">Gemini Live</p>
            <h1 className="text-3xl font-semibold tracking-tight">Teste local em tempo real</h1>
            <p className="mt-1 text-sm text-zinc-600">Modelo: {LIVE_MODEL}</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={connect}
              disabled={status === "connecting"}
              className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === "connecting" ? "Conectando..." : "Conectar"}
            </button>
            <button
              type="button"
              onClick={closeSession}
              disabled={status === "idle"}
              className="rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Desconectar
            </button>
          </div>
        </header>

        <section className="rounded-2xl border border-zinc-200 bg-zinc-50/80 p-4">
          <div className="mb-3 text-sm text-zinc-700">
            Status atual: <strong>{status}</strong>
          </div>

          {errorMessage ? (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</div>
          ) : null}

          <div className="mb-4 max-h-[420px] space-y-3 overflow-y-auto pr-1">
            {messages.map((message, index) => (
              <article
                key={`${message.role}-${index}`}
                className={`rounded-xl px-4 py-3 text-sm leading-6 ${
                  message.role === "user"
                    ? "ml-auto max-w-[85%] bg-emerald-600 text-white"
                    : message.role === "model"
                      ? "max-w-[90%] bg-white text-zinc-900 shadow"
                      : "max-w-[90%] border border-zinc-200 bg-zinc-100 text-zinc-700"
                }`}
              >
                {message.text}
              </article>
            ))}
            {streamingText ? (
              <article className="max-w-[90%] rounded-xl bg-white px-4 py-3 text-sm leading-6 text-zinc-900 shadow">
                {streamingText}
              </article>
            ) : null}
          </div>

          <form onSubmit={sendText} className="flex flex-col gap-2 sm:flex-row">
            <input
              value={currentInput}
              onChange={(event) => setCurrentInput(event.target.value)}
              placeholder="Digite sua mensagem para o Gemini Live..."
              className="w-full rounded-full border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none ring-emerald-400 transition focus:ring"
              disabled={status === "connecting"}
            />
            <button
              type="submit"
              disabled={!currentInput.trim()}
              className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              Enviar
            </button>
          </form>
        </section>

        <section className="mt-6 rounded-2xl border border-zinc-200 bg-white/70 p-4">
          <div className="mb-2 text-sm font-semibold text-zinc-800">Teste rapido (texto REST)</div>
          <p className="mb-4 text-sm text-zinc-600">
            Usa o modelo {TEXT_MODEL} via rota server para validar a chave e o SDK sem WebSocket.
          </p>

          <form onSubmit={runTextTest} className="flex flex-col gap-2 sm:flex-row">
            <input
              value={textPrompt}
              onChange={(event) => setTextPrompt(event.target.value)}
              placeholder="Digite um prompt simples..."
              className="w-full rounded-full border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none ring-emerald-400 transition focus:ring"
              disabled={textLoading}
            />
            <button
              type="submit"
              disabled={textLoading || !textPrompt.trim()}
              className="rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {textLoading ? "Gerando..." : "Testar texto"}
            </button>
          </form>

          {textError ? (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{textError}</div>
          ) : null}

          {textResult ? (
            <div className="mt-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm text-zinc-900 shadow-sm">
              {textResult}
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}
