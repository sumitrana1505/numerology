import type { AppLanguage, HandSide, PalmLineKey, PalmScanResult } from '../types/numerisync';

export interface UiStrings {
  // Brand & Welcome
  welcomeTagline: string;
  getStarted: string;
  setupTitle: string;
  setupHeader: string;
  setupSubtitle: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  dobLabel: string;
  primaryHandLabel: string;
  rightHand: string;
  leftHand: string;
  livePreview: string;
  lifePathWord: string;
  revealChart: string;
  useDemoProfile: string;

  // Navigation & Common
  hello: string;
  alignSubtitle: string;
  yourLifePath: string;
  viewFullReport: string;
  viewDetailedReport: string;
  detailedReport: string;
  todaysGuidance: string;
  palmReading: string;
  numerologyReport: string;
  aiGuide: string;
  compatibility: string;
  dailyInsights: string;
  personalYear: string;
  profile: string;
  myReports: string;
  homeTab: string;
  reportsTab: string;
  palmTab: string;
  storeTab: string;
  moreTab: string;
  storeTitle: string;
  comingSoon: string;
  storeHeadline: string;
  storeSubtitle: string;
  notifyMeLaunch: string;
  launchNotified: string;
  exploreNumeriSync: string;
  cosmicAlerts: string;
  dailyAlignmentsSubtitle: string;
  markAllRead: string;

  // Report & Detailed Report
  lifePathTab: string;
  expressionTab: string;
  soulUrgeTab: string;
  lifePathNumberTitle: string;
  expressionNumberTitle: string;
  soulUrgeNumberTitle: string;
  personalityNumberTitle: string;
  birthdayNumberTitle: string;
  maturityNumberTitle: string;
  keyTraits: string;
  lifeGuidance: string;
  careerAlignment: string;
  loveRelationships: string;
  howCalculated: string;
  detailedReportSubtitle: string;
  coreMatrixTitle: string;
  deepAnalysisTitle: string;
  strengthsTitle: string;
  challengesTitle: string;
  careerBlueprintTitle: string;
  loveBlueprintTitle: string;
  yearlyOutlookTitle: string;
  dailyLuckTitle: string;
  palmIntegrationTitle: string;
  copyReport: string;
  downloadReport: string;
  printReport: string;
  noPalmYetPrompt: string;
  scanPalmNow: string;

  // Palm Reading
  rightPalm: string;
  leftPalm: string;
  linesOn: string;
  linesOff: string;
  openCameraScan: string;
  uploadPhoto: string;
  captureAndScan: string;
  rescanSamplePrefix: string;
  palmLabel: string;
  yourPalmAnalysis: string;
  viewDetailedAnalysis: string;
  detailedPalmistryReport: string;
  overallPalmHarmony: string;
  planetaryMounts: string;
  handWord: string;
  elementWord: string;
  lengthWord: string;
  clarityWord: string;
  heartLine: string;
  headLine: string;
  lifeLine: string;
  fateLine: string;
  sunLine: string;
  calloutPinsOn: string;
  calloutPinsOff: string;
  palmDisclaimer: string;
  overallReadingTitle: string;
  careerSuccessTitle: string;
  bestFieldsLabel: string;
  loveRelationshipsTitle: string;
  healthWellbeingTitle: string;
  personalityLandmarksTitle: string;
  keyInsightsTitle: string;
  finalAdviceTitle: string;

  // Daily Insights
  personalDay: string;
  luckyNumber: string;
  luckyColor: string;
  luckyGem: string;
  guidanceFocus: string;
  affirmation: string;

  // Compatibility
  youLabel: string;
  partnerLabel: string;
  compatibilityScore: string;
  exploreDetails: string;
  compareAnotherPartner: string;
  partnerDetails: string;
  partnerName: string;
  partnerDob: string;
  updateAndSaveMatch: string;
  sharedStrengths: string;
  growthTip: string;

