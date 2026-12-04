import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, X, Shield, Smartphone, Bell, Sliders, Info, Activity } from 'lucide-react';
import { BlueBlobCharacter } from '../components/Characters/BlueBlobCharacter';
import { userApi } from '../api/services';
import { Profile } from '../types';
import { useGluco } from '../store/GlucoContext';
import { DiabetesTypeCode } from './DiabetesTypeSelection';

const DIABETES_LABELS: Record<string, string> = {
  type_1: 'Type 1',
  'Type 1': 'Type 1',
  type_2: 'Type 2',
  'Type 2': 'Type 2',
  other: 'Other',
  unknown: 'Not sure',
};

const normalizeTypeCode = (val?: string): DiabetesTypeCode => {
  const low = (val || '').trim().toLowerCase().replace(/\s+/g, '_');
  if (low === 'type_1' || low === 'type1') return 'type_1';
  if (low === 'type_2' || low === 'type2') return 'type_2';
  if (low === 'other') return 'other';
  return 'unknown';
};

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
    avatar_type: 'blue_blob',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingDiabetes, setIsEditingDiabetes] = useState(false);
  const [diabetesTypeInput, setDiabetesTypeInput] = useState<DiabetesTypeCode>('type_1');
  const [nameInput, setNameInput] = useState('Alex');
  const [ageInput, setAgeInput] = useState('24');
  const [weightInput, setWeightInput] = useState('68');
  const [heightInput, setHeightInput] = useState('170');

  useEffect(() => {
    userApi
      .getProfile()
      .then((p) => {
        setProfile(p);
        setNameInput(p.name);
        setAgeInput(p.age.toString());
        setWeightInput(p.weight.toString());
        setHeightInput(p.height.toString());
        setDiabetesTypeInput(normalizeTypeCode(p.diabetes_type));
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
      setProfile((prev) => ({
        ...prev,
        name: nameInput,
        age: parseInt(ageInput) || 24,
        weight: parseFloat(weightInput) || 68,
        height: parseFloat(heightInput) || 170,
      }));
    }
    setIsEditing(false);
  };

  const handleSaveDiabetesType = async (newType: DiabetesTypeCode) => {
    setDiabetesTypeInput(newType);
    try {
      const res = await userApi.updateDiabetesType(newType);
      setProfile((prev) => ({ ...prev, diabetes_type: res.diabetes_type }));
      localStorage.setItem('gluco_diabetes_type', res.diabetes_type);
    } catch {
      setProfile((prev) => ({ ...prev, diabetes_type: newType }));
    }
    setIsEditingDiabetes(false);
  };

  const menuItems = [
    {
      label: 'Diabetes Information',
      badge: DIABETES_LABELS[profile.diabetes_type] || profile.diabetes_type,
      action: () => setIsEditingDiabetes(true),
      icon: Activity,
    },
    { label: 'Connected Devices', path: '/devices', icon: Smartphone },
    { label: 'Notification Settings', path: '/settings', icon: Bell },
    { label: 'Units', badge: unit, path: '/settings', icon: Sliders },
    {
      label: 'Data & Privacy',
      action: () =>
        alert(
          'GLUCO strictly safeguards health-related data. All readings, predictions, and logs are isolated to your authenticated account.'
        ),
      icon: Shield,
    },
    {
      label: 'About Gluco',
      action: () =>
        alert('GLUCO v1.0.0 — Intelligent Glucose Monitoring & Forecasting Platform.\nPredict today. Live brighter tomorrow.'),
      icon: Info,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-4xl sm:text-5xl font-display tracking-tight text-gluco-black uppercase leading-none">
          PROFILE
        </h1>

        <button
          onClick={() => setIsEditing(true)}
          className="text-sm font-bold text-gluco-black hover:text-gluco-blue transition-colors"
        >
          Edit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Avatar & 2x2 Stat Card */}
        <div className="lg:col-span-5 space-y-5">
          <div className="text-center space-y-3 py-2">
            <BlueBlobCharacter variant="avatar" className="mx-auto" />
            <div>
              <h2 className="text-2xl font-body font-extrabold text-gluco-black leading-tight">
                {profile.name}
              </h2>
              <p className="text-xs font-medium text-gluco-black/65 mt-0.5">
                {profile.bio}
              </p>
            </div>
          </div>

          <div className="bg-[#FAF8F2] rounded-3xl p-5 border-2 border-gluco-black grid grid-cols-2 gap-4">
            <div>
              <span className="text-[11px] font-semibold text-gluco-black/60 block">Age</span>
              <span className="text-xl font-body font-extrabold text-gluco-black">{profile.age}</span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-gluco-black/60 block">Type</span>
              <span className="text-xl font-body font-extrabold text-gluco-black">
                {DIABETES_LABELS[profile.diabetes_type] || profile.diabetes_type}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-gluco-black/60 block">Weight</span>
              <span className="text-xl font-body font-extrabold text-gluco-black">{profile.weight} kg</span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-gluco-black/60 block">Height</span>
              <span className="text-xl font-body font-extrabold text-gluco-black">{profile.height} cm</span>
            </div>
          </div>
        </div>

        {/* Right Menu Links */}
        <div className="lg:col-span-7 bg-[#FAF8F2] rounded-3xl px-5 py-2 border-2 border-gluco-black divide-y divide-gluco-black/15">
          {menuItems.map((item, idx) => (
            <button
              key={idx}
              onClick={() => (item.path ? navigate(item.path) : item.action && item.action())}
              className="w-full py-4 flex items-center justify-between text-left hover:opacity-80 transition-opacity"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white border border-gluco-black/30 flex items-center justify-center">
                  <item.icon className="w-4 h-4 text-gluco-black stroke-[2]" />
                </div>
                <span className="font-body font-semibold text-sm sm:text-base text-gluco-black">
                  {item.label}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {item.badge && (
                  <span className="text-xs font-semibold text-gluco-black/65">
                    {item.badge}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-gluco-black/65 stroke-[2.2]" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Diabetes Information Modal */}
      <AnimatePresence>
        {isEditingDiabetes && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="bg-[#FAF8F2] w-full max-w-sm rounded-3xl border-2 border-gluco-black p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-gluco-black/15 pb-2">
                <h3 className="font-display text-2xl uppercase tracking-wide">Diabetes Information</h3>
                <button
                  onClick={() => setIsEditingDiabetes(false)}
                  className="w-8 h-8 rounded-full bg-white border-2 border-gluco-black flex items-center justify-center hover:bg-zinc-100"
                >
                  <X className="w-4 h-4 stroke-[2.8]" />
                </button>
              </div>

              <div className="space-y-2.5">
                {(
                  [
                    { value: 'type_1', label: 'Type 1 Diabetes' },
                    { value: 'type_2', label: 'Type 2 Diabetes' },
                    { value: 'other', label: 'Other' },
                    { value: 'unknown', label: 'Not sure' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => handleSaveDiabetesType(opt.value)}
                    className={`w-full px-4 py-3 rounded-2xl border-2 border-gluco-black text-left font-bold text-sm flex items-center justify-between transition-colors ${
                      diabetesTypeInput === opt.value
                        ? 'bg-gluco-lime text-gluco-black'
                        : 'bg-white hover:bg-zinc-50'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="text-[10px] font-mono uppercase">{opt.value}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="bg-[#FAF8F2] w-full max-w-sm rounded-3xl border-2 border-gluco-black p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-gluco-black/15 pb-2">
                <h3 className="font-display text-2xl uppercase tracking-wide">Edit Profile</h3>
                <button
                  onClick={() => setIsEditing(false)}
                  className="w-8 h-8 rounded-full bg-white border-2 border-gluco-black flex items-center justify-center hover:bg-zinc-100"
                >
                  <X className="w-4 h-4 stroke-[2.8]" />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div>
                  <label className="text-xs font-extrabold uppercase tracking-wider block mb-1">Name</label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider block mb-1">Age</label>
                    <input
                      type="number"
                      value={ageInput}
                      onChange={(e) => setAgeInput(e.target.value)}
                      className="w-full p-2 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider block mb-1">Weight</label>
                    <input
                      type="number"
                      value={weightInput}
                      onChange={(e) => setWeightInput(e.target.value)}
                      className="w-full p-2 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider block mb-1">Height</label>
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
                  className="w-full bg-gluco-black text-white py-3 rounded-2xl border-2 border-gluco-black font-display text-lg uppercase tracking-wider hover:bg-zinc-800 transition-colors mt-2"
                >
                  Save Changes
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
