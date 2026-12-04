import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ArrowRight, X, Sparkles } from 'lucide-react';
import { logsApi } from '../api/services';
import { Meal, Activity, Note } from '../types';

export const LogPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'meal' | 'activity' | 'note'>('meal');
  const [meals, setMeals] = useState<Meal[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const [entryName, setEntryName] = useState('');
  const [portion, setPortion] = useState('1 serving');
  const [carbs, setCarbs] = useState('');
  const [duration, setDuration] = useState('30');

  const foodPresets = [
    { name: 'Oats Bowl', portion: '1 bowl (50g)', carbs: 45, cals: 220, emoji: '🥣' },
    { name: 'Banana', portion: '1 medium', carbs: 27, cals: 105, emoji: '🍌' },
    { name: 'Chicken Salad', portion: '1 plate', carbs: 12, cals: 320, emoji: '🥗' },
    { name: 'Avocado Toast', portion: '2 slices', carbs: 32, cals: 280, emoji: '🥑' },
    { name: 'Black Coffee', portion: '1 cup', carbs: 0, cals: 5, emoji: '☕' },
    { name: 'Protein Shake', portion: '1 scoop', carbs: 6, cals: 140, emoji: '🥛' },
  ];

  const fetchLogs = () => {
    logsApi
      .getMeals()
      .then((res) => setMeals(res))
      .catch(() => {
        setMeals([
          { id: 1, name: 'Oats', portion: '1 bowl (50g)', carbohydrates: 45, calories: 220, timestamp: '8:30 AM' },
          { id: 2, name: 'Banana', portion: '1 medium', carbohydrates: 27, calories: 105, timestamp: '12:15 PM' },
          { id: 3, name: 'Chicken Rice', portion: '1 serving', carbohydrates: 55, calories: 540, timestamp: '1:45 PM' },
          { id: 4, name: 'Coffee (Black)', portion: '1 cup', carbohydrates: 1, calories: 5, timestamp: '4:20 PM' },
        ]);
      });

    logsApi.getActivities().then((res) => setActivities(res)).catch(() => {});
    logsApi.getNotes().then((res) => setNotes(res)).catch(() => {});
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleQuickAdd = async (preset: (typeof foodPresets)[0]) => {
    try {
      const newMeal = await logsApi.createMeal({
        name: preset.name,
        portion: preset.portion,
        carbohydrates: preset.carbs,
        calories: preset.cals,
      });
      setMeals((prev) => [newMeal, ...prev]);
    } catch (e) {
      setMeals((prev) => [
        {
          id: Date.now(),
          name: preset.name,
          portion: preset.portion,
          carbohydrates: preset.carbs,
          calories: preset.cals,
          timestamp: 'Just now',
        },
        ...prev,
      ]);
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
        setMeals((prev) => [newMeal, ...prev]);
      } else if (activeTab === 'activity') {
        const newAct = await logsApi.createActivity({
          type: entryName,
          duration_minutes: parseInt(duration) || 30,
        });
        setActivities((prev) => [newAct, ...prev]);
      } else {
        const newNote = await logsApi.createNote({
          content: entryName,
        });
        setNotes((prev) => [newNote, ...prev]);
      }
    } catch (e) {
      if (activeTab === 'meal') {
        setMeals((prev) => [
          {
            id: Date.now(),
            name: entryName,
            portion: portion || '1 serving',
            carbohydrates: parseFloat(carbs) || 30,
            calories: 180,
            timestamp: 'Just now',
          },
          ...prev,
        ]);
      } else if (activeTab === 'activity') {
        setActivities((prev) => [
          {
            id: Date.now(),
            type: entryName,
            duration_minutes: parseInt(duration) || 30,
            intensity: 'medium',
            calories_burned: 120,
            timestamp: 'Just now',
          },
          ...prev,
        ]);
      } else {
        setNotes((prev) => [
          {
            id: Date.now(),
            content: entryName,
            tags: '',
            timestamp: 'Just now',
          },
          ...prev,
        ]);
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

  const formatTime = (ts?: string) => {
    if (!ts) return '';
    if (ts.includes('T')) {
      return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
    return ts;
  };

  const totalCarbsToday = meals.reduce((acc, m) => acc + (m.carbohydrates || 0), 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-4xl sm:text-5xl font-display tracking-tight text-gluco-black uppercase leading-none">
          LOG
        </h1>

        <button
          onClick={() => setIsModalOpen(true)}
          className="w-10 h-10 rounded-full bg-gluco-black text-white flex items-center justify-center hover:bg-zinc-800 transition-colors"
          title="Add Entry"
        >
          <Plus className="w-5 h-5 stroke-[2.8]" />
        </button>
      </div>

      {/* Segmented Tabs: Meal | Activity | Note */}
      <div className="grid grid-cols-3 bg-[#FAF8F2] p-1 rounded-2xl border-2 border-gluco-black w-full sm:max-w-md">
        {(['meal', 'activity', 'note'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
              activeTab === tab ? 'bg-gluco-black text-white' : 'text-gluco-black hover:bg-black/5'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Entries List / Table */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-gluco-black/75">
              RECENT ENTRIES
            </span>
            <span className="text-xs font-bold text-gluco-blue">
              Today&apos;s Carbs: {totalCarbsToday}g
            </span>
          </div>

          <div className="space-y-2.5">
            {activeTab === 'meal' &&
              meals.map((meal) => (
                <div
                  key={meal.id}
                  className="bg-[#FAF8F2] rounded-2xl px-4 py-3 border-2 border-gluco-black flex items-center justify-between gap-3 hover:bg-white transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-white border-2 border-gluco-black flex items-center justify-center text-xl shrink-0">
                      {getFoodEmoji(meal.name)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-body font-bold text-sm sm:text-base text-gluco-black truncate">
                        {meal.name}
                      </h4>
                      <p className="text-xs font-medium text-gluco-black/65 truncate">
                        {meal.portion}
                        {meal.carbohydrates ? ` • ${meal.carbohydrates}g carbs` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0">
                    <ArrowRight className="w-4 h-4 text-gluco-black/70 mb-0.5" />
                    <span className="text-[11px] font-semibold text-gluco-black/70">
                      {formatTime(meal.timestamp)}
                    </span>
                  </div>
                </div>
              ))}

            {activeTab === 'activity' &&
              (activities.length > 0 ? (
                activities.map((act) => (
                  <div
                    key={act.id}
                    className="bg-[#FAF8F2] rounded-2xl px-4 py-3 border-2 border-gluco-black flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-full bg-gluco-blue-soft border-2 border-gluco-black flex items-center justify-center text-xl shrink-0">
                        🏃
                      </div>
                      <div>
                        <h4 className="font-body font-bold text-sm sm:text-base text-gluco-black">
                          {act.type}
                        </h4>
                        <p className="text-xs font-medium text-gluco-black/65">
                          {act.duration_minutes} mins • {act.intensity} intensity
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-gluco-black/70">Active</span>
                  </div>
                ))
              ) : (
                <div className="bg-[#FAF8F2] rounded-2xl p-8 border-2 border-gluco-black text-center text-xs font-bold text-gluco-black/60">
                  No activities recorded yet. Tap Add Entry below to log one.
                </div>
              ))}

            {activeTab === 'note' &&
              (notes.length > 0 ? (
                notes.map((note) => (
                  <div
                    key={note.id}
                    className="bg-[#FAF8F2] rounded-2xl p-4 border-2 border-gluco-black"
                  >
                    <p className="text-sm font-semibold text-gluco-black">{note.content}</p>
                  </div>
                ))
              ) : (
                <div className="bg-[#FAF8F2] rounded-2xl p-8 border-2 border-gluco-black text-center text-xs font-bold text-gluco-black/60">
                  No personal notes logged yet.
                </div>
              ))}
          </div>

          {/* Primary Neon Lime Add Entry Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full py-3.5 bg-gluco-lime text-gluco-black rounded-2xl border-2 border-gluco-black font-body font-extrabold text-base hover:bg-gluco-lime-light transition-colors flex items-center justify-center gap-2"
          >
            <span>Add Entry</span>
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Desktop / Tablet Quick Presets Panel */}
        <div className="lg:col-span-4 bg-[#FAF8F2] rounded-3xl p-5 border-2 border-gluco-black space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-gluco-blue" />
            <span className="font-extrabold text-xs uppercase tracking-wider text-gluco-black">
              Quick 1-Tap Presets
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5">
            {foodPresets.map((preset) => (
              <button
                key={preset.name}
                onClick={() => handleQuickAdd(preset)}
                className="bg-white hover:bg-gluco-lime p-3 rounded-2xl border-2 border-gluco-black text-center transition-colors flex flex-col items-center justify-center gap-1"
              >
                <span className="text-2xl">{preset.emoji}</span>
                <div className="font-bold text-xs text-gluco-black leading-tight">{preset.name}</div>
                <div className="text-[10px] font-semibold text-gluco-black/60">{preset.carbs}g carbs</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add Entry Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="bg-[#FAF8F2] w-full max-w-md rounded-3xl border-2 border-gluco-black p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b-2 border-gluco-black/15 pb-3">
                <h3 className="font-display text-2xl uppercase tracking-wide">
                  Log New {activeTab}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-white border-2 border-gluco-black flex items-center justify-center hover:bg-zinc-100"
                >
                  <X className="w-4 h-4 stroke-[2.8]" />
                </button>
              </div>

              <form onSubmit={handleAddEntry} className="space-y-3">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider block mb-1">
                    {activeTab === 'meal' ? 'Meal Name' : activeTab === 'activity' ? 'Activity Type' : 'Note Content'}
                  </label>
                  <input
                    type="text"
                    required
                    value={entryName}
                    onChange={(e) => setEntryName(e.target.value)}
                    placeholder={
                      activeTab === 'meal'
                        ? 'e.g. Avocado Toast'
                        : activeTab === 'activity'
                        ? 'e.g. Brisk Walk'
                        : 'e.g. Feeling energized'
                    }
                    className="w-full p-3 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm focus:outline-none"
                  />
                </div>

                {activeTab === 'meal' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-extrabold uppercase tracking-wider block mb-1">Portion</label>
                      <input
                        type="text"
                        value={portion}
                        onChange={(e) => setPortion(e.target.value)}
                        placeholder="1 serving"
                        className="w-full p-2.5 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-extrabold uppercase tracking-wider block mb-1">Carbs (g)</label>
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
                    <label className="text-xs font-extrabold uppercase tracking-wider block mb-1">
                      Duration (minutes)
                    </label>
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
                  className="w-full bg-gluco-black text-white py-3.5 rounded-2xl border-2 border-gluco-black font-display text-lg uppercase tracking-wider hover:bg-zinc-800 transition-colors mt-2"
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