  // Personal Year
  yearWord: string;
  personalYearNumber: string;
  whatToExpect: string;
  careerWord: string;
  relationshipsWord: string;
  healthWord: string;
  monthlyForecast: string;
  currentWord: string;
  monthWord: string;

  // AI Guide
  aiWelcomeSuffix: string;
  askQuestionPlaceholder: string;
  aligningChart: string;

  // Profile & Reports
  editProfile: string;
  saveChanges: string;
  cancel: string;
  notifications: string;
  language: string;
  appearance: string;
  aboutUs: string;
  shareApp: string;
  contactUs: string;
  logOut: string;
  numerologyBlueprint: string;
  palmScanArchive: string;
  compatibilityHistory: string;
  savedAffirmations: string;
  openDetailedReportBanner: string;
  openDetailedReportDesc: string;
}

const ENGLISH: UiStrings = {
  welcomeTagline: 'Discover the Numbers Behind You',
  getStarted: 'Get Started',
  setupTitle: 'Cosmic Setup',
  setupHeader: 'Align Your Cosmic Chart',
  setupSubtitle: 'Every number in NumeriSync is calculated live from your name and birthdate.',
  fullNameLabel: 'Full Birth or Everyday Name',
  fullNamePlaceholder: 'e.g., Sumit Rana',
  dobLabel: 'Date of Birth',
  primaryHandLabel: 'Primary Palm for Reading',
  rightHand: 'Right Hand',
  leftHand: 'Left Hand',
  livePreview: 'Live Preview',
  lifePathWord: 'Life Path',
  revealChart: 'Reveal My Cosmic Chart',
  useDemoProfile: 'Or continue with Demo Profile (Sumit Rana · Life Path 7)',

  hello: 'Hello',
  alignSubtitle: 'Align your life with cosmic numbers',
  yourLifePath: 'Your Life Path Number',
  viewFullReport: 'View Full Report',
  viewDetailedReport: 'View Detailed Report',
  detailedReport: 'Detailed Report',
  todaysGuidance: "Today's Guidance",
  palmReading: 'Palm Reading',
  numerologyReport: 'Numerology Report',
  aiGuide: 'AI Guide',
  compatibility: 'Compatibility',
  dailyInsights: 'Daily Insights',
  personalYear: 'Personal Year',
  profile: 'Profile',
  myReports: 'My Reports',
  homeTab: 'Home',
  reportsTab: 'Reports',
  palmTab: 'Palm',
  storeTab: 'Store',
  moreTab: 'More',
  storeTitle: 'Cosmic Store',
  comingSoon: 'Coming Soon',
  storeHeadline: 'Sacred Gemstones, Yantras & Custom Readings',
  storeSubtitle:
    'We are curating energized crystals, personalized printed numerology books, and spiritual artifacts aligned to your Life Path.',
  notifyMeLaunch: 'Notify Me at Launch',
  launchNotified: 'You’re on the Early Access List!',
  exploreNumeriSync: 'Explore NumeriSync',
  cosmicAlerts: 'Cosmic Alerts',
  dailyAlignmentsSubtitle: 'Daily alignments & scan reminders',
  markAllRead: 'Mark all read',

  lifePathTab: 'Life Path',
  expressionTab: 'Expression',
  soulUrgeTab: 'Soul Urge',
  lifePathNumberTitle: 'Life Path Number',
  expressionNumberTitle: 'Expression Number',
  soulUrgeNumberTitle: 'Soul Urge Number',
  personalityNumberTitle: 'Personality Number',
  birthdayNumberTitle: 'Birthday Number',
  maturityNumberTitle: 'Maturity Number',
  keyTraits: 'Key Traits',
  lifeGuidance: 'Life Guidance',
  careerAlignment: 'Career Alignment',
  loveRelationships: 'Love & Relationships',
  howCalculated: 'How this number was calculated',
  detailedReportSubtitle: 'Complete Pythagorean & Palmistry Dossier',
  coreMatrixTitle: '6-Number Core Numerology Matrix',
  deepAnalysisTitle: 'Deep Archetype Analysis',
  strengthsTitle: 'Core Strengths',
  challengesTitle: 'Growth Challenges',
  careerBlueprintTitle: 'Career & Abundance Blueprint',
  loveBlueprintTitle: 'Relationships & Soul Alignment',
  yearlyOutlookTitle: 'Yearly & Monthly Trajectory',
  dailyLuckTitle: "Today's Cosmic Vibration",
  palmIntegrationTitle: 'Palmistry Synthesis',
  copyReport: 'Copy Full Report',
  downloadReport: 'Download Report',
  printReport: 'Print / PDF',
  noPalmYetPrompt: 'Scan your palm with the camera to combine palmistry lines with your numerology dossier.',
  scanPalmNow: 'Open Palm Scanner',

  rightPalm: 'Right Palm',
  leftPalm: 'Left Palm',
  linesOn: 'Lines On',
  linesOff: 'Lines Off',
  openCameraScan: 'Open Camera & Scan Palm',
  uploadPhoto: 'Upload Photo',
  captureAndScan: 'Capture & Scan',
  rescanSamplePrefix: 'Re-scan Sample',
  palmLabel: 'Palm',
  yourPalmAnalysis: 'Your Palm Analysis',
  viewDetailedAnalysis: 'View Detailed Analysis',
  detailedPalmistryReport: 'Detailed Palmistry Report',
  overallPalmHarmony: 'Overall Palm Harmony',
  planetaryMounts: 'Planetary Mounts',
  handWord: 'Hand',
  elementWord: 'Element',
  lengthWord: 'Length',
  clarityWord: 'Clarity',
  heartLine: 'Heart Line',
  headLine: 'Head Line',
  lifeLine: 'Life Line',
  fateLine: 'Fate Line',
  sunLine: 'Sun Line',
  calloutPinsOn: 'Labels On',
  calloutPinsOff: 'Labels Off',
  palmDisclaimer:
    'Traditional palmistry interpretation — for entertainment and self-reflection, not a scientific prediction.',
  overallReadingTitle: 'Overall Reading',
  careerSuccessTitle: 'Career & Success',
  bestFieldsLabel: 'Best fields',
  loveRelationshipsTitle: 'Love & Relationships',
  healthWellbeingTitle: 'Health & Wellbeing',
  personalityLandmarksTitle: 'Personality & Hand Landmarks',
  keyInsightsTitle: 'Key Insights',
  finalAdviceTitle: 'Final Advice',

  personalDay: 'Personal Day',
  luckyNumber: 'Lucky Number',
  luckyColor: 'Lucky Color',
  luckyGem: 'Lucky Gem',
  guidanceFocus: 'Guidance Focus',
  affirmation: 'Affirmation',

  youLabel: 'You',
  partnerLabel: 'Partner',
  compatibilityScore: 'Compatibility Score',
  exploreDetails: 'Explore Details',
  compareAnotherPartner: 'Compare Another Partner',
  partnerDetails: 'Partner Details',
  partnerName: 'Partner Name',
  partnerDob: 'Partner Birthdate',
  updateAndSaveMatch: 'Update & Save Match',
  sharedStrengths: 'Shared Strengths',
  growthTip: 'Growth Tip',

  yearWord: 'Year',
  personalYearNumber: 'Personal Year Number',
  whatToExpect: 'What to Expect?',
  careerWord: 'Career',
  relationshipsWord: 'Relationships',
  healthWord: 'Health',
  monthlyForecast: 'Monthly Forecast',
  currentWord: 'Current',
  monthWord: 'Month',

  aiWelcomeSuffix: 'Ask me anything about numerology, palm reading or life guidance...',
  askQuestionPlaceholder: 'Type your question...',
  aligningChart: 'Aligning your cosmic chart...',

  editProfile: 'Edit Cosmic Profile',
  saveChanges: 'Save Changes',
  cancel: 'Cancel',
  notifications: 'Notifications',
  language: 'Language',
  appearance: 'Appearance',
  aboutUs: 'About Us',
  shareApp: 'Share App',
  contactUs: 'Contact Us',
  logOut: 'Log Out',
  numerologyBlueprint: 'Numerology Blueprint',
  palmScanArchive: 'Palm Scan Archive',
  compatibilityHistory: 'Compatibility History',
  savedAffirmations: 'Saved Affirmations',
  openDetailedReportBanner: 'Complete Detailed Cosmic Report',
  openDetailedReportDesc: 'Full 6-number dossier, career & love blueprint, yearly trajectory & downloadable summary',
};

