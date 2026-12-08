import type {
  AppLanguage,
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
  lang?: AppLanguage;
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
  const isHi = ctx.lang === 'Hindi';
  const firstName = getFirstName(ctx.profile.name);
  const { lifePath, expression, soulUrge } = ctx.chart;
  const { personalYear, daily, latestPalm, latestCompatibility } = ctx;

  // 1. Life Path / Purpose / Identity
  if (
    q.includes('life path') ||
    q.includes('who am i') ||
    q.includes('purpose') ||
    q.includes('number mean') ||
    q.includes('जीवन पथ') ||
    q.includes('मूलांक')
  ) {
    if (isHi) {
      return {
        content:
          `✨ **जीवन पथ ${lifePath.number} — ${lifePath.title}**\n\n` +
          `${firstName}, आपका मुख्य जीवन पथ अंक **${lifePath.number}** है। ${lifePath.fullDescription}\n\n` +
          `• **मुख्य शक्तियाँ:** ${lifePath.strengths.join(', ')}\n` +
          `• **अभिव्यक्ति अंक ${expression.number} (${expression.title}):** यह दर्शाता है कि आप दुनिया में अपनी प्रतिभा कैसे व्यक्त करते हैं।\n` +
          `• **आत्मा की इच्छा ${soulUrge.number} (${soulUrge.title}):** आपके हृदय की गहरी प्रेरणा को प्रकट करता है।\n\n` +
          `**ब्रह्मांडीय मार्गदर्शन:** ${lifePath.lifeGuidance}`,
        suggestedFollowUps: [
          'क्या मुझे करियर में सफलता मिलेगी?',
          'मेरा हस्तरेखा स्कैन क्या कहता है?',
          `व्यक्तिगत वर्ष ${personalYear.personalYearNumber} में क्या उम्मीद करें?`,
        ],
      };
    }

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
        'Interpret my latest palm scan',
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
    q.includes('business') ||
    q.includes('करियर') ||
    q.includes('सफलता') ||
    q.includes('नौकरी')
  ) {
    if (isHi) {
      const fateInsight = latestPalm
        ? `\n• **हथेली भाग्य रेखा (${latestPalm.lines.fate.score}% तालमेल):** करियर में निरंतर प्रगति और अवसरों का संकेत देती है।`
        : '';
      return {
        content:
          `💼 **${firstName} के लिए करियर और समृद्धि पूर्वानुमान**\n\n` +
          `**जीवन पथ ${lifePath.number} (${lifePath.title})** और **अभिव्यक्ति ${expression.number}** के साथ आपकी सफलता की दिशा:\n\n` +
          `• **उपयुक्त क्षेत्र:** ${lifePath.careerAdvice}\n` +
          `• **व्यक्तिगत वर्ष ${personalYear.personalYearNumber} (${personalYear.year}):** ${personalYear.career} (${personalYear.headline})\n` +
          fateInsight +
          `\n\n**सुझाव:** इस माह अपनी **${lifePath.traits[0]}** शक्ति पर भरोसा रखें — आपका शुभ अंक **${daily.luckyNumber}** शांत स्पष्टता से लिए गए बड़े निर्णयों का समर्थन करता है।`,
        suggestedFollowUps: [
          'मेरे शुभ अंक क्या हैं?',
          'मेरे व्यक्तिगत वर्ष के बारे में बताएं',
          'मेरा जीवन पथ अंक क्या दर्शाता है?',
        ],
      };
    }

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
    q.includes('affirmation') ||
    q.includes('शुभ') ||
    q.includes('आज')
  ) {
    if (isHi) {
      return {
        content:
          `🍀 **आपका शुभ विवरण (${daily.formattedDate})**\n\n` +
          `${firstName}, आज आपके लिए **व्यक्तिगत दिन ${daily.personalDayNumber}** की ऊर्जा सक्रिय है:\n\n` +
          `• **शुभ अंक:** ${daily.luckyNumber} (आपके मुख्य जीवन पथ ${lifePath.number} के साथ)\n` +
          `• **शुभ रंग:** ${daily.luckyColor}\n` +
          `• **शुभ रत्न:** ${daily.luckyGem}\n` +
          `• **आज का मार्गदर्शन:** ${daily.guidanceSnippet}\n\n` +
          `🧘 **संकल्प:** _"${daily.affirmation}"_`,
        suggestedFollowUps: [
          'मेरा जीवन पथ अंक क्या दर्शाता है?',
          'क्या मुझे करियर में सफलता मिलेगी?',
          'मेरा हस्तरेखा स्कैन क्या कहता है?',
        ],
      };
    }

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
    q.includes('fate line') ||
    q.includes('हस्तरेखा') ||
    q.includes('हथेली')
  ) {
    if (!latestPalm) {
      return isHi
        ? {
            content:
              `🖐️ **हस्तरेखा और अंक ज्योतिष समन्वय**\n\n` +
              `${firstName}, अभी तक कोई लाइव कैमरा स्कैन सहेजा नहीं गया है! **हस्तरेखा पठन** खोलें और **कैमरा खोलें और हथेली स्कैन करें** दबाएं ताकि मैं आपकी हृदय, मस्तिष्क, जीवन और भाग्य रेखाओं का विश्लेषण कर सकूँ।`,
            suggestedFollowUps: ['मेरा जीवन पथ अंक क्या दर्शाता है?', 'मेरे शुभ अंक क्या हैं?'],
          }
        : {
            content:
              `🖐️ **Palm & Numerology Alignment**\n\n` +
              `${firstName}, you haven't saved a live camera scan yet! Open **Palm Reading** and tap **Open Camera & Scan Palm** (or upload a photo) so I can examine your Heart, Head, Life, and Fate lines alongside your **Life Path ${lifePath.number}** chart.`,
            suggestedFollowUps: [
              'What does my life path number mean?',
              'What are my lucky numbers?',
            ],
          };
    }

    if (isHi) {
      const sunLineText = latestPalm.lines.sun
        ? `\n• **सूर्य रेखा (${latestPalm.lines.sun.score}%):** मान-सम्मान और व्यावसायिक उपलब्धियों का संकेत देती है।`
        : '';
      return {
        content:
          `🖐️ **आपकी ${latestPalm.handSide === 'right' ? 'दाईं' : 'बाईं'} हथेली (${latestPalm.handElement}) का विश्लेषण**\n\n` +
          `• **कुल सामंजस्य स्कोर:** ${latestPalm.overallHarmonyScore}%\n` +
          `• **हृदय रेखा (${latestPalm.lines.heart.score}%):** निष्ठा और संवेदनशील भावनात्मक स्वभाव दर्शाती है।\n` +
          `• **मस्तिष्क रेखा (${latestPalm.lines.head.score}%):** तेज, केंद्रित और विश्लेषणात्मक बुद्धि दर्शाती है।\n` +
          `• **जीवन रेखा (${latestPalm.lines.life.score}%):** उत्तम जीवन शक्ति और दीर्घायु का संकेत देती है।\n` +
          `• **भाग्य रेखा (${latestPalm.lines.fate.score}%):** उज्ज्वल और प्रगतिशील करियर पथ दिखाती है।` +
          sunLineText +
          `\n\n**जीवन पथ ${lifePath.number}** के साथ यह संयोग मजबूत आंतरिक स्पष्टता की पुष्टि करता है।`,
        suggestedFollowUps: [
          'क्या मुझे करियर में सफलता मिलेगी?',
          'मेरे शुभ अंक क्या हैं?',
          'मेरे व्यक्तिगत वर्ष के बारे में बताएं',
        ],
      };
    }

    const sunLineEn = latestPalm.lines.sun
      ? `\n• **Sun Line (${latestPalm.lines.sun.score}%):** ${latestPalm.lines.sun.shortSummary}`
      : '';

    return {
      content:
        `🖐️ **Your ${latestPalm.handSide.toUpperCase()} Hand (${latestPalm.handElement} Element) Reading**\n\n` +
        `${latestPalm.summary}\n\n` +
        `• **Heart Line (${latestPalm.lines.heart.score}%):** ${latestPalm.lines.heart.shortSummary}\n` +
        `• **Head Line (${latestPalm.lines.head.score}%):** ${latestPalm.lines.head.shortSummary}\n` +
        `• **Life Line (${latestPalm.lines.life.score}%):** ${latestPalm.lines.life.shortSummary}\n` +
        `• **Fate Line (${latestPalm.lines.fate.score}%):** ${latestPalm.lines.fate.shortSummary}` +
        sunLineEn +
        `\n\nTogether with **Life Path ${lifePath.number}**, your **${latestPalm.handElement} Hand** confirms strong inner clarity and steady upward momentum.`,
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
    q.includes('heart') ||
    q.includes('प्रेम') ||
    q.includes('रिश्ते') ||
    q.includes('अनुकूलता')
  ) {
    if (isHi) {
      const compatText = latestCompatibility
        ? `\n\n💞 **नवीनतम मिलान (${latestCompatibility.partnerName} · जीवन पथ ${latestCompatibility.partnerNumber}):** **${latestCompatibility.score}%** — ${latestCompatibility.summary}`
        : '';
      return {
        content:
          `💛 **${firstName} के लिए प्रेम और संबंध मार्गदर्शन**\n\n` +
          `• **प्रेम में जीवन पथ ${lifePath.number}:** ${lifePath.loveAdvice}\n` +
          `• **आत्मा की इच्छा ${soulUrge.number}:** आप रिश्तों में ${soulUrge.traits.slice(0, 3).join(', ')} जुड़ाव चाहते हैं।\n` +
          `• **व्यक्तिगत वर्ष ${personalYear.personalYearNumber}:** ${personalYear.relationships}` +
          compatText,
        suggestedFollowUps: [
          'मेरे लिए सबसे अनुकूल अंक कौन से हैं?',
          'मेरे शुभ अंक क्या हैं?',
        ],
      };
    }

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
    q.includes('2027') ||
    q.includes('वर्ष') ||
    q.includes('भविष्य')
  ) {
    const currentMonthIdx = new Date().getMonth();
    const currentMonthForecast = personalYear.monthlyForecasts[currentMonthIdx];
    if (isHi) {
      return {
        content:
          `🌙 **व्यक्तिगत वर्ष ${personalYear.personalYearNumber} (${personalYear.year})**\n\n` +
          `**${personalYear.headline}** — ${personalYear.summary}\n\n` +
          `• **करियर:** ${personalYear.career}\n` +
          `• **रिश्ते:** ${personalYear.relationships}\n` +
          `• **स्वास्थ्य:** ${personalYear.health}\n` +
          (currentMonthForecast
            ? `\n📅 **वर्तमान माह (${currentMonthForecast.monthName} — माह ${currentMonthForecast.personalMonthNumber}):** _${currentMonthForecast.theme}_ — ${currentMonthForecast.focus}`
            : ''),
        suggestedFollowUps: [
          'क्या मुझे करियर में सफलता मिलेगी?',
          'मेरे शुभ अंक क्या हैं?',
        ],
      };
    }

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

  // 7. Fallback
  if (isHi) {
    return {
      content:
        `✨ **${firstName} के लिए ब्रह्मांडीय मार्गदर्शन**\n\n` +
        `आपके **जीवन पथ ${lifePath.number} (${lifePath.title})**, **व्यक्तिगत वर्ष ${personalYear.personalYearNumber}**, और आज के **व्यक्तिगत दिन ${daily.personalDayNumber}** के अनुसार:\n\n` +
        `• **आज का फोकस:** ${daily.guidanceSnippet}\n` +
        `• **जीवन पथ संदेश:** ${lifePath.lifeGuidance}\n` +
        `• **मुख्य संकेत:** आज **${daily.luckyColor}** या **${daily.luckyGem}** आपके लिए शुभ है।\n\n` +
        `आप अपने **करियर**, **प्रेम अनुकूलता**, **हस्तरेखा**, **शुभ अंक**, या **व्यक्तिगत वर्ष** के बारे में पूछ सकते हैं!`,
      suggestedFollowUps: [
        'मेरा जीवन पथ अंक क्या दर्शाता है?',
        'क्या मुझे करियर में सफलता मिलेगी?',
        'मेरे शुभ अंक क्या हैं?',
      ],
    };
  }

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
