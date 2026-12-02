import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { BlueBlobCharacter } from '../components/Characters/BlueBlobCharacter';
import { StickerBadge } from '../components/StickerBadge';

export const SplashPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col justify-between px-6 pt-4 pb-6 bg-[#F7F4EB] min-h-[750px] relative overflow-hidden">
      {/* Top Brand Block */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-3 z-10"
      >
        <div className="flex items-start justify-between">
          <h1 className="text-7xl sm:text-8xl font-display font-black tracking-tighter text-gluco-black leading-none">
            GLUCO<span className="text-2xl align-top font-bold">®</span>
          </h1>
        </div>

        <p className="font-display font-black tracking-wider text-base text-gluco-black/90 max-w-[200px] leading-tight uppercase">
          PREDICT TODAY.<br />
          LIVE BRIGHTER<br />
          TOMORROW.
        </p>

        {/* Tilted Sticker */}
        <div className="pt-2">
          <StickerBadge
            text="SMALL CHOICES BIG DAYS"
            variant="lime"
            rotation="-rotate-6"
            className="text-xs px-3 py-1.5 font-black tracking-wider shadow-brutal"
          />
        </div>
      </motion.div>

      {/* Hero Mascot: Blue Organic Blob with Oval Eyes */}
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, type: 'spring', stiffness: 120 }}
        className="my-auto py-4 flex items-center justify-center relative z-10"
      >
        <div className="w-64 h-64 sm:w-72 sm:h-72">
          <BlueBlobCharacter className="w-full h-full" />
        </div>
      </motion.div>

      {/* Bottom Action Bar */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="z-10"
      >
        <button
          onClick={() => navigate('/onboarding')}
          className="w-full bg-gluco-black text-white p-2.5 rounded-2xl border-2 border-gluco-black flex items-center justify-between shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center border border-white/20 group-hover:bg-gluco-lime group-hover:text-gluco-black transition-colors">
            <ArrowRight className="w-6 h-6 stroke-[3]" />
          </div>
          <span className="font-display font-black tracking-wider text-lg uppercase pr-4">
            A SMARTER YOU
          </span>
        </button>
      </motion.div>
    </div>
  );
};
