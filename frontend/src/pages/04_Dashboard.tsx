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

  const predictions = dashboardData?.predicted_points && dashboardData.predicted_points.length >= 3
    ? dashboardData.predicted_points
    : [
        { minutes: 15, value: 139, lower: 132, upper: 146 },
        { minutes: 30, value: 151, lower: 142, upper: 160 },
        { minutes: 60, value: 169, lower: 155, upper: 181 },
      ];

  const chartPoints = [
    { label: 'Now', value: currentGlucose },
    { label: '+15', value: predictions[0]?.value || 139 },
    { label: '+30', value: predictions[1]?.value || 151 },
    { label: '+45', value: Math.round(((predictions[1]?.value || 151) + (predictions[2]?.value || 169)) / 2) },
    { label: '+60', value: predictions[2]?.value || 169 },
  ];

  return (
    <div className="space-y-6">
      {/* Interactive Metabolic Simulation Bar */}
      <InteractiveSimulatorBar />

      {/* Top Hero Grid: Current Glucose + Marshmallow Character + Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        {/* CURRENT GLUCOSE Hero Card (Neon Lime) */}
        <motion.div
          initial={{ scale: 0.98, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="md:col-span-6 lg:col-span-5 bg-gluco-lime rounded-3xl p-6 border-3 border-gluco-black shadow-brutal flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-display font-black tracking-wider uppercase text-gluco-black/80">
                CURRENT GLUCOSE
              </span>
              <span className="px-2.5 py-0.5 bg-white text-gluco-black font-display font-bold text-xs uppercase rounded-full border border-gluco-black">
                CGM Live
              </span>
            </div>

            <div className="flex items-baseline gap-3 my-2">
              <span className="text-7xl lg:text-8xl font-display font-black tracking-tight text-gluco-black leading-none">
                {formatGlucose(currentGlucose)}
              </span>
              <span className="font-display font-black text-2xl text-gluco-black/80">
                {formatUnitLabel()}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t-2 border-gluco-black/20">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white rounded-full border-2 border-gluco-black shadow-brutal-sm text-xs font-bold text-gluco-black">
              <span>IN RANGE</span>
              <Smile className="w-4 h-4 stroke-[2.5]" />
            </div>

            <div className="w-10 h-10 rounded-full bg-white border-2 border-gluco-black shadow-brutal-sm flex items-center justify-center">
              <Smile className="w-5 h-5 text-gluco-black stroke-[2.5]" />
            </div>
          </div>
        </motion.div>

        {/* Character Card: STABLE - Right on track! */}
        <div className="md:col-span-6 lg:col-span-7 bg-white rounded-3xl p-6 border-3 border-gluco-black shadow-brutal flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-2 text-left w-full sm:w-auto">
            <div className="inline-block px-3 py-1 bg-[#E8FF80] rounded-lg border-2 border-gluco-black text-xs font-display font-black uppercase tracking-wider">
              {trend.toUpperCase()} STATUS
            </div>
            <h2 className="text-3xl font-display font-black text-gluco-black leading-tight uppercase">
              Right on track! 🔥
            </h2>
            <p className="text-xs font-medium text-gluco-black/70 max-w-xs">
              Glucose is trending smoothly. No rapid accelerations or hypoglycemic risks detected.
            </p>
          </div>

          <div className="w-36 h-28 flex items-center justify-center flex-shrink-0">
            <MarshmallowCharacter className="w-full h-full" state={status === 'in_range' ? 'stable' : 'rising'} />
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
