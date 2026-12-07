import type { AppLanguage } from '../types/numerisync';

export interface UiStrings {
  hello: string;
  alignSubtitle: string;
  yourLifePath: string;
  viewFullReport: string;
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
  moreTab: string;
  openCameraScan: string;
  yourPalmAnalysis: string;
  viewDetailedAnalysis: string;
  logOut: string;
}

const STRINGS: Record<AppLanguage, UiStrings> = {
  English: {
    hello: 'Hello',
    alignSubtitle: 'Align your life with cosmic numbers',
    yourLifePath: 'Your Life Path Number',
    viewFullReport: 'View Full Report',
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
    moreTab: 'More',
    openCameraScan: 'Open Camera & Scan Palm',
    yourPalmAnalysis: 'Your Palm Analysis',
    viewDetailedAnalysis: 'View Detailed Analysis',
    logOut: 'Log Out',
  },
  Hindi: {
    hello: 'नमस्ते',
    alignSubtitle: 'ब्रह्मांडीय अंकों के साथ अपना जीवन संरेखित करें',
    yourLifePath: 'आपका मूलांक / जीवन पथ अंक',
    viewFullReport: 'पूरी रिपोर्ट देखें',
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
    moreTab: 'अधिक',
    openCameraScan: 'कैमरा खोलें और हथेली स्कैन करें',
    yourPalmAnalysis: 'आपकी हथेली का विश्लेषण',
    viewDetailedAnalysis: 'विस्तृत विश्लेषण देखें',
    logOut: 'लॉग आउट',
  },
  Spanish: {
    hello: 'Hola',
    alignSubtitle: 'Alinea tu vida con los números cósmicos',
    yourLifePath: 'Tu Número de Camino de Vida',
    viewFullReport: 'Ver Informe Completo',
    todaysGuidance: 'Guía de Hoy',
    palmReading: 'Lectura de Palma',
    numerologyReport: 'Informe Numerológico',
    aiGuide: 'Guía IA',
    compatibility: 'Compatibilidad',
    dailyInsights: 'Perspectivas Diarias',
    personalYear: 'Año Personal',
    profile: 'Perfil',
    myReports: 'Mis Informes',
    homeTab: 'Inicio',
    reportsTab: 'Informes',
    palmTab: 'Palma',
    moreTab: 'Más',
    openCameraScan: 'Abrir Cámara y Escanear Palma',
    yourPalmAnalysis: 'Tu Análisis de Palma',
    viewDetailedAnalysis: 'Ver Análisis Detallado',
    logOut: 'Cerrar Sesión',
  },
};

export function getUiStrings(lang: AppLanguage): UiStrings {
  return STRINGS[lang] ?? STRINGS.English;
}
