import React, { useState } from 'react';
import { BellRing, BookOpen, CheckCircle2, Compass, Gem, ShoppingBag, Sparkles } from 'lucide-react';
import type { AppLanguage, DailyInsight, FullNumerologyChart } from '../types/numerisync';
import type { UiStrings } from '../utils/i18n';

interface StoreScreenProps {
  chart: FullNumerologyChart;
  daily: DailyInsight;
  language: AppLanguage;
  strings: UiStrings;
  onToast: (msg: string) => void;
}

const NOTIFY_KEY = 'numerisync_store_notify_v1';

export const StoreScreen: React.FC<StoreScreenProps> = ({
  chart,
  daily,
  language,
  strings,
  onToast,
}) => {
  const [notified, setNotified] = useState<boolean>(() => {
    try {
      return localStorage.getItem(NOTIFY_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const isHi = language === 'Hindi';

  const handleToggleNotify = () => {
    const next = !notified;
    setNotified(next);
    try {
      localStorage.setItem(NOTIFY_KEY, String(next));
    } catch {
      // ignore storage errors
    }
    onToast(
      next
        ? strings.launchNotified
        : isHi
          ? 'स्टोर लॉन्च अलर्ट हटाया गया'
          : 'Store launch reminder removed',
    );
  };

  const upcomingItems = isHi
    ? [
        {
          title: `${daily.luckyGem} ऊर्जा ब्रेसलेट`,
          desc: `जीवन पथ ${chart.lifePath.number} और आपकी आज की ऊर्जा के अनुकूल`,
          icon: <Gem className="h-5 w-5 text-[#e6b873]" />,
        },
        {
          title: `व्यक्तिगत जीवन पथ ${chart.lifePath.number} पुस्तक`,
          desc: 'आपका संपूर्ण अंक ज्योतिष और हस्तरेखा प्रिंटेड संस्करण',
          icon: <BookOpen className="h-5 w-5 text-[#e6b873]" />,
        },
        {
          title: 'पवित्र ज्यामिति स्वर्ण यंत्र',
          desc: 'ध्यान और सकारात्मक ऊर्जा संतुलन के लिए हस्तनिर्मित',
          icon: <Compass className="h-5 w-5 text-[#e6b873]" />,
        },
        {
          title: '1-ऑन-1 ज्योतिष व अंक परामर्श',
          desc: 'व्यक्तिगत प्रश्नोत्तर और वार्षिक मार्गदर्शन सत्र',
          icon: <Sparkles className="h-5 w-5 text-[#e6b873]" />,
        },
      ]
    : [
        {
          title: `${daily.luckyGem} Energy Bracelet`,
          desc: `Matched to Life Path ${chart.lifePath.number} & your daily cosmic resonance`,
          icon: <Gem className="h-5 w-5 text-[#e6b873]" />,
        },
        {
          title: `Personalized Life Path ${chart.lifePath.number} Book`,
          desc: 'Hardcover edition of your full numerology & palmistry chart',
          icon: <BookOpen className="h-5 w-5 text-[#e6b873]" />,
        },
        {
          title: 'Sacred Geometry Yantra Pendant',
          desc: 'Crafted in warm gold finish for daily mindfulness & focus',
          icon: <Compass className="h-5 w-5 text-[#e6b873]" />,
        },
        {
          title: '1-on-1 Cosmic Numerologist Session',
          desc: 'Live personal guidance on career, compatibility & timing',
          icon: <Sparkles className="h-5 w-5 text-[#e6b873]" />,
        },
      ];

  return (
    <div className="space-y-4 pt-1 pb-2">
      {/* Hero Coming Soon Card */}
      <section className="cosmic-card relative overflow-hidden rounded-3xl px-5 py-6 text-center">
        <div
          className="pointer-events-none absolute -top-10 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full blur-2xl"
          style={{ background: 'radial-gradient(circle, rgba(230, 184, 115, 0.25), transparent 72%)' }}
        />

        <div className="relative">
          <div className="cosmic-ring-glow mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#e6b873]/75 bg-[#151128] text-[#f6d89c]">
            <ShoppingBag className="h-7 w-7" />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e6b873]/50 bg-[#e6b873]/18 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#f7da9d]">
            <Sparkles className="h-3.5 w-3.5" />
            {strings.comingSoon}
          </span>

          <h2 className="font-cosmic mt-3 text-[26px] font-semibold leading-snug text-[#faf3e6]">
            {strings.storeHeadline}
          </h2>
          <p className="mx-auto mt-2 max-w-[290px] text-xs leading-relaxed text-[#cfc6d8]">
            {strings.storeSubtitle}
          </p>

          <button
            type="button"
            onClick={handleToggleNotify}
            className={`mt-4 inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition ${
              notified
                ? 'border border-emerald-400/50 bg-emerald-950/50 text-emerald-200'
                : 'gold-cta-btn'
            }`}
          >
            {notified ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>{strings.launchNotified}</span>
              </>
            ) : (
              <>
                <BellRing className="h-4 w-4" />
                <span>{strings.notifyMeLaunch}</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Upcoming Curated Collection Preview */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-cosmic text-xl font-semibold text-[#faf3e6]">
            {isHi ? 'आगामी संग्रह' : 'Upcoming Collection'}
          </h3>
          <span className="text-[11px] font-medium text-[#e6b873]">{strings.comingSoon}</span>
        </div>

        <div className="space-y-2.5">
          {upcomingItems.map((item) => (
            <div
              key={item.title}
              className="cosmic-card flex items-center gap-3.5 rounded-2xl p-3.5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#e6b873]/30 bg-[#17132c]">
                {item.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-[#faf3e6]">{item.title}</span>
                  <span className="shrink-0 rounded-full border border-[#e6b873]/30 bg-[#e6b873]/10 px-2 py-0.5 text-[9.5px] font-semibold text-[#f2cb85]">
                    {isHi ? 'जल्द' : 'Soon'}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-snug text-[#c3bad0]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
