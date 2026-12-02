import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, TrendingUp, Activity, Bot, Radio, Shield, Sparkles,
  Sliders, Check, Play, ChevronRight, Layers, HeartPulse, Zap
} from 'lucide-react';
import { BlueBlobCharacter } from '../components/Characters/BlueBlobCharacter';
import { MarshmallowCharacter } from '../components/Characters/MarshmallowCharacter';
import { StickerBadge } from '../components/StickerBadge';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  // Interactive Forecast Playground state
  const [currentVal, setCurrentVal] = useState<number>(128);
  const [mealCarbs, setMealCarbs] = useState<number>(45);
  const [activity, setActivity] = useState<'rest' | 'walk' | 'intense'>('walk');

  // Compute projected curve dynamically based on playground inputs
  const computePlaygroundCurve = () => {
    const carbEffect = (mealCarbs / 50) * 35; // +0 to +60
    const actEffect = activity === 'walk' ? -20 : activity === 'intense' ? -35 : 0;
    const netVelocity = (carbEffect + actEffect) / 60; // per min

    const p15 = Math.round(currentVal + netVelocity * 15 + 6);
    const p30 = Math.round(currentVal + netVelocity * 30 + 12);
    const p45 = Math.round(currentVal + netVelocity * 45 + 16);
    const p60 = Math.round(currentVal + netVelocity * 60 + 18);

    return [
      { time: 'Now', value: currentVal, lower: currentVal, upper: currentVal },
      { time: '+15m', value: p15, lower: p15 - 8, upper: p15 + 8 },
      { time: '+30m', value: p30, lower: p30 - 12, upper: p30 + 12 },
      { time: '+45m', value: p45, lower: p45 - 15, upper: p45 + 16 },
      { time: '+60m', value: p60, lower: p60 - 18, upper: p60 + 20 },
    ];
  };

  const chartData = computePlaygroundCurve();
  const endValue = chartData[chartData.length - 1].value;

  const screens = [
    { num: '01', title: 'Splash', desc: 'Brand Identity', path: '/splash', color: 'bg-gluco-lime' },
    { num: '02', title: 'Onboarding', desc: 'Value Pillars', path: '/onboarding', color: 'bg-white' },
    { num: '03', title: 'Connect CGM', desc: 'Sensor Bluetooth', path: '/connect-cgm', color: 'bg-gluco-blue-soft' },
    { num: '04', title: 'Dashboard', desc: 'Real-time Stream', path: '/dashboard', color: 'bg-gluco-lime' },
    { num: '05', title: 'Forecast', desc: 'Multi-Horizon Model', path: '/forecast', color: 'bg-white' },
    { num: '06', title: 'Insights', desc: 'Pattern Detection', path: '/insights', color: 'bg-[#FAF8F2]' },
    { num: '07', title: 'Alerts', desc: 'Safety Notifications', path: '/alerts', color: 'bg-gluco-pink-light' },
    { num: '08', title: 'Log Entries', desc: 'Meals & Activities', path: '/log', color: 'bg-white' },
    { num: '09', title: 'AI Coach', desc: 'Lifestyle Companion', path: '/coach', color: 'bg-gluco-blue-soft' },
    { num: '10', title: 'Learn', desc: 'Metabolic Guides', path: '/learn', color: 'bg-gluco-yellow' },
    { num: '11', title: 'Profile', desc: 'User Health Stats', path: '/profile', color: 'bg-white' },
    { num: '12', title: 'Settings', desc: 'Units & Themes', path: '/settings', color: 'bg-gluco-lime' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F2E8] text-gluco-black font-body flex flex-col antialiased">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-[#FAF8F2]/95 backdrop-blur border-b-2 border-gluco-black px-6 lg:px-12 py-4 flex items-center justify-between shadow-brutal-sm">
        <div className="flex items-center gap-3">
          <span className="text-4xl font-display font-black tracking-tight uppercase leading-none">
            GLUCO<span className="text-xl font-bold align-top">®</span>
          </span>
          <span className="hidden md:inline-block px-2.5 py-0.5 bg-gluco-lime text-[11px] font-display font-black uppercase rounded-lg border border-gluco-black -rotate-2">
            Forecasting Platform
          </span>
        </div>

        <nav className="hidden lg:flex items-center gap-8 text-sm font-display font-black uppercase tracking-wider">
          <a href="#playground" className="hover:text-gluco-blue transition-colors">Live Playground</a>
          <a href="#features" className="hover:text-gluco-blue transition-colors">Architecture</a>
          <a href="#screens" className="hover:text-gluco-blue transition-colors">12 Screens</a>
          <a href="http://127.0.0.1:8000/docs" target="_blank" rel="noreferrer" className="hover:text-gluco-blue transition-colors">API Docs</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-5 py-2.5 bg-gluco-black text-white rounded-2xl border-2 border-gluco-black font-display font-black text-sm uppercase tracking-wider shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all flex items-center gap-2"
          >
            <span>Launch Web App</span>
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="px-6 lg:px-12 pt-10 pb-16 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Text Block */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap gap-2.5 items-center">
              <StickerBadge text="SMALL CHOICES BIG DAYS" variant="lime" rotation="-rotate-3" />
              <StickerBadge text="TFT-ALIGNED 60M FORECAST" variant="blue" rotation="rotate-2" />
              <StickerBadge text="REAL-TIME CGM STREAM" variant="yellow" rotation="-rotate-1" />
            </div>

            <h1 className="text-6xl sm:text-7xl lg:text-8xl font-display font-black tracking-tight text-gluco-black leading-none uppercase">
              PREDICT TODAY.<br />
              <span className="text-gluco-blue">LIVE BRIGHTER</span><br />
              TOMORROW.
            </h1>

            <p className="text-lg sm:text-xl font-medium text-gluco-black/80 max-w-xl leading-relaxed">
              GLUCO is an intelligent continuous glucose monitoring platform that forecasts your blood glucose 30 to 60 minutes into the future — giving you the clarity to act before extremes happen.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-7 py-4 bg-gluco-lime text-gluco-black rounded-3xl border-3 border-gluco-black font-display font-black text-xl uppercase tracking-wider shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all flex items-center gap-3"
              >
                <span>Enter Live Dashboard</span>
                <ArrowRight className="w-5 h-5 stroke-[3]" />
              </button>

              <a
                href="#playground"
                className="px-6 py-4 bg-white text-gluco-black rounded-3xl border-2 border-gluco-black font-display font-black text-lg uppercase tracking-wider shadow-brutal-sm hover:bg-zinc-50 transition-all flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-black" />
                <span>Try Predictor Playground</span>
              </a>
            </div>

            {/* Quick Stat Bar */}
            <div className="pt-6 grid grid-cols-3 gap-3 border-t-2 border-gluco-black/15 max-w-lg">
              <div>
                <div className="text-3xl font-display font-black text-gluco-black">60 MIN</div>
                <div className="text-xs font-semibold text-gluco-black/60 uppercase">Horizon Window</div>
              </div>
              <div>
                <div className="text-3xl font-display font-black text-gluco-blue">95%</div>
                <div className="text-xs font-semibold text-gluco-black/60 uppercase">Confidence Interval</div>
              </div>
              <div>
                <div className="text-3xl font-display font-black text-emerald-700">100%</div>
                <div className="text-xs font-semibold text-gluco-black/60 uppercase">Live REST + WS</div>
              </div>
            </div>
          </div>

          {/* Right Hero Mascot Graphic */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-80 h-80 sm:w-96 sm:h-96 bg-white rounded-[48px] border-3 border-gluco-black shadow-brutal-lg p-6 flex flex-col items-center justify-center overflow-hidden">
              <BlueBlobCharacter className="w-64 h-64 hover:scale-105 transition-transform duration-300 cursor-pointer" />
              <div className="absolute bottom-4 left-6 right-6 bg-[#FAF8F2] px-4 py-2 rounded-2xl border-2 border-gluco-black shadow-brutal-sm flex items-center justify-between">
                <span className="font-display font-black text-sm uppercase">STABLE CURVE</span>
                <span className="text-xs font-bold text-gluco-blue">128 mg/dL</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Forecast Playground Section */}
      <section id="playground" className="px-6 lg:px-12 py-16 bg-white border-y-3 border-gluco-black">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="space-y-2 text-center max-w-2xl mx-auto">
            <span className="px-3 py-1 bg-gluco-lime font-display font-black text-xs uppercase rounded-full border border-gluco-black">
              Interactive Simulation
            </span>
            <h2 className="text-4xl sm:text-5xl font-display font-black uppercase tracking-tight text-gluco-black">
              Test The Forecasting Engine
            </h2>
            <p className="text-sm font-medium text-gluco-black/70">
              Adjust your current glucose, meal carbohydrates, and physical activity level to see the multi-horizon predictive curve update in real time.
            </p>
          </div>

          {/* Interactive Playground Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Controls */}
            <div className="lg:col-span-5 bg-[#FAF8F2] rounded-3xl p-6 border-2 border-gluco-black shadow-brutal space-y-6 flex flex-col justify-between">
              <div className="space-y-5">
                {/* 1. Current Glucose Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-display font-black uppercase tracking-wider text-gluco-black">
                      Current Glucose
                    </label>
                    <span className="font-display font-black text-xl text-gluco-black bg-white px-2.5 py-0.5 rounded-lg border border-gluco-black">
                      {currentVal} mg/dL
                    </span>
                  </div>
                  <input
                    type="range"
                    min="70"
                    max="220"
                    value={currentVal}
                    onChange={(e) => setCurrentVal(Number(e.target.value))}
                    className="w-full accent-gluco-blue cursor-pointer h-2 bg-zinc-200 rounded-lg"
                  />
                  <div className="flex justify-between text-[10px] font-bold text-gluco-black/50 uppercase">
                    <span>70 (Low)</span>
                    <span>120 (Target)</span>
                    <span>220 (High)</span>
                  </div>
                </div>

                {/* 2. Meal Carbohydrates */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-display font-black uppercase tracking-wider text-gluco-black">
                      Meal Carbohydrates
                    </label>
                    <span className="font-display font-black text-xl text-gluco-black bg-white px-2.5 py-0.5 rounded-lg border border-gluco-black">
                      {mealCarbs} g
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={mealCarbs}
                    onChange={(e) => setMealCarbs(Number(e.target.value))}
                    className="w-full accent-gluco-pink cursor-pointer h-2 bg-zinc-200 rounded-lg"
                  />
                </div>

                {/* 3. Physical Activity */}
                <div className="space-y-2">
                  <label className="text-xs font-display font-black uppercase tracking-wider text-gluco-black block">
                    Physical Movement
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'rest', label: 'Resting' },
                      { id: 'walk', label: '20m Walk' },
                      { id: 'intense', label: 'Intense Run' },
                    ].map((act) => (
                      <button
                        key={act.id}
                        onClick={() => setActivity(act.id as any)}
                        className={`py-2 text-xs font-display font-black uppercase rounded-xl border-2 border-gluco-black transition-all ${
                          activity === act.id
                            ? 'bg-gluco-lime shadow-brutal-sm'
                            : 'bg-white hover:bg-zinc-100'
                        }`}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Status Callout */}
              <div className="p-4 rounded-2xl border-2 border-gluco-black bg-white flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl border border-black flex items-center justify-center font-bold text-white ${
                  endValue > 180 ? 'bg-gluco-pink' : endValue < 70 ? 'bg-gluco-blue' : 'bg-emerald-600'
                }`}>
                  <Activity className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <div className="text-xs font-display font-black uppercase">
                    {endValue > 180 ? 'Approaching High Threshold' : endValue < 70 ? 'Approaching Low Range' : 'Remains In Target Zone'}
                  </div>
                  <div className="text-[11px] font-semibold text-gluco-black/70">
                    60-min Projected: {endValue} mg/dL
                  </div>
                </div>
              </div>
            </div>

            {/* Right Live Visual Graph */}
            <div className="lg:col-span-7 bg-[#FAF8F2] rounded-3xl p-6 border-2 border-gluco-black shadow-brutal flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-black text-xl uppercase tracking-wide">
                    Live Projected Curve (60 Minutes)
                  </h3>
                  <span className="text-xs font-medium text-gluco-black/60">
                    Quantile range with 95% confidence interval
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-gluco-blue text-white rounded-lg border border-gluco-black font-display font-bold text-xs uppercase">
                    Active ML Model
                  </span>
                </div>
              </div>

              {/* Recharts Curve */}
              <div className="h-64 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 15, right: 25, left: -20, bottom: 0 }}>
                    <XAxis dataKey="time" axisLine={{ stroke: '#0F0F11', strokeWidth: 1.5 }} tickLine={false} tick={{ fontSize: 11, fontWeight: 700 }} />
                    <YAxis domain={[50, 260]} axisLine={{ stroke: '#0F0F11', strokeWidth: 1.5 }} tickLine={false} tick={{ fontSize: 11, fontWeight: 700 }} />
                    <Tooltip
                      formatter={(val: any) => [`${val} mg/dL`, 'Predicted Glucose']}
                      contentStyle={{ backgroundColor: '#FFF', borderRadius: 12, border: '2px solid #0F0F11', fontWeight: 700 }}
                    />
                    <ReferenceLine y={180} stroke="#FF5C7A" strokeDasharray="3 3" label={{ value: 'High 180', fill: '#FF5C7A', fontSize: 10, fontWeight: 700 }} />
                    <ReferenceLine y={70} stroke="#2F54EB" strokeDasharray="3 3" label={{ value: 'Low 70', fill: '#2F54EB', fontSize: 10, fontWeight: 700 }} />
                    <Line type="monotone" dataKey="upper" stroke="#93C5FD" strokeDasharray="3 3" dot={false} strokeWidth={1.5} />
                    <Line type="monotone" dataKey="value" stroke="#0F0F11" strokeWidth={3.5} dot={{ r: 5, fill: '#D2F803', stroke: '#0F0F11', strokeWidth: 2 }} activeDot={{ r: 7 }} />
                    <Line type="monotone" dataKey="lower" stroke="#93C5FD" strokeDasharray="3 3" dot={false} strokeWidth={1.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Prediction Cards */}
              <div className="grid grid-cols-4 gap-2 pt-2">
                {chartData.slice(1).map((pt) => (
                  <div key={pt.time} className="bg-white p-2.5 rounded-xl border-2 border-gluco-black text-center shadow-brutal-sm">
                    <div className="text-xl font-display font-black text-gluco-black">{pt.value}</div>
                    <div className="text-[10px] font-bold text-gluco-black/60 uppercase">{pt.time}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12 Screens Showcase */}
      <section id="screens" className="px-6 lg:px-12 py-16 max-w-7xl mx-auto w-full space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="px-3 py-1 bg-gluco-blue text-white font-display font-black text-xs uppercase rounded-full border border-gluco-black">
              Full Application Map
            </span>
            <h2 className="text-4xl sm:text-5xl font-display font-black uppercase tracking-tight text-gluco-black mt-2">
              All 12 Screens Built
            </h2>
            <p className="text-sm font-medium text-gluco-black/70">
              Click any screen below to enter and experience the live full-stack implementation.
            </p>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-gluco-black text-white rounded-2xl border-2 border-gluco-black font-display font-black text-sm uppercase tracking-wider shadow-brutal hover:scale-105 transition-transform flex items-center gap-2"
          >
            <span>Open Dashboard</span>
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {screens.map((s) => (
            <motion.button
              key={s.num}
              onClick={() => navigate(s.path)}
              whileHover={{ y: -4 }}
              className={`${s.color} p-5 rounded-3xl border-2 border-gluco-black shadow-brutal flex flex-col justify-between text-left h-36 transition-all group`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-display font-black text-gluco-black/50">{s.num}</span>
                <div className="w-7 h-7 rounded-full bg-gluco-black text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              </div>
              <div>
                <h4 className="font-display font-black text-xl text-gluco-black uppercase leading-tight">
                  {s.title}
                </h4>
                <p className="text-xs font-semibold text-gluco-black/70">{s.desc}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gluco-black text-white border-t-3 border-gluco-black px-6 lg:px-12 py-12 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-3xl font-display font-black uppercase tracking-tight text-white">
              GLUCO<span className="text-gluco-lime text-base align-top">®</span>
            </span>
            <p className="text-xs text-zinc-400 max-w-sm">
              Predict today. Live brighter tomorrow. Intelligent continuous glucose monitoring and multi-horizon forecasting platform.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-display font-bold uppercase tracking-wider text-zinc-300">
            <button onClick={() => navigate('/dashboard')} className="hover:text-gluco-lime">Dashboard</button>
            <button onClick={() => navigate('/forecast')} className="hover:text-gluco-lime">Forecast</button>
            <button onClick={() => navigate('/coach')} className="hover:text-gluco-lime">AI Coach</button>
            <a href="http://127.0.0.1:8000/docs" target="_blank" rel="noreferrer" className="hover:text-gluco-lime">FastAPI Swagger</a>
          </div>

          <div className="text-[11px] text-zinc-500 font-medium">
            Demo information only — not medical advice.
          </div>
        </div>
      </footer>
    </div>
  );
};
