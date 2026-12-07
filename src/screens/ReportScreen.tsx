import React, { useState } from 'react';
import { ArrowRight, Calculator, ChevronDown, ChevronRight, ChevronUp, Share2, Star } from 'lucide-react';
import type { FullNumerologyChart, ReportTab, ScreenId, UserProfile } from '../types/numerisync';
import type { UiStrings } from '../utils/i18n';

interface ReportScreenProps {
  profile: UserProfile;
  chart: FullNumerologyChart;
  strings: UiStrings;
  onNavigate: (screen: ScreenId) => void;
  onToast: (msg: string) => void;
}

export const ReportShareButton: React.FC<{
  profile: UserProfile;
  chart: FullNumerologyChart;
  strings: UiStrings;
  onToast: (msg: string) => void;
}> = ({ profile, chart, strings, onToast }) => {
  const handleShare = async () => {
    const summary =
      `NumeriSync Cosmic Chart — ${profile.name}\n` +
      `• ${strings.lifePathTab} ${chart.lifePath.number} — ${chart.lifePath.title}\n` +
      `• ${strings.expressionTab} ${chart.expression.number} — ${chart.expression.title}\n` +
      `• ${strings.soulUrgeTab} ${chart.soulUrge.number} — ${chart.soulUrge.title}\n` +
      `${strings.lifeGuidance}: ${chart.lifePath.lifeGuidance}`;

    try {
      if (navigator.share) {
        await navigator.share({ title: `${profile.name} — NumeriSync`, text: summary });
        onToast('Report shared!');
        return;
      }
    } catch {
      // User dismissed share or share unavailable; fallback to clipboard
    }

    try {
      await navigator.clipboard.writeText(summary);
      onToast('Numerology report copied to clipboard!');
    } catch {
      onToast('Report ready — use screenshot or copy text.');
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label="Share Numerology Report"
      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e6b873]/20 bg-[#141126]/70 text-[#e6b873] transition hover:border-[#e6b873]/55"
    >
      <Share2 className="h-4 w-4" />
    </button>
  );
};

export const ReportScreen: React.FC<ReportScreenProps> = ({
  chart,
  strings,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<ReportTab>('life-path');
  const [showMath, setShowMath] = useState(false);

  const tabs: { id: ReportTab; label: string; categoryTitle: string }[] = [
    { id: 'life-path', label: strings.lifePathTab, categoryTitle: strings.lifePathNumberTitle },
    { id: 'expression', label: strings.expressionTab, categoryTitle: strings.expressionNumberTitle },
    { id: 'soul-urge', label: strings.soulUrgeTab, categoryTitle: strings.soulUrgeNumberTitle },
  ];

  const activeData =
    activeTab === 'life-path'
      ? chart.lifePath
      : activeTab === 'expression'
        ? chart.expression
        : chart.soulUrge;

  const activeCalc =
    activeTab === 'life-path'
      ? chart.calculations.lifePath
      : activeTab === 'expression'
        ? chart.calculations.expression
        : chart.calculations.soulUrge;

  const currentTabMeta = tabs.find((t) => t.id === activeTab)!;

  return (
    <div className="space-y-4 pt-1 pb-2">
      {/* Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Numerology report sections"
        className="cosmic-card grid grid-cols-3 gap-1.5 rounded-full p-1.5"
      >
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full py-2 text-xs font-semibold transition ${
                active
                  ? 'gold-cta-btn shadow-md'
                  : 'text-[#cfc6ba] hover:bg-white/[0.04] hover:text-[#faf4ea]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Glowing Focal Ring + Number */}
      <div className="py-1 text-center">
        <div className="cosmic-ring-glow mx-auto flex h-32 w-32 items-center justify-center rounded-full border-[2.5px] border-[#f0c77c]/85 bg-[#110e22]/75">
          <span className="font-cosmic gold-gradient-text text-[62px] font-bold leading-none">
            {activeData.number}
          </span>
        </div>

        <h2 className="font-cosmic mt-4 text-[25px] font-semibold text-[#faf3e6]">
          {currentTabMeta.categoryTitle}
        </h2>
        <div className="font-cosmic text-[20px] font-medium text-[#e6b873]">{activeData.title}</div>

        <p className="mx-auto mt-2.5 max-w-[330px] text-[13px] leading-relaxed text-[#ccc3d4]">
          {activeData.fullDescription}
        </p>
      </div>

      {/* Key Traits */}
      <section>
        <h3 className="mb-2.5 text-sm font-semibold text-[#faf3e6]">{strings.keyTraits}</h3>
        <div className="flex flex-wrap gap-2">
          {activeData.traits.map((trait) => (
            <span
              key={trait}
              className="rounded-full border border-[#e6b873]/28 bg-[#151228]/85 px-3.5 py-1.5 text-xs font-medium text-[#e9dfd0]"
            >
              {trait}
            </span>
          ))}
        </div>
      </section>

      {/* Life Guidance Card */}
      <button
        type="button"
        onClick={() => onNavigate('ai-guide')}
        className="cosmic-card group flex w-full items-center gap-3.5 rounded-2xl p-4 text-left transition hover:border-[#e6b873]/55"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#e6b873]/35 bg-[#e6b873]/12 text-[#f0c77c]">
          <Star className="h-5 w-5 fill-[#e8bd7c]/80" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-[#faf3e6]">{strings.lifeGuidance}</div>
          <p className="mt-0.5 text-xs leading-relaxed text-[#c2b8cc]">{activeData.lifeGuidance}</p>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#c9bda8] transition group-hover:translate-x-0.5 group-hover:text-[#e6b873]" />
      </button>

      {/* Career & Love Highlights + Expandable Calculation Math */}
      <div className="cosmic-card space-y-3 rounded-2xl p-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-[#e6b873]">
            {strings.careerAlignment}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#cfc6d8]">{activeData.careerAdvice}</p>
        </div>
        <div className="border-t border-white/10 pt-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#e6b873]">
            {strings.loveRelationships}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#cfc6d8]">{activeData.loveAdvice}</p>
        </div>

        <div className="border-t border-white/10 pt-2">
          <button
            type="button"
            onClick={() => setShowMath((v) => !v)}
            className="flex w-full items-center justify-between py-1 text-xs font-medium text-[#e6b873]"
          >
            <span className="flex items-center gap-1.5">
              <Calculator className="h-3.5 w-3.5" />
              <span>{strings.howCalculated}</span>
            </span>
            {showMath ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showMath && (
            <div className="mt-2 space-y-1.5 rounded-xl border border-[#e6b873]/20 bg-[#0b0916]/85 p-3 font-mono text-[11px] text-[#ded5c7]">
              {activeCalc.steps.map((step, i) => (
                <div key={i}>{step}</div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Prominent Detailed Report CTA */}
      <button
        type="button"
        onClick={() => onNavigate('detailed-report')}
        className="gold-cta-btn flex w-full items-center justify-center gap-2 rounded-full py-3 text-[13.5px] font-semibold"
      >
        <span>{strings.viewDetailedReport}</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
};
