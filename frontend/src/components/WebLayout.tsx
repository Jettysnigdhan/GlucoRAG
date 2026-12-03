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
    <div className="min-h-screen bg-slate-50 text-slate-900 font-body flex flex-col antialiased">
      {/* Top Global Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm px-4 lg:px-8 py-3 flex items-center justify-between">
        {/* Brand & Landing Link */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl border border-slate-200 bg-white text-slate-700"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 group text-left"
          >
            <span className="text-2xl font-display font-extrabold tracking-tight text-slate-900 leading-none group-hover:text-teal-700 transition-colors">
              GLUCO
            </span>
            <span className="hidden sm:inline-block px-2.5 py-0.5 bg-teal-50 text-teal-700 text-[11px] font-semibold rounded-full border border-teal-200">
              Care Platform
            </span>
          </button>
        </div>

        {/* Live Glucose Ticker (Center Desktop) */}
        <div className="hidden md:flex items-center gap-3 px-4 py-1.5 bg-slate-50 rounded-full border border-slate-200">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-medium text-slate-500">
              Live Sensor
            </span>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-lg font-mono font-bold text-slate-900 leading-none">
              {formatGlucose(currentGlucose)}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {formatUnitLabel()}
            </span>
          </div>

          <div className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
            status === 'in_range'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : status === 'high'
              ? 'bg-amber-50 text-amber-700 border-amber-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
          }`}>
            {trend.replace('_', ' ')}
          </div>
        </div>

        {/* Right Tools & Profile */}
        <div className="flex items-center gap-2.5">
          {/* Unit Switcher */}
          <button
            onClick={() => setUnit(unit === 'mg/dL' ? 'mmol/L' : 'mg/dL')}
            className="px-3 py-1.5 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 text-xs font-mono font-semibold text-slate-700 transition-all"
            title="Switch glucose units"
          >
            {unit}
          </button>

          {/* Alerts Bell */}
          <button
            onClick={() => navigate('/alerts')}
            className="relative p-2 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 transition-all"
            title="View Alerts"
          >
            <Bell className="w-4 h-4 text-slate-700" />
            {unreadAlertCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadAlertCount}
              </span>
            )}
          </button>

          {/* Landing Page Link */}
          <button
            onClick={() => navigate('/')}
            className="hidden sm:flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
          >
            <span>Home</span>
          </button>

          {/* Profile Avatar Pill */}
          <button
            onClick={() => navigate('/profile')}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl transition-colors"
          >
            <div className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center text-white font-bold text-xs">
              {(user?.full_name?.[0] || 'A').toUpperCase()}
            </div>
            <span className="font-semibold text-xs hidden sm:inline">
              {user?.full_name?.split(' ')[0] || 'Alex'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Body with Sidebar */}
      <div className="flex-1 flex max-w-[1520px] w-full mx-auto">
        {/* Left Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-60 p-4 space-y-1 border-r border-slate-200 bg-white/60 select-none">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-3 pb-2">
            Care Menu
          </div>

          {navLinks.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-left transition-all ${
                  isActive
                    ? 'bg-teal-50 text-teal-800 font-semibold border border-teal-200'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-teal-700' : 'text-slate-400'}`} />
                  <span className="text-sm">{item.label}</span>
                </div>

                {item.badge && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    isActive ? 'bg-teal-700 text-white' : 'bg-slate-200 text-slate-700'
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
