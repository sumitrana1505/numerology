import React, { useState } from 'react';
import {
  Briefcase,
  Calculator,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Hand,
  Heart,
  Printer,
  ShieldAlert,
  Sparkles,
  Star,
} from 'lucide-react';
import type {
  AppLanguage,
  CompatibilityResult,
  DailyInsight,
  FullNumerologyChart,
  PalmScanResult,
  PersonalYearForecast,
  ScreenId,
  UserProfile,
} from '../types/numerisync';
import type { UiStrings } from '../utils/i18n';
import { formatHandElement, formatHandSide, formatPalmLineName } from '../utils/i18n';
import { calculateCompatibility } from '../utils/numerology';

interface DetailedReportScreenProps {
  profile: UserProfile;
  chart: FullNumerologyChart;
  daily: DailyInsight;
  personalYear: PersonalYearForecast;
  latestPalm: PalmScanResult | null;
  latestCompatibility: CompatibilityResult | null;
  language: AppLanguage;
  strings: UiStrings;
  onNavigate: (screen: ScreenId) => void;
  onToast: (msg: string) => void;
}

export const DetailedReportScreen: React.FC<DetailedReportScreenProps> = ({
  profile,
  chart,
  daily,
  personalYear,
  latestPalm,
  latestCompatibility,
  language,
  strings,
  onNavigate,
  onToast,
}) => {
  const [showAllMath, setShowAllMath] = useState(false);

  const localizedCompat = latestCompatibility
    ? calculateCompatibility(
        profile.name,
        profile.birthDate,
        latestCompatibility.partnerName,
        latestCompatibility.partnerBirthDate,
        language,
      )
    : null;

  const coreNumbers = [
    {
      key: 'lifePath',
      label: strings.lifePathNumberTitle,
      arch: chart.lifePath,
      calc: chart.calculations.lifePath,
    },
    {
      key: 'expression',
      label: strings.expressionNumberTitle,
      arch: chart.expression,
      calc: chart.calculations.expression,
    },
    {
      key: 'soulUrge',
      label: strings.soulUrgeNumberTitle,
      arch: chart.soulUrge,
      calc: chart.calculations.soulUrge,
    },
    {
      key: 'personality',
      label: strings.personalityNumberTitle,
      arch: chart.personality,
      calc: chart.calculations.personality,
    },
    {
      key: 'birthday',
      label: strings.birthdayNumberTitle,
      arch: chart.birthday,
      calc: chart.calculations.birthday,
    },
    {
      key: 'maturity',
      label: strings.maturityNumberTitle,
      arch: chart.maturity,
      calc: chart.calculations.maturity,
    },
  ];

  const buildPlainTextDossier = (): string => {
    const lines = [
      `==================================================`,
      `NUMERISYNC — ${strings.detailedReport.toUpperCase()} (${language})`,
      `==================================================`,
      `${profile.name} | DOB: ${profile.birthDate} | ${strings.primaryHandLabel}: ${formatHandSide(profile.dominantHand, language)}`,
      ``,
      `1. ${strings.coreMatrixTitle}`,
      ...coreNumbers.map(
        (c) =>
          `• ${c.label}: ${c.arch.number} (${c.arch.title}) — ${c.arch.shortSummary}`,
      ),
      ``,
      `2. ${strings.deepAnalysisTitle}`,
      `${chart.lifePath.fullDescription}`,
      `${strings.strengthsTitle}: ${chart.lifePath.strengths.join(', ')}`,
      `${strings.challengesTitle}: ${chart.lifePath.challenges.join(', ')}`,
      `${strings.lifeGuidance}: ${chart.lifePath.lifeGuidance}`,
      ``,
      `3. ${strings.careerBlueprintTitle}`,
      `• ${chart.lifePath.careerAdvice}`,
      `• ${strings.expressionTab} ${chart.expression.number}: ${chart.expression.careerAdvice}`,
      `• ${strings.personalYear} ${personalYear.personalYearNumber}: ${personalYear.career}`,
      ``,
      `4. ${strings.loveBlueprintTitle}`,
      `• ${chart.lifePath.loveAdvice}`,
      `• ${strings.soulUrgeTab} ${chart.soulUrge.number}: ${chart.soulUrge.loveAdvice}`,
      ...(localizedCompat
        ? [
            `• ${strings.compatibility}: ${localizedCompat.partnerName} (${localizedCompat.score}%) — ${localizedCompat.summary}`,
          ]
        : []),
      ``,
      `5. ${strings.yearlyOutlookTitle} (${personalYear.year})`,
      `• ${strings.personalYearNumber} ${personalYear.personalYearNumber}: ${personalYear.headline} — ${personalYear.summary}`,
      `• ${strings.careerWord}: ${personalYear.career}`,
      `• ${strings.relationshipsWord}: ${personalYear.relationships}`,
      `• ${strings.healthWord}: ${personalYear.health}`,
      ``,
      `6. ${strings.dailyLuckTitle} (${daily.formattedDate})`,
      `• ${strings.personalDay} ${daily.personalDayNumber} | ${strings.luckyNumber}: ${daily.luckyNumber} | ${strings.luckyColor}: ${daily.luckyColor} | ${strings.luckyGem}: ${daily.luckyGem}`,
      `• ${strings.affirmation}: "${daily.affirmation}"`,
      ``,
      `7. ${strings.palmIntegrationTitle}`,
      ...(latestPalm
        ? [
            `• ${formatHandSide(latestPalm.handSide, language)} ${formatHandElement(latestPalm.handElement, language)} (${latestPalm.overallHarmonyScore}%)`,
            `• ${strings.heartLine}: ${latestPalm.lines.heart.score}% — ${latestPalm.lines.heart.detailedReading}`,
            `• ${strings.headLine}: ${latestPalm.lines.head.score}% — ${latestPalm.lines.head.detailedReading}`,
            `• ${strings.lifeLine}: ${latestPalm.lines.life.score}% — ${latestPalm.lines.life.detailedReading}`,
            `• ${strings.fateLine}: ${latestPalm.lines.fate.score}% — ${latestPalm.lines.fate.detailedReading}`,
          ]
        : [`• ${strings.noPalmYetPrompt}`]),
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextDossier());
      onToast(
        language === 'Hindi'
          ? 'संपूर्ण विस्तृत रिपोर्ट कॉपी हो गई!'
          : 'Complete detailed report copied!',
      );
    } catch {
      onToast('Unable to copy to clipboard.');
    }
  };

  const handleDownload = () => {
    const content = buildPlainTextDossier();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NumeriSync-Detailed-Report-${profile.name.replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast(
      language === 'Hindi'
        ? 'विस्तृत रिपोर्ट डाउनलोड हो गई!'
        : 'Detailed report downloaded!',
    );
  };

  return (
    <div className="space-y-4 pt-1 pb-4">
      {/* Header Dossier Card */}
      <section className="cosmic-card rounded-3xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#e6b873]/35 bg-[#e6b873]/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#f4cf8a]">
              <Sparkles className="h-3 w-3" />
              {strings.detailedReportSubtitle}
            </span>
            <h2 className="font-cosmic mt-2 text-2xl font-semibold text-[#faf3e6]">
              {profile.name}
            </h2>
            <p className="mt-0.5 text-xs text-[#bdb3c7]">
              {profile.birthDate} · {formatHandSide(profile.dominantHand, language)} {strings.handWord}
            </p>
          </div>
          <div className="cosmic-ring-glow flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[#e6b873]/75 bg-[#120e24] font-cosmic text-3xl font-bold text-[#f6d89c]">
            {chart.lifePath.number}
          </div>
        </div>

        {/* Export Action Row */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center justify-center gap-1.5 rounded-full border border-[#e6b873]/30 bg-[#151228] py-2 text-[11px] font-medium text-[#f4cf8a] transition hover:border-[#e6b873]/65"
          >
            <Copy className="h-3.5 w-3.5" />
            <span className="truncate">{strings.copyReport}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="gold-cta-btn flex items-center justify-center gap-1.5 rounded-full py-2 text-[11px] font-semibold"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="truncate">{strings.downloadReport}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center justify-center gap-1.5 rounded-full border border-[#e6b873]/30 bg-[#151228] py-2 text-[11px] font-medium text-[#f4cf8a] transition hover:border-[#e6b873]/65"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="truncate">{strings.printReport}</span>
          </button>
        </div>
      </section>

      {/* Section 1: 6-Number Core Matrix */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-cosmic text-xl font-semibold text-[#faf3e6]">
            {strings.coreMatrixTitle}
          </h3>
          <button
            type="button"
            onClick={() => setShowAllMath((v) => !v)}
            aria-label={strings.howCalculated}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#e6b873]"
          >
            <Calculator className="h-3.5 w-3.5" />
            <span>{showAllMath ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {coreNumbers.map((item) => (
            <div key={item.key} className="cosmic-card rounded-2xl p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-[#b8afc4]">{item.label}</span>
                <span className="font-cosmic text-2xl font-bold text-[#f6d89c]">
                  {item.arch.number}
                </span>
              </div>
              <div className="mt-0.5 text-xs font-semibold text-[#faf3e6]">{item.arch.title}</div>
              <p className="mt-1 text-[11px] leading-snug text-[#c5bcd0]">{item.arch.shortSummary}</p>

              {showAllMath && (
                <div className="mt-2 space-y-0.5 rounded-xl border border-[#e6b873]/20 bg-[#0b0916]/85 p-2 font-mono text-[9.5px] text-[#ded5c7]">
                  {item.calc.steps.map((s, idx) => (
                    <div key={idx}>{s}</div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Deep Archetype Analysis */}
      <section className="cosmic-card space-y-3 rounded-2xl p-4">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 text-[#e6b873]" />
          <h3 className="font-cosmic text-xl font-semibold text-[#faf3e6]">
            {strings.deepAnalysisTitle}
          </h3>
        </div>
        <p className="text-xs leading-relaxed text-[#d6cde0]">{chart.lifePath.fullDescription}</p>

        <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-3 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              {strings.strengthsTitle}
            </div>
            <ul className="space-y-1 text-xs text-[#dcd3e4]">
              {chart.lifePath.strengths.map((s) => (
                <li key={s}>• {s}</li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>{strings.challengesTitle}</span>
            </div>
            <ul className="space-y-1 text-xs text-[#dcd3e4]">
              {chart.lifePath.challenges.map((c) => (
                <li key={c}>• {c}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-xl border border-[#e6b873]/25 bg-[#151128] p-3">
          <div className="text-[11px] font-semibold text-[#e6b873]">{strings.lifeGuidance}</div>
          <p className="mt-0.5 text-xs leading-relaxed text-[#ece3d5]">
            {chart.lifePath.lifeGuidance}
          </p>
        </div>
      </section>

      {/* Section 3: Career Blueprint */}
      <section className="cosmic-card space-y-2.5 rounded-2xl p-4">
        <div className="flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-[#e6b873]" />
          <h3 className="font-cosmic text-xl font-semibold text-[#faf3e6]">
            {strings.careerBlueprintTitle}
          </h3>
        </div>
        <p className="text-xs leading-relaxed text-[#d6cde0]">
          <strong className="text-[#f4cf8a]">{strings.lifePathTab} {chart.lifePath.number}:</strong>{' '}
          {chart.lifePath.careerAdvice}
        </p>
        <p className="text-xs leading-relaxed text-[#d6cde0]">
          <strong className="text-[#f4cf8a]">{strings.expressionTab} {chart.expression.number}:</strong>{' '}
          {chart.expression.careerAdvice}
        </p>
        <p className="text-xs leading-relaxed text-[#d6cde0]">
          <strong className="text-[#f4cf8a]">
            {strings.personalYear} {personalYear.personalYearNumber}:
          </strong>{' '}
          {personalYear.career}
        </p>
      </section>

      {/* Section 4: Relationships & Soul Alignment */}
      <section className="cosmic-card space-y-2.5 rounded-2xl p-4">
        <div className="flex items-center gap-2">
          <Heart className="h-4 w-4 text-[#e6b873]" />
          <h3 className="font-cosmic text-xl font-semibold text-[#faf3e6]">
            {strings.loveBlueprintTitle}
          </h3>
        </div>
        <p className="text-xs leading-relaxed text-[#d6cde0]">
          <strong className="text-[#f4cf8a]">{strings.lifePathTab} {chart.lifePath.number}:</strong>{' '}
          {chart.lifePath.loveAdvice}
        </p>
        <p className="text-xs leading-relaxed text-[#d6cde0]">
          <strong className="text-[#f4cf8a]">{strings.soulUrgeTab} {chart.soulUrge.number}:</strong>{' '}
          {chart.soulUrge.loveAdvice}
        </p>
        {localizedCompat && (
          <div className="rounded-xl border border-[#e6b873]/25 bg-[#151128] p-3 text-xs">
            <div className="font-semibold text-[#f4cf8a]">
              {localizedCompat.partnerName} · {localizedCompat.score}% ({localizedCompat.verdict})
            </div>
            <p className="mt-1 text-[#d6cde0]">{localizedCompat.summary}</p>
          </div>
        )}
      </section>

      {/* Section 5: Yearly Trajectory */}
      <section className="cosmic-card space-y-2.5 rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-[#e6b873]" />
            <h3 className="font-cosmic text-xl font-semibold text-[#faf3e6]">
              {strings.yearlyOutlookTitle} ({personalYear.year})
            </h3>
          </div>
          <span className="font-cosmic text-lg font-bold text-[#f6d89c]">
            {personalYear.personalYearNumber}
          </span>
        </div>
        <div className="text-xs font-semibold text-[#e6b873]">{personalYear.headline}</div>
        <p className="text-xs leading-relaxed text-[#d6cde0]">{personalYear.summary}</p>
        <div className="grid grid-cols-3 gap-2 pt-1 text-[11px]">
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
            <div className="font-semibold text-[#e6b873]">{strings.careerWord}</div>
            <p className="mt-0.5 text-[#cfc6d8]">{personalYear.career}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
            <div className="font-semibold text-[#e6b873]">{strings.relationshipsWord}</div>
            <p className="mt-0.5 text-[#cfc6d8]">{personalYear.relationships}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
            <div className="font-semibold text-[#e6b873]">{strings.healthWord}</div>
            <p className="mt-0.5 text-[#cfc6d8]">{personalYear.health}</p>
          </div>
        </div>
      </section>

      {/* Section 6: Today's Cosmic Vibration */}
      <section className="cosmic-card space-y-2 rounded-2xl p-4">
        <h3 className="font-cosmic text-xl font-semibold text-[#faf3e6]">
          {strings.dailyLuckTitle} ({daily.formattedDate})
        </h3>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border border-[#e6b873]/30 bg-[#151228] px-3 py-1 text-[#f4cf8a]">
            {strings.luckyNumber}: <strong>{daily.luckyNumber}</strong>
          </span>
          <span className="rounded-full border border-[#e6b873]/30 bg-[#151228] px-3 py-1 text-[#f4cf8a]">
            {strings.luckyColor}: <strong>{daily.luckyColor}</strong>
          </span>
          <span className="rounded-full border border-[#e6b873]/30 bg-[#151228] px-3 py-1 text-[#f4cf8a]">
            {strings.luckyGem}: <strong>{daily.luckyGem}</strong>
          </span>
        </div>
        <p className="text-xs italic text-[#dcd3e4]">“{daily.affirmation}”</p>
      </section>

      {/* Section 7: Palmistry Synthesis */}
      <section className="cosmic-card space-y-3 rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Hand className="h-4 w-4 text-[#e6b873]" />
            <h3 className="font-cosmic text-xl font-semibold text-[#faf3e6]">
              {strings.palmIntegrationTitle}
            </h3>
          </div>
          {latestPalm && (
            <span className="text-xs font-semibold text-[#f4cf8a]">
              {latestPalm.overallHarmonyScore}%
            </span>
          )}
        </div>

        {latestPalm ? (
          <div className="space-y-2 text-xs text-[#d6cde0]">
            <div className="text-[#e6b873]">
              {formatHandSide(latestPalm.handSide, language)} {strings.handWord} ·{' '}
              {formatHandElement(latestPalm.handElement, language)} {strings.elementWord}
            </div>
            {(['heart', 'head', 'life', 'fate'] as const).map((k) => {
              const line = latestPalm.lines[k];
              return (
                <div key={k} className="rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
                  <div className="flex justify-between font-semibold text-[#faf3e6]">
                    <span>{formatPalmLineName(k, language)}</span>
                    <span className="text-[#e6b873]">{line.score}%</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#c6bdd0]">
                    {line.detailedReading}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5 text-center">
            <p className="text-xs text-[#bfb6c9]">{strings.noPalmYetPrompt}</p>
            <button
              type="button"
              onClick={() => onNavigate('palm')}
              className="gold-cta-btn inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold"
            >
              <Hand className="h-3.5 w-3.5" />
              <span>{strings.scanPalmNow}</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
