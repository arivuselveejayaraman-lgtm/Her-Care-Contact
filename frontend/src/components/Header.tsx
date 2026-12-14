import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Calendar,
  ChevronDown,
  LogOut,
  MapPin,
  Menu,
  ShieldCheck,
  User as UserIcon,
  Settings as SettingsIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  lastVerifiedDate: string;
  isLiveBackend: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  lastVerifiedDate,
  isLiveBackend,
}) => {
  const { user, language, setLanguage, logout } = useAuth();
  const navigate = useNavigate();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const formattedDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleLogout = () => {
    setProfileMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="space-y-4">
      {/* Top Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden mt-1 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#073B45] shadow-card ring-1 ring-slate-200/80"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#172554]">
                Welcome, {user?.username || 'Arivuselvee'}!
              </h1>
              <span className="hidden sm:inline-flex items-center rounded-full bg-[#F7D8E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#073B45]">
                {user?.role === 'admin'
                  ? 'Administrator'
                  : user?.role === 'researcher'
                  ? 'Researcher'
                  : 'Health Intelligence'}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-slate-600">
              Your Tamil Nadu Women&apos;s Health Intelligence Dashboard
            </p>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Current Date */}
          <div className="hidden md:flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-card ring-1 ring-slate-200/70">
            <Calendar className="h-4 w-4 text-[#073B45]" />
            <span>{formattedDate}</span>
          </div>

          {/* Tamil / English Language Switch */}
          <div
            className="flex items-center rounded-xl bg-white p-1 shadow-card ring-1 ring-slate-200/70"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLanguage('ta')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                language === 'ta'
                  ? 'bg-[#DDF3EA] text-[#073B45]'
                  : 'text-slate-600 hover:text-[#073B45]'
              }`}
              title="Tamil script mode (Bilingual preview)"
            >
              தமிழ்
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                language === 'en'
                  ? 'bg-[#073B45] text-white'
                  : 'text-slate-600 hover:text-[#073B45]'
              }`}
            >
              English
            </button>
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setProfileMenuOpen(false);
              }}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#073B45] shadow-card ring-1 ring-slate-200/70 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-slate-200 z-40">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#073B45]">
                    Platform Updates
                  </span>
                  <span className="text-[11px] text-slate-500">Verified Feed</span>
                </div>
                <div className="mt-2.5 space-y-2.5 text-xs">
                  <div className="rounded-xl bg-[#DDF3EA]/60 p-2.5">
                    <p className="font-semibold text-[#073B45]">NFHS-6 Tamil Nadu Summary Connected</p>
                    <p className="mt-0.5 text-slate-600">
                      State-level 2023–24 indicators loaded from official MoHFW PDF.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#E9DDFC]/60 p-2.5">
                    <p className="font-semibold text-[#073B45]">32 NFHS-5 Districts Active</p>
                    <p className="mt-0.5 text-slate-600">
                      6 newly carved TN districts marked as awaiting disaggregated data.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl bg-white pl-2 pr-3 py-1.5 shadow-card ring-1 ring-slate-200/70 hover:bg-slate-50"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#073B45] text-white">
                <UserIcon className="h-4 w-4" />
              </div>
              <span className="hidden sm:inline text-xs font-semibold text-[#172554]">
                {user?.username || 'Arivuselvee'}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white p-2 shadow-soft ring-1 ring-slate-200 z-40">
                <div className="px-3 py-2 border-b border-slate-100">
                  <div className="text-xs font-bold text-[#172554]">{user?.username}</div>
                  <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
                  <div className="mt-1 inline-block rounded-full bg-[#E9DDFC] px-2 py-0.5 text-[10px] font-semibold text-[#073B45]">
                    District: {user?.district || 'Chennai'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    navigate('/settings');
                  }}
                  className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <SettingsIcon className="h-4 w-4 text-[#073B45]" />
                  Profile &amp; Settings
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Location & Data Freshness Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#F7D8E6]/75 via-[#E9DDFC]/75 to-[#DDF3EA]/80 px-4 sm:px-6 py-3.5 shadow-card ring-1 ring-white/80">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-[#172554]">
              <MapPin className="h-4 w-4 text-[#073B45]" />
              <span>Tamil Nadu | Women&apos;s Health Overview</span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-semibold text-[#073B45] shadow-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Evidence-Informed Insights
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
            <span className="rounded-full bg-white/85 px-3 py-1 font-medium">
              Last Verified Update: <strong className="text-[#073B45]">{lastVerifiedDate}</strong>
            </span>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                isLiveBackend
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100/90 text-amber-900'
              }`}
            >
              {isLiveBackend ? 'Live FastAPI Connected' : 'DEMO / Local Verified Dataset Mode'}
            </span>
          </div>
        </div>
        {language === 'ta' && (
          <div className="mt-2 rounded-lg bg-white/75 px-3 py-1.5 text-[11.5px] text-[#073B45]">
            <strong>Tamil Mode Preview:</strong> Interface labels remain in English for this prototype release; the AI Assistant supports full Tamil (தமிழ்) and mixed Tamil-English queries.
          </div>
        )}
      </div>
    </header>
  );
};
