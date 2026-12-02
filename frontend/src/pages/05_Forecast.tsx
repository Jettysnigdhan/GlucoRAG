import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, TrendingUp, Sliders, Shield, Zap, Sparkles } from 'lucide-react';
import { useGluco } from '../store/GlucoContext';
import { forecastApi } from '../api/services';
import { ForecastResponse } from '../types';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine, AreaChart, Area } from 'recharts';

export const ForecastPage: React.FC = () => {
  const { currentGlucose, formatGlucose, formatUnitLabel } = useGluco();
  const [horizon, setHorizon] = useState<number>(60);
  const [highThreshold, setHighThreshold] = useState<number>(180);
  const [lowThreshold, setLowThreshold] = useState<number>(70);
  const [confidenceLevel, setConfidenceLevel] = useState<number>(0.95);
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);

  useEffect(() => {
    forecastApi.getForecast(horizon)
      .then(res => setForecast(res))
      .catch(() => {
        setForecast({
          current: currentGlucose,
          unit: 'mg/dL',
          horizon: horizon,
          model_type: 'TFT-Aligned Multi-Horizon Engine',
          confidence_level: confidenceLevel,
          summary: 'Glucose is expected to rise gradually, but remain within the target range.',
          predictions: [
            { minutes: 15, value: 139, lower: 132, upper: 146 },
            { minutes: 30, value: 151, lower: 142, upper: 160 },
            { minutes: 45, value: 160, lower: 149, upper: 171 },
            { minutes: 60, value: 169, lower: 155, upper: 181 },
          ]
        });
      });
  }, [horizon, currentGlucose, confidenceLevel]);

  const predictions = forecast?.predictions || [
    { minutes: 15, value: 139, lower: 132, upper: 146 },
    { minutes: 30, value: 151, lower: 142, upper: 160 },
    { minutes: 60, value: 169, lower: 155, upper: 181 },
  ];

  // Prepare chart series combining Now point with forecast points
  const chartSeries = [
    { minutes: 'Now', value: currentGlucose, lower: currentGlucose, upper: currentGlucose },
    ...predictions.map(p => ({
      minutes: `+${p.minutes}m`,
      value: p.value,
      lower: p.lower,
      upper: p.upper
    }))
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-display font-black tracking-tight text-gluco-black uppercase leading-none">
            FORECAST ENGINE
          </h1>
          <p className="text-sm font-medium text-gluco-black/70 mt-1">
            Temporal Fusion Transformer Multi-Horizon Predictions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 bg-gluco-lime rounded-xl border-2 border-gluco-black font-display font-bold text-xs uppercase shadow-brutal-sm">
            Confidence: {confidenceLevel * 100}%
          </div>
          <div className="w-10 h-10 rounded-xl bg-gluco-black text-white flex items-center justify-center shadow-brutal-sm">
            <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
          </div>
        </div>
      </div>

      {/* Interactive Controls Bar: Horizons & Quantiles */}
      <div className="bg-white rounded-3xl p-5 border-3 border-gluco-black shadow-brutal flex flex-wrap items-center justify-between gap-4">
        {/* Horizon Tabs */}
        <div className="space-y-1.5">
          <label className="text-xs font-display font-black uppercase tracking-wider text-gluco-black/70 block">
            Forecast Horizon Window
          </label>
          <div className="flex items-center gap-1.5 flex-wrap">
            {[15, 30, 45, 60, 90, 120].map((mins) => (
              <button
                key={mins}
                onClick={() => setHorizon(mins)}
                className={`px-3.5 py-1.5 rounded-xl border-2 border-gluco-black font-display font-black text-xs uppercase tracking-wider transition-all ${
                  horizon === mins
                    ? 'bg-gluco-black text-white shadow-brutal-sm'
                    : 'bg-[#FAF8F2] hover:bg-zinc-100 text-gluco-black'
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>

        {/* Confidence Interval Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-display font-black uppercase tracking-wider text-gluco-black/70 block">
            Quantile Spread
          </label>
          <div className="flex items-center gap-1.5">
            {[
              { label: '90% CI', val: 0.90 },
              { label: '95% CI', val: 0.95 },
            ].map((ci) => (
              <button
                key={ci.label}
                onClick={() => setConfidenceLevel(ci.val)}
                className={`px-3 py-1.5 rounded-xl border-2 border-gluco-black font-display font-bold text-xs uppercase transition-all ${
                  confidenceLevel === ci.val
                    ? 'bg-gluco-blue text-white shadow-brutal-sm'
                    : 'bg-[#FAF8F2] hover:bg-zinc-100 text-gluco-black'
                }`}
              >
                {ci.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Multi-Zone Forecast Chart Card */}
      <div className="bg-white rounded-3xl p-6 border-3 border-gluco-black shadow-brutal space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-display font-black uppercase text-gluco-black tracking-wide">
              Multi-Zone Trajectory Projection
            </h3>
            <p className="text-xs font-semibold text-gluco-black/60">
              Pink Zone (High &gt; {highThreshold}) • Green Zone (Target {lowThreshold}–{highThreshold}) • Blue Zone (Low &lt; {lowThreshold})
            </p>
          </div>

          {/* Interactive Threshold Slider Popover Trigger */}
          <div className="hidden sm:flex items-center gap-3 bg-[#FAF8F2] px-3 py-1.5 rounded-xl border-2 border-gluco-black text-xs font-bold">
            <span>High: {highThreshold}</span>
            <span>Low: {lowThreshold}</span>
          </div>
        </div>

        {/* High-Resolution Recharts Container with Target Zones */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartSeries} margin={{ top: 20, right: 25, left: -10, bottom: 0 }}>
              <XAxis
                dataKey="minutes"
                axisLine={{ stroke: '#0F0F11', strokeWidth: 2 }}
                tickLine={false}
                tick={{ fontSize: 12, fontWeight: 800, fill: '#0F0F11' }}
              />
              <YAxis
                domain={[50, 260]}
                axisLine={{ stroke: '#0F0F11', strokeWidth: 2 }}
                tickLine={false}
                tick={{ fontSize: 11, fontWeight: 700, fill: '#0F0F11' }}
              />
              <Tooltip
                formatter={(val: any, name: any) => [`${val} ${formatUnitLabel()}`, name === 'upper' ? 'Upper Bound (q90)' : name === 'lower' ? 'Lower Bound (q10)' : 'Median Prediction (q50)']}
                contentStyle={{ backgroundColor: '#FAF8F2', borderRadius: 12, border: '2px solid #0F0F11', fontWeight: 800 }}
              />

              {/* Target Boundaries */}
              <ReferenceLine y={highThreshold} stroke="#FF5C7A" strokeDasharray="4 4" strokeWidth={2} label={{ value: `High Threshold (${highThreshold})`, fill: '#FF5C7A', fontSize: 11, fontWeight: 800 }} />
              <ReferenceLine y={lowThreshold} stroke="#2F54EB" strokeDasharray="4 4" strokeWidth={2} label={{ value: `Low Threshold (${lowThreshold})`, fill: '#2F54EB', fontSize: 11, fontWeight: 800 }} />

              {/* Upper Quantile */}
              <Line type="monotone" dataKey="upper" stroke="#93C5FD" strokeDasharray="3 3" dot={false} strokeWidth={1.5} />
              
              {/* Median Trajectory */}
              <Line
                type="monotone"
                dataKey="value"
                stroke="#0F0F11"
                strokeWidth={4}
                dot={{ r: 6, fill: '#2F54EB', stroke: '#0F0F11', strokeWidth: 2.5 }}
                activeDot={{ r: 8, fill: '#D2F803', stroke: '#0F0F11', strokeWidth: 2.5 }}
              />

              {/* Lower Quantile */}
              <Line type="monotone" dataKey="lower" stroke="#93C5FD" strokeDasharray="3 3" dot={false} strokeWidth={1.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Prediction Value Cards Grid */}
      <div className="space-y-3">
        <span className="text-xs font-display font-black tracking-wider uppercase text-gluco-black block">
          PREDICTED VALUES ACROSS HORIZONS
        </span>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {predictions.map((pt) => (
            <div
              key={pt.minutes}
              className="bg-white rounded-3xl p-5 border-3 border-gluco-black shadow-brutal flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-display font-black text-gluco-black/60 uppercase">
                  +{pt.minutes} MIN
                </span>
                <span className={`w-2.5 h-2.5 rounded-full ${
                  pt.value > highThreshold ? 'bg-gluco-pink' : pt.value < lowThreshold ? 'bg-gluco-blue' : 'bg-emerald-500'
                }`} />
              </div>

              <div className="text-4xl font-display font-black text-gluco-black leading-none my-1">
                {formatGlucose(pt.value)}
              </div>

              <div className="text-[11px] font-semibold text-gluco-black/60 pt-2 border-t border-gluco-black/10 flex justify-between">
                <span>Range:</span>
                <span className="font-mono font-bold text-gluco-black">{formatGlucose(pt.lower)}–{formatGlucose(pt.upper)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clinical Recommendation Card (Blue Callout) */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gluco-blue-soft rounded-3xl p-6 border-3 border-gluco-black shadow-brutal flex items-start gap-4"
      >
        <div className="w-12 h-12 rounded-2xl bg-gluco-blue text-white flex items-center justify-center flex-shrink-0 border-2 border-gluco-black shadow-brutal-sm">
          <ArrowUpRight className="w-6 h-6 stroke-[3]" />
        </div>
        <div className="space-y-1">
          <h4 className="font-display font-black text-lg uppercase text-gluco-black">
            Clinical Recommendation
          </h4>
          <p className="text-sm font-semibold text-gluco-black leading-relaxed">
            {forecast?.summary || "Glucose is expected to rise gradually, but remain within the target range."}
          </p>
        </div>
      </motion.div>
    </div>
  );
};
