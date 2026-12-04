import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Smile, X } from 'lucide-react';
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
    theme: (localStorage.getItem('gluco_theme') as 'light' | 'dark' | 'colorful') || 'light',
    language: 'English',
  });

  const [isThresholdsOpen, setIsThresholdsOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    localStorage.setItem('gluco_theme', settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    settingsApi
      .getSettings()
      .then((s) => setSettings(s))
      .catch(() => {});
  }, []);

  const toggleSound = async () => {
    const newVal = !settings.sound_and_haptics;
    setSettings((prev) => ({ ...prev, sound_and_haptics: newVal }));
    try {
      await settingsApi.updateSettings({ sound_and_haptics: newVal });
    } catch (e) {}
  };

  const handleUnitCycle = () => {
    const nextUnit = unit === 'mg/dL' ? 'mmol/L' : 'mg/dL';
    setUnit(nextUnit);
    setSettings((prev) => ({ ...prev, unit: nextUnit }));
  };

  const handleHorizonCycle = async () => {
    const nextH = settings.forecast_horizon === 60 ? 30 : settings.forecast_horizon === 30 ? 90 : 60;
    setSettings((prev) => ({ ...prev, forecast_horizon: nextH }));
    try {
      await settingsApi.updateSettings({ forecast_horizon: nextH });
    } catch (e) {}
  };

  const handleThemeSelect = async (t: 'light' | 'dark' | 'colorful') => {
    setSettings((prev) => ({ ...prev, theme: t }));
    try {
      await settingsApi.updateSettings({ theme: t });
    } catch (e) {}
  };

  const handleLanguageCycle = async () => {
    const langs = ['English', 'Spanish', 'French'];
    const idx = langs.indexOf(settings.language);
    const nextLang = langs[(idx + 1) % langs.length];
    setSettings((prev) => ({ ...prev, language: nextLang }));
    try {
      await settingsApi.updateSettings({ language: nextLang });
    } catch (e) {}
  };

  const handleSaveThresholds = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await settingsApi.updateSettings({
        target_low: settings.target_low,
        target_high: settings.target_high,
        low_alert_threshold: settings.low_alert_threshold,
        high_alert_threshold: settings.high_alert_threshold,
      });
    } catch (err) {}
    setIsThresholdsOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/splash');
  };

  return (
    <div className="space-y-5 relative pb-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl sm:text-5xl font-display tracking-tight text-gluco-black uppercase leading-none">
          SETTINGS
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Settings List */}
        <div className="lg:col-span-8 bg-[#FAF8F2] rounded-3xl px-5 py-2 border-2 border-gluco-black divide-y divide-gluco-black/15">
          {/* Units */}
          <button
            onClick={handleUnitCycle}
            className="w-full py-4 flex items-center justify-between text-left hover:opacity-80"
          >
            <span className="font-body font-semibold text-sm sm:text-base text-gluco-black">
              Units
            </span>
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gluco-black/65">
              <span>{unit}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>

          {/* Forecast Horizon */}
          <button
            onClick={handleHorizonCycle}
            className="w-full py-4 flex items-center justify-between text-left hover:opacity-80"
          >
            <span className="font-body font-semibold text-sm sm:text-base text-gluco-black">
              Forecast Horizon
            </span>
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gluco-black/65">
              <span>{settings.forecast_horizon} minutes</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>

          {/* Alert Thresholds */}
          <button
            onClick={() => setIsThresholdsOpen(true)}
            className="w-full py-4 flex items-center justify-between text-left hover:opacity-80"
          >
            <span className="font-body font-semibold text-sm sm:text-base text-gluco-black">
              Alert Thresholds
            </span>
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gluco-black/65">
              <span>
                {settings.low_alert_threshold}–{settings.high_alert_threshold}
              </span>
              <ChevronRight className="w-4 h-4 text-gluco-black/65" />
            </div>
          </button>

          {/* Sound & Haptics */}
          <div className="py-4 flex items-center justify-between">
            <span className="font-body font-semibold text-sm sm:text-base text-gluco-black">
              Sound & Haptics
            </span>
            <button
              onClick={toggleSound}
              aria-label="Toggle Sound and Haptics"
              className={`w-12 h-7 rounded-full border-2 border-gluco-black transition-colors relative flex items-center p-0.5 ${
                settings.sound_and_haptics ? 'bg-gluco-blue' : 'bg-zinc-300'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white border border-gluco-black transition-transform ${
                  settings.sound_and_haptics ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* App Theme */}
          <div className="py-4 space-y-2.5">
            <span className="font-body font-semibold text-sm sm:text-base text-gluco-black block">
              App Theme
            </span>
            <div className="grid grid-cols-3 bg-white p-1 rounded-2xl border-2 border-gluco-black max-w-sm">
              {(['light', 'dark', 'colorful'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => handleThemeSelect(t)}
                  className={`py-1.5 text-xs font-bold rounded-xl transition-colors ${
                    settings.theme === t
                      ? 'bg-gluco-black text-white'
                      : 'text-gluco-black hover:bg-black/5'
                  }`}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Language */}
          <button
            onClick={handleLanguageCycle}
            className="w-full py-4 flex items-center justify-between text-left hover:opacity-80"
          >
            <span className="font-body font-semibold text-sm sm:text-base text-gluco-black">
              Language
            </span>
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gluco-black/65">
              <span>{settings.language}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>

          {/* Help & Support */}
          <button
            onClick={() => navigate('/learn')}
            className="w-full py-4 flex items-center justify-between text-left hover:opacity-80"
          >
            <span className="font-body font-semibold text-sm sm:text-base text-gluco-black">
              Help & Support
            </span>
            <ChevronRight className="w-4 h-4 text-gluco-black/65" />
          </button>

          {/* Log Out */}
          <button
            onClick={handleLogout}
            className="w-full py-4 text-left font-body font-bold text-sm sm:text-base text-gluco-pink hover:opacity-80"
          >
            Log Out
          </button>
        </div>

        {/* Right Sticker & Account Card */}
        <div className="lg:col-span-4 flex flex-col justify-between items-end lg:items-stretch gap-6">
          <div className="hidden lg:block bg-[#FAF8F2] rounded-3xl p-5 border-2 border-gluco-black space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-gluco-black/60">
              Active Account
            </div>
            <div className="font-body font-extrabold text-base text-gluco-black">
              Alex • Type 1 Profile
            </div>
            <div className="text-xs font-medium text-gluco-black/65">
              alex@gluco.health
            </div>
          </div>

          {/* Tilted Lime Sticker matching reference */}
          <div className="flex items-start justify-end pt-2 pr-2">
            <div className="relative inline-block">
              <div className="bg-gluco-lime text-gluco-black border-2 border-gluco-black px-4 py-2.5 -rotate-6 font-display text-sm sm:text-base uppercase leading-[1.05] tracking-wide select-none">
                GOOD<br />
                DATA<br />
                BRIGHTER<br />
                DAYS
              </div>
              <div className="absolute -top-3 -right-3 w-7 h-7 rounded-full bg-gluco-lime border-2 border-gluco-black flex items-center justify-center">
                <Smile className="w-4 h-4 text-gluco-black stroke-[2.2]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alert Thresholds Modal */}
      {isThresholdsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-[#FAF8F2] w-full max-w-sm rounded-3xl border-2 border-gluco-black p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-gluco-black/15 pb-2">
              <h3 className="font-display text-2xl uppercase tracking-wide text-gluco-black">
                Alert Thresholds
              </h3>
              <button
                onClick={() => setIsThresholdsOpen(false)}
                className="w-8 h-8 rounded-full bg-white border-2 border-gluco-black flex items-center justify-center hover:bg-zinc-100"
              >
                <X className="w-4 h-4 stroke-[2.8]" />
              </button>
            </div>

            <form onSubmit={handleSaveThresholds} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider block mb-1">
                    Low Alert (mg/dL)
                  </label>
                  <input
                    type="number"
                    value={settings.low_alert_threshold}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, low_alert_threshold: Number(e.target.value) || 70 }))
                    }
                    className="w-full p-2.5 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider block mb-1">
                    High Alert (mg/dL)
                  </label>
                  <input
                    type="number"
                    value={settings.high_alert_threshold}
                    onChange={(e) =>
                      setSettings((prev) => ({ ...prev, high_alert_threshold: Number(e.target.value) || 180 }))
                    }
                    className="w-full p-2.5 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gluco-black text-white py-3 rounded-2xl border-2 border-gluco-black font-display text-lg uppercase tracking-wider hover:bg-zinc-800 transition-colors"
              >
                Save Thresholds
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
