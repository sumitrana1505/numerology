import React from 'react';
import {
  ArrowRight,
  CalendarClock,
  ChevronRight,
  Grid2x2,
  Hand,
  Heart,
  Sparkles,
  Star,
} from 'lucide-react';
import type {
  DailyInsight,
  FullNumerologyChart,
  PersonalYearForecast,
  ScreenId,
  UserProfile,
} from '../types/numerisync';
import type { UiStrings } from '../utils/i18n';
import { getFirstName } from '../utils/numerology';

interface HomeScreenProps {
  profile: UserProfile;
  chart: FullNumerologyChart;
  daily: DailyInsight;
  personalYear: PersonalYearForecast;
  strings: UiStrings;
  onNavigate: (screen: ScreenId) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  profile,
  chart,
  daily,
  personalYear,
  strings,
  onNavigate,
}) => {
  const firstName = getFirstName(profile.name);
  const { lifePath } = chart;

  const quickActions: {
    id: ScreenId;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: 'palm',
      label: strings.palmReading,
      icon: <Hand className="h-5 w-5" />,
      badge: strings.palmTab === 'हस्तरेखा' ? 'स्कैन' : 'Scan',
    },
    {
      id: 'report',
      label: strings.numerologyReport,
      icon: <Grid2x2 className="h-5 w-5" />,
    },
    {
      id: 'ai-guide',
      label: strings.aiGuide,
      icon: <Sparkles className="h-5 w-5" />,
    },
    {
      id: 'compatibility',
      label: strings.compatibility,
      icon: <Heart className="h-5 w-5" />,
    },
  ];

  return (
    <div className="space-y-4 pt-1">
      {/* Greeting */}
      <div>
        <h2 className="font-cosmic text-[30px] font-semibold leading-tight text-[#faf3e6]">
          {strings.hello}, {firstName} <span className="inline-block text-2xl">👋</span>
        </h2>
        <p className="mt-0.5 text-[13px] text-[#bdb4c7]">{strings.alignSubtitle}</p>
      </div>

      {/* Hero Life Path Card */}
      <section className="cosmic-card relative overflow-hidden rounded-3xl px-5 py-5 text-center">
        <div
          className="pointer-events-none absolute -top-10 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full blur-2xl"
          style={{ background: 'radial-gradient(circle, rgba(230, 184, 115, 0.22), transparent 72%)' }}
        />
        <div className="relative">
          <p className="text-xs font-medium tracking-wide text-[#dcd3c4]">{strings.yourLifePath}</p>
          <div className="font-cosmic gold-gradient-text my-1 text-[68px] font-bold leading-none drop-shadow-[0_0_24px_rgba(230,184,115,0.42)]">
            {lifePath.number}
          </div>
          <h3 className="font-cosmic text-[22px] font-semibold text-[#f8eedc]">{lifePath.title}</h3>
          <p className="mx-auto mt-1.5 max-w-[260px] text-[12.5px] leading-relaxed text-[#c6bdd0]">
            {lifePath.shortSummary}
          </p>

          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="gold-cta-btn mt-4 inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[13px] font-semibold"
          >
            <span>{strings.viewFullReport}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Today's Guidance Card */}
      <button
        type="button"
        onClick={() => onNavigate('daily')}
        className="cosmic-card group flex w-full items-center gap-3.5 rounded-2xl p-4 text-left transition hover:border-[#e6b873]/50"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#e6b873]/35 bg-[#e6b873]/12 text-[#f0c77c] shadow-[0_0_18px_rgba(230,184,115,0.22)]">
          <Star className="h-5 w-5 fill-[#e8bd7c]/80" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold text-[#faf3e6]">{strings.todaysGuidance}</div>
          <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-[#bcb2c7]">
            {daily.guidanceSnippet}
          </p>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#c9bda8] transition group-hover:translate-x-0.5 group-hover:text-[#e6b873]" />
      </button>

      {/* 4 Quick Actions Grid */}
      <section aria-label="Quick cosmic actions" className="grid grid-cols-4 gap-2">
        {quickActions.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className="cosmic-card group relative flex flex-col items-center justify-center gap-2 rounded-2xl px-1.5 py-3.5 text-center transition hover:border-[#e6b873]/55 hover:bg-[#191530]/90"
          >
            {item.badge && (
              <span className="absolute right-1.5 top-1.5 rounded-full bg-[#e6b873]/20 px-1.5 py-[1px] text-[8.5px] font-semibold uppercase tracking-wide text-[#f2cb85]">
                {item.badge}
              </span>
            )}
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e6b873]/20 bg-[#1a1630] text-[#e6b873] transition group-hover:scale-105 group-hover:border-[#e6b873]/45">
              {item.icon}
            </div>
            <span className="line-clamp-2 text-[10.5px] font-medium leading-tight text-[#e8dfd1]">
              {item.label}
            </span>
          </button>
        ))}
      </section>

      {/* Personal Year & Daily Lucky Strip */}
      <button
        type="button"
        onClick={() => onNavigate('personal-year')}
        className="cosmic-card group flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left transition hover:border-[#e6b873]/50"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e6b873]/45 bg-[#19152e] font-cosmic text-xl font-bold text-[#f4cf8a]">
            {personalYear.personalYearNumber}
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#faf3e6]">
              <CalendarClock className="h-3.5 w-3.5 text-[#e6b873]" />
              <span>
                {strings.personalYear} ({personalYear.year})
              </span>
            </div>
            <p className="mt-0.5 text-[11.5px] text-[#b4abc0]">{personalYear.headline}</p>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#c9bda8] transition group-hover:translate-x-0.5 group-hover:text-[#e6b873]" />
      </button>
    </div>
  );
};
