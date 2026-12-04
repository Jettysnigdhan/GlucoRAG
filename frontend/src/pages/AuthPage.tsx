import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { BlueBlobCharacter } from '../components/Characters/BlueBlobCharacter';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, register, isLoading } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('alex@gluco.health');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('Alex');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (isRegister) {
        await register(email, password, name);
      } else {
        await login(email, password);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-4">
      <div className="w-full max-w-md bg-[#FAF8F2] rounded-3xl border-2 border-gluco-black p-6 sm:p-8 space-y-5">
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="text-3xl font-display tracking-tight text-gluco-black uppercase"
          >
            GLUCO
          </button>
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-xs font-extrabold uppercase tracking-wider text-gluco-blue hover:underline"
          >
            {isRegister ? 'Already have an account?' : 'New to Gluco?'}
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex justify-center">
            <BlueBlobCharacter variant="avatar" />
          </div>

          <div className="text-center space-y-1">
            <h2 className="text-3xl font-display tracking-tight text-gluco-black uppercase">
              {isRegister ? 'Join GLUCO' : 'Welcome Back'}
            </h2>
            <p className="text-xs font-medium text-gluco-black/70">
              {isRegister ? 'Create your profile to start monitoring' : 'Sign in to access your continuous CGM stream'}
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-100 border-2 border-red-500 rounded-xl text-xs font-bold text-red-800">
              {error}
            </div>
          )}

          {/* Demo Credentials Helper Pill */}
          <div className="bg-white p-2.5 rounded-xl border-2 border-gluco-black/30 text-[11px] text-center font-medium">
            <span className="font-bold text-gluco-black">Quick Demo Login: </span>
            <span className="font-mono text-zinc-600">alex@gluco.health / password123</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {isRegister && (
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Full Name</label>
                <div className="relative flex items-center">
                  <User className="absolute left-3 w-4 h-4 text-gluco-black/50" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex"
                    className="w-full pl-9 pr-3 py-2.5 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-gluco-blue"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Email</label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3 w-4 h-4 text-gluco-black/50" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@gluco.health"
                  className="w-full pl-9 pr-3 py-2.5 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-gluco-blue"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider mb-1">Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3 w-4 h-4 text-gluco-black/50" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 bg-white rounded-xl border-2 border-gluco-black font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-gluco-blue"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 bg-gluco-black text-white py-3.5 rounded-2xl border-2 border-gluco-black font-display text-lg uppercase tracking-wider hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2"
            >
              <span>{isLoading ? 'Authenticating...' : isRegister ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight className="w-5 h-5 stroke-[2.5]" />
            </button>
          </form>
        </div>

        <div className="text-center text-[11px] text-gluco-black/60 font-medium">
          Secured with bcrypt password hashing and JWT access tokens.
        </div>
      </div>
    </div>
  );
};
