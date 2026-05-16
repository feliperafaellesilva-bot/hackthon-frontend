## Gemini 3.1 Live Demo (Next.js)

Projeto Next.js com uma implementacao de chat em tempo real usando Gemini Live.

A aplicacao cria um token efemero no servidor e conecta o cliente diretamente ao Live API.

### 1) Configurar variaveis de ambiente

Crie um arquivo `.env.local` na raiz:

```bash
GEMINI_API_KEY=sua_chave_do_google_ai_studio
```

### 2) Instalar dependencias

```bash
npm install
```

### 3) Rodar em desenvolvimento

```bash
npm run dev
```

Abra `http://localhost:3000`.

### O que foi implementado

- Rota server `POST /api/live-token` para emitir token efemero com `v1alpha`.
- UI cliente em `app/page.tsx` para conectar, enviar texto em tempo real e desconectar.
- Restricao de token para o modelo `gemini-3.1-flash-live-preview`.

### Observacoes

- Este demo usa `responseModalities: [TEXT]` para simplificar o fluxo inicial.
- Para audio/video, basta evoluir o cliente para enviar chunks em `sendRealtimeInput`.
- Nao exponha `GEMINI_API_KEY` no frontend.

## Scripts

- `npm run dev` inicia servidor de desenvolvimento
- `npm run build` gera build de producao
- `npm run start` sobe app em producao
- `npm run lint` roda ESLint

## Referencias

- Gemini Live API: https://ai.google.dev/gemini-api/docs/live-api
- Ephemeral tokens: https://ai.google.dev/gemini-api/docs/live-api/ephemeral-tokens
- Modelo: https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-live-preview

