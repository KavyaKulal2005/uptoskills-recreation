import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, BookOpen, AlertCircle, ShieldCheck, RotateCcw, ExternalLink, Cpu } from 'lucide-react';
import { aiProvider } from '../../services/aiProvider';
import type { RagResponse, ConversationMessage } from '../../types';
import { BrandLogo } from '../common/BrandLogo';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  responseMeta?: RagResponse;
  timestamp: string;
}

export const PublicAIAssistant: React.FC<{ initiallyOpen?: boolean }> = ({ initiallyOpen = false }) => {
  const [isOpen, setIsOpen] = useState(initiallyOpen);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: "Hello! I am your UpToSkills AI Assistant. 👋\n\nI can help you with:\n- **Technical concepts:** Python, AI/ML, Cloud, Web Development\n- **Career preparation:** Interview tips, ATS resume guidance, professional emails\n- **UpToSkills programs:** Virtual internships, Skill Leagues, and AI career tools\n\nHow can I help you today?",
      timestamp: 'Just now'
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [providerStatus, setProviderStatus] = useState(() => aiProvider.getStatus());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void aiProvider.refreshStatus()
      .then(status => { if (active) setProviderStatus(status); })
      .catch(() => { /* Provider status is optional; local engine remains available. */ });
    return () => { active = false; };
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping]);

  const handleReset = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'assistant',
        text: "New conversation started! How can I assist you with your career, learning, or UpToSkills programs today?",
        timestamp: 'Just now'
      }
    ]);
    setInput('');
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = input.trim();
    if (!query || isTyping) return;

    const userMsg: Message = {
      id: String(Date.now()),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const currentHistory: ConversationMessage[] = messages.map(m => ({
      role: m.sender,
      content: m.text
    }));

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const { publicRagService } = await import('../../services/publicRagService');
      const ragResult = await publicRagService.queryAsync(query, currentHistory);
      const assistantMsg: Message = {
        id: String(Date.now() + 1),
        sender: 'assistant',
        text: ragResult.answer,
        responseMeta: ragResult,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      try {
        const { publicRagService } = await import('../../services/publicRagService');
        const fallbackResult = publicRagService.query(query, currentHistory);
        setMessages(prev => [...prev, {
          id: String(Date.now() + 1),
          sender: 'assistant',
          text: fallbackResult.answer,
          responseMeta: fallbackResult,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      } catch {
        setMessages(prev => [...prev, {
          id: String(Date.now() + 1),
          sender: 'assistant',
          text: 'The UpToSkills knowledge service could not be loaded. Please try again in a moment.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } finally {
      setIsTyping(false);
    }
  };

  const renderFormattedText = (content: string) => {
    const lines = content.split('\n');
    return lines.map((line, idx) => {
      if (line.startsWith('### ')) {
        return <h4 key={idx} className="font-bold text-white text-xs mt-2 mb-1">{line.replace('### ', '')}</h4>;
      }
      if (line.startsWith('- ')) {
        return (
          <li key={idx} className="ml-3 list-disc text-gray-200">
            {renderInlineMarkdown(line.slice(2))}
          </li>
        );
      }
      if (/^\d+\.\s/.test(line)) {
        return (
          <li key={idx} className="ml-3 list-decimal text-gray-200">
            {renderInlineMarkdown(line.replace(/^\d+\.\s/, ''))}
          </li>
        );
      }
      if (line.trim() === '') {
        return <div key={idx} className="h-1.5" />;
      }
      return (
        <p key={idx} className="leading-relaxed">
          {renderInlineMarkdown(line)}
        </p>
      );
    });
  };

  const renderInlineMarkdown = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={i} className="px-1 py-0.5 rounded bg-gray-900 border border-gray-700 text-amber-300 font-mono text-[11px]">{part.slice(1, -1)}</code>;
      }
      return part;
    });
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating launcher button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-orange-500 text-white font-bold shadow-2xl shadow-blue-900/40 hover:scale-105 active:scale-95 transition-all duration-200 border border-white/20"
          aria-label="Open UpToSkills AI Assistant"
        >
          <Bot className="w-5 h-5 text-amber-300 animate-bounce" />
          <span className="text-sm">UpToSkills AI</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
        </button>
      )}

      {/* Chat Window Panel */}
      {isOpen && (
        <div className="w-[calc(100vw-2rem)] sm:w-[440px] max-w-[440px] h-[560px] max-h-[calc(100vh-5rem)] rounded-2xl bg-[#1f2937] border border-gray-700 shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-900 via-gray-900 to-[#1f2937] p-3.5 sm:p-4 border-b border-gray-700 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandLogo className="w-[102px] shrink-0 rounded" />
              <div className="min-w-0">
                <div className="text-sm font-bold text-white flex items-center gap-1.5 truncate">
                  <span className="truncate">UpToSkills AI Guide</span>
                  <span title={providerStatus.mode === 'live-llm' ? `${providerStatus.providerName} · ${providerStatus.model}` : 'Local grounded retrieval engine (no provider key in the browser)'} className="shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                  <Cpu className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="truncate">
                    {providerStatus.mode === 'live-llm'
                      ? providerStatus.configuredProviders > 1
                        ? `Server AI · ${providerStatus.configuredProviders} providers`
                        : `Server AI · ${providerStatus.providerName}`
                      : 'Local Grounded Engine'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={handleReset}
                title="Start new conversation"
                aria-label="Start new conversation"
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                aria-label="Close Assistant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#111827]/80">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none shadow-md'
                      : 'bg-[#1e293b] text-gray-200 border border-gray-700/80 rounded-bl-none shadow-md'
                  }`}
                >
                  <div className="space-y-1">
                    {renderFormattedText(msg.text)}
                  </div>

                  {/* Grounded source citations & verified search links */}
                  {msg.responseMeta && msg.responseMeta.citations.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-gray-700/80 space-y-1.5">
                      <div className="text-[10px] font-bold text-blue-400 flex items-center gap-1 uppercase tracking-wider">
                        <BookOpen className="w-3 h-3" />
                        <span>Sources & Live Search:</span>
                      </div>
                      {msg.responseMeta.citations.map((c, i) => (
                        <div key={i} className="text-[11px] text-gray-400 bg-gray-900/80 p-2 rounded-lg border border-gray-800 space-y-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-gray-200 truncate">
                              {c.title}{c.section ? ` · ${c.section}` : ''}
                            </span>
                            {c.sourceUrl && (
                              <a
                                href={c.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-400 hover:underline flex items-center gap-0.5 shrink-0"
                              >
                                <span>Verify</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            )}
                          </div>
                          <p className="text-[10px] text-gray-400 line-clamp-2">{c.excerpt}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.responseMeta?.blocked && (
                    <div className="mt-1.5 text-[11px] text-red-400 flex items-center gap-1 font-semibold">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Security Policy Enforced</span>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-gray-500 mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-gray-400 italic bg-gray-800/80 p-2.5 rounded-xl w-44 border border-gray-700">
                <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping"></span>
                <span>Thinking & analyzing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick query chips */}
          <div className="px-3 py-2 bg-gray-900/90 border-t border-gray-800 flex items-center gap-1.5 overflow-x-auto text-[11px]">
            <button
              onClick={() => setInput('How do I apply for internships?')}
              className="px-2.5 py-1 rounded-full bg-gray-800 text-gray-300 hover:text-white border border-gray-700 whitespace-nowrap transition-colors"
            >
              Apply Internships
            </button>
            <button
              onClick={() => setInput('Explain Machine Learning')}
              className="px-2.5 py-1 rounded-full bg-gray-800 text-gray-300 hover:text-white border border-gray-700 whitespace-nowrap transition-colors"
            >
              Explain ML
            </button>
            <button
              onClick={() => setInput('Learning roadmap for web development')}
              className="px-2.5 py-1 rounded-full bg-gray-800 text-gray-300 hover:text-white border border-gray-700 whitespace-nowrap transition-colors"
            >
              Web Dev Roadmap
            </button>
            <button
              onClick={() => setInput('How do I prepare for an interview?')}
              className="px-2.5 py-1 rounded-full bg-gray-800 text-gray-300 hover:text-white border border-gray-700 whitespace-nowrap transition-colors"
            >
              Interview Prep
            </button>
          </div>

          {/* Chat input box */}
          <form onSubmit={handleSend} className="p-3 bg-[#1f2937] border-t border-gray-700 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={isTyping}
              placeholder="Ask anything (e.g. Python, AI, internships, resumes)..."
              className="flex-1 px-3 py-2 rounded-xl bg-gray-900 border border-gray-700 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-2 sm:p-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 transition-colors shrink-0"
              aria-label="Send query"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
