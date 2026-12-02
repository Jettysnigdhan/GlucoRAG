import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X, BookOpen, Clock, Sparkles } from 'lucide-react';
import { educationApi } from '../api/services';
import { EducationArticle } from '../types';

export const LearnPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('Basics');
  const [articles, setArticles] = useState<EducationArticle[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<EducationArticle | null>(null);

  useEffect(() => {
    educationApi.getArticles(activeCategory)
      .then(res => setArticles(res))
      .catch(() => {
        setArticles([
          {
            id: 1,
            title: 'Understanding Glucose Levels',
            slug: 'understanding-glucose-levels',
            summary: 'A simple guide to daily glucose fluctuations and target ranges.',
            category: 'Basics',
            read_time_minutes: 3,
            image_badge: 'gauge',
            is_featured: true,
            content: "Blood glucose is the primary source of metabolic energy for your body. Maintaining time-in-range (70–180 mg/dL) protects your vascular system, sustains sharp mental focus, and prevents both acute hypoglycemia and long-term metabolic strain.\n\nKey Concepts:\n• Target Range: 70–180 mg/dL\n• Baseline fasting level: ~85–100 mg/dL\n• Normal post-meal peak: <140 mg/dL for non-diabetic, <180 mg/dL for Type 1/2.\n\nUsing GLUCO's forecasting engine gives you advance warning 30 to 60 minutes before you leave your target zone."
          },
          {
            id: 2,
            title: 'How Food Affects You',
            slug: 'how-food-affects-you',
            summary: 'Learn more about glycemic index, protein buffering, and portion management.',
            category: 'Nutrition',
            read_time_minutes: 4,
            image_badge: 'bowl',
            is_featured: true,
            content: "Different macronutrients elicit vastly different glycemic curves.\n\n• High-GI Carbs: Rapid glucose surge within 15–45 minutes, often accompanied by an abrupt rebound dip.\n• Protein: Mild, gradual glucose elevation over 3–5 hours.\n• Dietary Fiber & Fat: Act as digestive anchors, slowing gastric emptying and flattening post-meal spikes.\n\nPro-Tip: Eating your vegetables and proteins first before starches reduces post-meal glucose spikes by up to 35%!"
          },
          {
            id: 3,
            title: 'Exercise & Glucose',
            slug: 'exercise-and-glucose',
            summary: 'Stay active: How cardio vs strength training impacts insulin sensitivity.',
            category: 'Lifestyle',
            read_time_minutes: 3,
            image_badge: 'shoe',
            is_featured: true,
            content: "During muscular contraction, muscle cells open GLUT4 glucose transporters without requiring insulin. This insulin-independent glucose uptake makes physical exercise one of the most powerful levers for glucose management.\n\n• Light Walking: A brisk 15-minute walk right after a meal suppresses peaks.\n• Resistance Training: Builds long-term insulin sensitivity in skeletal muscle.\n• HIIT / Sprints: Adrenaline can temporarily release liver glycogen (short-term rise), followed by prolonged insulin sensitivity."
          },
          {
            id: 4,
            title: 'Better Sleep Better Control',
            slug: 'better-sleep-better-control',
            summary: 'Improve rest: The biological connection between deep sleep and morning insulin resistance.',
            category: 'Lifestyle',
            read_time_minutes: 4,
            image_badge: 'pillow',
            is_featured: false,
            content: "Deep non-REM sleep is critical for autonomic nervous system recovery and cortisol regulation. Even a single night of fragmented or restricted sleep (<6 hours) induces acute insulin resistance the following morning.\n\nOptimize your circadian rhythm:\n• Finish meals at least 2 hours before bedtime\n• Keep your sleeping environment cool (around 18-20°C / 65-68°F)\n• Avoid late-night blue light exposure to support melatonin synthesis."
          }
        ]);
      });
  }, [activeCategory]);

  const getCardStyle = (index: number) => {
    const styles = [
      { bg: 'bg-[#D9E8F5]', text: 'text-gluco-black', emoji: '📊' },
      { bg: 'bg-gluco-lime', text: 'text-gluco-black', emoji: '🥗' },
      { bg: 'bg-gluco-pink', text: 'text-white', emoji: '👟' },
      { bg: 'bg-[#FFE58F]', text: 'text-gluco-black', emoji: '🛌' },
    ];
    return styles[index % styles.length];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-display font-black tracking-tight text-gluco-black uppercase leading-none">
            LEARN & GUIDES
          </h1>
          <p className="text-sm font-medium text-gluco-black/70 mt-1">
            Small knowledge. Big metabolic impact.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2">
          {['Basics', 'Nutrition', 'Lifestyle'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-2xl border-2 border-gluco-black font-display font-black text-xs uppercase tracking-wider transition-all ${
                activeCategory === cat
                  ? 'bg-gluco-black text-white shadow-brutal-sm'
                  : 'bg-white text-gluco-black hover:bg-zinc-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Article Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {articles.map((art, idx) => {
          const style = getCardStyle(idx);
          return (
            <motion.div
              key={art.id || idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * idx }}
              onClick={() => setSelectedArticle(art)}
              className={`${style.bg} rounded-3xl p-6 border-3 border-gluco-black shadow-brutal flex flex-col justify-between cursor-pointer hover:translate-x-1 transition-transform min-h-[180px] group`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-3xl select-none">{style.emoji}</span>
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-display font-bold uppercase bg-white/80 text-black border border-black/30">
                    {art.read_time_minutes} min read
                  </span>
                </div>

                <h3 className={`font-display font-black text-2xl tracking-wide uppercase leading-tight ${style.text}`}>
                  {art.title}
                </h3>
                <p className={`text-xs font-semibold ${style.text === 'text-white' ? 'text-white/90' : 'text-gluco-black/80'} leading-relaxed`}>
                  {art.summary}
                </p>
              </div>

              <div className="flex items-center justify-end pt-4">
                <div className="w-9 h-9 rounded-full bg-white text-gluco-black border-2 border-gluco-black shadow-brutal-sm flex items-center justify-center group-hover:bg-gluco-black group-hover:text-white transition-colors">
                  <ArrowRight className="w-4 h-4 stroke-[3]" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Full Article Reader Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#FAF8F2] w-full max-w-lg rounded-3xl border-3 border-gluco-black shadow-brutal-lg p-6 max-h-[85vh] overflow-y-auto space-y-4"
            >
              <div className="flex items-start justify-between">
                <span className="px-3 py-1 bg-gluco-lime rounded-full border border-gluco-black font-display font-black text-xs uppercase">
                  {selectedArticle.category}
                </span>
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="w-8 h-8 rounded-full bg-white border-2 border-gluco-black flex items-center justify-center hover:bg-zinc-100"
                >
                  <X className="w-4 h-4 stroke-[3]" />
                </button>
              </div>

              <div>
                <h2 className="text-3xl font-display font-black uppercase text-gluco-black leading-tight">
                  {selectedArticle.title}
                </h2>
                <div className="flex items-center gap-2 mt-1 text-xs font-bold text-gluco-black/60">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{selectedArticle.read_time_minutes} min read</span>
                </div>
              </div>

              <div className="text-sm font-medium text-gluco-black/90 whitespace-pre-line leading-relaxed border-t-2 border-gluco-black/10 pt-4">
                {selectedArticle.content || selectedArticle.summary}
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="w-full bg-gluco-black text-white py-3.5 rounded-2xl border-2 border-gluco-black font-display font-black text-base uppercase tracking-wider shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 transition-all"
                >
                  Done Reading
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
