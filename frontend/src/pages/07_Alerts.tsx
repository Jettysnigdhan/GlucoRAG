import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, ArrowUpRight, ArrowDownLeft, ArrowDown, ArrowRight, Check, Plus, AlertCircle } from 'lucide-react';
import { alertsApi } from '../api/services';
import { Alert } from '../types';

export const AlertsPage: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'high' | 'low'>('all');
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    alertsApi.getAlerts(filter)
      .then(res => setAlerts(res))
      .catch(() => {
        setAlerts([
          {
            id: 1,
            type: 'predicted_high',
            title: 'Predicted High Glucose',
            message: 'Your glucose may reach 169 mg/dL in 60 minutes.',
            value: 128,
            predicted_value: 169,
            is_read: false,
            timestamp: 'Today, 9:41 AM'
          },
          {
            id: 2,
            type: 'back_in_range',
            title: 'Back in Range',
            message: 'Your glucose is within your target range.',
            value: 118,
            is_read: true,
            timestamp: 'Today, 7:12 AM'
          },
          {
            id: 3,
            type: 'low',
            title: 'Low Glucose Alert',
            message: 'Your glucose dropped below 70 mg/dL.',
            value: 68,
            is_read: true,
            timestamp: 'Yesterday, 11:03 PM'
          }
        ]);
      });
  }, [filter]);

  const markRead = async (id: number) => {
    try {
      await alertsApi.markAsRead(id);
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, is_read: true } : a));
    } catch (e) {
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, is_read: true } : a));
    }
  };

  const triggerTestAlert = () => {
    const testAlert: Alert = {
      id: Date.now(),
      type: 'predicted_high',
      title: 'Simulated High Forecast',
      message: 'Predictive algorithm projected rapid +35 mg/dL velocity.',
      value: 165,
      predicted_value: 195,
      is_read: false,
      timestamp: 'Just now'
    };
    setAlerts(prev => [testAlert, ...prev]);
  };

  const getCardStyle = (type: string) => {
    switch (type) {
      case 'predicted_high':
      case 'high':
        return {
          bg: 'bg-gluco-pink',
          text: 'text-white',
          iconBg: 'bg-white/20',
          icon: ArrowUpRight,
        };
      case 'back_in_range':
        return {
          bg: 'bg-gluco-lime',
          text: 'text-gluco-black',
          iconBg: 'bg-black/10',
          icon: ArrowDownLeft,
        };
      case 'low':
      case 'predicted_low':
      default:
        return {
          bg: 'bg-gluco-blue-soft',
          text: 'text-gluco-black',
          iconBg: 'bg-black/10',
          icon: ArrowDown,
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-display font-black tracking-tight text-gluco-black uppercase leading-none">
            SAFETY & ALERTS
          </h1>
          <p className="text-sm font-medium text-gluco-black/70 mt-1">
            Real-time threshold notifications and forward-looking predictions
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={triggerTestAlert}
            className="px-4 py-2 bg-gluco-yellow rounded-xl border-2 border-gluco-black font-display font-bold text-xs uppercase shadow-brutal-sm hover:translate-x-0.5 hover:translate-y-0.5 transition-all flex items-center gap-1.5"
          >
            <AlertCircle className="w-4 h-4" />
            <span>Simulate Alert</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {(['all', 'high', 'low'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-6 py-2 rounded-2xl border-2 border-gluco-black font-display font-black text-xs uppercase tracking-wider transition-all ${
              filter === tab
                ? 'bg-gluco-black text-white shadow-brutal-sm'
                : 'bg-white text-gluco-black hover:bg-zinc-50'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)} Alerts
          </button>
        ))}
      </div>

      {/* Alert Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {alerts.map((al, idx) => {
          const style = getCardStyle(al.type);
          const Icon = style.icon;

          return (
            <motion.div
              key={al.id || idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * idx }}
              className={`${style.bg} rounded-3xl p-6 border-3 border-gluco-black shadow-brutal flex flex-col justify-between relative overflow-hidden`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className={`w-10 h-10 rounded-xl border border-black/40 flex items-center justify-center flex-shrink-0 ${style.iconBg}`}>
                    <Icon className="w-5 h-5 stroke-[3]" />
                  </div>
                  {!al.is_read && (
                    <span className="px-2 py-0.5 bg-gluco-black text-white rounded text-[10px] font-display font-bold uppercase">
                      Unread
                    </span>
                  )}
                </div>

                <div>
                  <h3 className={`font-display font-black text-2xl tracking-wide uppercase leading-tight ${style.text}`}>
                    {al.title}
                  </h3>
                  <p className={`text-xs font-semibold mt-1 leading-snug ${style.text === 'text-white' ? 'text-white/90' : 'text-gluco-black/80'}`}>
                    {al.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between mt-6 pt-3 border-t border-black/20">
                <span className={`text-xs font-mono font-bold ${style.text === 'text-white' ? 'text-white/80' : 'text-gluco-black/70'}`}>
                  {typeof al.timestamp === 'string' && al.timestamp.includes('T')
                    ? new Date(al.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : al.timestamp}
                </span>

                <button
                  onClick={() => markRead(al.id)}
                  className="px-3 py-1.5 rounded-xl bg-white text-gluco-black border-2 border-gluco-black shadow-brutal-sm font-display font-black text-xs uppercase hover:bg-zinc-100 flex items-center gap-1"
                  title="Acknowledge alert"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>{al.is_read ? 'Read' : 'Acknowledge'}</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
