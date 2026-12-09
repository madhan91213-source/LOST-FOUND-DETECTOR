import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { runDetectiveAssistantQuery } from '../../services/agentWorkflowService';
import { sanitizePublicItem } from '../../services/itemService';
import { apiRequest } from '../../services/apiClient';
import { StatusBadge } from '../common/StatusBadge';

const QUICK_PROMPTS = [
  'I lost my navy Peak Design backpack near Grand Central',
  'I found black Sony wireless headphones on a Chicago train',
  'Missing brown leather wallet around Bryant Park',
];

function renderFormattedText(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[#14243A]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function DetectiveAssistant() {
  const { isAuthenticated } = useAuth();
  const { items } = useAppData();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Hello! I am your Lost & Found Detective Assistant. Describe what you lost or found (item, color, brand, location) and I will run our multi-agent matching pipeline.',
      trace: [],
      candidates: [],
    },
  ]);

  const handleAsk = async (queryText) => {
    const trimmed = String(queryText || input).trim();
    if (!trimmed) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    if (!isAuthenticated) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now() + 1}`,
          sender: 'assistant',
          text: 'Please sign in to search active Lost & Found reports with Detective AI. Listings are protected for verified members only.',
          requiresLogin: true,
          trace: [],
          candidates: [],
        },
      ]);
      return;
    }

    const result = runDetectiveAssistantQuery(trimmed, items);
    let replyText =
      result.candidates.length > 0
        ? `I analyzed your description and found ${result.candidates.length} compatible ${
            result.intent === 'found_report' ? 'lost' : 'found'
          } report(s). Review the candidates below:`
        : 'I scanned all active reports and found no strong match yet. Filing a structured report will automatically monitor incoming matches for you.';
    let aiModeLabel = 'Local Multi-Agent Engine';

    try {
      const apiRes = await apiRequest('/items/assistant', {
        method: 'POST',
        body: JSON.stringify({
          query: trimmed,
          items: items.map(sanitizePublicItem),
        }),
      });
      if (apiRes?.data?.geminiResponse?.reply) {
        replyText = apiRes.data.geminiResponse.reply;
        aiModeLabel = `Gemini Live (${apiRes.data.geminiResponse.modelVersion})`;
      }
    } catch {
      // Seamless fallback to deterministic multi-agent response if server is offline
    }

    const botMsg = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      text: replyText,
      aiModeLabel,
      intent: result.intent,
      trace: result.trace,
      candidates: result.candidates,
    };

    setMessages((prev) => [...prev, botMsg]);
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            aria-label="Detective AI Assistant"
            className="mb-3 flex h-[500px] w-[min(92vw,390px)] flex-col overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white opacity-100 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#14243A] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0E9F6E] text-white">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-[var(--font-display)] text-sm font-bold text-white">
                    Detective AI Assistant
                  </h2>
                  <p className="text-[11px] text-[#DDF7EC]">
                    Multi-Agent Context Investigation
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Detective AI Assistant"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Conversation body */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#F7F9FC] p-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#14243A] text-white'
                        : 'border border-[#E5EAF0] bg-white text-[#172B45] shadow-2xs'
                    }`}
                  >
                    {msg.aiModeLabel && (
                      <span className="mb-1.5 inline-block rounded-md bg-[#DDF7EC] px-2 py-0.5 text-[10px] font-bold text-[#0B6E4F]">
                        {msg.aiModeLabel}
                      </span>
                    )}
                    <p>{renderFormattedText(msg.text)}</p>

                    {msg.trace && msg.trace.length > 0 && (
                      <div className="mt-2.5 rounded-xl bg-[#F7F9FC] p-2.5 text-[11px] text-[#64748B]">
                        <p className="mb-1 flex items-center gap-1 font-bold text-[#14243A]">
                          <Sparkles className="h-3 w-3 text-[#0E9F6E]" aria-hidden="true" />
                          Agent Pipeline Trace
                        </p>
                        <ul className="space-y-0.5">
                          {msg.trace.map((step) => (
                            <li key={step}>• {step}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {msg.candidates && msg.candidates.length > 0 && (
                      <div className="mt-2.5 space-y-2">
                        {msg.candidates.map(({ item, score }) => (
                          <Link
                            key={item.id}
                            to={`/items/${item.id}`}
                            onClick={() => setOpen(false)}
                            className="flex items-center justify-between gap-2 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] p-2 transition-colors hover:border-[#0E9F6E]"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <StatusBadge status={item.type} />
                                <span className="text-[11px] font-bold text-[#0E9F6E]">
                                  {score}% fit
                                </span>
                              </div>
                              <p className="mt-1 truncate font-semibold text-[#14243A]">
                                {item.name}
                              </p>
                              <p className="truncate text-[10px] text-[#64748B]">
                                {item.location}
                              </p>
                            </div>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#0E9F6E]" aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    )}

                    {msg.requiresLogin && (
                      <div className="mt-2.5">
                        <Link
                          to="/login"
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0E9F6E] px-3 py-1.5 text-[11px] font-semibold text-white"
                        >
                          Sign In to Continue
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </div>
                    )}

                    {msg.sender === 'assistant' && msg.candidates && msg.candidates.length === 0 && msg.id !== 'welcome' && !msg.requiresLogin && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <Link
                          to={msg.intent === 'found_report' ? '/dashboard/report-found' : '/dashboard/report-lost'}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0E9F6E] px-2.5 py-1.5 text-[11px] font-semibold text-white"
                        >
                          {msg.intent === 'found_report' ? 'File Found Report' : 'File Lost Report'}
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {messages.length === 1 && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] font-semibold text-[#64748B]">Try an investigation prompt:</p>
                  {QUICK_PROMPTS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => handleAsk(sample)}
                      className="block w-full rounded-xl border border-[#E5EAF0] bg-white px-3 py-2 text-left text-[11px] font-medium text-[#14243A] transition-colors hover:border-[#0E9F6E] hover:text-[#0E9F6E]"
                    >
                      &ldquo;{sample}&rdquo;
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAsk();
              }}
              className="flex items-center gap-2 border-t border-[#E5EAF0] bg-white p-3"
            >
              <label htmlFor="detective-chat-input" className="visually-hidden">
                Ask Detective AI Assistant
              </label>
              <input
                id="detective-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe lost or found item..."
                className="min-h-10 flex-1 rounded-xl border border-[#E5EAF0] px-3 text-xs text-[#172B45] focus:border-[#0E9F6E] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send query to Detective AI"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0E9F6E] text-white transition-colors hover:bg-[#0B875D]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-full bg-[#14243A] px-4 py-3 text-xs font-bold text-white shadow-lg transition-transform hover:scale-103 hover:bg-[#0B1728]"
      >
        <Sparkles className="h-4 w-4 text-[#0E9F6E]" aria-hidden="true" />
        <span>{open ? 'Hide Detective AI' : 'Ask Detective AI'}</span>
      </button>
    </div>
  );
}
