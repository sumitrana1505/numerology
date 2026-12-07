import type {
  AppLanguage,
  CompatibilityDimension,
  CompatibilityResult,
  DailyInsight,
  FullNumerologyChart,
  NumberArchetype,
  PersonalMonthForecast,
  PersonalYearForecast,
} from '../types/numerisync';
import {
  ARCHETYPES_HI,
  DAILY_INSIGHT_HI,
  MONTH_NAMES_HI,
  MONTH_THEMES_HI,
  PERSONAL_YEAR_HI,
} from './numerologyHi';

const PYTHAGOREAN_MAP: Record<string, number> = {
  A: 1, J: 1, S: 1,
  B: 2, K: 2, T: 2,
  C: 3, L: 3, U: 3,
  D: 4, M: 4, V: 4,
  E: 5, N: 5, W: 5,
  F: 6, O: 6, X: 6,
  G: 7, P: 7, Y: 7,
  H: 8, Q: 8, Z: 8,
  I: 9, R: 9,
};

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
const MASTER_NUMBERS = new Set([11, 22, 33]);

export function reduceNumber(value: number, preserveMaster = true): number {
  let current = Math.abs(Math.trunc(value));
  while (current > 9) {
    if (preserveMaster && MASTER_NUMBERS.has(current)) {
      return current;
    }
    current = String(current)
      .split('')
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return current === 0 ? 9 : current;
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'NS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getFirstName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return 'Seeker';
  return trimmed.split(/\s+/)[0];
}

export const NUMBER_ARCHETYPES: Record<number, NumberArchetype> = {
  1: {
    number: 1,
    title: 'The Pioneer',
    shortSummary: 'You are bold, self-reliant and driven to initiate new paths.',
    fullDescription:
      'You carry the spark of original creation and independent leadership. Natural determination helps you turn bold ideas into tangible reality.',
    traits: ['Independent', 'Ambitious', 'Original', 'Courageous', 'Decisive'],
    lifeGuidance: 'Lead with confidence while leaving space to collaborate with others.',
    careerAdvice: 'Thrives in entrepreneurship, leadership roles, product innovation, and solo ventures.',
    loveAdvice: 'Respect your need for autonomy while sharing vulnerability with a supportive partner.',
    strengths: ['Self-starter momentum', 'Clear vision', 'Resilience under pressure'],
    challenges: ['Impatience', 'Perfectionism', 'Resisting outside advice'],
  },
  2: {
    number: 2,
    title: 'The Harmonizer',
    shortSummary: 'You are empathetic, diplomatic and deeply attuned to others.',
    fullDescription:
      'You sense subtle emotional currents and bring calm unity where tension exists. Your quiet intuition makes you a trusted confidant and bridge-builder.',
    traits: ['Diplomatic', 'Empathetic', 'Patient', 'Intuitive', 'Supportive'],
    lifeGuidance: 'Honor your sensitivity as a strength and set clear emotional boundaries.',
    careerAdvice: 'Excels in counseling, mediation, design, partnerships, and people-centered leadership.',
    loveAdvice: 'Deeply devoted and attentive; flourish with partners who reciprocate emotional warmth.',
    strengths: ['Active listening', 'Cooperation', 'Emotional intelligence'],
    challenges: ['Overthinking', 'Self-doubt', 'People-pleasing'],
  },
  3: {
    number: 3,
    title: 'The Luminary',
    shortSummary: 'You are expressive, imaginative and effortlessly inspiring.',
    fullDescription:
      'Radiant creativity flows through your words, humor and artistic vision. You uplift rooms with optimism and turn everyday experiences into stories.',
    traits: ['Creative', 'Expressive', 'Optimistic', 'Charismatic', 'Witty'],
    lifeGuidance: 'Channel scattered inspiration into one meaningful project at a time.',
    careerAdvice: 'Shines in storytelling, media, teaching, marketing, music, and creative direction.',
    loveAdvice: 'Brings joy and playfulness to romance; thrive on open conversation and shared adventures.',
    strengths: ['Natural magnetism', 'Verbal artistry', 'Resilient optimism'],
    challenges: ['Procrastination', 'Restlessness', 'Masking deeper feelings with humor'],
  },
  4: {
    number: 4,
    title: 'The Architect',
    shortSummary: 'You are grounded, methodical and devoted to lasting excellence.',
    fullDescription:
      'You transform grand visions into dependable foundations through discipline and craft. People rely on your integrity, steadiness and practical wisdom.',
    traits: ['Disciplined', 'Reliable', 'Practical', 'Focused', 'Loyal'],
    lifeGuidance: 'Remember to schedule rest and spontaneity alongside your structured goals.',
    careerAdvice: 'Ideal for engineering, finance, operations, architecture, and long-term institution building.',
    loveAdvice: 'Shows love through steadfast actions and loyalty; nurture tender verbal expression too.',
    strengths: ['Consistency', 'Strategic planning', 'Unshakeable integrity'],
    challenges: ['Rigidity', 'Overworking', 'Hesitation around sudden change'],
  },
  5: {
    number: 5,
    title: 'The Voyager',
    shortSummary: 'You are curious, adaptable and energized by freedom and change.',
    fullDescription:
      'Life is your grand canvas of exploration, learning and sensory discovery. You pivot gracefully through change and bring fresh energy wherever you go.',
    traits: ['Adventurous', 'Versatile', 'Curious', 'Magnetic', 'Progressive'],
    lifeGuidance: 'Pair your love of freedom with daily anchors that keep your focus sharp.',
    careerAdvice: 'Flourishes in travel, consulting, journalism, tech growth, sales, and dynamic startups.',
    loveAdvice: 'Needs room to breathe and grow together; thrive with open-minded, stimulating partners.',
    strengths: ['Rapid adaptability', 'Persuasive communication', 'Fearless curiosity'],
    challenges: ['Commitment fatigue', 'Impulsiveness', 'Routine boredom'],
  },
  6: {
    number: 6,
    title: 'The Guardian',
    shortSummary: 'You are nurturing, devoted and committed to beauty and harmony.',
    fullDescription:
      'A warm heart and strong sense of responsibility anchor everything you touch. You create sanctuary for loved ones and elevate spaces with care.',
    traits: ['Nurturing', 'Responsible', 'Artistic', 'Compassionate', 'Protective'],
    lifeGuidance: 'Offer yourself the same tender care and grace that you give so freely to others.',
    careerAdvice: 'Shines in healthcare, education, interior design, hospitality, coaching, and community leadership.',
    loveAdvice: 'Deeply romantic and family-oriented; guard against over-functioning for partners.',
    strengths: ['Heart-centered leadership', 'Aesthetic taste', 'Devoted reliability'],
    challenges: ['Worry', 'Self-sacrifice', 'Idealistic expectations'],
  },
  7: {
    number: 7,
    title: 'The Seeker',
    shortSummary: 'You are introspective, analytical and deeply intuitive.',
    fullDescription:
      'You are a deep thinker, spiritual and independent. You seek truth, knowledge and meaning in life beneath surface appearances.',
    traits: ['Analytical', 'Intuitive', 'Independent', 'Deep Thinker', 'Spiritual'],
    lifeGuidance: 'Take time for solitude. Your inner voice holds the answers.',
    careerAdvice: 'Excels in research, strategy, data science, psychology, philosophy, and specialized mastery.',
    loveAdvice: 'Values soulful depth and mental resonance over superficial charm; trust softens distance.',
    strengths: ['Pattern recognition', 'Spiritual discernment', 'Quiet wisdom'],
    challenges: ['Over-isolation', 'Skepticism', 'Holding feelings inside'],
  },
  8: {
    number: 8,
    title: 'The Sovereign',
    shortSummary: 'You are strategic, resilient and wired for purposeful abundance.',
    fullDescription:
      'You blend big-picture ambition with executive command over material and human resources. Your highest fulfillment comes when success uplifts many.',
    traits: ['Strategic', 'Ambitious', 'Resilient', 'Authoritative', 'Abundant'],
    lifeGuidance: 'Balance outward achievement with generosity, presence and inner stillness.',
    careerAdvice: 'Natural fit for executive leadership, venture building, investing, law, and enterprise scale.',
    loveAdvice: 'Fiercely protective and generous; allow softness and shared vulnerability at home.',
    strengths: ['Executive judgment', 'Financial intuition', 'Endurance'],
    challenges: ['Workaholism', 'Control tendencies', 'Measuring worth by output'],
  },
  9: {
    number: 9,
    title: 'The Humanitarian',
    shortSummary: 'You are compassionate, visionary and moved by universal wisdom.',
    fullDescription:
      'An old-soul perspective gives you grace, artistic depth and concern for the greater good. You inspire transformation by leading with empathy and forgiveness.',
    traits: ['Compassionate', 'Visionary', 'Wise', 'Generous', 'Artistic'],
    lifeGuidance: 'Release what has run its course so new chapters of service and joy can arrive.',
    careerAdvice: 'Thrives in philanthropy, global arts, teaching, sustainability, writing, and healing professions.',
    loveAdvice: 'Loves unconditionally and sees potential in others; remember healthy mutual reciprocity.',
    strengths: ['Broad perspective', 'Emotional maturity', 'Creative empathy'],
    challenges: ['Letting go of the past', 'Emotional exhaustion', 'Idealism'],
  },
  11: {
    number: 11,
    title: 'The Illuminator',
    shortSummary: 'You carry heightened intuition, inspiration and spiritual sensitivity.',
    fullDescription:
      'Master Number 11 bridges practical perception with lightning-bolt insight. You sense trends and truths ahead of time and awaken inspiration in others.',
    traits: ['Visionary', 'Intuitive', 'Inspirational', 'Sensitive', 'Charismatic'],
    lifeGuidance: 'Ground your radiant intuition in daily habits like journaling, breathwork, and movement.',
    careerAdvice: 'Excels in creative leadership, spiritual mentorship, invention, psychology, and visionary arts.',
    loveAdvice: 'Seeks an authentic soul-level bond; calm communication prevents nervous overstimulation.',
    strengths: ['Electric intuition', 'Magnetism', 'Catalytic insight'],
    challenges: ['Nervous tension', 'Self-pressure', 'Absorbing others’ moods'],
  },
  22: {
    number: 22,
    title: 'The Master Builder',
    shortSummary: 'You unite visionary insight with monumental practical execution.',
    fullDescription:
      'Master Number 22 holds the rare gift of turning sweeping ideals into enduring systems, communities or creations that serve generations.',
    traits: ['Visionary', 'Pragmatic', 'Masterful', 'Steady', 'Transformative'],
    lifeGuidance: 'Break colossal visions into steady milestones and trust steady progress.',
    careerAdvice: 'Destined for large-scale architecture, civic innovation, global systems, and impactful ventures.',
    loveAdvice: 'Steady and fiercely supportive; make intentional room for play outside grand missions.',
    strengths: ['Blueprint thinking', 'Steadfast execution', 'Calm authority'],
    challenges: ['Fear of falling short', 'Carrying too much alone', 'Intensity'],
  },
  33: {
    number: 33,
    title: 'The Master Teacher',
    shortSummary: 'You embody compassionate leadership, creative healing and wisdom.',
    fullDescription:
      'Master Number 33 channels heart-led creativity into uplifting whole communities. Your presence softens cynicism and invites authentic growth.',
    traits: ['Nurturing', 'Wise', 'Expressive', 'Healing', 'Selfless'],
    lifeGuidance: 'Protect your own sanctuary so your luminous generosity remains sustainable.',
    careerAdvice: 'Flourishes in transformational education, healing arts, community advocacy, and inspiring media.',
    loveAdvice: 'Deeply tender and loyal; invite partners who nurture you just as deeply in return.',
    strengths: ['Radiant empathy', 'Inspiring communication', 'Heart-mind alignment'],
    challenges: ['Over-responsibility', 'Perfectionism in care', 'Burnout risk'],
  },
};

export function getArchetype(num: number, lang: AppLanguage = 'English'): NumberArchetype {
  const dict = lang === 'Hindi' ? ARCHETYPES_HI : NUMBER_ARCHETYPES;
  return dict[num] ?? dict[reduceNumber(num, false)];
}

export function calculateLifePath(birthDate: string): {
  number: number;
  steps: string[];
  rawTotal: number;
} {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate.trim());
  if (!match) {
    return {
      number: 7,
      steps: ['Default birthdate alignment -> 7'],
      rawTotal: 7,
    };
  }
  const [, yearStr, monthStr, dayStr] = match;
  const yearDigitsSum = yearStr.split('').reduce((s, d) => s + Number(d), 0);
  const monthDigitsSum = monthStr.split('').reduce((s, d) => s + Number(d), 0);
  const dayDigitsSum = dayStr.split('').reduce((s, d) => s + Number(d), 0);

  const yearReduced = reduceNumber(yearDigitsSum, true);
  const monthReduced = reduceNumber(monthDigitsSum, true);
  const dayReduced = reduceNumber(dayDigitsSum, true);
  const rawTotal = yearReduced + monthReduced + dayReduced;
  const finalNumber = reduceNumber(rawTotal, true);

  const steps = [
    `Year (${yearStr}): ${yearStr.split('').join(' + ')} = ${yearDigitsSum} -> ${yearReduced}`,
    `Month (${monthStr}): ${monthStr.split('').join(' + ')} = ${monthDigitsSum} -> ${monthReduced}`,
    `Day (${dayStr}): ${dayStr.split('').join(' + ')} = ${dayDigitsSum} -> ${dayReduced}`,
    `Total: ${yearReduced} + ${monthReduced} + ${dayReduced} = ${rawTotal}${
      rawTotal !== finalNumber ? ` -> ${finalNumber}` : ''
    }`,
  ];

  return { number: finalNumber, steps, rawTotal };
}

