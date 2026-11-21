import React, { useState } from 'react';
import { Bot, X, Send, Sparkles, BookOpen, AlertCircle, ShieldAlert } from 'lucide-react';
import { internsRagService } from '../../services/internsRagService';
import { RagResponse } from '../../types';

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
      text: "Welcome to the Interns OS Assistant! I guide you through task proof submissions, attendance check-ins, grading rubrics, and cohort milestone requirements.",
      timestamp: 'Just now'
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const query = input.trim();
    if (!query) return;

    const userMsg: Message = {
      id: String(Date.now()),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const ragResult = internsRagService.query(query);
      const assistantMsg: Message = {
        id: String(Date.now() + 1),
        sender: 'assistant',
        text: ragResult.answer,
        responseMeta: ragResult,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 400);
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
        <div className="w-[calc(100vw-2rem)] sm:w-[420px] max-w-[420px] h-[520px] max-h-[calc(100vh-6rem)] rounded-2xl bg-[#1f2937] border border-gray-700 shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-950 via-gray-900 to-[#1f2937] p-4 border-b border-gray-700 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-orange-600 flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-white flex items-center gap-1.5">
                  <span>Interns OS Guide</span>
                  <span title="Separate Intern Knowledge Base"><ShieldAlert className="w-3.5 h-3.5 text-orange-400" /></span>
                </div>
                <div className="text-[11px] text-gray-400">Internal Workflow RAG · Synthetic Safe</div>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              aria-label="Close Assistant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Message List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#111827]/70">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs md:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-orange-600 text-white rounded-br-none'
                      : 'bg-gray-800 text-gray-200 border border-gray-700 rounded-bl-none'
                  }`}
                >
                  <p>{msg.text}</p>

                  {/* Grounded Citations */}
                  {msg.responseMeta && msg.responseMeta.citations.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-gray-700/80 space-y-1">
                      <div className="text-[10px] font-bold text-orange-400 flex items-center gap-1">
                        <BookOpen className="w-3 h-3" />
                        <span>Intern Handbook Citations:</span>
                      </div>
                      {msg.responseMeta.citations.map((c, i) => (
                        <div key={i} className="text-[10px] text-gray-400 bg-gray-900/60 p-1.5 rounded">
                          <span className="font-semibold text-gray-300">{c.title}</span> — {c.excerpt}
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.responseMeta?.blocked && (
                    <div className="mt-1 text-[11px] text-red-400 flex items-center gap-1 font-semibold">
                      <AlertCircle className="w-3 h-3" />
                      <span>Security Policy Enforced</span>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-gray-400 mt-1 px-1">{msg.timestamp}</span>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5 text-xs text-gray-400 italic bg-gray-800/60 p-2.5 rounded-xl w-36">
                <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping"></span>
                <span>Searching workflows...</span>
              </div>
            )}
          </div>

          {/* Quick Query Pills */}
          <div className="px-3 py-2 bg-gray-900/90 border-t border-gray-800 flex items-center gap-1.5 overflow-x-auto text-[11px]">
            <button
              onClick={() => setInput('How do I submit task proof?')}
              className="px-2 py-1 rounded-full bg-gray-800 text-gray-300 hover:text-white border border-gray-700 whitespace-nowrap"
            >
              Task Proof
            </button>
            <button
              onClick={() => setInput('What is the attendance check-in rule?')}
              className="px-2 py-1 rounded-full bg-gray-800 text-gray-300 hover:text-white border border-gray-700 whitespace-nowrap"
            >
              Attendance Rule
            </button>
            <button
              onClick={() => setInput('How are mentor ratings scored?')}
              className="px-2 py-1 rounded-full bg-gray-800 text-gray-300 hover:text-white border border-gray-700 whitespace-nowrap"
            >
              Grading Rubric
            </button>
          </div>

          {/* Chat input box */}
          <form onSubmit={handleSend} className="p-3 bg-[#1f2937] border-t border-gray-700 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about intern workflows..."
              className="flex-1 px-3 py-2 rounded-xl bg-gray-900 border border-gray-700 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-orange-600 text-white hover:bg-orange-500 transition-colors"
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
