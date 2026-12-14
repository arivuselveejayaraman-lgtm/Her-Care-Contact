import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  BookOpen,
  MessageSquareHeart,
  Landmark,
  MapPin,
  CalendarHeart,
  FileSpreadsheet,
  Database,
  Settings,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { HEALTH_TOPICS } from '../data/verifiedData';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const location = useLocation();
  const isTopicsActive = location.pathname.startsWith('/topics');
  const [topicsOpen, setTopicsOpen] = useState(isTopicsActive);

  const navItems = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/insights', label: "Women's Health Insights", icon: BarChart3 },
  ];

  const bottomNavItems = [
    { to: '/assistant', label: 'AI Health Assistant', icon: MessageSquareHeart },
    { to: '/schemes', label: 'Government Schemes', icon: Landmark },
    { to: '/facilities', label: 'Find Healthcare Facilities', icon: MapPin },
    { to: '/reminders', label: 'Preventive Care & Reminders', icon: CalendarHeart },
    { to: '/reports', label: 'Reports & Analytics', icon: FileSpreadsheet },
    { to: '/knowledge-base', label: 'Knowledge Base', icon: Database },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const linkClass = (isActive: boolean) =>
    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all ${
      isActive
        ? 'bg-[#DDF3EA] text-[#073B45] font-semibold shadow-sm'
        : 'text-teal-50/85 hover:bg-white/10 hover:text-white'
    }`;

  const content = (
    <div className="relative flex h-full flex-col bg-[#073B45] text-white select-none">
      {/* Header / Brand */}
      <div className="flex items-center justify-between px-4 pt-5 pb-4 border-b border-white/10">
        <BrandLogo collapsed={collapsed} showTagline={!collapsed} />
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg text-teal-100 hover:bg-white/10 hover:text-white"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg text-teal-100 hover:bg-white/10"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onCloseMobile}
              className={({ isActive }) => linkClass(isActive)}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}

        {/* Health Topics Accordion */}
        <div>
          <div className="flex items-center">
            <NavLink
              to="/topics"
              onClick={() => {
                setTopicsOpen(true);
                onCloseMobile();
              }}
              className={({ isActive }) => `flex-1 ${linkClass(isActive || isTopicsActive)}`}
              title={collapsed ? 'Health Topics' : undefined}
            >
              <BookOpen className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span className="flex-1 truncate">Health Topics</span>}
            </NavLink>
            {!collapsed && (
              <button
                type="button"
                onClick={() => setTopicsOpen((o) => !o)}
                className="ml-1 rounded-lg p-1.5 text-teal-100/80 hover:bg-white/10 hover:text-white"
                aria-label="Toggle Health Topics submenu"
              >
                {topicsOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
            )}
          </div>

          {!collapsed && topicsOpen && (
            <div className="mt-1 ml-4 space-y-0.5 border-l border-white/15 pl-3">
              {HEALTH_TOPICS.map((topic) => (
                <NavLink
                  key={topic.slug}
                  to={`/topics/${topic.slug}`}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `block rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors ${
                      isActive
                        ? 'bg-white/15 text-[#F7D8E6] font-semibold'
                        : 'text-teal-100/75 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {topic.category}
                </NavLink>
              ))}
            </div>
          )}
        </div>

        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              className={({ isActive }) => linkClass(isActive)}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Subtle botanical/wellness footer motif */}
      {!collapsed && (
        <div className="px-4 pb-4 pt-2 border-t border-white/10">
          <div className="rounded-xl bg-white/5 p-3 text-[11px] text-teal-100/80">
            <div className="font-semibold text-[#DDF3EA]">Tamil Nadu Intelligence</div>
            <div className="mt-0.5">Grounded in NFHS-5, NFHS-6 &amp; MoHFW guidelines.</div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop fixed collapsible sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[260px]'
        }`}
      >
        <div className={`fixed top-0 left-0 bottom-0 z-30 ${collapsed ? 'w-[76px]' : 'w-[260px]'} transition-all duration-200`}>
          {content}
        </div>
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={onCloseMobile} />
          <div className="relative z-10 w-[270px] max-w-[85vw] h-full shadow-2xl">{content}</div>
        </div>
      )}
    </>
  );
};