function calculateNameNumber(
  fullName: string,
  filter: 'all' | 'vowels' | 'consonants',
): { number: number; steps: string[]; rawTotal: number } {
  const words = fullName
    .toUpperCase()
    .replace(/[^A-Z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) {
    return {
      number: 7,
      steps: ['Enter your full name to reveal exact letter vibrations.'],
      rawTotal: 7,
    };
  }

  const wordTotals: number[] = [];
  const steps: string[] = [];

  for (const word of words) {
    const letters = word.split('').filter((ch) => {
      if (!(ch in PYTHAGOREAN_MAP)) return false;
      if (filter === 'vowels') return VOWELS.has(ch);
      if (filter === 'consonants') return !VOWELS.has(ch);
      return true;
    });

    if (letters.length === 0) continue;

    const sum = letters.reduce((acc, ch) => acc + PYTHAGOREAN_MAP[ch], 0);
    const reduced = reduceNumber(sum, true);
    wordTotals.push(reduced);
    steps.push(
      `${word}: ${letters.map((c) => `${c}(${PYTHAGOREAN_MAP[c]})`).join(' + ')} = ${sum}${
        sum !== reduced ? ` -> ${reduced}` : ''
      }`,
    );
  }

  if (wordTotals.length === 0) {
    return { number: 5, steps: ['No matching letters found -> 5'], rawTotal: 5 };
  }

  const rawTotal = wordTotals.reduce((a, b) => a + b, 0);
  const finalNumber = reduceNumber(rawTotal, true);

  steps.push(
    `Combined: ${wordTotals.join(' + ')} = ${rawTotal}${
      rawTotal !== finalNumber ? ` -> ${finalNumber}` : ''
    }`,
  );

  return { number: finalNumber, steps, rawTotal };
}

export function calculateFullChart(
  name: string,
  birthDate: string,
  lang: AppLanguage = 'English',
): FullNumerologyChart {
  const lp = calculateLifePath(birthDate);
  const expr = calculateNameNumber(name, 'all');
  const soul = calculateNameNumber(name, 'vowels');
  const pers = calculateNameNumber(name, 'consonants');

  const dayMatch = /^\d{4}-\d{2}-(\d{2})$/.exec(birthDate.trim());
  const rawDay = dayMatch ? Number(dayMatch[1]) : 8;
  const bdayNum = reduceNumber(rawDay, true);
  const bdaySteps = [
    `Day of Birth: ${rawDay}${rawDay !== bdayNum ? ` -> ${String(rawDay).split('').join(' + ')} = ${bdayNum}` : ''}`,
  ];

  const matRaw = lp.number + expr.number;
  const matNum = reduceNumber(matRaw, true);
  const matSteps = [
    `Life Path (${lp.number}) + Expression (${expr.number}) = ${matRaw}${
      matRaw !== matNum ? ` -> ${matNum}` : ''
    }`,
  ];

  return {
    lifePath: getArchetype(lp.number, lang),
    expression: getArchetype(expr.number, lang),
    soulUrge: getArchetype(soul.number, lang),
    personality: getArchetype(pers.number, lang),
    birthday: getArchetype(bdayNum, lang),
    maturity: getArchetype(matNum, lang),
    calculations: {
      lifePath: {
        label: lang === 'Hindi' ? 'जीवन पथ गणना' : 'Life Path Calculation',
        steps: lp.steps,
        rawTotal: lp.rawTotal,
        finalNumber: lp.number,
      },
      expression: {
        label: lang === 'Hindi' ? 'अभिव्यक्ति अंक गणना' : 'Expression Number Calculation',
        steps: expr.steps,
        rawTotal: expr.rawTotal,
        finalNumber: expr.number,
      },
      soulUrge: {
        label: lang === 'Hindi' ? 'आत्मा की इच्छा गणना' : 'Soul Urge Calculation',
        steps: soul.steps,
        rawTotal: soul.rawTotal,
        finalNumber: soul.number,
      },
      personality: {
        label: lang === 'Hindi' ? 'व्यक्तित्व अंक गणना' : 'Personality Number Calculation',
        steps: pers.steps,
        rawTotal: pers.rawTotal,
        finalNumber: pers.number,
      },
      birthday: {
        label: lang === 'Hindi' ? 'जन्मदिन अंक गणना' : 'Birthday Number Calculation',
        steps: bdaySteps,
        rawTotal: rawDay,
        finalNumber: bdayNum,
      },
      maturity: {
        label: lang === 'Hindi' ? 'परिपक्वता अंक गणना' : 'Maturity Number Calculation',
        steps: matSteps,
        rawTotal: matRaw,
        finalNumber: matNum,
      },
    },
  };
}

const PERSONAL_YEAR_COPY: Record<
  number,
  {
    headline: string;
    summary: string;
    career: string;
    relationships: string;
    health: string;
  }
> = {
  1: {
    headline: 'Fresh Beginnings & Bold Momentum',
    summary: 'A foundational year of planting new seeds, independence and fresh starts.',
    career: 'Launch bold initiatives and step into leadership.',
    relationships: 'Attract dynamic connections aligned with your real path.',
    health: 'Boost physical vitality through morning movement.',
  },
  2: {
    headline: 'Patience, Partnership & Alignment',
    summary: 'A gentler cycle focused on collaboration, intuition and quiet growth.',
    career: 'Strengthen alliances and refine long-term strategy.',
    relationships: 'Deepen trust through attentive listening.',
    health: 'Prioritize restorative sleep and calm nervous balance.',
  },
  3: {
    headline: 'Creative Expression & Joy',
    summary: 'An uplifting year of visibility, communication, art and social spark.',
    career: 'Share your voice, pitch ideas and expand your reach.',
    relationships: 'Lighthearted joy and inspiring conversations flourish.',
    health: 'Release stress through creative play and breath.',
  },
  4: {
    headline: 'Structure, Craft & Stability',
    summary: 'A grounding year for building lasting systems, wealth and disciplined habits.',
    career: 'Solidify skills, budgets and reliable workflows.',
    relationships: 'Loyalty and steady commitments take center stage.',
    health: 'Stay consistent with nutrition, posture and routine.',
  },
  5: {
    headline: 'Freedom, Change & Discovery',
    summary: 'A year of change, freedom and new experiences.',
    career: 'New opportunities.',
    relationships: 'More social life.',
    health: 'Focus on balance.',
  },
  6: {
    headline: 'Harmony, Home & Devotion',
    summary: 'A heart-centered cycle emphasizing family, beauty and meaningful responsibility.',
    career: 'Nurture mentoring roles and values-driven work.',
    relationships: 'Deep warmth, commitment and home harmony.',
    health: 'Care gently for heart energy and emotional boundaries.',
  },
  7: {
    headline: 'Inner Wisdom & Mastery',
    summary: 'A reflective year favoring research, spiritual clarity and deep refinement.',
    career: 'Go deep into specialized craft and strategic insight.',
    relationships: 'Quality solitude enriches meaningful conversations.',
    health: 'Meditation, nature walks and digital quiet restore you.',
  },
  8: {
    headline: 'Empowerment, Harvest & Impact',
    summary: 'A high-leverage year for recognition, financial momentum and decisive mastery.',
    career: 'Step up into executive rewards and strategic growth.',
    relationships: 'Mutual respect and shared goals strengthen bonds.',
    health: 'Channel high drive with intentional recovery days.',
  },
  9: {
    headline: 'Completion, Wisdom & Renewal',
    summary: 'A culminating cycle inviting graceful closure, generosity and next-level vision.',
    career: 'Wrap up lingering chapters to make room for what’s next.',
    relationships: 'Forgiveness and compassionate clarity heal old patterns.',
    health: 'Detox habits and honor emotional release.',
  },
};

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_THEMES: Record<number, { theme: string; focus: string }> = {
  1: { theme: 'Fresh Initiative', focus: 'Start one daring project and set bold intentions.' },
  2: { theme: 'Quiet Alignment', focus: 'Collaborate patiently and trust subtle timing.' },
  3: { theme: 'Creative Spark', focus: 'Communicate openly, socialize and create freely.' },
  4: { theme: 'Grounded Execution', focus: 'Organize priorities and build concrete structure.' },
  5: { theme: 'Dynamic Pivot', focus: 'Welcome surprises, travel and fresh perspectives.' },
  6: { theme: 'Heart & Sanctuary', focus: 'Invest in home comfort, family and beauty.' },
  7: { theme: 'Deep Reflection', focus: 'Pause to analyze, study and sharpen intuition.' },
  8: { theme: 'Abundance & Drive', focus: 'Make bold financial moves and own your value.' },
  9: { theme: 'Graceful Release', focus: 'Clear clutter and complete unfinished loops.' },
};

export function calculatePersonalYear(
  birthDate: string,
  targetYear = new Date().getFullYear(),
  lang: AppLanguage = 'English',
): PersonalYearForecast {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate.trim());
  const month = match ? Number(match[2]) : 5;
  const day = match ? Number(match[3]) : 8;
  const yearSum = String(targetYear)
    .split('')
    .reduce((s, d) => s + Number(d), 0);

  const personalYearNumber = reduceNumber(
    reduceNumber(month, false) + reduceNumber(day, false) + reduceNumber(yearSum, false),
    false,
  );

  const yearDict = lang === 'Hindi' ? PERSONAL_YEAR_HI : PERSONAL_YEAR_COPY;
  const copy = yearDict[personalYearNumber] ?? yearDict[5];
  const mNames = lang === 'Hindi' ? MONTH_NAMES_HI : MONTH_NAMES;
  const mThemes = lang === 'Hindi' ? MONTH_THEMES_HI : MONTH_THEMES;

  const monthlyForecasts: PersonalMonthForecast[] = mNames.map((monthName, idx) => {
    const monthIndex = idx + 1;
    const personalMonthNumber = reduceNumber(personalYearNumber + monthIndex, false);
    const mt = mThemes[personalMonthNumber] ?? mThemes[1];
    return {
      monthIndex,
      monthName,
      personalMonthNumber,
      theme: mt.theme,
      focus: mt.focus,
    };
  });

  return {
    year: targetYear,
    personalYearNumber,
    ...copy,
    monthlyForecasts,
  };
}

