import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDown, Activity, Zap, ArrowRight } from 'lucide-react';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: 'Forecast',
      desc: 'See your next 60 minutes',
      badgeColor: 'bg-gluco-lime text-gluco-black',
      icon: ArrowDown,
    },
    {
      title: 'Insights',
      desc: 'Find what affects you',
      badgeColor: 'bg-gluco-pink text-white',
      icon: Activity,
    },
    {
      title: 'Take Action',
      desc: 'Stay in your safe range',
      badgeColor: 'bg-gluco-blue text-white',
      icon: Zap,
    },
  ];

  return (
    <div className="flex-1 flex flex-col justify-between px-6 pt-3 pb-6 bg-[#F7F4EB] min-h-[750px]">
      {/* Top Header Step & Skip */}
      <div className="flex items-center justify-between font-display text-sm font-bold text-gluco-black/70">
        <span>01 / 03</span>
        <button
          onClick={() => navigate('/dashboard')}
          className="hover:text-gluco-black font-semibold text-xs transition-colors"
        >
          Skip
        </button>
      </div>

      {/* Main Heading */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 space-y-2"
      >
        <h1 className="text-5xl sm:text-6xl font-display font-black tracking-tight text-gluco-black leading-none uppercase">
          KNOW AHEAD,<br />
          <span className="text-gluco-blue">LIVE FREER.</span>
        </h1>
        <p className="text-sm font-medium text-gluco-black/80 leading-relaxed max-w-[280px]">
          Predict glucose trends, understand patterns, and make smarter decisions.
        </p>
      </motion.div>

      {/* Feature Cards */}
      <div className="my-auto py-4 space-y-3.5">
        {features.map((feat, index) => {
          const Icon = feat.icon;
          return (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 * index }}
              className="bg-white rounded-2xl p-4 border-2 border-gluco-black shadow-brutal-sm flex items-center gap-4 hover:translate-x-1 transition-transform"
            >
              <div className={`w-12 h-12 rounded-xl border-2 border-gluco-black flex items-center justify-center ${feat.badgeColor}`}>
                <Icon className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <h3 className="font-display font-black tracking-wide text-lg text-gluco-black uppercase leading-tight">
                  {feat.title}
                </h3>
                <p className="text-xs font-medium text-gluco-black/70">
                  {feat.desc}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Next Button */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <button
          onClick={() => navigate('/connect-cgm')}
          className="w-full bg-gluco-black text-white py-4 rounded-2xl border-2 border-gluco-black flex items-center justify-center gap-2 font-display font-black text-lg tracking-wider uppercase shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all"
        >
          <span>Next</span>
          <ArrowRight className="w-5 h-5 stroke-[3]" />
        </button>
      </motion.div>
    </div>
  );
};
