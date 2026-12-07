import type {
  AppNotification,
  AppSettings,
  ChatMessage,
  CompatibilityResult,
  PalmScanResult,
  UserProfile,
} from '../types/numerisync';

const KEYS = {
  PROFILE: 'numerisync_profile_v1',
  PALM_SCANS: 'numerisync_palm_scans_v1',
  COMPAT_HISTORY: 'numerisync_compat_history_v1',
  CHAT_HISTORY: 'numerisync_chat_history_v1',
  SETTINGS: 'numerisync_settings_v1',
  AFFIRMATIONS: 'numerisync_saved_affirmations_v1',
  NOTIFICATIONS: 'numerisync_notifications_v1',
} as const;

export const DEMO_PROFILE: UserProfile = {
  name: 'Sumit Rana',
  birthDate: '1992-05-08',
  dominantHand: 'right',
  avatarInitials: 'SR',
  onboardedAt: '2026-01-01T00:00:00.000Z',
};

export const DEFAULT_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  language: 'English',
  theme: 'Midnight Gold',
};

export const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Your Daily Cosmic Forecast is Ready',
    body: 'Check today’s lucky number, color, gemstone and intuition guidance.',
    timeLabel: 'Just now',
    read: false,
    targetScreen: 'daily',
  },
  {
    id: 'notif-2',
    title: 'Live Camera Palm Scanner Ready',
    body: 'Scan your right or left palm using your camera to trace Heart, Head, Life & Fate lines.',
    timeLabel: 'Today',
    read: false,
    targetScreen: 'palm',
  },
  {
    id: 'notif-3',
    title: 'Personal Year Cycle Update',
    body: 'Explore your career, relationships and monthly cosmic forecast.',
    timeLabel: 'Yesterday',
    read: true,
    targetScreen: 'personal-year',
  },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly (e.g. large image dataURLs)
  }
}

export function loadProfile(): UserProfile | null {
  return readJson<UserProfile | null>(KEYS.PROFILE, null);
}

export function saveProfile(profile: UserProfile | null): void {
  if (!profile) {
    try {
      localStorage.removeItem(KEYS.PROFILE);
    } catch {
      // ignore
    }
    return;
  }
  writeJson(KEYS.PROFILE, profile);
}

export function loadPalmScans(): PalmScanResult[] {
  return readJson<PalmScanResult[]>(KEYS.PALM_SCANS, []);
}

export function savePalmScans(scans: PalmScanResult[]): void {
  // Keep latest 8 scans to prevent exceeding localStorage quota with base64 images
  writeJson(KEYS.PALM_SCANS, scans.slice(0, 8));
}

export function loadCompatibilityHistory(): CompatibilityResult[] {
  return readJson<CompatibilityResult[]>(KEYS.COMPAT_HISTORY, []);
}

export function saveCompatibilityHistory(items: CompatibilityResult[]): void {
  writeJson(KEYS.COMPAT_HISTORY, items.slice(0, 12));
}

export function loadChatHistory(): ChatMessage[] {
  return readJson<ChatMessage[]>(KEYS.CHAT_HISTORY, []);
}

export function saveChatHistory(messages: ChatMessage[]): void {
  writeJson(KEYS.CHAT_HISTORY, messages.slice(-40));
}

export function loadSettings(): AppSettings {
  return readJson<AppSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export function saveSettings(settings: AppSettings): void {
  writeJson(KEYS.SETTINGS, settings);
}

export function loadSavedAffirmations(): string[] {
  return readJson<string[]>(KEYS.AFFIRMATIONS, []);
}

export function saveAffirmations(items: string[]): void {
  writeJson(KEYS.AFFIRMATIONS, items.slice(0, 20));
}

export function loadNotifications(): AppNotification[] {
  return readJson<AppNotification[]>(KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
}

export function saveNotifications(items: AppNotification[]): void {
  writeJson(KEYS.NOTIFICATIONS, items);
}