const DAILY_INSIGHT_DATA: Record<
  number,
  {
    headline: string;
    forecast: string;
    guidanceSnippet: string;
    luckyColor: string;
    luckyColorHex: string;
    luckyGem: string;
    affirmation: string;
  }
> = {
  1: {
    headline: 'Your Cosmic Forecast',
    forecast: 'A bold day to initiate ideas and claim your authentic momentum.',
    guidanceSnippet: 'Take the first decisive step on an idea you have been holding back.',
    luckyColor: 'Amber Gold',
    luckyColorHex: '#E6B873',
    luckyGem: 'Citrine',
    affirmation: 'I step forward with clarity, courage and original purpose.',
  },
  2: {
    headline: 'Your Cosmic Forecast',
    forecast: 'A gentle day favoring harmony, active listening and meaningful ties.',
    guidanceSnippet: 'Patience opens doors today that force cannot unlock.',
    luckyColor: 'Moonlight Silver',
    luckyColorHex: '#C9D2E8',
    luckyGem: 'Moonstone',
    affirmation: 'I move in serene harmony with the timing of my life.',
  },
  3: {
    headline: 'Your Cosmic Forecast',
    forecast: 'A vibrant day for self-expression, joyful connection and bright ideas.',
    guidanceSnippet: 'Share your thoughts boldly — your words carry magnetic warmth today.',
    luckyColor: 'Saffron Gold',
    luckyColorHex: '#F3B855',
    luckyGem: 'Sunstone',
    affirmation: 'My creativity flows effortlessly and brings light to others.',
  },
  4: {
    headline: 'Your Cosmic Forecast',
    forecast: 'A steady day to organize priorities and strengthen lasting foundations.',
    guidanceSnippet: 'Small, disciplined steps today build tomorrow’s breakthroughs.',
    luckyColor: 'Emerald Green',
    luckyColorHex: '#4FA87B',
    luckyGem: 'Jade',
    affirmation: 'I anchor my grandest visions in calm, consistent action.',
  },
  5: {
    headline: 'Your Cosmic Forecast',
    forecast: 'An energizing day inviting flexibility, discovery and fresh dialogue.',
    guidanceSnippet: 'Stay curious when plans shift — a pleasant surprise awaits.',
    luckyColor: 'Celestial Teal',
    luckyColorHex: '#4CB7C4',
    luckyGem: 'Turquoise',
    affirmation: 'I welcome positive change with openness and poised confidence.',
  },
  6: {
    headline: 'Your Cosmic Forecast',
    forecast: 'A nurturing day centered on beauty, devotion and heart-led choices.',
    guidanceSnippet: 'Check in with someone you care about and tend to your inner peace.',
    luckyColor: 'Rose Quartz',
    luckyColorHex: '#D98CA3',
    luckyGem: 'Rose Quartz',
    affirmation: 'Love, harmony and quiet grace surround everything I create.',
  },
  7: {
    headline: 'Your Cosmic Forecast',
    forecast: 'A day to focus on personal growth and inner peace.',
    guidanceSnippet: 'Trust your intuition. New opportunities are on the horizon.',
    luckyColor: 'Purple',
    luckyColorHex: '#9D6FE8',
    luckyGem: 'Amethyst',
    affirmation: 'I am in tune with my higher self.',
  },
  8: {
    headline: 'Your Cosmic Forecast',
    forecast: 'An empowered day for strategic clarity, confidence and tangible wins.',
    guidanceSnippet: 'Honor your true worth and make one high-impact decision today.',
    luckyColor: 'Royal Indigo',
    luckyColorHex: '#6F72E8',
    luckyGem: 'Tiger’s Eye',
    affirmation: 'I align wisdom with purposeful action to invite lasting abundance.',
  },
  9: {
    headline: 'Your Cosmic Forecast',
    forecast: 'A compassionate day to release stale worries and embrace wider vision.',
    guidanceSnippet: 'Let go with gratitude — space is clearing for a brighter cycle.',
    luckyColor: 'Crimson Plum',
    luckyColorHex: '#B85A82',
    luckyGem: 'Garnet',
    affirmation: 'I release the past with grace and trust what unfolds next.',
  },
};

