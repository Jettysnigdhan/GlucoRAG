import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Smile, TrendingUp, AlertTriangle, Lightbulb, Bot, ArrowRight, Plus, Activity, Clock } from 'lucide-react';
import { useGluco } from '../store/GlucoContext';
import { MarshmallowCharacter } from '../components/Characters/MarshmallowCharacter';
import { InteractiveSimulatorBar } from '../components/InteractiveSimulatorBar';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentGlucose, formatGlucose, formatUnitLabel, trend, status, dashboardData } = useGluco();

  const predictions = dashboardData?.predicted_points && dashboardData.predicted_points.length > 0
    ? dashboardData.predicted_points
    : [
        { minutes: 15, value: 135, lower: 128, upper: 142 },
        { minutes: 30, value: 142, lower: 132, upper: 152 },
        { minutes: 45, value: 148, lower: 135, upper: 161 },
        { minutes: 60, value: 152, lower: 137, upper: 167 },
      ];

  const chartPoints = [
    { label: 'Now', value: currentGlucose },
    ...predictions.map((p) => ({ label: `+${p.minutes}m`, value: p.value })),
  ];

  const statusConfig =
    status === 'high'
      ? {
          badge: 'Above Target',
          headline: 'Trending High',
          desc: 'Your glucose is above 180 mg/dL. Consider hydration or light movement.',
          cardBg: 'bg-amber-50 border-amber-200',
          pillBg: 'bg-amber-100 text-amber-800 border-amber-200',
        }
      : status === 'low'
      ? {
          badge: 'Below Target',
          headline: 'Low Glucose Alert',
          desc: 'Your glucose is below 70 mg/dL. Have 15g of fast-acting carbs if needed.',
          cardBg: 'bg-rose-50 border-rose-200',
          pillBg: 'bg-rose-100 text-rose-800 border-rose-200',
        }
      : {
          badge: 'In Target Range',
          headline: 'Steady & On Track',
          desc: 'Your glucose is within the 70–180 mg/dL target zone with smooth stability.',
          cardBg: 'bg-emerald-50 border-emerald-200',
          pillBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        };

  return (
    <div className="space-y-6">
      {/* Interactive Metabolic Simulation Bar */}
      <InteractiveSimulatorBar />

      {/* Top Hero Grid: Current Glucose + Dynamic Status Card */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        {/* CURRENT GLUCOSE Hero Card */}
        <motion.div
          initial={{ scale: 0.99, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={`md:col-span-6 lg:col-span-5 rounded-2xl p-6 border shadow-sm flex flex-col justify-between ${statusConfig.cardBg}`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider uppercase text-slate-600">
                Current Glucose
              </span>
              <span className="px-2.5 py-0.5 bg-white text-slate-700 font-semibold text-xs rounded-full border border-slate-200">
                CGM Live
              </span>
            </div>

            <div className="flex items-baseline gap-2.5 my-3">
              <span className="text-6xl lg:text-7xl font-mono font-bold tracking-tight text-slate-900 leading-none">
                {formatGlucose(currentGlucose)}
              </span>
              <span className="font-semibold text-xl text-slate-600">
                {formatUnitLabel()}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200/70">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${statusConfig.pillBg}`}>
              <span>{statusConfig.badge}</span>
            </div>
            <span className="text-xs font-medium text-slate-500 capitalize">
              Trend: {trend.replace('_', ' ')}
            </span>
          </div>
        </motion.div>

        {/* Dynamic Guidance Card */}
        <div className="md:col-span-6 lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <span className={`inline-block px-2.5 py-0.5 rounded-full border text-xs font-semibold ${statusConfig.pillBg}`}>
              {trend.replace('_', ' ').toUpperCase()}
            </span>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
              {statusConfig.headline}
            </h2>
            <p className="text-sm text-slate-600 max-w-lg">
              {statusConfig.desc}
            </p>
          </div>

          {/* 24h Time-in-Range Bar */}
          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <div className="flex justify-between text-xs font-medium text-slate-600">
              <span>24-Hour Time in Target Range (70–180 mg/dL)</span>
              <span className="font-mono font-semibold text-emerald-700">78% In Range</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
              <div className="bg-rose-400 h-full" style={{ width: '4%' }} title="Low (<70)" />
              <div className="bg-emerald-500 h-full" style={{ width: '78%' }} title="In Range (70-180)" />
              <div className="bg-amber-400 h-full" style={{ width: '18%' }} title="High (>180)" />
            </div>
          </div>
        </div>
      </div>

      {/* Middle Grid: NEXT 60 MINUTES Forecast Trajectory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border-3 border-gluco-black shadow-brutal space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-display font-black tracking-wider uppercase text-gluco-black block">
                NEXT 60 MINUTES FORECAST
              </span>
              <span className="text-xs font-medium text-gluco-black/60">
                Temporal Fusion Transformer predictive trajectory
              </span>
            </div>

            <button
              onClick={() => navigate('/forecast')}
              className="px-3.5 py-1.5 bg-gluco-blue text-white rounded-xl border-2 border-gluco-black font-display font-black text-xs uppercase tracking-wider shadow-brutal-sm hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all flex items-center gap-1.5"
            >
              <span>Full Graph</span>
              <TrendingUp className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Interactive Trajectory Chart */}
          <div className="h-44 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartPoints} margin={{ top: 15, right: 20, left: -20, bottom: 0 }}>
                <XAxis
                  dataKey="label"
                  axisLine={{ stroke: '#0F0F11', strokeWidth: 1.8 }}
                  tickLine={false}
                  tick={{ fontSize: 12, fontWeight: 800, fill: '#0F0F11' }}
                />
                <YAxis domain={['dataMin - 15', 'dataMax + 15']} axisLine={{ stroke: '#0F0F11', strokeWidth: 1.8 }} tickLine={false} tick={{ fontSize: 11, fontWeight: 700 }} />
                <Tooltip
                  formatter={(val: any) => [`${val} ${formatUnitLabel()}`, 'Predicted Glucose']}
                  contentStyle={{ backgroundColor: '#FAF8F2', borderRadius: 12, border: '2px solid #0F0F11', fontWeight: 800 }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#0F0F11"
                  strokeWidth={3.5}
                  strokeDasharray="5 5"
                  dot={{ r: 5, fill: '#2F54EB', stroke: '#0F0F11', strokeWidth: 2.5 }}
                  activeDot={{ r: 7, fill: '#D2F803', stroke: '#0F0F11', strokeWidth: 2.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* 3 Prediction Value Boxes (139 +15m, 151 +30m, 169 +60m) */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            {predictions.slice(0, 3).map((pred) => (
              <div
                key={pred.minutes}
                className="bg-[#FAF8F2] rounded-2xl p-3 border-2 border-gluco-black text-center shadow-brutal-sm"
              >
                <div className="text-2xl font-display font-black text-gluco-black leading-tight">
                  {formatGlucose(pred.value)}
                </div>
                <div className="text-[11px] font-bold text-gluco-black/60 uppercase">
                  +{pred.minutes} min
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Metabolic Stats Card */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border-3 border-gluco-black shadow-brutal flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-display font-black text-xs uppercase tracking-wider">
              24-Hour Clinical Stats
            </span>
            <span className="text-[10px] font-bold text-zinc-500">288 readings</span>
          </div>

          <div className="space-y-3">
            <div className="p-3 bg-[#F7F4EB] rounded-2xl border-2 border-gluco-black flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold text-gluco-black/60 uppercase">Time In Target</div>
                <div className="text-xl font-display font-black text-emerald-700">85.4%</div>
              </div>
              <div className="text-xs font-semibold text-gluco-black/70">70–180 mg/dL</div>
            </div>

            <div className="p-3 bg-[#F7F4EB] rounded-2xl border-2 border-gluco-black flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold text-gluco-black/60 uppercase">Estimated A1C</div>
                <div className="text-xl font-display font-black text-gluco-blue">6.1%</div>
              </div>
              <div className="text-xs font-semibold text-gluco-black/70">eAG Formula</div>
            </div>

            <div className="p-3 bg-[#F7F4EB] rounded-2xl border-2 border-gluco-black flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold text-gluco-black/60 uppercase">Mean Glucose</div>
                <div className="text-xl font-display font-black text-gluco-black">128 mg/dL</div>
              </div>
              <div className="text-xs font-semibold text-gluco-black/70">Optimal</div>
            </div>
          </div>

          <button
            onClick={() => navigate('/log')}
            className="w-full py-3 bg-gluco-lime text-gluco-black rounded-2xl border-2 border-gluco-black font-display font-black text-sm uppercase tracking-wider shadow-brutal-sm hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Quick Log Meal / Activity</span>
          </button>
        </div>
      </div>

      {/* Bottom Grid: Recent Alerts + Insights + AI Coach Teaser */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Alerts Preview */}
        <div
          onClick={() => navigate('/alerts')}
          className="bg-gluco-pink rounded-3xl p-5 border-3 border-gluco-black shadow-brutal cursor-pointer hover:translate-x-1 transition-transform text-white flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-display font-black text-xs uppercase tracking-wider text-white/90">
                LATEST ALERT
              </span>
              <AlertTriangle className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-display font-black text-2xl uppercase leading-tight">
              Predicted High Glucose
            </h3>
            <p className="text-xs font-medium text-white/90 mt-1">
              May reach 169 mg/dL in 60 min. Consider a light 15-minute walk.
            </p>
          </div>
          <div className="flex items-center justify-between mt-4 pt-2 border-t border-white/20 text-xs font-bold">
            <span>9:41 AM</span>
            <div className="w-7 h-7 rounded-full bg-white text-gluco-black flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
            </div>
          </div>
        </div>

        {/* Insights Preview */}
        <div
          onClick={() => navigate('/insights')}
          className="bg-white rounded-3xl p-5 border-3 border-gluco-black shadow-brutal cursor-pointer hover:translate-x-1 transition-transform flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-display font-black text-xs uppercase tracking-wider text-gluco-black/60">
                TOP INSIGHT
              </span>
              <Lightbulb className="w-4 h-4 text-gluco-black" />
            </div>
            <h3 className="font-display font-black text-2xl uppercase leading-tight text-gluco-black">
              Higher After Meals
            </h3>
            <p className="text-xs font-semibold text-gluco-black/70 mt-1">
              Average +40 mg/dL postprandial rise observed across logged entries.
            </p>
          </div>
          <div className="flex items-center justify-between mt-4 pt-2 border-t border-gluco-black/10 text-xs font-bold text-gluco-black/60">
            <span>Patterns Active</span>
            <div className="w-7 h-7 rounded-full bg-gluco-lime text-gluco-black border border-gluco-black flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
            </div>
          </div>
        </div>

        {/* AI Coach Teaser */}
        <div
          onClick={() => navigate('/coach')}
          className="bg-gluco-blue-soft rounded-3xl p-5 border-3 border-gluco-black shadow-brutal cursor-pointer hover:translate-x-1 transition-transform flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-display font-black text-xs uppercase tracking-wider text-gluco-black/60">
                AI GLUCO COACH
              </span>
              <Bot className="w-4 h-4 text-gluco-blue" />
            </div>
            <h3 className="font-display font-black text-2xl uppercase leading-tight text-gluco-black">
              Ask Gluco Coach
            </h3>
            <p className="text-xs font-semibold text-gluco-black/70 mt-1">
              "Your glucose is likely rising due to the meal at 8:30 AM..."
            </p>
          </div>
          <div className="flex items-center justify-between mt-4 pt-2 border-t border-gluco-black/10 text-xs font-bold text-gluco-black/60">
            <span>Instant Advice</span>
            <div className="w-7 h-7 rounded-full bg-gluco-blue text-white flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
