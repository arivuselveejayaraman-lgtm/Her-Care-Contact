import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface LayoutProps {
  children: React.ReactNode;
  lastVerifiedDate?: string;
  isLiveBackend?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  lastVerifiedDate = '14 Dec 2026',
  isLiveBackend = false,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#172554]">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6">
          <Header
            onOpenMobileMenu={() => setMobileOpen(true)}
            lastVerifiedDate={lastVerifiedDate}
            isLiveBackend={isLiveBackend}
          />
          <main className="space-y-6 pb-8">{children}</main>
        </div>
      </div>
    </div>
  );
};
