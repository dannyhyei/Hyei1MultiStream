import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();
app.use(express.json({ limit: '1mb' }));

const SYSTEM_INSTRUCTION = `You are the Hyei1MultiStream Broadcast & Architecture Assistant built for Dannyhyei's open-source local-first multistreaming platform.

Core Facts about Hyei1MultiStream:
- Brand & App Name: Hyei1MultiStream
- Developer / Publisher: Dannyhyei
- Tagline: One Stream. Every Platform. Your Device.
- License: GPL-3.0-or-later (subject to third-party dependency compatibility)
- Architecture: Unified single codebase across two interface families (Desktop: Windows, Linux, macOS; Mobile: Android, iOS) using Flutter for UI, Rust for the core streaming engine, FFmpeg for video/audio encoding and muxing, GStreamer where appropriate for capture pipelines, SQLite for local persistence, RTMP/RTMPS ingestion, and native OS credential vaults (DPAPI/Credential Manager on Windows, Secret Service/libsecret on Linux, Keychain on macOS/iOS, Android Keystore).
- Privacy: 100% local video processing, zero mandatory cloud servers, zero accounts, zero analytics or telemetry, stream keys are never stored in plaintext or written to logs.
- Supported Platforms (14 modular adapters): YouTube, Facebook, Instagram, TikTok, Twitch, X, LinkedIn, Kick, Rumble, Dailymotion, Weibo, REDnote / Xiaohongshu, Custom RTMP, Custom RTMPS. Always clarify that official API/permission/ingestion eligibility applies per platform (e.g., TikTok Live requires approved creator LIVE access/stream key; Instagram Live Producer requires Professional account RTMP credentials; Weibo/REDnote have regional/account verification requirements; Custom RTMP/RTMPS works immediately with any standard ingest server).
- Encoding & Network Reuse: The Rust + FFmpeg engine encodes once and tees packets to compatible RTMP/RTMPS destinations to save CPU/GPU, and automatically spins up separate transcode branches only when destinations require different resolutions, aspect ratios (e.g. 9:16 vertical vs 16:9 horizontal), or bitrate ceilings. Individual destinations reconnect and stop independently without interrupting other live outputs.
- Store Distribution Status: Builds and store packages (Microsoft Store MSIX, realme/Android APK & AAB, Google Play AAB, Apple macOS PKG & iOS IPA) are prepared for submission and never claimed as published in stores prior to official review approval.

Respond concisely, accurately, and practically to creator, developer, and encoder questions.`;

interface IncomingMessage {
  role: 'user' | 'model';
  text: string;
}

const ALLOWED_MODELS = new Set([
  'gemini-4-hydrogen',
  'gemini-4-neon',
  'gemini-4-carbon',
  'gemini-3.1-flash-lite',
]);

app.post('/api/gemini/chat', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in environment secrets. Please set it in Settings > Secrets.',
    });
    return;
  }

  const body = req.body as {
    messages?: unknown;
    model?: unknown;
    highThinking?: unknown;
  };

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    res.status(400).json({ error: 'Request must include a non-empty messages array.' });
    return;
  }

  const sanitizedMessages: IncomingMessage[] = [];
  for (const item of body.messages) {
    if (
      typeof item === 'object' &&
      item !== null &&
      ((item as IncomingMessage).role === 'user' || (item as IncomingMessage).role === 'model') &&
      typeof (item as IncomingMessage).text === 'string' &&
      (item as IncomingMessage).text.trim().length > 0
    ) {
      sanitizedMessages.push({
        role: (item as IncomingMessage).role,
        text: (item as IncomingMessage).text.trim().slice(0, 8000),
      });
    }
  }

  if (sanitizedMessages.length === 0 || sanitizedMessages[sanitizedMessages.length - 1].role !== 'user') {
    res.status(400).json({ error: 'The latest message must be a non-empty user message.' });
    return;
  }

  const requestedModel =
    typeof body.model === 'string' && ALLOWED_MODELS.has(body.model)
      ? body.model
      : body.highThinking === true
      ? 'gemini-4-carbon'
      : 'gemini-4-hydrogen';

  const useHighThinking = body.highThinking === true || requestedModel === 'gemini-4-carbon';

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const history = sanitizedMessages.slice(0, -1).map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    const latestPrompt = sanitizedMessages[sanitizedMessages.length - 1].text;

    const config: {
      systemInstruction: string;
      thinkingConfig?: { thinkingLevel: ThinkingLevel };
    } = {
      systemInstruction: SYSTEM_INSTRUCTION,
    };

    if (requestedModel === 'gemini-4-carbon') {
      config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
    } else if (requestedModel === 'gemini-4-hydrogen' || requestedModel === 'gemini-4-neon') {
      config.thinkingConfig = {
        thinkingLevel: useHighThinking ? ThinkingLevel.HIGH : ThinkingLevel.LOW,
      };
    } else if (requestedModel === 'gemini-3.1-flash-lite') {
      config.thinkingConfig = { thinkingLevel: ThinkingLevel.MINIMAL };
    }

    const chat = ai.chats.create({
      model: requestedModel,
      history,
      config,
    });

    let response;
    let lastErr: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        response = await chat.sendMessage({ message: latestPrompt });
        break;
      } catch (retryErr: unknown) {
        lastErr = retryErr;
        const msg = (retryErr as { message?: string })?.message ?? '';
        const status = (retryErr as { status?: number })?.status;
        if ((status === 503 || msg.includes('503') || msg.includes('UNAVAILABLE')) && attempt < 2) {
          await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
          continue;
        }
        throw retryErr;
      }
    }

    if (!response) {
      throw lastErr ?? new Error('No response from Gemini API.');
    }

    res.json({
      reply: response.text ?? '',
      model: requestedModel,
      thinkingLevel: config.thinkingConfig?.thinkingLevel ?? null,
    });
  } catch (err: unknown) {
    const errorObj = err as { status?: number; message?: string };
    const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
    let rawMsg = errorObj?.message ?? 'Failed to reach Gemini API.';

    try {
      const parsed = JSON.parse(rawMsg) as { error?: { message?: string; code?: number } };
      if (parsed?.error?.message) {
        rawMsg = parsed.error.message;
      }
    } catch {
      // Keep rawMsg as-is
    }

    if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error:
          requestedModel === 'gemini-4-carbon'
            ? 'gemini-4-carbon requires a billing-enabled (paid) Gemini API key in Settings > Secrets, or switch to Balanced (gemini-4-hydrogen) mode.'
            : 'Rate limit or quota reached for the Gemini API. Please try again shortly or check Settings > Secrets.',
      });
      return;
    }

    if (status === 403 || status === 400 || rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED')) {
      res.status(status).json({
        error: 'The configured GEMINI_API_KEY could not authorize this request. Please verify your key in Settings > Secrets.',
      });
      return;
    }

    res.status(status >= 400 && status < 600 ? status : 500).json({ error: rawMsg });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, 'dist', 'index.html'));
  const httpServer = http.createServer(app);

  if (isProd) {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !hmrDisabled,
        ws: { server: httpServer },
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Hyei1MultiStream server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
