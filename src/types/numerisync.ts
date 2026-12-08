export type ScreenId =
  | 'welcome'
  | 'onboarding'
  | 'home'
  | 'report'
  | 'detailed-report'
  | 'palm'
  | 'daily'
  | 'compatibility'
  | 'personal-year'
  | 'ai-guide'
  | 'store'
  | 'profile'
  | 'reports';

export type ReportTab = 'life-path' | 'expression' | 'soul-urge';

export type HandSide = 'left' | 'right';

export type PalmLineKey = 'heart' | 'head' | 'life' | 'fate' | 'sun';

export type PalmLandmarkKey = 'thumb' | 'fingers' | 'bracelets';

export type AppLanguage = 'English' | 'Hindi';

export type AppTheme = 'Midnight Gold' | 'Nebula Violet' | 'Obsidian Starlight';

export interface UserProfile {
  name: string;
  birthDate: string; // YYYY-MM-DD
  dominantHand: HandSide;
  avatarInitials: string;
  onboardedAt: string;
}

export interface NumberArchetype {
  number: number;
  title: string;
  shortSummary: string;
  fullDescription: string;
  traits: string[];
  lifeGuidance: string;
  careerAdvice: string;
  loveAdvice: string;
  strengths: string[];
  challenges: string[];
}

export interface CalculationStep {
  label: string;
  steps: string[];
  rawTotal: number;
  finalNumber: number;
}

export interface FullNumerologyChart {
  lifePath: NumberArchetype;
  expression: NumberArchetype;
  soulUrge: NumberArchetype;
  personality: NumberArchetype;
  birthday: NumberArchetype;
  maturity: NumberArchetype;
  calculations: {
    lifePath: CalculationStep;
    expression: CalculationStep;
    soulUrge: CalculationStep;
    personality: CalculationStep;
    birthday: CalculationStep;
    maturity: CalculationStep;
  };
}

export interface DailyInsight {
  dateIso: string;
  formattedDate: string;
  personalDayNumber: number;
  headline: string;
  forecast: string;
  guidanceSnippet: string;
  luckyNumber: number;
  luckyColor: string;
  luckyColorHex: string;
  luckyGem: string;
  affirmation: string;
}

export interface PersonalMonthForecast {
  monthIndex: number; // 1..12
  monthName: string;
  personalMonthNumber: number;
  theme: string;
  focus: string;
}

export interface PersonalYearForecast {
  year: number;
  personalYearNumber: number;
  headline: string;
  summary: string;
  career: string;
  relationships: string;
  health: string;
  monthlyForecasts: PersonalMonthForecast[];
}

export interface PartnerProfile {
  name: string;
  birthDate: string;
}

export interface CompatibilityDimension {
  label: string;
  score: number;
  insight: string;
}

export interface CompatibilityResult {
  id: string;
  createdAt: string;
  userNumber: number;
  partnerName: string;
  partnerBirthDate: string;
  partnerNumber: number;
  score: number;
  verdict: string;
  summary: string;
  dimensions: CompatibilityDimension[];
  strengths: string[];
  growthAdvice: string;
}

export interface PalmLineReading {
  key: PalmLineKey;
  name: string;
  badgeLabel: string;
  colorHex: string;
  shortSummary: string;
  detailedReading: string;
  score: number; // 60-99
  lengthLabel: 'Short' | 'Balanced' | 'Long' | 'Deep & Sweeping';
  clarityLabel: 'Subtle' | 'Clear' | 'Deeply Etched';
  svgPath: string; // viewBox 0 0 320 320
  anchorPoint: [number, number]; // viewBox 0 0 320 320
}

export interface PalmLandmarkPin {
  key: PalmLandmarkKey;
  name: string;
  subtitle: string;
  detail: string;
  point: [number, number]; // viewBox 0 0 320 320
}

export interface PalmMountReading {
  name: string;
  planet: string;
  strength: 'Balanced' | 'Prominent' | 'Elevated';
  meaning: string;
}

export interface PalmScanResult {
  id: string;
  scannedAt: string;
  source: 'camera' | 'upload' | 'sample';
  handSide: HandSide;
  imageDataUrl: string;
  handElement: 'Earth' | 'Air' | 'Fire' | 'Water';
  elementDescription: string;
  overallHarmonyScore: number;
  lightingQuality: string;
  creaseDensityScore: number;
  lines: Record<PalmLineKey, PalmLineReading>;
  landmarks?: Record<PalmLandmarkKey, PalmLandmarkPin>;
  mounts: PalmMountReading[];
  summary: string;
  overallReading?: string;
  careerSection?: {
    bullets: string[];
    bestFields: string[];
  };
  loveSection?: {
    bullets: string[];
  };
  healthSection?: {
    bullets: string[];
  };
  personalityTraits?: string[];
  keyInsights?: string[];
  finalAdvice?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  suggestedFollowUps?: string[];
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  read: boolean;
  targetScreen?: ScreenId;
}

export interface AppSettings {
  notificationsEnabled: boolean;
  language: AppLanguage;
  theme: AppTheme;
}
