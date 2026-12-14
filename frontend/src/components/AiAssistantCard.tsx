import React, { useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { apiService } from '../services/api';
import { ChatMessage } from '../types';

interface Props {
  compact?: boolean;
}

const SUGGESTED_QUESTIONS = [
  'What are the anaemia rates in Tamil Nadu?',
  'Compare Perambalur and Chennai NFHS-5 indicators',
  'Tell me about Dr. Muthulakshmi Reddy Maternity Benefit Scheme',
  'பெண்களுக்கு இரத்த சோகை வருவதற்கான காரணங்கள் என்ன?',
];

export const AiAssistantCard: React.FC<Props> = ({ compact = false }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSend = async (promptText?: string) => {
    const query = (promptText ?? input).trim();
    if (!query || loading) return;

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    if (!promptText) setInput('');
    setLoading(true);

    try {
      const { data } = await apiService.sendChatMessage(query);
      setMessages((prev) => [...prev, data]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleFeedback = (id: string, vote: 'up' | 'down') => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const nextVote = m.feedback === vote ? null : vote;
        apiService.sendChatFeedback(id, nextVote);
        return { ...m, feedback: nextVote };
      })
    );
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#F5F0FE] via-white to-[#FDF2F7] p-5 shadow-card ring-1 ring-violet-200/80 flex flex-col justify-between">
      <div>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#073B45] text-[#F7D8E6] shadow-sm">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#172554]">
              Ask HER-CARE AI Assistant
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Get reliable, easy-to-understand answers on women&apos;s health, government schemes and healthcare services.
            </p>
          </div>
        </div>

        {/* Suggested prompts */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(compact ? SUGGESTED_QUESTIONS.slice(0, 2) : SUGGESTED_QUESTIONS).map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => handleSend(q)}
              className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#073B45] ring-1 ring-violet-200/80 hover:bg-[#E9DDFC]/60 transition-colors text-left"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Chat History Area */}
        {messages.length > 0 && (
          <div
            className={`mt-3 space-y-2.5 overflow-y-auto pr-1 ${
              compact ? 'max-h-[220px]' : 'max-h-[420px]'
            }`}
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl p-3 text-xs ${
                  msg.role === 'user'
                    ? 'ml-6 bg-[#073B45] text-white'
                    : msg.safetyFlag === 'urgent_escalation'
                    ? 'mr-2 bg-rose-50 text-rose-950 ring-1 ring-rose-300'
                    : 'mr-2 bg-white text-[#172554] ring-1 ring-slate-200/80 shadow-xs'
                }`}
              >
                {msg.safetyFlag === 'urgent_escalation' && (
                  <div className="mb-1.5 flex items-center gap-1.5 font-bold text-rose-700">
                    <AlertTriangle className="h-4 w-4" />
                    Emergency Escalation Triggered
                  </div>
                )}
                <div className="whitespace-pre-line leading-relaxed">{msg.content}</div>

                {msg.role === 'assistant' && msg.citations && msg.citations.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-slate-100 space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Sources Cited
                    </div>
                    {msg.citations.map((cit, idx) => (
                      <div key={idx} className="rounded-lg bg-[#DDF3EA]/40 px-2 py-1 text-[10.5px] text-[#073B45]">
                        <strong>{cit.title}</strong> — {cit.source}
                      </div>
                    ))}
                  </div>
                )}

                {msg.role === 'assistant' && (
                  <div className="mt-2 flex items-center justify-between text-[10.5px] text-slate-500">
                    <span>
                      Lang: {msg.languageDetected === 'ta' ? 'Tamil' : msg.languageDetected === 'ta-en' ? 'Tamil-English' : 'English'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.content)}
                        className="rounded p-1 hover:bg-slate-100 text-slate-600"
                        title="Copy response"
                      >
                        {copiedId === msg.id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFeedback(msg.id, 'up')}
                        className={`rounded p-1 hover:bg-slate-100 ${msg.feedback === 'up' ? 'text-emerald-600' : 'text-slate-500'}`}
                        title="Helpful"
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFeedback(msg.id, 'down')}
                        className={`rounded p-1 hover:bg-slate-100 ${msg.feedback === 'down' ? 'text-rose-600' : 'text-slate-500'}`}
                        title="Needs improvement"
                      >
                        <ThumbsDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="mr-2 rounded-xl bg-white p-3 text-xs text-slate-500 ring-1 ring-slate-200/80">
                Retrieving verified guidelines &amp; checking citations...
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input & Disclaimer */}
      <div className="mt-4 space-y-2.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-3.5 shadow-sm ring-1 ring-violet-200 focus-within:ring-2 focus-within:ring-[#073B45]"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-violet-500" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a women's health question in Tamil or English..."
            className="w-full bg-transparent text-xs sm:text-[13px] text-[#172554] placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white hover:bg-[#073B45] disabled:opacity-50 transition-colors"
            aria-label="Send message"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>

        <div className="flex items-center justify-center gap-1.5 rounded-full bg-[#E9DDFC]/60 px-3 py-1 text-[11px] font-semibold text-[#073B45]">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
          Evidence-based health information. Not a medical diagnosis.
        </div>
      </div>
    </div>
  );
};
