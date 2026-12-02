import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, X, Shield, Smartphone, Bell, Sliders, Info, Edit3 } from 'lucide-react';
import { BlueBlobCharacter } from '../components/Characters/BlueBlobCharacter';
import { userApi } from '../api/services';
import { Profile } from '../types';
import { useGluco } from '../store/GlucoContext';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { unit } = useGluco();
  const [profile, setProfile] = useState<Profile>({
    id: 1,
    user_id: 1,
    name: 'Alex',
    age: 24,
    weight: 68,
    height: 170,
    diabetes_type: 'Type 1',
    timezone: 'UTC',
    bio: 'Small Steps, Big Progress',
    avatar_type: 'blue_blob'
  });
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState('Alex');
  const [ageInput, setAgeInput] = useState('24');
  const [weightInput, setWeightInput] = useState('68');
  const [heightInput, setHeightInput] = useState('170');

  useEffect(() => {
    userApi.getProfile()
      .then(p => {
        setProfile(p);
        setNameInput(p.name);
        setAgeInput(p.age.toString());
        setWeightInput(p.weight.toString());
        setHeightInput(p.height.toString());
      })
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await userApi.updateProfile({
        name: nameInput,
        age: parseInt(ageInput) || 24,
        weight: parseFloat(weightInput) || 68,
        height: parseFloat(heightInput) || 170,
      });
      setProfile(updated);
    } catch (e) {
      setProfile(prev => ({
        ...prev,
        name: nameInput,
        age: parseInt(ageInput) || 24,
        weight: parseFloat(weightInput) || 68,
        height: parseFloat(heightInput) || 170,
      }));
    }
    setIsEditing(false);
  };

  const menuItems = [
    { label: 'Connected Devices', path: '/connect-cgm', icon: Smartphone, desc: 'Dexcom G7 Active' },
    { label: 'Notification Settings', path: '/settings', icon: Bell, desc: 'Audio & Haptics' },
    { label: 'Units Preference', badge: unit, path: '/settings', icon: Sliders, desc: 'Standard clinical metric' },
    { label: 'Data & Privacy', action: () => alert("GLUCO strictly safeguards health-related data. All readings, predictions, and logs are isolated to your authenticated account."), icon: Shield, desc: 'Protected health telemetry' },
    { label: 'About Gluco Platform', action: () => alert("GLUCO v1.0.0 — Intelligent Glucose Monitoring & Forecasting Platform.\nPredict today. Live brighter tomorrow."), icon: Info, desc: 'Version 1.0.0' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-display font-black tracking-tight text-gluco-black uppercase leading-none">
            USER PROFILE
          </h1>
          <p className="text-sm font-medium text-gluco-black/70 mt-1">
            Personal physiological metrics and connected hardware preferences
          </p>
        </div>

        <button
          onClick={() => setIsEditing(true)}
          className="px-5 py-2.5 bg-gluco-lime text-gluco-black rounded-2xl border-3 border-gluco-black font-display font-black text-sm uppercase tracking-wider shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Edit3 className="w-4 h-4 stroke-[3]" />
          <span>Edit Profile</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Avatar & Stat Grid Card */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-8 border-3 border-gluco-black shadow-brutal flex flex-col justify-between space-y-6 text-center">
          <div className="space-y-3">
            <BlueBlobCharacter variant="avatar" className="mx-auto" />
            <div>
              <h2 className="text-4xl font-display font-black tracking-tight text-gluco-black uppercase leading-none">
                {profile.name}
              </h2>
              <p className="text-xs font-bold text-gluco-black/60 mt-1">
                {profile.bio}
              </p>
            </div>
          </div>

          {/* 4 Stat Boxes */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t-2 border-gluco-black/10">
            <div className="p-3 bg-[#FAF8F2] rounded-2xl border-2 border-gluco-black text-left">
              <span className="text-[10px] font-bold text-gluco-black/60 uppercase block">Age</span>
              <span className="text-2xl font-display font-black text-gluco-black">{profile.age}</span>
            </div>
            <div className="p-3 bg-[#FAF8F2] rounded-2xl border-2 border-gluco-black text-left">
              <span className="text-[10px] font-bold text-gluco-black/60 uppercase block">Diabetes Type</span>
              <span className="text-2xl font-display font-black text-gluco-black">{profile.diabetes_type}</span>
            </div>
            <div className="p-3 bg-[#FAF8F2] rounded-2xl border-2 border-gluco-black text-left">
              <span className="text-[10px] font-bold text-gluco-black/60 uppercase block">Weight</span>
              <span className="text-2xl font-display font-black text-gluco-black">{profile.weight} kg</span>
            </div>
            <div className="p-3 bg-[#FAF8F2] rounded-2xl border-2 border-gluco-black text-left">
              <span className="text-[10px] font-bold text-gluco-black/60 uppercase block">Height</span>
              <span className="text-2xl font-display font-black text-gluco-black">{profile.height} cm</span>
            </div>
          </div>
        </div>

        {/* Right Menu Links */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border-3 border-gluco-black shadow-brutal space-y-3">
          <span className="text-xs font-display font-black uppercase tracking-wider text-gluco-black block mb-2">
            Hardware & Platform Controls
          </span>

          <div className="divide-y-2 divide-gluco-black/10">
            {menuItems.map((item, idx) => (
              <button
                key={idx}
                onClick={() => item.path ? navigate(item.path) : item.action && item.action()}
                className="w-full py-4 flex items-center justify-between text-left hover:translate-x-1 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#FAF8F2] border-2 border-gluco-black flex items-center justify-center group-hover:bg-gluco-lime transition-colors">
                    <item.icon className="w-5 h-5 text-gluco-black stroke-[2.2]" />
                  </div>
                  <div>
                    <div className="font-display font-black text-lg text-gluco-black uppercase tracking-wide">
                      {item.label}
                    </div>
                    <div className="text-xs font-medium text-gluco-black/60">
                      {item.desc}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {item.badge && (
                    <span className="text-xs font-mono font-bold bg-[#FAF8F2] px-2.5 py-1 rounded-lg border border-gluco-black">
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight className="w-5 h-5 text-gluco-black stroke-[2.5]" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#FAF8F2] w-full max-w-sm rounded-3xl border-3 border-gluco-black shadow-brutal-lg p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b-2 border-gluco-black pb-2">
                <h3 className="font-display font-black text-2xl uppercase tracking-wider">
                  Edit Profile
                </h3>
                <button
                  onClick={() => setIsEditing(false)}
                  className="w-8 h-8 rounded-full bg-white border-2 border-gluco-black flex items-center justify-center hover:bg-zinc-100"
                >
                  <X className="w-4 h-4 stroke-[3]" />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div>
                  <label className="text-xs font-display font-bold uppercase tracking-wider block mb-1">Name</label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-xs font-display font-bold uppercase tracking-wider block mb-1">Age</label>
                    <input
                      type="number"
                      value={ageInput}
                      onChange={(e) => setAgeInput(e.target.value)}
                      className="w-full p-2 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-display font-bold uppercase tracking-wider block mb-1">Weight (kg)</label>
                    <input
                      type="number"
                      value={weightInput}
                      onChange={(e) => setWeightInput(e.target.value)}
                      className="w-full p-2 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-display font-bold uppercase tracking-wider block mb-1">Height (cm)</label>
                    <input
                      type="number"
                      value={heightInput}
                      onChange={(e) => setHeightInput(e.target.value)}
                      className="w-full p-2 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gluco-black text-white py-3 rounded-2xl border-2 border-gluco-black font-display font-black text-base uppercase tracking-wider shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 transition-all mt-2"
                >
                  Save Profile Changes
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