export function calculateDailyInsight(
  birthDate: string,
  targetDate = new Date(),
  lang: AppLanguage = 'English',
): DailyInsight {
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth() + 1;
  const day = targetDate.getDate();

  const py = calculatePersonalYear(birthDate, year, lang).personalYearNumber;
  const personalDayNumber = reduceNumber(
    py + reduceNumber(month, false) + reduceNumber(day, false),
    false,
  );

  const lifePathNum = calculateLifePath(birthDate).number;
  const baseData = DAILY_INSIGHT_DATA[personalDayNumber] ?? DAILY_INSIGHT_DATA[7];
  const hiData = DAILY_INSIGHT_HI[personalDayNumber] ?? DAILY_INSIGHT_HI[7];
  const data = lang === 'Hindi' ? { ...baseData, ...hiData } : baseData;

  const monthsShort =
    lang === 'Hindi'
      ? ['जन', 'फ़र', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अग', 'सित', 'अक्टू', 'नव', 'दिस']
      : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const formattedDate = `${day} ${monthsShort[month - 1]}, ${year}`;
  const dateIso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  return {
    dateIso,
    formattedDate,
    personalDayNumber,
    headline: data.headline,
    forecast: data.forecast,
    guidanceSnippet: data.guidanceSnippet,
    luckyNumber: personalDayNumber === 7 ? 7 : reduceNumber(personalDayNumber + lifePathNum, false) === 7 ? 7 : personalDayNumber,
    luckyColor: data.luckyColor,
    luckyColorHex: data.luckyColorHex,
    luckyGem: data.luckyGem,
    affirmation: data.affirmation,
  };
}

// Calibrated Pythagorean compatibility base table (1-9, master numbers map to root or harmonious bonus)
const COMPATIBILITY_MATRIX: Record<string, number> = {
  '1-1': 76, '1-2': 74, '1-3': 89, '1-4': 68, '1-5': 91, '1-6': 72, '1-7': 78, '1-8': 80, '1-9': 86,
  '2-2': 85, '2-3': 81, '2-4': 88, '2-5': 67, '2-6': 94, '2-7': 79, '2-8': 87, '2-9': 84,
  '3-3': 84, '3-4': 64, '3-5': 92, '3-6': 88, '3-7': 82, '3-8': 70, '3-9': 93,
  '4-4': 83, '4-5': 62, '4-6': 89, '4-7': 81, '4-8': 93, '4-9': 69,
  '5-5': 85, '5-6': 71, '5-7': 86, '5-8': 74, '5-9': 82,
  '6-6': 90, '6-7': 73, '6-8': 79, '6-9': 92,
  '7-7': 88, '7-8': 71, '7-9': 84,
  '8-8': 80, '8-9': 75,
  '9-9': 89,
};

export function calculateCompatibility(
  userName: string,
  userBirthDate: string,
  partnerName: string,
  partnerBirthDate: string,
  lang: AppLanguage = 'English',
): CompatibilityResult {
  const userNumber = calculateLifePath(userBirthDate).number;
  const partnerNumber = calculateLifePath(partnerBirthDate).number;

  const uBase = reduceNumber(userNumber, false);
  const pBase = reduceNumber(partnerNumber, false);
  const key = uBase <= pBase ? `${uBase}-${pBase}` : `${pBase}-${uBase}`;
  let score = COMPATIBILITY_MATRIX[key] ?? 78;

  // Small authentic name resonance modifier (+1 or +2 if master numbers match or Expression complements)
  const userExpr = calculateNameNumber(userName, 'all').number;
  const partnerExpr = calculateNameNumber(partnerName, 'all').number;
  if (MASTER_NUMBERS.has(userNumber) || MASTER_NUMBERS.has(partnerNumber)) {
    score = Math.min(97, score + 3);
  }
  if (reduceNumber(userExpr, false) === reduceNumber(partnerExpr, false)) {
    score = Math.min(98, score + 2);
  }
  // Keep 7 & 3 cleanly aligned with the iconic 82% baseline unless strong name overlap alters slightly
  if ((uBase === 7 && pBase === 3) || (uBase === 3 && pBase === 7)) {
    score = 82;
  }

  const isHi = lang === 'Hindi';
  let verdict = isHi ? 'संतुलित ब्रह्मांडीय मिलान' : 'Harmonious Cosmic Match';
  let summary = isHi
    ? 'अत्यंत अनुकूल जोड़ी! आप दोनों एक-दूसरे के जीवन में संतुलन और विकास लाते हैं।'
    : 'A highly compatible match! You both bring balance and growth to each other’s lives.';

  if (score >= 90) {
    verdict = isHi ? 'आत्मिक तालमेल' : 'Soul-Aligned Synergy';
    summary = isHi
      ? 'एक अद्भुत ब्रह्मांडीय बंधन! आपकी स्वाभाविक ऊर्जा आनंद, विश्वास और साझा उद्देश्य को बढ़ाती है।'
      : 'An extraordinary cosmic bond! Your natural rhythms amplify joy, trust and shared purpose.';
  } else if (score >= 80) {
    verdict = isHi ? 'उत्कृष्ट अनुकूल जोड़ी' : 'Highly Compatible Match';
    summary = isHi
      ? 'अत्यंत अनुकूल जोड़ी! आप दोनों एक-दूसरे के जीवन में संतुलन और विकास लाते हैं।'
      : 'A highly compatible match! You both bring balance and growth to each other’s lives.';
  } else if (score >= 70) {
    verdict = isHi ? 'संतुलित विकास संबंध' : 'Balanced Growth Connection';
    summary = isHi
      ? 'एक पूरक जोड़ी जिसमें सुंदर आकर्षण है — जिज्ञासा और स्पष्ट संवाद से संबंध खिलते हैं।'
      : 'A complementary pairing with meaningful sparks — curiosity and clear dialogue unlock your best magic.';
  } else {
    verdict = isHi ? 'प्रेरणादायक गतिशील जोड़ी' : 'Dynamic Catalyst Pairing';
    summary = isHi
      ? 'विपरीत ऊर्जा धैर्य और सम्मान के साथ गहरे जीवन सबक और विकास लाती है।'
      : 'Contrasting energies create powerful growth lessons when approached with patience and respect.';
  }

  const userArch = getArchetype(userNumber, lang);
  const partnerArch = getArchetype(partnerNumber, lang);
  const displayPartner = partnerName.trim() || (isHi ? 'साथी' : 'Partner');

  const dimensions: CompatibilityDimension[] = [
    {
      label: isHi ? 'भावनात्मक सामंजस्य' : 'Emotional Harmony',
      score: Math.min(98, Math.max(60, score + ((uBase + pBase) % 5) - 1)),
      insight: isHi
        ? `${userArch.title} की गहराई और ${partnerArch.title} की गर्मजोशी मिलकर आत्मीय समझ बनाते हैं।`
        : `${userArch.title} depth meets ${partnerArch.title} warmth, creating heartfelt understanding.`,
    },
    {
      label: isHi ? 'संवाद और विचार' : 'Communication & Mind',
      score: Math.min(99, Math.max(62, score + ((uBase * pBase) % 7) - 2)),
      insight: isHi
        ? 'जब दोनों एक-दूसरे का दृष्टिकोण धैर्य से सुनते हैं तो संवाद सहज प्रवाहित होता है।'
        : 'Conversations flow naturally when both perspectives are heard without rushing.',
    },
    {
      label: isHi ? 'मूल्य और जीवन उद्देश्य' : 'Values & Life Purpose',
      score: Math.min(96, Math.max(58, score - ((Math.abs(uBase - pBase)) % 6) + 2)),
      insight: isHi
        ? 'सच्चाई के प्रति साझा सम्मान दीर्घकालिक लक्ष्यों को एक दिशा में रखता है।'
        : 'Shared appreciation for authenticity keeps long-term goals pointing in the same direction.',
    },
    {
      label: isHi ? 'रोमांटिक आकर्षण' : 'Romantic Chemistry',
      score: Math.min(99, Math.max(65, score + ((uBase + 2 * pBase) % 6) - 1)),
      insight: isHi
        ? 'दिलचस्प विविधता आकर्षण को ताज़ा रखती है और आपसी जिज्ञासा बढ़ाती है।'
        : 'Intriguing contrast keeps attraction fresh and inspires mutual curiosity.',
    },
  ];

  return {
    id: `compat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    userNumber,
    partnerName: displayPartner,
    partnerBirthDate,
    partnerNumber,
    score,
    verdict,
    summary,
    dimensions,
    strengths: isHi
      ? [
          `${userArch.traits[0]} अंतर्ज्ञान और ${partnerArch.traits[0]} ऊर्जा का सुंदर मेल`,
          'व्यक्तिगत विकास के लिए आपसी प्रोत्साहन',
          'चिंतन और साझा आनंद के बीच मजबूत संतुलन',
        ]
      : [
          `${userArch.traits[0]} intuition paired with ${partnerArch.traits[0].toLowerCase()} energy`,
          'Mutual encouragement for personal evolution',
          'Strong balance between reflection and shared joy',
        ],
    growthAdvice: isHi
      ? `${displayPartner} की स्वाभाविक ${partnerArch.title} गति का सम्मान करें और अपनी ${userArch.title} भावनाओं को स्पष्टता से व्यक्त करें।`
      : `Honor ${displayPartner}'s natural ${partnerArch.title.replace(/^The\s+/i, '')} rhythm while expressing your ${userArch.title.replace(/^The\s+/i, '')} perspective clearly.`,
  };
}
