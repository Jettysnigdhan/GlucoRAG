import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, LogOut, Check, Sliders, Bell, Sparkles } from 'lucide-react';
import { StickerBadge } from '../components/StickerBadge';
import { useGluco } from '../store/GlucoContext';
import { useAuth } from '../store/AuthContext';
import { settingsApi } from '../api/services';
import { UserSettings } from '../types';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { unit, setUnit } = useGluco();
  const { logout } = useAuth();

  const [settings, setSettings] = useState<UserSettings>({
    unit: 'mg/dL',
    forecast_horizon: 60,
    target_low: 70,
    target_high: 180,
    high_alert_threshold: 180,
    low_alert_threshold: 70,
    sound_and_haptics: true,
    theme: 'light',
    language: 'English',
  });

  useEffect(() => {
    settingsApi.getSettings()
      .then(s => setSettings(s))
      .catch(() => {});
  }, []);

  const toggleSound = async () => {
    const newVal = !settings.sound_and_haptics;
    setSettings(prev => ({ ...prev, sound_and_haptics: newVal }));
    try {
      await settingsApi.updateSettings({ sound_and_haptics: newVal });
    } catch (e) {}
  };

  const handleUnitCycle = async () => {
    const nextUnit = unit === 'mg/dL' ? 'mmol/L' : 'mg/dL';
    setUnit(nextUnit);
    setSettings(prev => ({ ...prev, unit: nextUnit }));
  };

  const handleHorizonCycle = async () => {
    const nextH = settings.forecast_horizon === 60 ? 30 : settings.forecast_horizon === 30 ? 90 : 60;
    setSettings(prev => ({ ...prev, forecast_horizon: nextH }));
    try {
      await settingsApi.updateSettings({ forecast_horizon: nextH });
    } catch (e) {}
  };

  const handleThemeSelect = async (t: 'light' | 'dark' | 'colorful') => {
    setSettings(prev => ({ ...prev, theme: t }));
    try {
      await settingsApi.updateSettings({ theme: t });
    } catch (e) {}
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-display font-black tracking-tight text-gluco-black uppercase leading-none">
            APPLICATION SETTINGS
          </h1>
          <p className="text-sm font-medium text-gluco-black/70 mt-1">
            Clinical threshold configurations, telemetry intervals, and display units
          </p>
        </div>

        <StickerBadge
          text="GOOD DATA BRIGHTER DAYS"
          variant="lime"
          rotation="rotate-2"
          withSmile={true}
          className="text-xs px-3.5 py-2 font-black shadow-brutal-sm self-start sm:self-auto"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Settings Group */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border-3 border-gluco-black shadow-brutal space-y-4">
          <div className="divide-y-2 divide-gluco-black/10">
            {/* Units */}
            <div className="py-4 flex items-center justify-between">
              <div>
                <span className="font-display font-black text-lg uppercase text-gluco-black block">
                  Measurement Units
                </span>
                <span className="text-xs font-medium text-gluco-black/60">
                  Switch between standard mg/dL and international mmol/L
                </span>
              </div>
              <button
                onClick={handleUnitCycle}
                className="px-4 py-2 bg-gluco-lime text-gluco-black rounded-xl border-2 border-gluco-black font-mono font-bold text-sm shadow-brutal-sm hover:scale-105 transition-transform"
              >
                {unit}
              </button>
            </div>

            {/* Forecast Horizon */}
            <div className="py-4 flex items-center justify-between">
              <div>
                <span className="font-display font-black text-lg uppercase text-gluco-black block">
                  Default Forecast Horizon
                </span>
                <span className="text-xs font-medium text-gluco-black/60">
                  Select default forecasting lookahead window
                </span>
              </div>
              <button
                onClick={handleHorizonCycle}
                className="px-4 py-2 bg-[#FAF8F2] hover:bg-zinc-100 text-gluco-black rounded-xl border-2 border-gluco-black font-display font-bold text-xs uppercase shadow-brutal-sm"
              >
                {settings.forecast_horizon} Minutes
              </button>
            </div>

            {/* Sound & Haptics */}
            <div className="py-4 flex items-center justify-between">
              <div>
                <span className="font-display font-black text-lg uppercase text-gluco-black block">
                  Sound & Haptic Feedback
                </span>
                <span className="text-xs font-medium text-gluco-black/60">
                  Alert audio for urgent lows and rapid velocity spikes
                </span>
              </div>
              <button
                onClick={toggleSound}
                className={`w-14 h-8 rounded-full border-2 border-gluco-black transition-colors relative flex items-center p-1 ${
                  settings.sound_and_haptics ? 'bg-gluco-blue' : 'bg-zinc-300'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full bg-white border border-gluco-black shadow-sm transition-transform ${
                    settings.sound_and_haptics ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* App Theme */}
            <div className="py-4 space-y-2">
              <div>
                <span className="font-display font-black text-lg uppercase text-gluco-black block">
                  Application Theme
                </span>
                <span className="text-xs font-medium text-gluco-black/60">
                  Editorial brutalist color palette
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 bg-[#E9E4D6] p-1.5 rounded-2xl border-2 border-gluco-black max-w-sm">
                {(['light', 'dark', 'colorful'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => handleThemeSelect(t)}
                    className={`py-2 text-xs font-display font-black tracking-wider uppercase rounded-xl transition-all ${
                      settings.theme === t
                        ? 'bg-gluco-black text-white shadow-brutal-sm'
                        : 'text-gluco-black hover:bg-black/5'
                    }`}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Language */}
            <div className="py-4 flex items-center justify-between">
              <div>
                <span className="font-display font-black text-lg uppercase text-gluco-black block">
                  Display Language
                </span>
                <span className="text-xs font-medium text-gluco-black/60">
                  Primary application language
                </span>
              </div>
              <span className="px-3 py-1 bg-[#FAF8F2] rounded-lg border border-gluco-black font-semibold text-xs">
                {settings.language} (US)
              </span>
            </div>
          </div>
        </div>

        {/* Right Action & Session Card */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border-3 border-gluco-black shadow-brutal flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="text-xs font-display font-black uppercase tracking-wider text-gluco-black block">
              Session Management
            </span>

            <div className="p-4 bg-[#FAF8F2] rounded-2xl border-2 border-gluco-black space-y-1">
              <div className="text-xs font-display font-black uppercase text-gluco-black">
                Active Session: Alex
              </div>
              <div className="text-[11px] font-semibold text-gluco-black/60">
                alex@gluco.health • Type 1 Profile
              </div>
            </div>

            <button
              onClick={() => alert(`Clinical Boundaries:\nTarget Low: ${settings.target_low} mg/dL\nTarget High: ${settings.target_high} mg/dL`)}
              className="w-full py-3 bg-[#FAF8F2] hover:bg-zinc-100 rounded-2xl border-2 border-gluco-black font-display font-bold text-xs uppercase tracking-wider text-left px-4 flex items-center justify-between"
            >
              <span>View Target Ranges</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleLogout}
            className="w-full py-3.5 bg-red-50 hover:bg-red-100 text-gluco-pink rounded-2xl border-2 border-red-400 font-display font-black text-sm uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out of Gluco</span>
          </button>
        </div>
      </div>
    </div>
  );
};
