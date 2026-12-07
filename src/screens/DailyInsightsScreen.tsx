import React, { useRef } from 'react';
import { Bookmark, Calendar, ChevronLeft, ChevronRight, Clover, Gem, Leaf, Sparkles } from 'lucide-react';
import type { AppLanguage, UserProfile } from '../types/numerisync';
import type { UiStrings } from '../utils/i18n';
import { calculateDailyInsight } from '../utils/numerology';
import { CosmicSunArt } from '../components/CosmicArtwork';

interface DailyInsightsScreenProps {
  profile: UserProfile;
  language: AppLanguage;
  strings: UiStrings;
  selectedDate: Date;
  onChangeDate: (date: Date) => void;
  savedAffirmations: string[];
  onToggleSaveAffirmation: (affirmation: string) => void;
}

export const DailyInsightsScreen: React.FC<DailyInsightsScreenProps> = ({
  profile,
  language,
  strings,
  selectedDate,
  onChangeDate,
  savedAffirmations,
  onToggleSaveAffirmation,
}) => {
  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const insight = calculateDailyInsight(profile.birthDate, selectedDate, language);
  const isSaved = savedAffirmations.includes(insight.affirmation);

  const shiftDay = (delta: number) => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + delta);
    onChangeDate(next);
  };

  return (
    <div className="space-y-4 pt-1">
      {/* Interactive Date Selector Pill */}
      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => shiftDay(-1)}
          aria-label="Previous day"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e6b873]/25 bg-[#151228] text-[#e6b873] hover:border-[#e6b873]/60"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => dateInputRef.current?.showPicker?.() || dateInputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-full border border-[#e6b873]/30 bg-[#151228]/90 px-4 py-1.5 text-xs font-medium text-[#f4ead8] transition hover:border-[#e6b873]/65"
        >
          <span>{insight.formattedDate}</span>
          <Calendar className="h-3.5 w-3.5 text-[#e6b873]" />
        </button>

        <input
          ref={dateInputRef}
          type="date"
          value={insight.dateIso}
          onChange={(e) => {
            if (e.target.value) {
              const [y, m, d] = e.target.value.split('-').map(Number);
              onChangeDate(new Date(y, m - 1, d));
            }
          }}
          className="sr-only"
          aria-label="Select insight date"
        />

        <button
          type="button"
          onClick={() => shiftDay(1)}
          aria-label="Next day"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e6b873]/25 bg-[#151228] text-[#e6b873] hover:border-[#e6b873]/60"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Sun Visual */}
      <CosmicSunArt />

      {/* Cosmic Forecast Header */}
      <div className="text-center">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#e6b873]/25 bg-[#e6b873]/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#e8bd7c]">
          <Sparkles className="h-3 w-3" />
          {strings.personalDay} {insight.personalDayNumber}
        </span>
        <h2 className="font-cosmic mt-1.5 text-[24px] font-semibold text-[#faf3e6]">
          {insight.headline}
        </h2>
        <p className="mx-auto mt-1 max-w-[290px] text-[13px] leading-relaxed text-[#cfc6d8]">
          {insight.forecast}
        </p>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="cosmic-card flex flex-col items-center justify-between rounded-2xl px-2 py-4 text-center">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <Clover className="h-5 w-5" />
          </div>
          <div className="text-[11px] font-medium text-[#bdb3c7]">{strings.luckyNumber}</div>
          <div className="font-cosmic mt-1 flex h-7 items-center justify-center text-2xl font-bold leading-none text-[#faf3e6]">
            {insight.luckyNumber}
          </div>
        </div>

        <div className="cosmic-card flex flex-col items-center justify-between rounded-2xl px-2 py-4 text-center">
          <div
            className="mb-2 h-9 w-9 rounded-full border border-white/25"
            style={{
              background: `radial-gradient(circle at 35% 35%, #ffffffaa, ${insight.luckyColorHex})`,
              boxShadow: `0 0 18px ${insight.luckyColorHex}88`,
            }}
          />
          <div className="text-[11px] font-medium text-[#bdb3c7]">{strings.luckyColor}</div>
          <div className="mt-1 flex h-7 items-center justify-center text-xs font-semibold leading-tight text-[#faf3e6]">
            {insight.luckyColor}
          </div>
        </div>

        <div className="cosmic-card flex flex-col items-center justify-between rounded-2xl px-2 py-4 text-center">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-purple-500/18 text-purple-300">
            <Gem className="h-5 w-5" />
          </div>
          <div className="text-[11px] font-medium text-[#bdb3c7]">{strings.luckyGem}</div>
          <div className="mt-1 flex h-7 items-center justify-center text-xs font-semibold leading-tight text-[#faf3e6]">
            {insight.luckyGem}
          </div>
        </div>
      </div>

      {/* Daily Guidance Snippet */}
      <div className="cosmic-card rounded-2xl p-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#e6b873]">
          {strings.guidanceFocus}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#d4cbdd]">{insight.guidanceSnippet}</p>
      </div>

      {/* Affirmation Card */}
      <div className="cosmic-card flex items-start justify-between gap-3 rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e6b873]/25 bg-[#e6b873]/12 text-[#e6b873]">
            <Leaf className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#faf3e6]">{strings.affirmation}</div>
            <p className="mt-1 text-xs italic leading-relaxed text-[#d3cadc]">
              “{insight.affirmation}”
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleSaveAffirmation(insight.affirmation)}
          aria-label={isSaved ? 'Remove saved affirmation' : 'Save affirmation'}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
            isSaved
              ? 'border-[#e6b873] bg-[#e6b873]/20 text-[#f6d89c]'
              : 'border-white/15 bg-white/[0.04] text-[#b4abc0] hover:border-[#e6b873]/45'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>
    </div>
  );
};
