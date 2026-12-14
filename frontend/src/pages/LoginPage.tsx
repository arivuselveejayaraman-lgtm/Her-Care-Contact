import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('arivuselvee@hercareconnect.org');
  const [password, setPassword] = useState('demo-pass-2026');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#073B45] via-[#0B4F5C] to-[#172554] p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl space-y-6">
        <div className="rounded-2xl bg-[#073B45] p-4">
          <BrandLogo showTagline />
        </div>

        <div>
          <h1 className="text-xl font-extrabold text-[#172554]">Sign in to Dashboard</h1>
          <p className="mt-1 text-xs text-slate-600">
            Access Tamil Nadu women&apos;s health analytics, verified government schemes, and the grounded AI assistant.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-xs focus:border-[#073B45] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-xs focus:border-[#073B45] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#073B45] py-2.5 text-xs font-bold text-white hover:bg-[#0C5260] transition-colors"
          >
            {loading ? 'Signing in...' : 'Open Health Intelligence Dashboard'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="rounded-xl bg-[#EFFAF5] p-3 text-[11px] text-[#073B45] flex items-start gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
          <span>
            Prototype Demo Sign-In: Use pre-filled credentials (or enter any email containing &ldquo;admin&rdquo; / &ldquo;research&rdquo; to preview role views).
          </span>
        </div>
      </div>
    </div>
  );
};
