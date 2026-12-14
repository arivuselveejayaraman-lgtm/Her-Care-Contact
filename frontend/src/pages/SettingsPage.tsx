import React, { useState } from 'react';
import { Check, Settings as SettingsIcon, Shield, User as UserIcon } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { DISTRICTS } from '../data/verifiedData';
import { UserRole } from '../types';

export const SettingsPage: React.FC = () => {
  const { user, language, setLanguage, updateUserProfile } = useAuth();
  const [username, setUsername] = useState(user?.username || 'Arivuselvee');
  const [district, setDistrict] = useState(user?.district || 'Chennai');
  const [role, setRole] = useState<UserRole>(user?.role || 'healthcare_worker');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ username, district, role });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <Layout>
      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <div className="flex items-center gap-2">
          <SettingsIcon className="h-5 w-5 text-[#073B45]" />
          <h2 className="text-xl font-extrabold text-[#172554]">Account &amp; Platform Settings</h2>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Manage your profile, Tamil Nadu home district, role perspective, and language preferences.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-[#172554]">
            <UserIcon className="h-4 w-4 text-[#073B45]" />
            Profile Configuration
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Display Name</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Primary District (Tamil Nadu)</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            >
              {DISTRICTS.map((d) => (
                <option key={d.id} value={d.name}>{d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Platform Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            >
              <option value="citizen">Citizen / Women&apos;s Health User</option>
              <option value="healthcare_worker">Healthcare Awareness Professional</option>
              <option value="researcher">Public Health Researcher</option>
              <option value="admin">Knowledge Base Administrator</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Language</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                  language === 'en' ? 'bg-[#073B45] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                English (Active Default)
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ta')}
                className={`rounded-xl px-4 py-2 text-xs font-semibold ${
                  language === 'ta' ? 'bg-[#073B45] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                தமிழ் (Bilingual Preview)
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#073B45] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0C5260]"
          >
            {saved ? <Check className="h-4 w-4" /> : null}
            {saved ? 'Settings Saved' : 'Save Preferences'}
          </button>
        </form>

        <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#172554]">
            <Shield className="h-4 w-4 text-[#073B45]" />
            Architecture &amp; Future Mobile Readiness
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            HER-CARE CONNECT separates UI presentation from backend REST endpoints (<code className="bg-slate-100 px-1 rounded">/api/*</code>), allowing the same FastAPI + LangGraph + ChromaDB + MCP backend to power future React Native + Expo Android &amp; iOS apps.
          </p>
          <div className="rounded-xl bg-[#EFFAF5] p-3.5 text-xs text-[#073B45]">
            <strong>Privacy Guarantee:</strong> No personal medical records are stored in browser localStorage, and API credentials remain strictly server-side in backend environment variables.
          </div>
        </div>
      </div>
    </Layout>
  );
};
