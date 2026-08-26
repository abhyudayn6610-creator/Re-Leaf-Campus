import React from 'react';
import {
  LayoutDashboard,
  Share2,
  Recycle,
  BarChart3,
  User,
  TrendingUp,
  ShieldCheck,
  Receipt
} from 'lucide-react';

export type TabType =
  | 'home'
  | 'resources'
  | 'recycling'
  | 'green-bonds'
  | 'micro-insurance'
  | 'tax-rebates'
  | 'analytics'
  | 'profile';

interface BottomNavProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const navItems: { id: TabType; label: string; shortLabel: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', shortLabel: 'Home', icon: LayoutDashboard },
    { id: 'green-bonds', label: 'Green Bonds', shortLabel: 'Bonds', icon: TrendingUp },
    { id: 'micro-insurance', label: 'Micro-Insurance', shortLabel: 'Insurance', icon: ShieldCheck },
    { id: 'tax-rebates', label: 'Tax & Rebates', shortLabel: 'Rebates', icon: Receipt },
    { id: 'resources', label: 'Resources', shortLabel: 'Share', icon: Share2 },
    { id: 'recycling', label: 'RVM Station', shortLabel: 'Recycle', icon: Recycle },
    { id: 'analytics', label: 'Analytics', shortLabel: 'Analytics', icon: BarChart3 },
    { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200/90 shadow-2xl px-2 py-1.5 overflow-x-auto no-scrollbar">
      <div className="max-w-4xl mx-auto flex items-center justify-between sm:justify-around gap-1 min-w-[360px]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-tab-${item.id}`}
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center gap-0.5 py-1 px-1.5 sm:px-2.5 rounded-2xl transition-all relative flex-1 min-w-[48px] ${
                isActive
                  ? 'text-emerald-800 font-extrabold'
                  : 'text-slate-500 hover:text-emerald-700 font-medium'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-emerald-100 text-emerald-800 scale-105 shadow-sm'
                    : 'bg-transparent hover:bg-slate-100/60'
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="text-[10px] leading-tight tracking-tight whitespace-nowrap hidden sm:inline">
                {item.label}
              </span>
              <span className="text-[9px] leading-tight tracking-tight whitespace-nowrap sm:hidden">
                {item.shortLabel}
              </span>
              {isActive && (
                <span className="absolute -top-1 w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
