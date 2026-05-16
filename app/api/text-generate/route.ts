import { GoogleGenAI } from "@google/genai";

const TEXT_MODEL = "gemini-2.5-flash";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: "Defina GOOGLE_GEMINI_API_KEY para habilitar o Gemini." },
      { status: 500 },
    );
  }

  let payload: { prompt?: string } | null = null;
  try {
    payload = (await request.json()) as { prompt?: string } | null;
  } catch {
    payload = null;
  }

  const prompt = payload?.prompt?.trim();
  if (!prompt) {
    return Response.json({ error: "Informe um prompt valido." }, { status: 400 });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
    });

    return Response.json({ text: response.text ?? "" });
  } catch (error) {
    console.error("Erro ao gerar texto", error);
    return Response.json({ error: "Falha ao gerar resposta." }, { status: 500 });
  }
}
