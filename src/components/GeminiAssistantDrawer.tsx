import React, { useEffect, useRef, useState } from 'react';
import { BrainCircuit, Loader2, Send, Trash2, X } from 'lucide-react';
import { BrandMark } from './BrandMark';

type GeminiModelChoice = 'gemini-4-hydrogen' | 'gemini-4-carbon' | 'gemini-3.1-flash-lite';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  modelUsed?: string;
  thinkingLevel?: string | null;
}

interface GeminiAssistantDrawerProps {
  open: boolean;
  onClose: () => void;
}

const STARTER_PROMPTS = [
  'How does Rust + FFmpeg reuse one encode across YouTube and Twitch while splitting 9:16 for Instagram?',
  'Which platforms require official creator approval before RTMPS streaming works?',
  'Explain how Hyei1MultiStream isolates stream keys using native OS credential vaults.',
];

export const GeminiAssistantDrawer: React.FC<GeminiAssistantDrawerProps> = ({ open, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'model',
      text: 'Ask me anything about Hyei1MultiStream’s Rust + FFmpeg multistreaming pipeline, RTMP/RTMPS platform eligibility, encoder bitrates, or Desktop/Mobile packaging.',
      modelUsed: 'gemini-4-hydrogen',
      thinkingLevel: 'HIGH',
    },
  ]);
  const [input, setInput] = useState('');
  const [selectedModel, setSelectedModel] = useState<GeminiModelChoice>('gemini-4-hydrogen');
  const [highThinking, setHighThinking] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  if (!open) return null;

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => m.id !== 'welcome-msg')
            .map((m) => ({ role: m.role, text: m.text })),
          model: selectedModel,
          highThinking: selectedModel === 'gemini-4-carbon' ? true : highThinking,
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        model?: string;
        thinkingLevel?: string | null;
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error ?? `Request failed with status ${res.status}.`);
        setIsLoading(false);
        return;
      }

      const modelReply: ChatMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: data.reply || 'No response text returned.',
        modelUsed: data.model,
        thinkingLevel: data.thinkingLevel,
      };
      setMessages((prev) => [...prev, modelReply]);
    } catch {
      setErrorMsg('Network error reaching the Hyei1MultiStream assistant endpoint.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  const clearConversation = () => {
    setMessages([
      {
        id: 'welcome-msg',
        role: 'model',
        text: 'Conversation cleared. Ask a question about encoder tuning, Rust/FFmpeg teeing, or platform RTMP ingestion.',
        modelUsed: selectedModel,
        thinkingLevel: highThinking ? 'HIGH' : 'LOW',
      },
    ]);
    setErrorMsg(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-title"
    >
      <div className="w-full max-w-lg h-full bg-white dark:bg-[#11131B] border-l border-slate-200 dark:border-white/10 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark size={30} />
            <div className="min-w-0">
              <h2 id="assistant-title" className="text-sm font-display font-bold text-slate-900 dark:text-white truncate">
                Broadcast & Architecture Assistant
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Multi-turn Gemini reasoning for stream & build engineering
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={clearConversation}
              aria-label="Clear chat history"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close assistant drawer"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Model & High Thinking Selector */}
        <div className="px-5 py-3 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D0F14] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="assistant-model" className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Model
            </label>
            <select
              id="assistant-model"
              value={selectedModel}
              onChange={(e) => {
                const next = e.target.value as GeminiModelChoice;
                setSelectedModel(next);
                if (next === 'gemini-4-carbon') setHighThinking(true);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151821] text-xs font-mono"
            >
              <option value="gemini-4-hydrogen">Balanced (gemini-4-hydrogen)</option>
              <option value="gemini-4-carbon">Deep Carbon (gemini-4-carbon · Paid Key)</option>
              <option value="gemini-3.1-flash-lite">Fast Lite (gemini-3.1-flash-lite)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setHighThinking((v) => !v)}
            disabled={selectedModel === 'gemini-3.1-flash-lite'}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border transition-colors ${
              (highThinking || selectedModel === 'gemini-4-carbon') && selectedModel !== 'gemini-3.1-flash-lite'
                ? 'border-violet-500 bg-violet-600/15 text-violet-600 dark:text-violet-300'
                : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            High Thinking
          </button>
        </div>

        {/* Scrollable Message Thread */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 dark:bg-[#171A24] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100'
                }`}
              >
                {msg.text}
              </div>
              {msg.role === 'model' && msg.modelUsed && (
                <span className="mt-1 text-[11px] font-mono text-slate-400 px-1">
                  {msg.modelUsed}
                  {msg.thinkingLevel ? ` · Thinking ${msg.thinkingLevel}` : ''}
                </span>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-xs text-violet-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analyzing broadcast engineering query...</span>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          <div ref={threadEndRef} />
        </div>

        {/* Starter Chips */}
        {messages.length <= 2 && (
          <div className="px-5 pb-2 flex flex-wrap gap-1.5">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendPrompt(prompt)}
                className="text-left text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#151821] text-slate-600 dark:text-slate-300 hover:border-violet-500/50 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#141720] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Ask Broadcast Assistant"
            placeholder="Ask about bitrates, RTMP/RTMPS, Rust/FFmpeg..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0D0F14] text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
          <button
            type="submit"
            disabled={isLoading || input.trim().length === 0}
            aria-label="Send message"
            className="min-h-[42px] px-4 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white flex items-center justify-center transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
