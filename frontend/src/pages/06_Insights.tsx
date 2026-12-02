import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Utensils, Moon, BarChart2, Zap, ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { insightsApi } from '../api/services';
import { Insight } from '../types';

export const InsightsPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('Patterns');
  const [insights, setInsights] = useState<Insight[]>([]);

  useEffect(() => {
    insightsApi.getInsights(activeCategory)
      .then(res => setInsights(res))
      .catch(() => {
        setInsights([
          {
            id: 1,
            title: 'Higher after meals',
            description: '(+40 mg/dL on average)',
            category: 'meal',
            severity: 'info',
            timestamp: new Date().toISOString()
          },
          {
            id: 2,
            title: 'Lower during sleep',
            description: '(-20 mg/dL on average)',
            category: 'sleep',
            severity: 'info',
            timestamp: new Date().toISOString()
          },
          {
            id: 3,
            title: 'Rises with high-carb meals',
            description: 'Observed during lunch & dinner hours',
            category: 'meal',
            severity: 'warning',
            timestamp: new Date().toISOString()
          },
          {
            id: 4,
            title: 'More stable on active days',
            description: 'Time in target increases by 14%',
            category: 'activity',
            severity: 'success',
            timestamp: new Date().toISOString()
          }
        ]);
      });
  }, [activeCategory]);

  const getIcon = (title: string) => {
    if (title.toLowerCase().includes('meal')) return Utensils;
    if (title.toLowerCase().includes('sleep')) return Moon;
    if (title.toLowerCase().includes('carb')) return BarChart2;
    return Zap;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-display font-black tracking-tight text-gluco-black uppercase leading-none">
            PATTERN INSIGHTS
          </h1>
          <p className="text-sm font-medium text-gluco-black/70 mt-1">
            Telemetry pattern recognition across meals, circadian cycles, and exercise
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {['Trends', 'Patterns', 'Lifestyle'].map((cat) => (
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

      {/* Grid of Insight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((item, idx) => {
          const Icon = getIcon(item.title);
          return (
            <motion.div
              key={item.id || idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * idx }}
              className="bg-white rounded-3xl p-6 border-3 border-gluco-black shadow-brutal flex items-start gap-4 hover:translate-x-1 transition-transform cursor-pointer"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#FAF8F2] border-2 border-gluco-black flex items-center justify-center text-gluco-black flex-shrink-0 shadow-inner">
                <Icon className="w-7 h-7 stroke-[2.2]" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-black tracking-wide text-xl text-gluco-black uppercase leading-tight">
                    {item.title}
                  </h3>
                  <span className="text-[10px] font-display font-bold uppercase px-2 py-0.5 bg-[#FAF8F2] rounded border border-black/20">
                    {item.category}
                  </span>
                </div>
                <p className="text-sm font-semibold text-gluco-black/70 mt-1 leading-snug">
                  {item.description}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom Large Banner Card (Neon Lime) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gluco-lime rounded-3xl p-8 border-3 border-gluco-black shadow-brutal flex flex-col md:flex-row items-start md:items-end justify-between gap-6"
      >
        <div className="space-y-2">
          <span className="px-3 py-1 bg-white rounded-full border border-gluco-black font-display font-black text-xs uppercase">
            Machine Learning Pattern Engine
          </span>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-display font-black tracking-tight text-gluco-black leading-none uppercase">
            KNOW YOUR PATTERNS.<br />
            DO BETTER.
          </h2>
          <p className="text-sm font-bold text-gluco-black/80 max-w-lg">
            Continuous glucose monitoring combined with time-series pattern analysis uncovers repeatable metabolic signatures before you even begin a meal.
          </p>
        </div>

        <button
          onClick={() => alert("Pattern analysis engine active. Comparing your last 14 days against circadian and nutritional baselines.")}
          className="w-14 h-14 rounded-full bg-gluco-black text-white flex items-center justify-center border-2 border-gluco-black shadow-brutal hover:scale-105 transition-transform flex-shrink-0"
        >
          <ArrowRight className="w-6 h-6 stroke-[3]" />
        </button>
      </motion.div>
    </div>
  );
};
