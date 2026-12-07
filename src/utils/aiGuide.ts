import type {
  CompatibilityResult,
  DailyInsight,
  FullNumerologyChart,
  PalmScanResult,
  PersonalYearForecast,
  UserProfile,
} from '../types/numerisync';
import { getFirstName } from './numerology';

export interface AiGuideContext {
  profile: UserProfile;
  chart: FullNumerologyChart;
  daily: DailyInsight;
  personalYear: PersonalYearForecast;
  latestPalm: PalmScanResult | null;
  latestCompatibility: CompatibilityResult | null;
}

export interface AiGuideResponse {
  content: string;
  suggestedFollowUps: string[];
}

export function generateAiGuideResponse(
  rawQuery: string,
  ctx: AiGuideContext,
): AiGuideResponse {
  const q = rawQuery.toLowerCase().trim();
  const firstName = getFirstName(ctx.profile.name);
  const { lifePath, expression, soulUrge } = ctx.chart;
  const { personalYear, daily, latestPalm, latestCompatibility } = ctx;

  // 1. Life Path / Purpose / Identity
  if (
    q.includes('life path') ||
    q.includes('who am i') ||
    q.includes('purpose') ||
    q.includes('number mean')
  ) {
    return {
      content:
        `✨ **Life Path ${lifePath.number} — ${lifePath.title}**\n\n` +
        `${firstName}, your core Life Path is **${lifePath.number}**. ${lifePath.fullDescription}\n\n` +
        `• **Core Strengths:** ${lifePath.strengths.join(', ')}\n` +
        `• **Expression Number ${expression.number} (${expression.title}):** Shapes how you bring your gifts into the world.\n` +
        `• **Soul Urge ${soulUrge.number} (${soulUrge.title}):** Fuels what quietly motivates your heart.\n\n` +
        `**Cosmic Guidance:** ${lifePath.lifeGuidance}`,
      suggestedFollowUps: [
        'Will I find success in my career?',
        'How does my palm align with my Life Path?',
        `What should I expect in Personal Year ${personalYear.personalYearNumber}?`,
      ],
    };
  }

  // 2. Career / Money / Success / Work
  if (
    q.includes('career') ||
    q.includes('job') ||
    q.includes('work') ||
    q.includes('success') ||
    q.includes('money') ||
    q.includes('business')
  ) {
    const fateInsight = latestPalm
      ? `\n• **Palm Fate Line (${latestPalm.lines.fate.score}% harmony):** ${latestPalm.lines.fate.shortSummary} ${latestPalm.lines.head.shortSummary}`
      : '';
    return {
      content:
        `💼 **Career & Abundance Forecast for ${firstName}**\n\n` +
        `With **Life Path ${lifePath.number} (${lifePath.title})** and **Expression ${expression.number}**, your natural path thrives when depth meets strategic influence:\n\n` +
        `• **Natural Arena:** ${lifePath.careerAdvice}\n` +
        `• **Personal Year ${personalYear.personalYearNumber} (${personalYear.year}):** ${personalYear.career} (${personalYear.headline})\n` +
        fateInsight +
        `\n\n**Action Step:** Lean into ${lifePath.traits[0].toLowerCase()} mastery this month — your lucky number **${daily.luckyNumber}** highlights bold decisions made with calm clarity.`,
      suggestedFollowUps: [
        'What are my lucky numbers?',
        'Tell me about my Personal Year',
        'What does my Soul Urge say?',
      ],
    };
  }

  // 3. Lucky numbers / colors / gems / daily forecast
  if (
    q.includes('lucky') ||
    q.includes('color') ||
    q.includes('gem') ||
    q.includes('today') ||
    q.includes('daily') ||
    q.includes('affirmation')
  ) {
    return {
      content:
        `🍀 **Your Cosmic Luck Profile (${daily.formattedDate})**\n\n` +
        `Today carries a **Personal Day ${daily.personalDayNumber}** vibration for you, ${firstName}:\n\n` +
        `• **Lucky Number:** ${daily.luckyNumber} (alongside your core Life Path ${lifePath.number})\n` +
        `• **Lucky Color:** ${daily.luckyColor}\n` +
        `• **Lucky Gem:** ${daily.luckyGem}\n` +
        `• **Today's Guidance:** ${daily.guidanceSnippet}\n\n` +
        `🧘 **Affirmation:** _"${daily.affirmation}"_`,
      suggestedFollowUps: [
        'What does my life path number mean?',
        'How is my love compatibility looking?',
        'Interpret my latest palm scan',
      ],
    };
  }

  // 4. Palm Reading
  if (
    q.includes('palm') ||
    q.includes('hand') ||
    q.includes('heart line') ||
    q.includes('head line') ||
    q.includes('life line') ||
    q.includes('fate line')
  ) {
    if (!latestPalm) {
      return {
        content:
          `🖐️ **Palm & Numerology Alignment**\n\n` +
          `${firstName}, you haven't saved a live camera scan yet! Open **Palm Reading** and tap **Open Camera & Scan Palm** (or upload a photo) so I can examine your Heart, Head, Life, and Fate lines alongside your **Life Path ${lifePath.number}** chart.`,
        suggestedFollowUps: [
          'What does my life path number mean?',
          'What are my lucky numbers?',
        ],
      };
    }

    return {
      content:
        `🖐️ **Your ${latestPalm.handSide.toUpperCase()} Hand (${latestPalm.handElement} Element) Reading**\n\n` +
        `${latestPalm.summary}\n\n` +
        `• **Heart Line (${latestPalm.lines.heart.score}%):** ${latestPalm.lines.heart.shortSummary}\n` +
        `• **Head Line (${latestPalm.lines.head.score}%):** ${latestPalm.lines.head.shortSummary}\n` +
        `• **Life Line (${latestPalm.lines.life.score}%):** ${latestPalm.lines.life.shortSummary}\n` +
        `• **Fate Line (${latestPalm.lines.fate.score}%):** ${latestPalm.lines.fate.shortSummary}\n\n` +
        `Together with **Life Path ${lifePath.number}**, your **${latestPalm.handElement} Hand** confirms strong inner clarity and steady upward momentum.`,
      suggestedFollowUps: [
        'Will I find success in my career?',
        'How does my Heart Line affect relationships?',
        'What are my lucky numbers?',
      ],
    };
  }

  // 5. Love / Relationships / Compatibility
  if (
    q.includes('love') ||
    q.includes('partner') ||
    q.includes('relationship') ||
    q.includes('compat') ||
    q.includes('marriage') ||
    q.includes('heart')
  ) {
    const compatText = latestCompatibility
      ? `\n\n💞 **Latest Match (${latestCompatibility.partnerName} · Life Path ${latestCompatibility.partnerNumber}):** **${latestCompatibility.score}%** — ${latestCompatibility.summary}`
      : '';
    const palmHeart = latestPalm
      ? `\n• **Palm Heart Line:** ${latestPalm.lines.heart.detailedReading}`
      : '';

    return {
      content:
        `💛 **Love & Relationship Guidance for ${firstName}**\n\n` +
        `• **Life Path ${lifePath.number} in Love:** ${lifePath.loveAdvice}\n` +
        `• **Soul Urge ${soulUrge.number} (${soulUrge.title}):** Your heart craves ${soulUrge.traits.slice(0, 3).join(', ').toLowerCase()} resonance.\n` +
        `• **Personal Year ${personalYear.personalYearNumber} Love Outlook:** ${personalYear.relationships}` +
        palmHeart +
        compatText,
      suggestedFollowUps: [
        'What are my best compatible numbers?',
        'What does my Soul Urge say?',
        'What should I focus on today?',
      ],
    };
  }

  // 6. Personal Year / Month / Future
  if (
    q.includes('year') ||
    q.includes('month') ||
    q.includes('future') ||
    q.includes('expect') ||
    q.includes('2026') ||
    q.includes('2025') ||
    q.includes('2027')
  ) {
    const currentMonthIdx = new Date().getMonth();
    const currentMonthForecast = personalYear.monthlyForecasts[currentMonthIdx];
    return {
      content:
        `🌙 **Personal Year ${personalYear.personalYearNumber} (${personalYear.year})**\n\n` +
        `**${personalYear.headline}** — ${personalYear.summary}\n\n` +
        `• **Career:** ${personalYear.career}\n` +
        `• **Relationships:** ${personalYear.relationships}\n` +
        `• **Health:** ${personalYear.health}\n` +
        (currentMonthForecast
          ? `\n📅 **Current Month (${currentMonthForecast.monthName} — Personal Month ${currentMonthForecast.personalMonthNumber}):** _${currentMonthForecast.theme}_ — ${currentMonthForecast.focus}`
          : ''),
      suggestedFollowUps: [
        'Will I find success in my career?',
        'What are my lucky numbers?',
        'Interpret my latest palm scan',
      ],
    };
  }

  // 7. Expression / Soul Urge / Master numbers
  if (q.includes('expression') || q.includes('soul urge') || q.includes('name') || q.includes('master')) {
    return {
      content:
        `🔮 **Your Name & Soul Blueprint**\n\n` +
        `From your full name **${ctx.profile.name}**:\n` +
        `• **Expression Number ${expression.number} (${expression.title}):** ${expression.fullDescription}\n` +
        `• **Soul Urge Number ${soulUrge.number} (${soulUrge.title}):** ${soulUrge.fullDescription}\n\n` +
        `**Growth Tip:** Combine your **${lifePath.traits[0]}** Life Path with your **${soulUrge.traits[0]}** inner drive.`,
      suggestedFollowUps: [
        'What does my life path number mean?',
        'How is my love compatibility looking?',
        'What are my lucky numbers?',
      ],
    };
  }

  // 8. Best compatible numbers
  if (q.includes('best') && (q.includes('match') || q.includes('number'))) {
    const harmonious: Record<number, string> = {
      1: '3, 5, and 9',
      2: '4, 6, and 8',
      3: '1, 5, and 9 (plus insightful synergy with 7)',
      4: '2, 6, and 8',
      5: '1, 3, and 7',
      6: '2, 4, and 9',
      7: '3, 5, 7, and 9',
      8: '2, 4, and 6',
      9: '1, 3, and 6',
      11: '2, 6, and 9',
      22: '4, 6, and 8',
      33: '3, 6, and 9',
    };
    const list = harmonious[lifePath.number] ?? '3, 5, and 9';
    return {
      content:
        `∞ **Most Harmonious Numbers for Life Path ${lifePath.number}**\n\n` +
        `${firstName}, your **${lifePath.title}** energy resonates most effortlessly with **${list}**.\n\n` +
        `• **Natural Chemistry:** Numbers that spark playful dialogue and mutual respect.\n` +
        `• **Try it live:** Open the **Compatibility** screen to enter any partner’s name and birthdate for an exact percentage & 4-dimension harmony breakdown!`,
      suggestedFollowUps: [
        'How is my love compatibility looking?',
        'What does my life path number mean?',
        'What are my lucky numbers?',
      ],
    };
  }

  // Fallback comprehensive cosmic guidance
  return {
    content:
      `✨ **Cosmic Guidance for ${firstName}**\n\n` +
      `Aligning your **Life Path ${lifePath.number} (${lifePath.title})**, **Personal Year ${personalYear.personalYearNumber}**, and today's **Personal Day ${daily.personalDayNumber}**:\n\n` +
      `• **Focus Today:** ${daily.guidanceSnippet}\n` +
      `• **Life Path Reminder:** ${lifePath.lifeGuidance}\n` +
      `• **Key Alignment:** Keep **${daily.luckyColor}** or **${daily.luckyGem}** top of mind and lean on your **${lifePath.traits[1].toLowerCase()}** strength.\n\n` +
      `Ask me specifically about your **career**, **love compatibility**, **palm lines**, **lucky numbers**, or **personal year** for a deeper reading!`,
    suggestedFollowUps: [
      'What does my life path number mean?',
      'Will I find success in my career?',
      'Interpret my latest palm scan',
    ],
  };
}
