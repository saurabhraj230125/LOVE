import React, { useEffect, useState } from 'react';
import { Flame, Settings, Sparkles, ShieldAlert, Clock, Zap } from 'lucide-react';
import { AppView, UserState } from '../types';
import { getCountdownToExam, getRankInfo } from '../lib/storage';

interface TopBarProps {
  userState: UserState;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenSettings: () => void;
  dueVaultCount: number;
  unresolvedMistakeCount: number;
  savedTestsCount: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  userState,
  activeView,
  onNavigate,
  onOpenSettings,
  dueVaultCount,
  unresolvedMistakeCount,
  savedTestsCount,
}) => {
  const [countdown, setCountdown] = useState(() => getCountdownToExam());
  const rank = getRankInfo(userState.xp);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getCountdownToExam());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const navItems: { id: AppView; label: string; badge?: number; badgeColor?: string }[] = [
    { id: 'dashboard', label: 'Cockpit' },
    { id: 'mixed-sprint', label: 'Mixed 10' },
    { id: 'chapter-sniper', label: 'Sniper' },
    { id: 'formula-arcade', label: 'Arcade' },
    { id: 'wrong-bank', label: 'Wrong Bank', badge: unresolvedMistakeCount, badgeColor: 'bg-rose-500' },
    { id: 'saved-tests', label: 'Saved Tests', badge: savedTestsCount, badgeColor: 'bg-cyan-600' },
    { id: 'revive-vault', label: 'Vault', badge: dueVaultCount, badgeColor: 'bg-amber-500' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#0B0F19]/92 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-3 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2.5 text-left group shrink-0 cursor-pointer"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
              <Zap className="h-5 w-5 text-slate-950 fill-slate-950" />
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="flex items-center gap-1.5 font-bold tracking-tight text-slate-100 text-[15px]">
                RecallForge <span className="text-cyan-400 font-mono text-xs px-1.5 py-0.5 rounded bg-cyan-950/70 border border-cyan-500/30">2027</span>
              </div>
              <div className="text-[11px] text-slate-400 font-medium">
                JEE Main Active-Recall CBT
              </div>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-900/70 p-1 rounded-xl border border-slate-800">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`relative px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 border border-transparent'
                  }`}
                >
                  {item.label}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ${item.badgeColor ?? 'bg-rose-500'}`}>
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right stats & Countdown */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Live Countdown to Jan 20, 2027 */}
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-950/30 px-2.5 py-1.5 text-amber-300">
              <Clock className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <div className="font-mono text-xs font-bold tracking-tight whitespace-nowrap">
                {countdown.isPast ? (
                  'EXAM LIVE'
                ) : (
                  <>
                    <span>{countdown.days}d</span>
                    <span className="text-amber-500/70 mx-0.5">:</span>
                    <span>{String(countdown.hours).padStart(2, '0')}h</span>
                    <span className="hidden md:inline text-amber-500/70 mx-0.5">:</span>
                    <span className="hidden md:inline">
                      {String(countdown.minutes).padStart(2, '0')}m
                    </span>
                    <span className="hidden xl:inline text-amber-500/70 mx-0.5">:</span>
                    <span className="hidden xl:inline">
                      {String(countdown.seconds).padStart(2, '0')}s
                    </span>
                  </>
                )}
              </div>
              <span className="hidden xl:inline text-[10px] uppercase tracking-wider text-amber-400/75 font-semibold">
                to Jan 20
              </span>
            </div>

            {/* Streak */}
            <div
              title="Daily Study Streak"
              className="hidden sm:flex items-center gap-1 rounded-lg border border-orange-500/25 bg-orange-950/25 px-2.5 py-1.5 text-orange-300 font-mono text-xs font-bold"
            >
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              {userState.streakDays}d
            </div>

            {/* XP & Rank */}
            <div
              title={`Rank: ${rank.title}`}
              className={`hidden md:flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold ${rank.badge}`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="font-mono">{userState.xp}</span>
              <span className="text-[10px] opacity-80 font-sans hidden xl:inline">
                XP
              </span>
            </div>

            {/* API Key indicator + Settings button */}
            <button
              onClick={onOpenSettings}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                userState.geminiApiKey
                  ? 'border-emerald-500/30 bg-emerald-950/25 text-emerald-300 hover:bg-emerald-950/40'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200'
              }`}
              title="Gemini API Settings & Backup"
            >
              <Settings className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {userState.geminiApiKey ? 'AI Ready' : 'API / Backup'}
              </span>
              {!userState.geminiApiKey && (
                <ShieldAlert className="h-3 w-3 text-amber-400 sm:hidden" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile scrollable nav */}
        <nav className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-2.5 pt-0.5 no-scrollbar">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 bg-slate-900/60 border border-slate-800'
                }`}
              >
                {item.label}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
