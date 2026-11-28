import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, BookOpen, AlertCircle, ShieldAlert, RotateCcw, ExternalLink } from 'lucide-react';
import type { RagResponse, ConversationMessage } from '../../types';
import { BrandLogo } from '../common/BrandLogo';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  responseMeta?: RagResponse;
  timestamp: string;
}

export const InternsOSAIAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-ios',
      sender: 'assistant',
      text: "Welcome to the Interns OS Assistant! 👋\n\nI can assist you with:\n- **Daily task submissions & GitHub proof links**\n- **Attendance check-in rules (85%+ requirement)**\n- **Mentor ratings (10-point evaluation rubric)**\n- **Certificate issuance and LinkedIn verification**\n\nHow can I help with your internship workflow today?",
      timestamp: 'Just now'
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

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
        text: "New session started! What cohort task, meeting, or policy question can I help you with?",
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
      const { internsRagService } = await import('../../services/internsRagService');
      let ragResult;
      try {
        ragResult = await internsRagService.queryAsync(query, currentHistory);
      } catch {
        // The server gateway is optional; the local intern handbook remains authoritative.
        ragResult = internsRagService.query(query, currentHistory);
      }
      setMessages(prev => [...prev, {
        id: String(Date.now() + 1),
        sender: 'assistant',
        text: ragResult.answer,
        responseMeta: ragResult,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: String(Date.now() + 1),
        sender: 'assistant',
        text: 'The Interns OS knowledge service could not be loaded. Please try again in a moment.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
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
      {/* Floating launcher button for Interns OS */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-orange-600 via-amber-600 to-emerald-600 text-white font-bold shadow-2xl shadow-orange-950/40 hover:scale-105 active:scale-95 transition-all duration-200 border border-white/20"
          aria-label="Open Interns OS Workflow Assistant"
        >
          <Bot className="w-5 h-5 text-white" />
          <span className="text-sm">Interns OS Helper</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
        </button>
      )}

      {/* Assistant Window */}
      {isOpen && (
        <div className="w-[calc(100vw-2rem)] sm:w-[440px] max-w-[440px] h-[560px] max-h-[calc(100vh-5rem)] rounded-2xl bg-[#1f2937] border border-gray-700 shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-950 via-gray-900 to-[#1f2937] p-3.5 sm:p-4 border-b border-gray-700 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <BrandLogo className="w-[102px] shrink-0 rounded" />
              <div className="min-w-0">
                <div className="text-sm font-bold text-white flex items-center gap-1.5 truncate">
                  <span className="truncate">Interns OS Guide</span>
                  <span title="Separate Intern Knowledge Base" className="shrink-0"><ShieldAlert className="w-3.5 h-3.5 text-orange-400" /></span>
                </div>
                <div className="text-[10px] sm:text-[11px] text-gray-400 truncate">Internal Workflow RAG · Cohort Handbook</div>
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

          {/* Message List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#111827]/80">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-orange-600 text-white rounded-br-none shadow-md'
                      : 'bg-[#1e293b] text-gray-200 border border-gray-700/80 rounded-bl-none shadow-md'
                  }`}
                >
                  <div className="space-y-1">
                    {renderFormattedText(msg.text)}
                  </div>

                  {/* Grounded Citations */}
                  {msg.responseMeta && msg.responseMeta.citations.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-gray-700/80 space-y-1.5">
                      <div className="text-[10px] font-bold text-orange-400 flex items-center gap-1 uppercase tracking-wider">
                        <BookOpen className="w-3 h-3" />
                        <span>Intern Handbook Citations:</span>
                      </div>
                      {msg.responseMeta.citations.map((c, i) => (
                        <div key={i} className="text-[11px] text-gray-400 bg-gray-900/80 p-2 rounded-lg border border-gray-800 space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-gray-200">
                              {c.title}{c.section ? ` · ${c.section}` : ''}
                            </span>
                            {c.sourceUrl && (
                              <a
                                href={c.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-orange-400 hover:underline flex items-center gap-0.5 shrink-0"
                              >
                                <span>Link</span>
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
                <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping"></span>
                <span>Searching workflows...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Query Pills */}
          <div className="px-3 py-2 bg-gray-900/90 border-t border-gray-800 flex items-center gap-1.5 overflow-x-auto text-[11px]">
            <button
              onClick={() => setInput('How do I submit task proof?')}
              className="px-2.5 py-1 rounded-full bg-gray-800 text-gray-300 hover:text-white border border-gray-700 whitespace-nowrap transition-colors"
            >
              Task Proof
            </button>
            <button
              onClick={() => setInput('What is the attendance check-in rule?')}
              className="px-2.5 py-1 rounded-full bg-gray-800 text-gray-300 hover:text-white border border-gray-700 whitespace-nowrap transition-colors"
            >
              Attendance Rule
            </button>
            <button
              onClick={() => setInput('How are mentor ratings scored?')}
              className="px-2.5 py-1 rounded-full bg-gray-800 text-gray-300 hover:text-white border border-gray-700 whitespace-nowrap transition-colors"
            >
              Grading Rubric
            </button>
            <button
              onClick={() => setInput('When are cohort standup meetings held?')}
              className="px-2.5 py-1 rounded-full bg-gray-800 text-gray-300 hover:text-white border border-gray-700 whitespace-nowrap transition-colors"
            >
              Standup Schedule
            </button>
          </div>

          {/* Chat input box */}
          <form onSubmit={handleSend} className="p-3 bg-[#1f2937] border-t border-gray-700 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={isTyping}
              placeholder="Ask about intern tasks, attendance, ratings..."
              className="flex-1 px-3 py-2 rounded-xl bg-gray-900 border border-gray-700 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-2 sm:p-2.5 rounded-xl bg-orange-600 text-white hover:bg-orange-500 disabled:opacity-40 disabled:hover:bg-orange-600 transition-colors shrink-0"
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
