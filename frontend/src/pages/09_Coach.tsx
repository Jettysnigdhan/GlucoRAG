import React, { useState, useEffect, useRef } from 'react';
import { ArrowUpRight, ArrowRight, Sparkles, Bot, Copy, Check } from 'lucide-react';
import { coachApi } from '../api/services';
import { CoachMessage } from '../types';
import { useGluco } from '../store/GlucoContext';

export const CoachPage: React.FC = () => {
  const { currentGlucose, formatGlucose, formatUnitLabel } = useGluco();
  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      id: 1,
      role: 'user',
      content: 'Why might my glucose be rising after meals?',
      suggestions: [],
      timestamp: '10:15 AM',
    },
    {
      id: 2,
      role: 'assistant',
      content:
        'Your glucose is likely rising due to the carbohydrates in the meal you had around 8:30 AM. This pattern is common for you.\n\nHere are a few suggestions:',
      suggestions: [
        'Try a smaller portion size',
        'Add more fiber and protein',
        'Take a short walk after meals',
      ],
      timestamp: '10:16 AM',
    },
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

  useEffect(() => {
    coachApi
      .getHistory()
      .then((history) => {
        if (history && history.length > 0) {
          setMessages(history);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg: CoachMessage = {
      id: Date.now(),
      role: 'user',
      content: text,
      suggestions: [],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const reply = await coachApi.sendMessage(text);
      const asstMsg: CoachMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: reply.message,
        suggestions: reply.suggestions || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, asstMsg]);
    } catch (e) {
      setTimeout(() => {
        const asstMsg: CoachMessage = {
          id: Date.now() + 1,
          role: 'assistant',
          content:
            'Physical activity stimulates GLUT4 transporters in skeletal muscle to absorb glucose without insulin. Even a gentle 15-minute post-meal stroll can flatten the subsequent peak.',
          suggestions: [
            'Try a 10-minute post-meal stroll',
            'Incorporate soluble fiber',
            'Review hydration status',
          ],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, asstMsg]);
      }, 450);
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
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl sm:text-5xl font-display tracking-tight text-gluco-black uppercase leading-none">
            GLUCO COACH
          </h1>
          <p className="text-sm font-medium text-gluco-black/75 mt-1">
            Your AI companion for better choices.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-gluco-blue text-white rounded-xl border-2 border-gluco-black text-xs font-bold uppercase self-start sm:self-auto">
          <Bot className="w-4 h-4" />
          <span>
            Live Context: {formatGlucose(currentGlucose)} {formatUnitLabel()}
          </span>
        </div>
      </div>

      {/* Main Conversation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Chat Stream + Input */}
        <div className="lg:col-span-8 bg-[#FAF8F2] rounded-3xl border-2 border-gluco-black p-4 sm:p-6 min-h-[460px] flex flex-col justify-between space-y-4">
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[82%] bg-white rounded-2xl px-4 py-3 border-2 border-gluco-black text-sm font-medium text-gluco-black leading-snug">
                      {msg.content}
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white border-2 border-gluco-black flex items-center justify-center shrink-0 mt-1">
                    <ArrowUpRight className="w-4 h-4 stroke-[2.5] text-gluco-black" />
                  </div>

                  <div className="flex-1 min-w-0 max-w-[85%] bg-gluco-blue-soft/75 rounded-2xl p-4 border-2 border-gluco-black space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-gluco-black whitespace-pre-line leading-relaxed">
                        {msg.content}
                      </p>
                      <button
                        onClick={() => copyToClipboard(msg.id, msg.content)}
                        className="p-1.5 rounded-lg bg-white border border-gluco-black/40 hover:border-gluco-black shrink-0"
                        title="Copy response"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-gluco-black" />
                        )}
                      </button>
                    </div>

                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <ul className="space-y-1.5 text-xs sm:text-sm font-semibold text-gluco-black/90">
                        {msg.suggestions.map((sug, i) => (
                          <li key={i}>
                            <button
                              onClick={() => handleSend(sug)}
                              className="text-left hover:underline flex items-start gap-1.5"
                            >
                              <span>•</span>
                              <span>{sug}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-gluco-black bg-white rounded-xl border-2 border-gluco-black max-w-[180px]">
                <Sparkles className="w-4 h-4 text-gluco-blue animate-spin" />
                <span>Analyzing telemetry...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="relative flex items-center pt-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              className="w-full pl-4 pr-14 py-3 bg-white rounded-2xl border-2 border-gluco-black text-sm font-medium placeholder:text-gluco-black/45 focus:outline-none focus:ring-2 focus:ring-gluco-blue"
            />
            <button
              type="submit"
              className="absolute right-2 w-9 h-9 bg-gluco-black text-white rounded-full flex items-center justify-center hover:bg-zinc-800 transition-colors"
              title="Send message"
            >
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </form>
        </div>

        {/* Suggested Prompts Sidebar (Desktop) / Below (Mobile) */}
        <div className="lg:col-span-4 bg-[#FAF8F2] rounded-3xl p-5 border-2 border-gluco-black space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-gluco-black/75 block">
            Suggested Questions
          </span>
          <div className="flex flex-col gap-2">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                className="text-left px-3.5 py-2.5 bg-white hover:bg-gluco-lime text-gluco-black rounded-xl border-2 border-gluco-black text-xs font-semibold transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
          <p className="text-[11px] font-semibold text-gluco-black/55 pt-2 border-t border-gluco-black/10">
            Informational support only — not medical advice.
          </p>
        </div>
      </div>
    </div>
  );
};