const HINDI: UiStrings = {
  welcomeTagline: 'अपने जीवन के पीछे छिपे अंकों को जानें',
  getStarted: 'शुरू करें',
  setupTitle: 'ब्रह्मांडीय सेटअप',
  setupHeader: 'अपना ब्रह्मांडीय चार्ट बनाएं',
  setupSubtitle: 'NumeriSync में हर अंक आपके नाम और जन्मतिथि से लाइव गणना किया जाता है।',
  fullNameLabel: 'पूरा नाम',
  fullNamePlaceholder: 'जैसे, सुमित राणा',
  dobLabel: 'जन्मतिथि',
  primaryHandLabel: 'हस्तरेखा पठन के लिए मुख्य हाथ',
  rightHand: 'दायां हाथ',
  leftHand: 'बायां हाथ',
  livePreview: 'लाइव झलक',
  lifePathWord: 'जीवन पथ',
  revealChart: 'मेरा ब्रह्मांडीय चार्ट देखें',
  useDemoProfile: 'या डेमो प्रोफ़ाइल के साथ जारी रखें (Sumit Rana · जीवन पथ 7)',

  hello: 'नमस्ते',
  alignSubtitle: 'ब्रह्मांडीय अंकों के साथ अपना जीवन संरेखित करें',
  yourLifePath: 'आपका जीवन पथ अंक',
  viewFullReport: 'पूरी रिपोर्ट देखें',
  viewDetailedReport: 'विस्तृत रिपोर्ट देखें',
  detailedReport: 'विस्तृत रिपोर्ट',
  todaysGuidance: 'आज का मार्गदर्शन',
  palmReading: 'हस्तरेखा पठन',
  numerologyReport: 'अंक ज्योतिष रिपोर्ट',
  aiGuide: 'AI मार्गदर्शक',
  compatibility: 'अनुकूलता',
  dailyInsights: 'दैनिक अंतर्दृष्टि',
  personalYear: 'व्यक्तिगत वर्ष',
  profile: 'प्रोफ़ाइल',
  myReports: 'मेरी रिपोर्ट्स',
  homeTab: 'होम',
  reportsTab: 'रिपोर्ट्स',
  palmTab: 'हस्तरेखा',
  storeTab: 'स्टोर',
  moreTab: 'अधिक',
  storeTitle: 'कॉस्मिक स्टोर',
  comingSoon: 'जल्द आ रहा है',
  storeHeadline: 'पवित्र रत्न, यंत्र और व्यक्तिगत पुस्तकें',
  storeSubtitle:
    'हम आपके जीवन पथ के अनुसार सिद्ध रत्न, प्रिंटेड अंक ज्योतिष रिपोर्ट और आध्यात्मिक सामग्री तैयार कर रहे हैं।',
  notifyMeLaunch: 'लॉन्च होने पर सूचित करें',
  launchNotified: 'आप अर्ली एक्सेस सूची में शामिल हैं!',
  exploreNumeriSync: 'NumeriSync एक्सप्लोर करें',
  cosmicAlerts: 'ब्रह्मांडीय सूचनाएं',
  dailyAlignmentsSubtitle: 'दैनिक संकेत और स्कैन रिमाइंडर',
  markAllRead: 'सभी पढ़ा हुआ मानें',

  lifePathTab: 'जीवन पथ',
  expressionTab: 'अभिव्यक्ति',
  soulUrgeTab: 'आत्मा की इच्छा',
  lifePathNumberTitle: 'जीवन पथ अंक',
  expressionNumberTitle: 'अभिव्यक्ति अंक',
  soulUrgeNumberTitle: 'आत्मा की इच्छा अंक',
  personalityNumberTitle: 'व्यक्तित्व अंक',
  birthdayNumberTitle: 'जन्मदिन अंक',
  maturityNumberTitle: 'परिपक्वता अंक',
  keyTraits: 'मुख्य गुण',
  lifeGuidance: 'जीवन मार्गदर्शन',
  careerAlignment: 'करियर दिशा',
  loveRelationships: 'प्रेम और रिश्ते',
  howCalculated: 'इस अंक की गणना कैसे हुई',
  detailedReportSubtitle: 'संपूर्ण अंक ज्योतिष और हस्तरेखा विस्तृत विवरण',
  coreMatrixTitle: '6-अंकीय मुख्य अंक ज्योतिष चक्र',
  deepAnalysisTitle: 'गहन व्यक्तित्व विश्लेषण',
  strengthsTitle: 'प्रमुख शक्तियाँ',
  challengesTitle: 'विकास की चुनौतियाँ',
  careerBlueprintTitle: 'करियर और समृद्धि खाका',
  loveBlueprintTitle: 'रिश्ते और आत्मीय तालमेल',
  yearlyOutlookTitle: 'वार्षिक और मासिक दिशा',
  dailyLuckTitle: 'आज की ब्रह्मांडीय ऊर्जा',
  palmIntegrationTitle: 'हस्तरेखा समन्वय',
  copyReport: 'पूरी रिपोर्ट कॉपी करें',
  downloadReport: 'रिपोर्ट डाउनलोड करें',
  printReport: 'प्रिंट / PDF',
  noPalmYetPrompt: 'अपनी विस्तृत रिपोर्ट में हस्तरेखा जोड़ने के लिए कैमरे से हथेली स्कैन करें।',
  scanPalmNow: 'हस्तरेखा स्कैनर खोलें',

  rightPalm: 'दायां हाथ',
  leftPalm: 'बायां हाथ',
  linesOn: 'रेखाएं चालू',
  linesOff: 'रेखाएं बंद',
  openCameraScan: 'कैमरा खोलें और हथेली स्कैन करें',
  uploadPhoto: 'फ़ोटो अपलोड करें',
  captureAndScan: 'कैप्चर और स्कैन करें',
  rescanSamplePrefix: 'सैंपल पुनः स्कैन करें:',
  palmLabel: 'हथेली',
  yourPalmAnalysis: 'आपकी हथेली का विश्लेषण',
  viewDetailedAnalysis: 'विस्तृत विश्लेषण देखें',
  detailedPalmistryReport: 'विस्तृत हस्तरेखा रिपोर्ट',
  overallPalmHarmony: 'कुल हथेली सामंजस्य',
  planetaryMounts: 'ग्रह पर्वत',
  handWord: 'हाथ',
  elementWord: 'तत्व',
  lengthWord: 'लंबाई',
  clarityWord: 'स्पष्टता',
  heartLine: 'हृदय रेखा',
  headLine: 'मस्तिष्क रेखा',
  lifeLine: 'जीवन रेखा',
  fateLine: 'भाग्य रेखा',
  sunLine: 'सूर्य रेखा',
  calloutPinsOn: 'लेबल चालू',
  calloutPinsOff: 'लेबल बंद',
  palmDisclaimer:
    'पारंपरिक हस्तरेखा विश्लेषण — केवल आत्म-चिंतन और मनोरंजन के लिए है, वैज्ञानिक भविष्यवाणी नहीं।',
  overallReadingTitle: 'समग्र पठन',
  careerSuccessTitle: 'करियर और सफलता',
  bestFieldsLabel: 'उपयुक्त क्षेत्र',
  loveRelationshipsTitle: 'प्रेम और रिश्ते',
  healthWellbeingTitle: 'स्वास्थ्य और कल्याण',
  personalityLandmarksTitle: 'व्यक्तित्व और हस्त चिह्न',
  keyInsightsTitle: 'मुख्य संकेत',
  finalAdviceTitle: 'अंतिम सलाह',

  personalDay: 'व्यक्तिगत दिन',
  luckyNumber: 'शुभ अंक',
  luckyColor: 'शुभ रंग',
  luckyGem: 'शुभ रत्न',
  guidanceFocus: 'आज का फोकस',
  affirmation: 'सकारात्मक संकल्प',

  youLabel: 'आप',
  partnerLabel: 'साथी',
  compatibilityScore: 'अनुकूलता स्कोर',
  exploreDetails: 'विस्तार से देखें',
  compareAnotherPartner: 'अन्य साथी से मिलान करें',
  partnerDetails: 'साथी का विवरण',
  partnerName: 'साथी का नाम',
  partnerDob: 'साथी की जन्मतिथि',
  updateAndSaveMatch: 'अपडेट और सेव करें',
  sharedStrengths: 'साझा खूबियाँ',
  growthTip: 'सुझाव',

  yearWord: 'वर्ष',
  personalYearNumber: 'व्यक्तिगत वर्ष अंक',
  whatToExpect: 'क्या उम्मीद करें?',
  careerWord: 'करियर',
  relationshipsWord: 'रिश्ते',
  healthWord: 'स्वास्थ्य',
  monthlyForecast: 'मासिक भविष्यफल',
  currentWord: 'वर्तमान',
  monthWord: 'माह',

  aiWelcomeSuffix: 'अंक ज्योतिष, हस्तरेखा या जीवन मार्गदर्शन के बारे में कुछ भी पूछें...',
  askQuestionPlaceholder: 'अपना प्रश्न लिखें...',
  aligningChart: 'आपका ब्रह्मांडीय चार्ट जोड़ा जा रहा है...',

  editProfile: 'प्रोफ़ाइल संपादित करें',
  saveChanges: 'परिवर्तन सहेजें',
  cancel: 'रद्द करें',
  notifications: 'सूचनाएं',
  language: 'भाषा',
  appearance: 'थीम / रूप',
  aboutUs: 'हमारे बारे में',
  shareApp: 'ऐप शेयर करें',
  contactUs: 'संपर्क करें',
  logOut: 'लॉग आउट',
  numerologyBlueprint: 'अंक ज्योतिष सारांश',
  palmScanArchive: 'हस्तरेखा स्कैन संग्रह',
  compatibilityHistory: 'अनुकूलता इतिहास',
  savedAffirmations: 'सहेजे गए संकल्प',
  openDetailedReportBanner: 'संपूर्ण विस्तृत ब्रह्मांडीय रिपोर्ट',
  openDetailedReportDesc: '6 मुख्य अंक, करियर व प्रेम खाका, वार्षिक भविष्यफल और डाउनलोड योग्य रिपोर्ट',
};

export function getUiStrings(lang: AppLanguage): UiStrings {
  return lang === 'Hindi' ? HINDI : ENGLISH;
}

export function formatHandSide(side: HandSide, lang: AppLanguage): string {
  if (lang === 'Hindi') return side === 'right' ? 'दायां' : 'बायां';
  return side === 'right' ? 'Right' : 'Left';
}

export function formatHandElement(el: PalmScanResult['handElement'], lang: AppLanguage): string {
  if (lang !== 'Hindi') return el;
  const map: Record<PalmScanResult['handElement'], string> = {
    Air: 'वायु',
    Water: 'जल',
    Fire: 'अग्नि',
    Earth: 'पृथ्वी',
  };
  return map[el];
}

export function formatPalmLineName(key: PalmLineKey, lang: AppLanguage): string {
  const s = getUiStrings(lang);
  switch (key) {
    case 'heart':
      return s.heartLine;
    case 'head':
      return s.headLine;
    case 'life':
      return s.lifeLine;
    case 'fate':
      return s.fateLine;
    case 'sun':
      return s.sunLine;
  }
}
