import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Users,
} from 'lucide-react';
import type { AppLanguage, UserProfile } from '../types/numerisync';
import type { UiStrings } from '../utils/i18n';
import { calculatePersonalYear } from '../utils/numerology';
import { CosmicModal } from '../components/CosmicModal';

interface PersonalYearScreenProps {
  profile: UserProfile;
  language: AppLanguage;
  strings: UiStrings;
}

export const PersonalYearScreen: React.FC<PersonalYearScreenProps> = ({
  profile,
  language,
  strings,
}) => {
  const [targetYear, setTargetYear] = useState(new Date().getFullYear());
  const [showMonthly, setShowMonthly] = useState(false);

  const forecast = useMemo(
    () => calculatePersonalYear(profile.birthDate, targetYear, language),
    [profile.birthDate, targetYear, language],
  );

  const currentMonth = new Date().getMonth() + 1;

  return (
    <div className="space-y-5 pt-1">
      {/* Year Switcher */}
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setTargetYear((y) => y - 1)}
          aria-label="Previous year"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e6b873]/25 bg-[#151228] text-[#e6b873] hover:border-[#e6b873]/60"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <span className="rounded-full border border-[#e6b873]/30 bg-[#151228]/90 px-4 py-1 text-xs font-semibold tracking-wider text-[#f4ead8]">
          {strings.yearWord} {targetYear}
        </span>

        <button
          type="button"
          onClick={() => setTargetYear((y) => y + 1)}
          aria-label="Next year"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e6b873]/25 bg-[#151228] text-[#e6b873] hover:border-[#e6b873]/60"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Focal Glowing Ring */}
      <div className="text-center">
        <div className="cosmic-ring-glow mx-auto flex h-32 w-32 items-center justify-center rounded-full border-[2.5px] border-[#f0c77c]/85 bg-[#110e22]/75">
          <span className="font-cosmic gold-gradient-text text-[62px] font-bold leading-none">
            {forecast.personalYearNumber}
          </span>
        </div>

        <h2 className="font-cosmic mt-4 text-[25px] font-semibold text-[#faf3e6]">
          {strings.personalYearNumber}
        </h2>
        <p className="mx-auto mt-1.5 max-w-[270px] text-[13px] leading-relaxed text-[#cfc6d8]">
          {forecast.summary}
        </p>
      </div>

      {/* What to Expect? */}
      <section className="space-y-2.5">
        <h3 className="text-base font-semibold text-[#faf3e6]">{strings.whatToExpect}</h3>

        <div className="cosmic-card divide-y divide-white/10 rounded-2xl px-4 py-1">
          <div className="flex items-start gap-3 py-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e6b873]/25 bg-[#18142e] text-[#e6b873]">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-semibold text-[#faf3e6]">{strings.careerWord}:</span>{' '}
              <span className="text-sm text-[#d2c9dc]">{forecast.career}</span>
            </div>
          </div>

          <div className="flex items-start gap-3 py-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e6b873]/25 bg-[#18142e] text-[#e6b873]">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-semibold text-[#faf3e6]">{strings.relationshipsWord}:</span>{' '}
              <span className="text-sm text-[#d2c9dc]">{forecast.relationships}</span>
            </div>
          </div>

          <div className="flex items-start gap-3 py-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e6b873]/25 bg-[#18142e] text-[#e6b873]">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-semibold text-[#faf3e6]">{strings.healthWord}:</span>{' '}
              <span className="text-sm text-[#d2c9dc]">{forecast.health}</span>
            </div>
          </div>
        </div>
      </section>

      <button
        type="button"
        onClick={() => setShowMonthly(true)}
        className="gold-cta-btn flex w-full items-center justify-center gap-2 rounded-full py-3 text-[13.5px] font-semibold"
      >
        <span>{strings.monthlyForecast}</span>
        <ArrowRight className="h-4 w-4" />
      </button>

      {/* 12-Month Personal Month Forecast Modal */}
      <CosmicModal
        open={showMonthly}
        onClose={() => setShowMonthly(false)}
        title={`${targetYear} ${strings.monthlyForecast}`}
        subtitle={`${strings.personalYear} ${forecast.personalYearNumber} · ${forecast.headline}`}
      >
        <div className="space-y-2.5">
          {forecast.monthlyForecasts.map((m) => {
            const isCurrent =
              targetYear === new Date().getFullYear() && m.monthIndex === currentMonth;
            return (
              <div
                key={m.monthIndex}
                className={`rounded-2xl border p-3.5 ${
                  isCurrent
                    ? 'border-[#e6b873]/60 bg-[#e6b873]/12'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#faf3e6]">{m.monthName}</span>
                    {isCurrent && (
                      <span className="rounded-full bg-[#e6b873] px-2 py-0.5 text-[9.5px] font-bold uppercase text-[#140e06]">
                        {strings.currentWord}
                      </span>
                    )}
                  </div>
                  <span className="font-cosmic text-base font-bold text-[#f4cf8a]">
                    {strings.monthWord} {m.personalMonthNumber}
                  </span>
                </div>
                <div className="mt-1 text-xs font-medium text-[#e6b873]">{m.theme}</div>
                <p className="mt-0.5 text-xs leading-relaxed text-[#cfc6d8]">{m.focus}</p>
              </div>
            );
          })}
        </div>
      </CosmicModal>
    </div>
  );
};
