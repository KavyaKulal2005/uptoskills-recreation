import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { internsRagService } from '../../services/internsRagService';
import { BrandLogo } from '../../components/common/BrandLogo';
import {
  Bot,
  Send,
  User,
  Sparkles,
  ShieldAlert,
  ExternalLink,
  RotateCcw
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  citations?: Array<{ title: string; sourceUrl: string; excerpt: string }>;
  blocked?: boolean;
}

export const InternsAssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      sender: 'assistant',
      text: 'Hello! I am your UpToSkills Interns OS Assistant. I can help answer questions regarding your daily task submissions, leave requests, attendance policies, certificate releases, and meeting links. How can I support your internship workflow today?',
      timestamp: 'Just now'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = input.trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.sender, content: m.text }));
      let response;
      try {
        response = await internsRagService.queryAsync(query, history);
      } catch {
        response = internsRagService.query(query, history);
      }
      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: response.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        citations: response.citations,
        blocked: response.blocked
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          sender: 'assistant',
          text: 'An error occurred while querying the intern knowledge base. Please try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = [
    'How do I submit proof for my assigned tasks?',
    'What is the policy for requesting sick or exam leave?',
    'How are weekly mentor ratings calculated?',
    'When will my completion certificate be released?'
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-800">
        <div>
          <BrandLogo className="w-[145px] mb-3" priority />
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-white">Interns OS AI Assistant</h1>
            <Badge variant="primary" className="text-xs">RAG-Powered</Badge>
          </div>
          <p className="text-xs text-slate-400">
            Automated internal guidance for onboarding, task workflows, attendance tracking, and platform policies.
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => setMessages(messages.slice(0, 1))}
          className="text-xs py-1.5 px-3 flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Clear Chat
        </Button>
      </div>

      {/* Chat Container */}
      <Card className="h-[650px] bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden">
        {/* Messages List */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-purple-600 text-white'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[80%] rounded-2xl p-4 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : msg.blocked
                    ? 'bg-red-950/40 border border-red-500/30 text-red-200 rounded-tl-none'
                    : 'bg-slate-800 text-slate-200 border border-slate-700/60 rounded-tl-none'
                }`}
              >
                {msg.blocked && (
                  <div className="flex items-center gap-1.5 text-red-400 font-bold mb-2">
                    <ShieldAlert className="w-4 h-4" />
                    Internal Privacy Boundary
                  </div>
                )}
                <p className="whitespace-pre-line">{msg.text}</p>

                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-700/80 space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Internal Policy Citations:
                    </span>
                    {msg.citations.map((c, i) => (
                      <div key={i} className="text-[11px] text-blue-300 bg-slate-900/60 p-2 rounded border border-slate-700 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">{c.title}</span>
                          {c.sourceUrl && (
                            <a
                              href={c.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] text-orange-300 hover:underline shrink-0"
                            >
                              <span>Source</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                        <div className="text-slate-300"><em>{c.excerpt}</em></div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-2 text-[10px] text-slate-400 text-right">{msg.timestamp}</div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-800 border border-slate-700 p-3 rounded-2xl rounded-tl-none text-xs text-slate-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4 animate-spin text-purple-400" />
                Retrieving verified intern policy knowledge...
              </div>
            </div>
          )}
        </div>

        {/* Suggested Prompts */}
        <div className="p-3 bg-slate-950/80 border-t border-slate-800 flex gap-2 overflow-x-auto">
          {samplePrompts.map((p, i) => (
            <button
              key={i}
              onClick={() => {
                setInput(p);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 whitespace-nowrap border border-slate-700 transition-colors"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-4 bg-slate-950 border-t border-slate-800 flex gap-3">
          <input
            type="text"
            disabled={loading}
            placeholder="Ask about tasks, attendance, ratings, certificates..."
            value={input}
            onChange={e => setInput(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 disabled:opacity-50"
          />
          <Button variant="primary" type="submit" disabled={!input.trim() || loading} aria-label="Send message" className="text-xs px-4">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
};
