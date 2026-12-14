import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BookmarkCheck,
  CalendarHeart,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { HEALTH_TOPICS, INITIAL_REMINDERS } from '../data/verifiedData';
import { PreventiveReminder } from '../types';

export const PreventiveCarePage: React.FC = () => {
  const [reminders, setReminders] = useState<PreventiveReminder[]>(INITIAL_REMINDERS);
  const [savedSlugs, setSavedSlugs] = useState<string[]>(['anaemia', 'cervical-cancer', 'maternal-health']);
  const [consentGiven, setConsentGiven] = useState(true);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('2027-02-15');

  const toggleReminder = (id: string) => {
    if (!consentGiven) return;
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const addReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !consentGiven) return;
    setReminders((prev) => [
      {
        id: `rem-${Date.now()}`,
        title: newTitle.trim(),
        category: 'Personal Wellness Reminder',
        frequency: 'One-time awareness prompt',
        notes: 'User-configured educational reminder; consult a clinician for personalised schedules.',
        nextDate: newDate,
        enabled: true,
      },
      ...prev,
    ]);
    setNewTitle('');
  };

  const removeReminder = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  const toggleSaveTopic = (slug: string) => {
    setSavedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  return (
    <Layout>
      <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CalendarHeart className="h-5 w-5 text-[#073B45]" />
              <h2 className="text-xl font-extrabold text-[#172554]">
                Preventive Care &amp; Health Awareness Reminders
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              General preventive health education, saved topics, and optional self-managed awareness reminders.
            </p>
          </div>
          <div className="rounded-xl bg-[#DDF3EA]/70 px-3 py-2 text-[11px] font-semibold text-[#073B45] flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" />
            General guidance only — consult a clinician for personalised screening schedules
          </div>
        </div>

        {/* Privacy & Consent Control */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F5F0FE] p-4 ring-1 ring-violet-200/70">
          <div className="flex items-start gap-2.5">
            <Lock className="h-4 w-4 text-[#073B45] mt-0.5 shrink-0" />
            <div>
              <div className="text-xs font-bold text-[#172554]">
                User Consent &amp; Privacy Control
              </div>
              <p className="text-[11.5px] text-slate-600">
                Reminders are stored locally for your awareness only. You may pause notifications or revoke consent anytime.
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#073B45]">
            <input
              type="checkbox"
              checked={consentGiven}
              onChange={(e) => setConsentGiven(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#073B45] focus:ring-[#073B45]"
            />
            Allow Optional Awareness Reminders
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Reminders Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
            <h3 className="text-base font-bold text-[#172554] flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#073B45]" />
              My Optional Health Awareness Reminders
            </h3>

            <form onSubmit={addReminder} className="mt-3 flex flex-wrap gap-2">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                disabled={!consentGiven}
                placeholder="Add reminder (e.g., Ask PHC doctor about VIA screening)..."
                className="flex-1 min-w-[200px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs disabled:opacity-50"
              />
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                disabled={!consentGiven}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!consentGiven || !newTitle.trim()}
                className="inline-flex items-center gap-1 rounded-xl bg-[#073B45] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0C5260] disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>

            <div className="mt-4 space-y-2.5">
              {reminders.map((rem) => (
                <div
                  key={rem.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#172554]">{rem.title}</span>
                      <span className="rounded-full bg-[#E9DDFC] px-2 py-0.5 text-[10px] font-semibold text-[#073B45]">
                        {rem.category}
                      </span>
                    </div>
                    <p className="mt-1 text-[11.5px] text-slate-600">{rem.notes}</p>
                    <div className="mt-1.5 text-[10.5px] text-slate-500">
                      Next Prompt: <strong>{rem.nextDate}</strong> • {rem.frequency}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={!consentGiven}
                      onClick={() => toggleReminder(rem.id)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                        rem.enabled && consentGiven
                          ? 'bg-[#DDF3EA] text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {rem.enabled && consentGiven ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeReminder(rem.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Delete reminder"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Saved Educational Content */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200/70">
            <h3 className="text-base font-bold text-[#172554] flex items-center gap-2">
              <BookmarkCheck className="h-4 w-4 text-[#073B45]" />
              Saved Educational Topics ({savedSlugs.length})
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Bookmark awareness guides for quick access.
            </p>
            <div className="mt-3 space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {HEALTH_TOPICS.map((topic) => {
                const isSaved = savedSlugs.includes(topic.slug);
                return (
                  <div
                    key={topic.slug}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/topics/${topic.slug}`}
                        className="text-xs font-bold text-[#073B45] hover:underline block truncate"
                      >
                        {topic.title}
                      </Link>
                      <div className="text-[11px] text-slate-500 truncate">{topic.subtitle}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSaveTopic(topic.slug)}
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                        isSaved
                          ? 'bg-[#F7D8E6] text-[#831843]'
                          : 'bg-white text-slate-600 ring-1 ring-slate-200'
                      }`}
                    >
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
