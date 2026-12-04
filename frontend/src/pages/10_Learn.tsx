import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X, Clock } from 'lucide-react';
import { educationApi } from '../api/services';
import { EducationArticle } from '../types';

export const LearnPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('Basics');
  const [articles, setArticles] = useState<EducationArticle[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<EducationArticle | null>(null);

  useEffect(() => {
    educationApi
      .getArticles(activeCategory)
      .then((res) => setArticles(res))
      .catch(() => {
        const allArticles: EducationArticle[] = [
          {
            id: 1,
            title: 'Understanding Glucose Levels',
            slug: 'understanding-glucose-levels',
            summary: 'A simple guide',
            category: 'Basics',
            read_time_minutes: 3,
            image_badge: 'gauge',
            is_featured: true,
            content:
              'Blood glucose is the primary source of metabolic energy for your body. Maintaining time-in-range (70–180 mg/dL) protects your vascular system and sustains focus.\n\nKey Concepts:\n• Target Range: 70–180 mg/dL\n• Baseline fasting level: ~85–100 mg/dL\n• Post-meal peak: <180 mg/dL.',
          },
          {
            id: 2,
            title: 'How Food Affects You',
            slug: 'how-food-affects-you',
            summary: 'Learn more',
            category: 'Nutrition',
            read_time_minutes: 4,
            image_badge: 'bowl',
            is_featured: true,
            content:
              'Different macronutrients elicit vastly different glycemic curves.\n\n• High-GI Carbs: Rapid glucose surge within 15–45 minutes.\n• Protein: Mild, gradual elevation.\n• Dietary Fiber & Fat: Slow gastric emptying and flatten post-meal spikes.',
          },
          {
            id: 3,
            title: 'Exercise & Glucose',
            slug: 'exercise-and-glucose',
            summary: 'Stay active',
            category: 'Lifestyle',
            read_time_minutes: 3,
            image_badge: 'shoe',
            is_featured: true,
            content:
              'During muscular contraction, muscle cells open GLUT4 glucose transporters without requiring insulin.\n\n• Light Walking: A brisk 15-minute walk after a meal suppresses peaks.\n• Resistance Training: Builds long-term insulin sensitivity.',
          },
          {
            id: 4,
            title: 'Better Sleep Better Control',
            slug: 'better-sleep-better-control',
            summary: 'Improve rest',
            category: 'Lifestyle',
            read_time_minutes: 4,
            image_badge: 'pillow',
            is_featured: false,
            content:
              'Deep non-REM sleep is critical for autonomic nervous system recovery and cortisol regulation. Even a single night of restricted sleep (<6 hours) can increase morning insulin resistance.',
          },
        ];
        const filtered = allArticles.filter((a) => a.category === activeCategory);
        setArticles(filtered.length > 0 ? filtered : allArticles);
      });
  }, [activeCategory]);

  const getCardStyle = (index: number) => {
    const styles = [
      { bg: 'bg-gluco-blue-soft', emoji: '📊' },
      { bg: 'bg-gluco-lime', emoji: '🥗' },
      { bg: 'bg-gluco-pink', emoji: '👟' },
      { bg: 'bg-gluco-yellow', emoji: '🛌' },
    ];
    return styles[index % styles.length];
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-4xl sm:text-5xl font-display tracking-tight text-gluco-black uppercase leading-none">
          LEARN
        </h1>
        <p className="text-sm font-medium text-gluco-black/75 mt-1">
          Small knowledge. Big impact.
        </p>
      </div>

      {/* Segmented Tabs: Basics | Nutrition | Lifestyle */}
      <div className="grid grid-cols-3 bg-[#FAF8F2] p-1 rounded-2xl border-2 border-gluco-black w-full sm:max-w-md">
        {['Basics', 'Nutrition', 'Lifestyle'].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
              activeCategory === cat ? 'bg-gluco-black text-white' : 'text-gluco-black hover:bg-black/5'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Article Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {articles.map((art, idx) => {
          const style = getCardStyle(idx);
          return (
            <div
              key={art.id || idx}
              onClick={() => setSelectedArticle(art)}
              className={`${style.bg} rounded-3xl p-5 sm:p-6 border-2 border-gluco-black flex items-center justify-between gap-4 cursor-pointer hover:opacity-95 transition-opacity min-h-[140px] group`}
            >
              <div className="space-y-1.5 max-w-[65%]">
                <h3 className="font-body font-extrabold text-lg sm:text-xl text-gluco-black leading-tight">
                  {art.title}
                </h3>
                <p className="text-xs sm:text-sm font-semibold text-gluco-black/80">
                  {art.summary}
                </p>
              </div>

              <div className="flex flex-col items-end justify-between h-full gap-3 shrink-0">
                <span className="text-4xl sm:text-5xl select-none">{style.emoji}</span>
                <div className="w-8 h-8 rounded-full bg-white border-2 border-gluco-black flex items-center justify-center group-hover:bg-gluco-black group-hover:text-white transition-colors">
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Article Reader Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="bg-[#FAF8F2] w-full max-w-lg rounded-3xl border-2 border-gluco-black p-6 max-h-[85vh] overflow-y-auto space-y-4"
            >
              <div className="flex items-start justify-between">
                <span className="px-3 py-1 bg-gluco-lime rounded-full border-2 border-gluco-black font-extrabold text-xs uppercase">
                  {selectedArticle.category}
                </span>
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="w-8 h-8 rounded-full bg-white border-2 border-gluco-black flex items-center justify-center hover:bg-zinc-100"
                >
                  <X className="w-4 h-4 stroke-[2.8]" />
                </button>
              </div>

              <div>
                <h2 className="text-3xl font-display uppercase text-gluco-black leading-tight">
                  {selectedArticle.title}
                </h2>
                <div className="flex items-center gap-1.5 mt-1 text-xs font-bold text-gluco-black/60">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{selectedArticle.read_time_minutes} min read</span>
                </div>
              </div>

              <div className="text-sm font-medium text-gluco-black/90 whitespace-pre-line leading-relaxed border-t-2 border-gluco-black/10 pt-4">
                {selectedArticle.content || selectedArticle.summary}
              </div>

              <button
                onClick={() => setSelectedArticle(null)}
                className="w-full bg-gluco-black text-white py-3 rounded-2xl border-2 border-gluco-black font-display text-lg uppercase tracking-wider hover:bg-zinc-800 transition-colors"
              >
                Done Reading
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
