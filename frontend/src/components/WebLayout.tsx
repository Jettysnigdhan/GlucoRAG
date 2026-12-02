import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home, TrendingUp, ClipboardList, BarChart2, User, Bell, Settings,
  Radio, BookOpen, Bot, Shield, Smartphone, Menu, X, ArrowUpRight,
  RefreshCw, CheckCircle2, ChevronRight, Sparkles
} from 'lucide-react';
import { useGluco } from '../store/GlucoContext';
import { useAuth } from '../store/AuthContext';
import { BlueBlobCharacter } from './Characters/BlueBlobCharacter';

interface Props {
  children: React.ReactNode;
}

export const WebLayout: React.FC<Props> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentGlucose, formatGlucose, formatUnitLabel, unit, setUnit, trend, status, unreadAlertCount, deviceConnected } = useGluco();
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Dashboard', path: '/dashboard', icon: Home, badge: null },
    { label: 'Forecast', path: '/forecast', icon: TrendingUp, badge: '60m' },
    { label: 'Log & Meals', path: '/log', icon: ClipboardList, badge: null },
    { label: 'Insights', path: '/insights', icon: BarChart2, badge: null },
    { label: 'Alerts', path: '/alerts', icon: Bell, badge: unreadAlertCount > 0 ? `${unreadAlertCount}` : null },
    { label: 'AI Coach', path: '/coach', icon: Bot, badge: 'AI' },
    { label: 'Learn', path: '/learn', icon: BookOpen, badge: null },
    { label: 'Connect CGM', path: '/connect-cgm', icon: Radio, badge: deviceConnected ? 'Live' : 'Off' },
    { label: 'Profile', path: '/profile', icon: User, badge: null },
    { label: 'Settings', path: '/settings', icon: Settings, badge: null },
  ];

  return (
    <div className="min-h-screen bg-[#F5F2E8] text-gluco-black font-body flex flex-col antialiased">
      {/* Top Global Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F2]/95 backdrop-blur border-b-2 border-gluco-black shadow-brutal-sm px-4 lg:px-8 py-3 flex items-center justify-between">
        {/* Brand & Landing Link */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl border-2 border-gluco-black bg-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 group text-left"
          >
            <span className="text-3xl font-display font-black tracking-tight text-gluco-black uppercase leading-none group-hover:text-gluco-blue transition-colors">
              GLUCO<span className="text-sm font-bold align-top">®</span>
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 bg-gluco-lime text-[10px] font-display font-bold uppercase rounded-md border border-gluco-black -rotate-2">
              CGM Intelligence
            </span>
          </button>
        </div>

        {/* Live Glucose Ticker (Center Desktop) */}
        <div className="hidden md:flex items-center gap-3 px-4 py-1.5 bg-white rounded-2xl border-2 border-gluco-black shadow-brutal-sm">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] font-display font-black uppercase text-gluco-black/70">
              Live Sensor:
            </span>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-xl font-display font-black text-gluco-black leading-none">
              {formatGlucose(currentGlucose)}
            </span>
            <span className="text-[10px] font-bold text-gluco-black/60">
              {formatUnitLabel()}
            </span>
          </div>

          <div className={`px-2 py-0.5 rounded-md border border-gluco-black text-[10px] font-display font-black uppercase ${
            status === 'in_range' ? 'bg-gluco-lime text-gluco-black' : status === 'high' ? 'bg-gluco-pink text-white' : 'bg-gluco-blue-soft text-gluco-black'
          }`}>
            {trend.toUpperCase()}
          </div>
        </div>

        {/* Right Tools & Profile */}
        <div className="flex items-center gap-2.5">
          {/* Unit Switcher */}
          <button
            onClick={() => setUnit(unit === 'mg/dL' ? 'mmol/L' : 'mg/dL')}
            className="px-2.5 py-1 bg-white hover:bg-zinc-100 rounded-xl border-2 border-gluco-black shadow-brutal-sm text-xs font-mono font-bold transition-all"
            title="Switch glucose units"
          >
            {unit}
          </button>

          {/* Alerts Bell */}
          <button
            onClick={() => navigate('/alerts')}
            className="relative p-2 bg-white hover:bg-zinc-100 rounded-xl border-2 border-gluco-black shadow-brutal-sm transition-all"
            title="View Alerts"
          >
            <Bell className="w-4 h-4 text-gluco-black stroke-[2.2]" />
            {unreadAlertCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-gluco-pink text-white text-[9px] font-bold rounded-full border border-black flex items-center justify-center">
                {unreadAlertCount}
              </span>
            )}
          </button>

          {/* Landing Page Link */}
          <button
            onClick={() => navigate('/')}
            className="hidden sm:flex items-center gap-1 px-3 py-1.5 bg-[#FAF8F2] hover:bg-zinc-100 rounded-xl border-2 border-gluco-black text-xs font-display font-black uppercase tracking-wider"
          >
            <span>Landing</span>
          </button>

          {/* Profile Avatar Pill */}
          <button
            onClick={() => navigate('/profile')}
            className="flex items-center gap-2 pl-2 pr-3 py-1 bg-gluco-blue text-white rounded-xl border-2 border-gluco-black shadow-brutal-sm hover:scale-105 transition-transform"
          >
            <div className="w-5 h-5 rounded-md bg-white flex items-center justify-center text-gluco-black font-display font-black text-xs">
              A
            </div>
            <span className="font-display font-black text-xs uppercase tracking-wider hidden sm:inline">
              Alex
            </span>
          </button>
        </div>
      </header>

      {/* Main Body with Sidebar */}
      <div className="flex-1 flex max-w-[1520px] w-full mx-auto">
        {/* Left Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 p-5 space-y-2 border-r-2 border-gluco-black/10 select-none">
          <div className="text-[11px] font-display font-black uppercase tracking-widest text-gluco-black/50 px-3 pb-1">
            Navigation
          </div>

          {navLinks.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full px-3.5 py-2.5 rounded-2xl border-2 flex items-center justify-between text-left transition-all group ${
                  isActive
                    ? 'bg-gluco-lime border-gluco-black font-bold shadow-brutal-sm translate-x-1'
                    : 'border-transparent hover:border-gluco-black hover:bg-white text-gluco-black/80 hover:text-gluco-black'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.5] text-gluco-black' : 'stroke-2'}`} />
                  <span className="font-display font-black text-base uppercase tracking-wide">
                    {item.label}
                  </span>
                </div>

                {item.badge && (
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-display font-black uppercase border border-gluco-black ${
                    isActive ? 'bg-white text-gluco-black' : 'bg-gluco-yellow text-gluco-black'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Quick Mascot Card in Sidebar */}
          <div className="mt-auto pt-6">
            <div className="bg-white rounded-3xl p-4 border-2 border-gluco-black shadow-brutal-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-display font-black text-xs uppercase text-gluco-blue">
                  AI Predictor
                </span>
                <span className="text-[10px] font-bold text-zinc-500">TFT-Aligned</span>
              </div>
              <p className="text-xs font-semibold text-gluco-black/80 leading-snug">
                120-min lookback sequence with multi-horizon quantile intervals.
              </p>
              <button
                onClick={() => navigate('/forecast')}
                className="w-full py-1.5 bg-gluco-black text-white rounded-xl text-xs font-display font-black uppercase tracking-wider hover:bg-zinc-800 transition-colors"
              >
                View 60m Model
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Navigation Drawer Overlay */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex">
            <div className="w-72 bg-[#FAF8F2] border-r-3 border-gluco-black h-full p-5 space-y-2 overflow-y-auto animate-in slide-in-from-left">
              <div className="flex items-center justify-between pb-3 border-b-2 border-gluco-black">
                <span className="text-2xl font-display font-black uppercase">GLUCO MENU</span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-xl border-2 border-gluco-black bg-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="pt-2 space-y-1.5">
                {navLinks.map((item) => (
                  <button
                    key={item.path}
                    onClick={() => {
                      navigate(item.path);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-2xl border-2 flex items-center justify-between text-left ${
                      location.pathname === item.path
                        ? 'bg-gluco-lime border-gluco-black font-bold shadow-brutal-sm'
                        : 'border-gluco-black/20 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-4 h-4" />
                      <span className="font-display font-black text-base uppercase">{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] font-display font-bold px-1.5 py-0.5 bg-gluco-yellow rounded border border-black">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Primary Main Content Area */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
