import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ChevronRight, X, Coffee, Utensils, Apple, Check, Sparkles } from 'lucide-react';
import { logsApi } from '../api/services';
import { Meal, Activity, Note } from '../types';

export const LogPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'meal' | 'activity' | 'note'>('meal');
  const [meals, setMeals] = useState<Meal[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Form states
  const [entryName, setEntryName] = useState('');
  const [portion, setPortion] = useState('1 serving');
  const [carbs, setCarbs] = useState('');
  const [duration, setDuration] = useState('30');

  // Quick 1-click food presets
  const foodPresets = [
    { name: 'Oats Bowl', portion: '1 bowl (50g)', carbs: 45, cals: 220, emoji: '🥣' },
    { name: 'Banana', portion: '1 medium', carbs: 27, cals: 105, emoji: '🍌' },
    { name: 'Chicken Salad', portion: '1 plate', carbs: 12, cals: 320, emoji: '🥗' },
    { name: 'Avocado Toast', portion: '2 slices', carbs: 32, cals: 280, emoji: '🥑' },
    { name: 'Black Coffee', portion: '1 cup', carbs: 0, cals: 5, emoji: '☕' },
    { name: 'Protein Shake', portion: '1 scoop', carbs: 6, cals: 140, emoji: '🥛' },
  ];

  const fetchLogs = () => {
    logsApi.getMeals().then(res => setMeals(res)).catch(() => {
      setMeals([
        { id: 1, name: 'Oats', portion: '1 bowl (50g)', carbohydrates: 45, calories: 220, timestamp: '8:30 AM' },
        { id: 2, name: 'Banana', portion: '1 medium', carbohydrates: 27, calories: 105, timestamp: '12:15 PM' },
        { id: 3, name: 'Chicken Rice', portion: '1 serving', carbohydrates: 55, calories: 540, timestamp: '1:45 PM' },
        { id: 4, name: 'Coffee (Black)', portion: '1 cup', carbohydrates: 1, calories: 5, timestamp: '4:20 PM' },
      ]);
    });

    logsApi.getActivities().then(res => setActivities(res)).catch(() => {});
    logsApi.getNotes().then(res => setNotes(res)).catch(() => {});
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleQuickAdd = async (preset: typeof foodPresets[0]) => {
    try {
      const newMeal = await logsApi.createMeal({
        name: preset.name,
        portion: preset.portion,
        carbohydrates: preset.carbs,
        calories: preset.cals,
      });
      setMeals(prev => [newMeal, ...prev]);
    } catch (e) {
      setMeals(prev => [{
        id: Date.now(),
        name: preset.name,
        portion: preset.portion,
        carbohydrates: preset.carbs,
        calories: preset.cals,
        timestamp: 'Just now'
      }, ...prev]);
    }
  };

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryName) return;

    try {
      if (activeTab === 'meal') {
        const newMeal = await logsApi.createMeal({
          name: entryName,
          portion: portion || '1 serving',
          carbohydrates: parseFloat(carbs) || 0,
        });
        setMeals(prev => [newMeal, ...prev]);
      } else if (activeTab === 'activity') {
        const newAct = await logsApi.createActivity({
          type: entryName,
          duration_minutes: parseInt(duration) || 30,
        });
        setActivities(prev => [newAct, ...prev]);
      } else {
        const newNote = await logsApi.createNote({
          content: entryName,
        });
        setNotes(prev => [newNote, ...prev]);
      }
    } catch (e) {
      if (activeTab === 'meal') {
        setMeals(prev => [{
          id: Date.now(),
          name: entryName,
          portion: portion || '1 serving',
          carbohydrates: parseFloat(carbs) || 30,
          calories: 180,
          timestamp: 'Just now'
        }, ...prev]);
      }
    }

    setEntryName('');
    setCarbs('');
    setIsModalOpen(false);
  };

  const getFoodEmoji = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('oat')) return '🥣';
    if (n.includes('banana')) return '🍌';
    if (n.includes('chicken') || n.includes('rice')) return '🍛';
    if (n.includes('coffee')) return '☕';
    if (n.includes('apple')) return '🍎';
    if (n.includes('salad')) return '🥗';
    if (n.includes('toast')) return '🥑';
    return '🍽️';
  };

  const totalCarbsToday = meals.reduce((acc, m) => acc + (m.carbohydrates || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-display font-black tracking-tight text-gluco-black uppercase leading-none">
            LOG ENTRIES
          </h1>
          <p className="text-sm font-medium text-gluco-black/70 mt-1">
            Track meals, physical movement, and personal glucose notes
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-3 bg-gluco-lime text-gluco-black rounded-2xl border-3 border-gluco-black font-display font-black text-sm uppercase tracking-wider shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-5 h-5 stroke-[3]" />
          <span>Add New Log</span>
        </button>
      </div>

      {/* Quick 1-Click Food Presets Carousel / Grid */}
      <div className="bg-white rounded-3xl p-5 border-3 border-gluco-black shadow-brutal space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gluco-blue" />
            <span className="font-display font-black text-xs uppercase tracking-wider text-gluco-black">
              1-Click Nutritional Presets
            </span>
          </div>
          <span className="text-xs font-bold text-gluco-blue">Today's Carbs: {totalCarbsToday}g</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {foodPresets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => handleQuickAdd(preset)}
              className="bg-[#FAF8F2] hover:bg-gluco-lime p-3 rounded-2xl border-2 border-gluco-black shadow-brutal-sm text-center transition-all group flex flex-col items-center justify-between h-28"
            >
              <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">{preset.emoji}</span>
              <div>
                <div className="font-display font-black text-sm text-gluco-black uppercase leading-tight">
                  {preset.name}
                </div>
                <div className="text-[10px] font-bold text-gluco-black/60">
                  {preset.carbs}g carbs
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs & Timeline Entries */}
      <div className="bg-white rounded-3xl p-6 border-3 border-gluco-black shadow-brutal space-y-5">
        {/* Category Tabs: Meal, Activity, Note */}
        <div className="flex items-center gap-2 border-b-2 border-gluco-black/10 pb-4">
          {(['meal', 'activity', 'note'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-2xl border-2 border-gluco-black font-display font-black text-sm uppercase tracking-wider transition-all ${
                activeTab === tab
                  ? 'bg-gluco-black text-white shadow-brutal-sm'
                  : 'bg-[#FAF8F2] text-gluco-black hover:bg-zinc-100'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}s
            </button>
          ))}
        </div>

        {/* Entries List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeTab === 'meal' && (
            meals.map((meal) => (
              <div
                key={meal.id}
                className="bg-[#FAF8F2] rounded-2xl p-4 border-2 border-gluco-black shadow-brutal-sm flex items-center justify-between hover:translate-x-1 transition-transform"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-white border-2 border-gluco-black flex items-center justify-center text-2xl flex-shrink-0 shadow-inner">
                    {getFoodEmoji(meal.name)}
                  </div>
                  <div>
                    <h4 className="font-display font-black text-lg text-gluco-black tracking-wide uppercase leading-tight">
                      {meal.name}
                    </h4>
                    <p className="text-xs font-semibold text-gluco-black/60">
                      {meal.portion} {meal.carbohydrates ? `• ${meal.carbohydrates}g carbs` : ''}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-gluco-black">
                    {typeof meal.timestamp === 'string' && meal.timestamp.includes('T')
                      ? new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : meal.timestamp}
                  </span>
                </div>
              </div>
            ))
          )}

          {activeTab === 'activity' && (
            activities.length > 0 ? (
              activities.map((act) => (
                <div
                  key={act.id}
                  className="bg-[#FAF8F2] rounded-2xl p-4 border-2 border-gluco-black shadow-brutal-sm flex items-center justify-between"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-gluco-blue-light border-2 border-gluco-black flex items-center justify-center text-2xl flex-shrink-0">
                      🏃
                    </div>
                    <div>
                      <h4 className="font-display font-black text-lg text-gluco-black tracking-wide uppercase leading-tight">
                        {act.type}
                      </h4>
                      <p className="text-xs font-semibold text-gluco-black/60">
                        {act.duration_minutes} mins • {act.intensity} intensity
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-gluco-black">Active</span>
                </div>
              ))
            ) : (
              <div className="col-span-2 p-10 text-center text-xs font-bold text-zinc-500">
                No activities recorded yet. Click "Add New Log" above to record one.
              </div>
            )
          )}

          {activeTab === 'note' && (
            notes.length > 0 ? (
              notes.map((note) => (
                <div
                  key={note.id}
                  className="bg-[#FAF8F2] rounded-2xl p-4 border-2 border-gluco-black shadow-brutal-sm"
                >
                  <p className="text-sm font-semibold text-gluco-black">{note.content}</p>
                </div>
              ))
            ) : (
              <div className="col-span-2 p-10 text-center text-xs font-bold text-zinc-500">
                No personal notes logged yet.
              </div>
            )
          )}
        </div>
      </div>

      {/* Add Entry Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#FAF8F2] w-full max-w-md rounded-3xl border-3 border-gluco-black shadow-brutal-lg p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b-2 border-gluco-black pb-2">
                <h3 className="font-display font-black text-2xl uppercase tracking-wider">
                  Log New {activeTab}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-white border-2 border-gluco-black flex items-center justify-center hover:bg-zinc-100"
                >
                  <X className="w-4 h-4 stroke-[3]" />
                </button>
              </div>

              <form onSubmit={handleAddEntry} className="space-y-3">
                <div>
                  <label className="text-xs font-display font-bold uppercase tracking-wider block mb-1">
                    {activeTab === 'meal' ? 'Meal Name' : activeTab === 'activity' ? 'Activity Type' : 'Note Content'}
                  </label>
                  <input
                    type="text"
                    required
                    value={entryName}
                    onChange={(e) => setEntryName(e.target.value)}
                    placeholder={activeTab === 'meal' ? 'e.g. Avocado Toast' : activeTab === 'activity' ? 'e.g. Brisk Walk' : 'e.g. Feeling energised'}
                    className="w-full p-3 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm focus:outline-none"
                  />
                </div>

                {activeTab === 'meal' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-display font-bold uppercase tracking-wider block mb-1">Portion</label>
                      <input
                        type="text"
                        value={portion}
                        onChange={(e) => setPortion(e.target.value)}
                        placeholder="1 serving"
                        className="w-full p-2.5 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-display font-bold uppercase tracking-wider block mb-1">Carbs (g)</label>
                      <input
                        type="number"
                        value={carbs}
                        onChange={(e) => setCarbs(e.target.value)}
                        placeholder="35"
                        className="w-full p-2.5 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'activity' && (
                  <div>
                    <label className="text-xs font-display font-bold uppercase tracking-wider block mb-1">Duration (minutes)</label>
                    <input
                      type="number"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="30"
                      className="w-full p-2.5 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-gluco-black text-white py-3.5 rounded-2xl border-2 border-gluco-black font-display font-black text-base uppercase tracking-wider shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all mt-2"
                >
                  Save Entry
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
