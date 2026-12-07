import React, { useState } from 'react';
import {
  Bell,
  ChevronLeft,
  Compass,
  FileBarChart2,
  Hand,
  Home,
  LayoutGrid,
  Maximize2,
  Menu,
  Minimize2,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type {
  AppLanguage,
  AppNotification,
  AppTheme,
  ScreenId,
  UserProfile,
} from '../types/numerisync';
import type { UiStrings } from '../utils/i18n';
import { CosmicBackground } from './CosmicArtwork';

interface AppShellProps {
  screen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  onBack: () => void;
  title?: string;
  rightAction?: React.ReactNode;
  profile: UserProfile | null;
  theme: AppTheme;
  language: AppLanguage;
  onToggleLanguage: () => void;
  strings: UiStrings;
  notifications: AppNotification[];
  onMarkAllNotificationsRead: () => void;
  onSelectNotification: (notif: AppNotification) => void;
  children: React.ReactNode;
  bgVariant?: 'welcome' | 'mountains' | 'nebula';
  showBottomNav?: boolean;
  hideHeader?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({
  screen,
  onNavigate,
  onBack,
  title,
  rightAction,
  profile,
  theme,
  language,
  onToggleLanguage,
  strings,
  notifications,
  onMarkAllNotificationsRead,
  onSelectNotification,
  children,
  bgVariant = 'mountains',
  showBottomNav = false,
  hideHeader = false,
}) => {
  const [expandedDesktop, setExpandedDesktop] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const quickNavLinks: { id: ScreenId; label: string; desc: string; icon: React.ReactNode }[] = [
    { id: 'home', label: strings.homeTab, desc: strings.alignSubtitle, icon: <Home className="h-4 w-4" /> },
    { id: 'report', label: strings.numerologyReport, desc: `${strings.lifePathTab} · ${strings.expressionTab}`, icon: <FileBarChart2 className="h-4 w-4" /> },
    { id: 'detailed-report', label: strings.detailedReport, desc: strings.detailedReportSubtitle, icon: <FileBarChart2 className="h-4 w-4" /> },
    { id: 'palm', label: strings.palmReading, desc: strings.openCameraScan, icon: <Hand className="h-4 w-4" /> },
    { id: 'daily', label: strings.dailyInsights, desc: strings.dailyAlignmentsSubtitle, icon: <Sparkles className="h-4 w-4" /> },
    { id: 'compatibility', label: strings.compatibility, desc: strings.compatibilityScore, icon: <Compass className="h-4 w-4" /> },
    { id: 'personal-year', label: strings.personalYear, desc: strings.monthlyForecast, icon: <LayoutGrid className="h-4 w-4" /> },
    { id: 'ai-guide', label: `${strings.aiGuide} (Beta)`, desc: strings.aiWelcomeSuffix, icon: <Sparkles className="h-4 w-4" /> },
    { id: 'store', label: strings.storeTitle, desc: strings.comingSoon, icon: <ShoppingBag className="h-4 w-4" /> },
    { id: 'reports', label: strings.myReports, desc: strings.palmScanArchive, icon: <FileBarChart2 className="h-4 w-4" /> },
    { id: 'profile', label: strings.profile, desc: `${strings.language} · ${strings.appearance}`, icon: <User className="h-4 w-4" /> },
  ];

  const handleGo = (target: ScreenId) => {
    setMenuOpen(false);
    setNotifOpen(false);
    setMoreOpen(false);
    onNavigate(target);
  };

  return (
    <div
      data-theme={theme}
      className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#040309] sm:p-4"
    >
      {/* Ambient desktop outer glow */}
      <div
        className="pointer-events-none fixed inset-0 hidden sm:block"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(108, 62, 168, 0.16), transparent 45%), radial-gradient(circle at 80% 80%, rgba(224, 174, 98, 0.12), transparent 45%)',
        }}
      />

      {/* Discreet desktop layout toggle */}
      <button
        type="button"
        onClick={() => setExpandedDesktop((v) => !v)}
        className="fixed right-5 top-5 z-40 hidden items-center gap-1.5 rounded-full border border-[#e6b873]/25 bg-[#121022]/80 px-3 py-1.5 text-xs text-[#e6b873] backdrop-blur-md transition hover:border-[#e6b873]/60 sm:flex"
        title={expandedDesktop ? 'Switch to Mobile Device Frame' : 'Expand Workspace'}
      >
        {expandedDesktop ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
        <span>{expandedDesktop ? 'Phone View' : 'Expand View'}</span>
      </button>

      {/* Main Mobile App Container */}
      <div
        className={`relative flex w-full flex-col overflow-hidden bg-[#07060f] transition-all duration-300 ${
          expandedDesktop
            ? 'h-[100dvh] sm:h-[92dvh] sm:max-w-[540px] sm:rounded-[34px] sm:border sm:border-[#e6b873]/30 sm:shadow-[0_24px_80px_rgba(0,0,0,0.85)]'
            : 'h-[100dvh] sm:h-[856px] sm:max-h-[94dvh] sm:w-[412px] sm:rounded-[40px] sm:border sm:border-[#e6b873]/35 sm:shadow-[0_24px_90px_rgba(0,0,0,0.9),0_0_50px_rgba(230,184,115,0.12)]'
        }`}
      >
        <CosmicBackground variant={bgVariant} />

        {/* Header */}
        {!hideHeader && (
          <header className="relative z-20 flex shrink-0 items-center justify-between border-b border-white/[0.04] bg-[#080712]/88 px-5 pb-2.5 pt-4 backdrop-blur-md sm:pt-5">
            {screen === 'home' ? (
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e6b873]/20 bg-[#141126]/70 text-[#f5efe6] transition hover:border-[#e6b873]/50"
              >
                <Menu className="h-5 w-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e6b873]/20 bg-[#141126]/70 text-[#f5efe6] transition hover:border-[#e6b873]/50"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            {title ? (
              <h1 className="font-cosmic text-center text-[22px] font-semibold tracking-wide text-[#f7f0e4]">
                {title}
              </h1>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              {rightAction ? (
                rightAction
              ) : screen === 'home' ? (
                <>
                  <button
                    type="button"
                    onClick={onToggleLanguage}
                    aria-label="Switch language between English and Hindi"
                    title="English / हिन्दी"
                    className="flex h-9 items-center gap-1 rounded-full border border-[#e6b873]/30 bg-[#141126]/80 px-2.5 text-[11px] font-semibold text-[#f4cf8a] transition hover:border-[#e6b873]/65"
                  >
                    <span className={language === 'English' ? 'text-[#f6d89c]' : 'text-[#8e859e]'}>
                      EN
                    </span>
                    <span className="text-[#685f78]">/</span>
                    <span className={language === 'Hindi' ? 'text-[#f6d89c]' : 'text-[#8e859e]'}>
                      हिं
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(true)}
                    aria-label="Notifications"
                    className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#e6b873]/20 bg-[#141126]/70 text-[#f5efe6] transition hover:border-[#e6b873]/50"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#e6b873] shadow-[0_0_8px_#e6b873]" />
                    )}
                  </button>
                </>
              ) : (
                <div className="h-10 w-10" />
              )}
            </div>
          </header>
        )}

        {/* Scrollable Screen Content */}
        <main className="cosmic-scroll relative z-10 flex-1 overflow-y-auto px-5 pb-6 pt-2">
          {children}
        </main>

        {/* Bottom Navigation Bar */}
        {showBottomNav && (
          <nav
            aria-label="Primary navigation"
            className="relative z-20 shrink-0 border-t border-[#e6b873]/20 bg-[#0b0a17]/92 px-2 pb-3 pt-2 backdrop-blur-xl"
          >
            <div className="grid grid-cols-5 items-center gap-0.5">
              <button
                type="button"
                onClick={() => handleGo('home')}
                className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10.5px] font-medium transition ${
                  screen === 'home' ? 'text-[#e8bd7c]' : 'text-[#9e96ad] hover:text-[#e8bd7c]/80'
                }`}
              >
                <Home className="h-5 w-5" />
                <span>{strings.homeTab}</span>
              </button>

              <button
                type="button"
                onClick={() => handleGo('reports')}
                className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10.5px] font-medium transition ${
                  screen === 'reports' || screen === 'report'
                    ? 'text-[#e8bd7c]'
                    : 'text-[#9e96ad] hover:text-[#e8bd7c]/80'
                }`}
              >
                <FileBarChart2 className="h-5 w-5" />
                <span>{strings.reportsTab}</span>
              </button>

              <button
                type="button"
                onClick={() => handleGo('palm')}
                className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10.5px] font-medium transition ${
                  screen === 'palm' ? 'text-[#e8bd7c]' : 'text-[#9e96ad] hover:text-[#e8bd7c]/80'
                }`}
              >
                <Hand className="h-5 w-5" />
                <span>{strings.palmTab}</span>
              </button>

              <button
                type="button"
                onClick={() => handleGo('store')}
                className={`relative flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10.5px] font-medium transition ${
                  screen === 'store' ? 'text-[#e8bd7c]' : 'text-[#9e96ad] hover:text-[#e8bd7c]/80'
                }`}
              >
                <ShoppingBag className="h-5 w-5" />
                <span>{strings.storeTab}</span>
              </button>

              <button
                type="button"
                onClick={() => setMoreOpen(true)}
                className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10.5px] font-medium transition ${
                  moreOpen || screen === 'profile'
                    ? 'text-[#e8bd7c]'
                    : 'text-[#9e96ad] hover:text-[#e8bd7c]/80'
                }`}
              >
                <LayoutGrid className="h-5 w-5" />
                <span>{strings.moreTab}</span>
              </button>
            </div>
          </nav>
        )}

        {/* Slide-over Cosmic Menu Drawer */}
        {menuOpen && (
          <div className="absolute inset-0 z-50 flex bg-black/70 backdrop-blur-sm">
            <div className="cosmic-scroll flex h-full w-[82%] max-w-[320px] flex-col overflow-y-auto border-r border-[#e6b873]/25 bg-[#0c0a18]/98 p-5">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e6b873]/50 bg-[#1a1530] font-cosmic text-base font-bold text-[#f2ca85]">
                    {profile?.avatarInitials ?? 'NS'}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#faf4ea]">
                      {profile?.name ?? 'Guest Seeker'}
                    </div>
                    <div className="text-xs text-[#e6b873]">NumeriSync Cosmic Hub</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="rounded-full p-1.5 text-[#a79fb5] hover:bg-white/5 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Quick Language Toggle */}
              <div className="mb-3 flex items-center justify-between rounded-xl border border-[#e6b873]/20 bg-[#151128]/80 px-3 py-2">
                <span className="text-xs font-medium text-[#cfc6d8]">{strings.language}</span>
                <div className="inline-flex rounded-full border border-[#e6b873]/30 bg-[#0d0a1a] p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => language !== 'English' && onToggleLanguage()}
                    className={`rounded-full px-2.5 py-0.5 transition ${
                      language === 'English' ? 'gold-cta-btn' : 'text-[#a79fb5]'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => language !== 'Hindi' && onToggleLanguage()}
                    className={`rounded-full px-2.5 py-0.5 transition ${
                      language === 'Hindi' ? 'gold-cta-btn' : 'text-[#a79fb5]'
                    }`}
                  >
                    हिन्दी
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                {quickNavLinks.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleGo(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                      screen === item.id
                        ? 'border-[#e6b873]/50 bg-[#e6b873]/12 text-[#f6d89c]'
                        : 'border-transparent bg-white/[0.02] text-[#dfd7ca] hover:border-[#e6b873]/20 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#19152d] text-[#e6b873]">
                      {item.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium">{item.label}</div>
                      <div className="truncate text-[11px] text-[#9b92aa]">{item.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1" onClick={() => setMenuOpen(false)} />
          </div>
        )}

        {/* Notifications Sheet */}
        {notifOpen && (
          <div className="absolute inset-0 z-50 flex items-end bg-black/70 backdrop-blur-sm sm:items-center sm:justify-center sm:p-4">
            <div className="cosmic-card max-h-[82%] w-full rounded-t-3xl p-5 sm:rounded-3xl">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-cosmic text-xl font-semibold text-[#faf4ea]">{strings.cosmicAlerts}</h2>
                  <p className="text-xs text-[#a59cb2]">{strings.dailyAlignmentsSubtitle}</p>
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllNotificationsRead}
                      className="text-xs font-medium text-[#e6b873] hover:underline"
                    >
                      {strings.markAllRead}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="rounded-full p-1.5 text-[#a79fb5] hover:bg-white/10"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="cosmic-scroll max-h-[55vh] space-y-2.5 overflow-y-auto pr-1">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      onSelectNotification(n);
                      setNotifOpen(false);
                    }}
                    className={`w-full rounded-2xl border p-3.5 text-left transition ${
                      n.read
                        ? 'border-white/10 bg-white/[0.02]'
                        : 'border-[#e6b873]/35 bg-[#e6b873]/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-[#faf4ea]">{n.title}</span>
                      <span className="shrink-0 text-[10px] text-[#a59cb2]">{n.timeLabel}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#bfb6c9]">{n.body}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* More Cosmic Features Sheet */}
        {moreOpen && (
          <div className="absolute inset-0 z-50 flex items-end bg-black/70 backdrop-blur-sm">
            <div className="cosmic-card w-full rounded-t-3xl p-5 pb-7">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-cosmic text-xl font-semibold text-[#faf4ea]">{strings.exploreNumeriSync}</h2>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  className="rounded-full p-1.5 text-[#a79fb5] hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {quickNavLinks
                  .filter((i) => !['home', 'reports', 'palm'].includes(i.id))
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleGo(item.id)}
                      className="flex items-center gap-2.5 rounded-2xl border border-[#e6b873]/22 bg-[#161329]/85 p-3 text-left transition hover:border-[#e6b873]/55"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e6b873]/12 text-[#e6b873]">
                        {item.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[#faf4ea]">
                          {item.label}
                        </div>
                        <div className="truncate text-[10px] text-[#a59cb2]">{item.desc}</div>
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Portal target for screen modals above header and bottom nav */}
        <div id="cosmic-modal-root" className="pointer-events-none absolute inset-0 z-50" />
      </div>
    </div>
  );
};
