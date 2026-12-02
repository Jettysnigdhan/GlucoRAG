import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, TrendingUp, ClipboardList, BarChart2, User } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { id: 'home', label: 'Home', path: '/dashboard', icon: Home },
    { id: 'forecast', label: 'Forecast', path: '/forecast', icon: TrendingUp },
    { id: 'log', label: 'Log', path: '/log', icon: ClipboardList },
    { id: 'insights', label: 'Insights', path: '/insights', icon: BarChart2 },
    { id: 'me', label: 'Me', path: '/profile', icon: User },
  ];

  return (
    <nav className="w-full bg-[#121316] border-t-2 border-gluco-black px-2 py-2 flex items-center justify-around select-none z-40">
      {tabs.map((tab) => {
        const isActive = location.pathname.startsWith(tab.path);
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            onClick={() => navigate(tab.path)}
            className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-2xl transition-all duration-200 ${
              isActive
                ? 'bg-gluco-lime text-gluco-black font-bold scale-105 shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
            <span className={`text-[10px] uppercase font-display tracking-wider mt-0.5 ${isActive ? 'font-black' : 'font-medium'}`}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
