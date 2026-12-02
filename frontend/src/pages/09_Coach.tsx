import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowRight, Sparkles, Bot, MessageSquare, Copy, Check } from 'lucide-react';
import { coachApi } from '../api/services';
import { CoachMessage } from '../types';

export const CoachPage: React.FC = () => {
  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      id: 1,
      role: 'user',
      content: 'Why might my glucose be rising after meals?',
      suggestions: [],
      timestamp: '10:15 AM'
    },
    {
      id: 2,
      role: 'assistant',
      content: 'Your glucose is likely rising due to the carbohydrates in the meal you had around 8:30 AM. This pattern is common for you.\n\nHere are a few suggestions:',
      suggestions: [
        'Try a smaller portion size',
        'Add more fiber and protein',
        'Take a short walk after meals'
      ],
      timestamp: '10:16 AM'
    }
  ]);

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    'Why is my glucose rising right now?',
    'How does a 15-min walk affect my 60m forecast?',
    'What are balanced pre-bedtime snacks?',
    'Explain my dawn phenomenon pattern',
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    coachApi.getHistory()
      .then(history => {
        if (history && history.length > 0) {
          setMessages(history);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg: CoachMessage = {
      id: Date.now(),
      role: 'user',
      content: text,
      suggestions: [],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const reply = await coachApi.sendMessage(text);
      const asstMsg: CoachMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: reply.message,
        suggestions: reply.suggestions || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, asstMsg]);
    } catch (e) {
      setTimeout(() => {
        const asstMsg: CoachMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content: 'Physical activity stimulates GLUT4 transporters in skeletal muscle to absorb glucose without insulin. Even a gentle 15-minute post-meal stroll can flatten the subsequent peak by up to 35%.',
          suggestions: [
            'Try a 10-minute post-meal stroll',
            'Incorporate soluble fiber',
            'Review hydration status'
          ],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, asstMsg]);
      }, 500);
    } finally {
      setIsTyping(false);
    }
  };

  const copyToClipboard = (id: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-display font-black tracking-tight text-gluco-black uppercase leading-none">
            AI GLUCO COACH
          </h1>
          <p className="text-sm font-medium text-gluco-black/70 mt-1">
            Your conversational companion for pattern interpretation and nutrition advice
          </p>
        </div>

        <div className="px-3.5 py-1.5 bg-gluco-blue text-white rounded-2xl border-2 border-gluco-black font-display font-black text-xs uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto">
          <Bot className="w-4 h-4" />
          <span>Active Context: 128 mg/dL</span>
        </div>
      </div>

      {/* Quick Interactive Prompt Chips */}
      <div className="bg-white rounded-3xl p-4 border-3 border-gluco-black shadow-brutal space-y-2">
        <span className="text-[11px] font-display font-black uppercase tracking-wider text-gluco-black/60 block">
          Suggested Questions
        </span>
        <div className="flex flex-wrap gap-2">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              className="px-3 py-1.5 bg-[#FAF8F2] hover:bg-gluco-lime text-gluco-black rounded-xl border-2 border-gluco-black text-xs font-semibold transition-all hover:scale-105"
            >
              "{prompt}"
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Card */}
      <div className="bg-white rounded-3xl border-3 border-gluco-black shadow-brutal p-6 min-h-[460px] flex flex-col justify-between space-y-4">
        {/* Messages Stream */}
        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[75%] bg-[#FAF8F2] rounded-2xl p-4 border-2 border-gluco-black shadow-brutal-sm text-sm font-semibold text-gluco-black leading-snug">
                    {msg.content}
                    <div className="text-[10px] font-mono text-gluco-black/40 text-right mt-1 font-bold">
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[85%] bg-gluco-blue-soft rounded-3xl p-5 border-2 border-gluco-black shadow-brutal space-y-3 relative">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gluco-blue text-white flex items-center justify-center flex-shrink-0 border border-gluco-black shadow-brutal-sm">
                        <ArrowUpRight className="w-5 h-5 stroke-[3]" />
                      </div>
                      <p className="text-sm font-semibold text-gluco-black whitespace-pre-line leading-relaxed">
                        {msg.content}
                      </p>
                    </div>

                    <button
                      onClick={() => copyToClipboard(msg.id, msg.content)}
                      className="p-1.5 rounded-lg bg-white border border-black hover:bg-zinc-100"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-gluco-black" />}
                    </button>
                  </div>

                  {/* Suggestion action pills */}
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="pt-2 border-t border-gluco-black/15 space-y-2">
                      <span className="text-[11px] font-display font-black uppercase tracking-wider text-gluco-black/60 block">
                        Recommended Steps:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {msg.suggestions.map((sug, i) => (
                          <button
                            key={i}
                            onClick={() => handleSend(sug)}
                            className="px-3 py-1 bg-white hover:bg-gluco-lime rounded-xl border border-gluco-black text-xs font-semibold transition-all hover:scale-105"
                          >
                            • {sug}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-2 p-3 text-xs font-bold text-gluco-black bg-[#FAF8F2] rounded-2xl border-2 border-gluco-black max-w-[160px]">
              <Sparkles className="w-4 h-4 text-gluco-blue animate-spin" />
              <span>Analyzing telemetry...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="space-y-2 pt-2 border-t-2 border-gluco-black/10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="relative flex items-center"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about meals, trends, exercise, or overnight readings..."
              className="w-full pl-5 pr-16 py-3.5 bg-[#FAF8F2] rounded-2xl border-2 border-gluco-black text-sm font-semibold placeholder:text-gluco-black/40 focus:outline-none focus:ring-2 focus:ring-gluco-blue shadow-brutal-sm"
            />
            <button
              type="submit"
              className="absolute right-2 px-4 py-2 bg-gluco-black text-white rounded-xl font-display font-black text-xs uppercase tracking-wider hover:bg-zinc-800 transition-colors shadow-brutal-sm flex items-center gap-1.5"
            >
              <span>Send</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </form>

          <p className="text-[11px] text-center font-bold text-gluco-black/50 uppercase tracking-wider">
            Demo information only — not medical advice.
          </p>
        </div>
      </div>
    </div>
  );
};
