import React, { useCallback, useMemo, useState } from 'react';
import { Bookmark, Settings } from 'lucide-react';
import type {
  AppNotification,
  AppSettings,
  ChatMessage,
  CompatibilityResult,
  PalmScanResult,
  ScreenId,
  UserProfile,
} from './types/numerisync';
import {
  calculateDailyInsight,
  calculateFullChart,
  calculatePersonalYear,
} from './utils/numerology';
import { getUiStrings } from './utils/i18n';
import {
  DEMO_PROFILE,
  loadChatHistory,
  loadCompatibilityHistory,
  loadNotifications,
  loadPalmScans,
  loadProfile,
  loadSavedAffirmations,
  loadSettings,
  saveAffirmations,
  saveChatHistory,
  saveCompatibilityHistory,
  saveNotifications,
  savePalmScans,
  saveProfile,
  saveSettings,
} from './utils/storage';
import { AppShell } from './components/AppShell';
import { OnboardingScreen, WelcomeScreen } from './screens/WelcomeScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ReportScreen, ReportShareButton } from './screens/ReportScreen';
import { PalmReadingScreen } from './screens/PalmReadingScreen';
import { DailyInsightsScreen } from './screens/DailyInsightsScreen';
import { CompatibilityScreen } from './screens/CompatibilityScreen';
import { PersonalYearScreen } from './screens/PersonalYearScreen';
import { AiGuideScreen } from './screens/AiGuideScreen';
import { MyReportsScreen, ProfileScreen } from './screens/ProfileAndReportsScreens';

export function App() {
  const [storedProfile, setStoredProfile] = useState<UserProfile | null>(() => loadProfile());
  const [screen, setScreen] = useState<ScreenId>(() => (loadProfile() ? 'home' : 'welcome'));
  const [navStack, setNavStack] = useState<ScreenId[]>([]);

  const [palmScans, setPalmScans] = useState<PalmScanResult[]>(() => loadPalmScans());
  const [selectedPalmId, setSelectedPalmId] = useState<string | null>(null);

  const [compatHistory, setCompatHistory] = useState<CompatibilityResult[]>(() =>
    loadCompatibilityHistory(),
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => loadChatHistory());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [savedAffirmations, setSavedAffirmations] = useState<string[]>(() =>
    loadSavedAffirmations(),
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadNotifications(),
  );
  const [dailyDate, setDailyDate] = useState<Date>(() => new Date());
  const [openProfileEdit, setOpenProfileEdit] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const activeProfile = storedProfile ?? DEMO_PROFILE;
  const strings = useMemo(() => getUiStrings(settings.language), [settings.language]);

  const chart = useMemo(
    () => calculateFullChart(activeProfile.name, activeProfile.birthDate),
    [activeProfile.name, activeProfile.birthDate],
  );

  const dailyInsight = useMemo(
    () => calculateDailyInsight(activeProfile.birthDate, dailyDate),
    [activeProfile.birthDate, dailyDate],
  );

  const personalYear = useMemo(
    () => calculatePersonalYear(activeProfile.birthDate, new Date().getFullYear()),
    [activeProfile.birthDate],
  );

  const latestPalmScan = useMemo(() => {
    if (selectedPalmId) {
      const found = palmScans.find((s) => s.id === selectedPalmId);
      if (found) return found;
    }
    return palmScans[0] ?? null;
  }, [palmScans, selectedPalmId]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const navigate = useCallback(
    (target: ScreenId) => {
      if (target === screen) return;
      setNavStack((prev) => [...prev.slice(-10), screen]);
      setScreen(target);
    },
    [screen],
  );

  const goBack = useCallback(() => {
    if (navStack.length === 0) {
      setScreen(storedProfile ? 'home' : 'welcome');
      return;
    }
    const next = [...navStack];
    const last = next.pop()!;
    setNavStack(next);
    setScreen(last);
  }, [navStack, storedProfile]);

  const handleCompleteOnboarding = (newProfile: UserProfile) => {
    setStoredProfile(newProfile);
    saveProfile(newProfile);
    setNavStack([]);
    setScreen('home');
    showToast(`Welcome, ${newProfile.name.split(' ')[0]}! Your chart is aligned.`);
  };

  const handleUpdateProfile = (updated: UserProfile) => {
    setStoredProfile(updated);
    saveProfile(updated);
  };

  const handleSavePalmScan = (scan: PalmScanResult) => {
    setPalmScans((prev) => {
      const next = [scan, ...prev.filter((p) => p.id !== scan.id)];
      savePalmScans(next);
      return next;
    });
    setSelectedPalmId(scan.id);
  };

  const handleDeletePalmScan = (id: string) => {
    setPalmScans((prev) => {
      const next = prev.filter((p) => p.id !== id);
      savePalmScans(next);
      return next;
    });
    if (selectedPalmId === id) setSelectedPalmId(null);
    showToast('Palm scan removed.');
  };

  const handleSaveCompat = (res: CompatibilityResult) => {
    setCompatHistory((prev) => {
      const deduped = prev.filter(
        (c) =>
          !(
            c.partnerName.toLowerCase() === res.partnerName.toLowerCase() &&
            c.partnerBirthDate === res.partnerBirthDate
          ),
      );
      const next = [res, ...deduped];
      saveCompatibilityHistory(next);
      return next;
    });
  };

  const handleUpdateMessages = (msgs: ChatMessage[]) => {
    setChatMessages(msgs);
    saveChatHistory(msgs);
  };

  const handleUpdateSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleToggleAffirmation = (aff: string) => {
    setSavedAffirmations((prev) => {
      const exists = prev.includes(aff);
      const next = exists ? prev.filter((a) => a !== aff) : [aff, ...prev];
      saveAffirmations(next);
      showToast(exists ? 'Affirmation removed.' : 'Affirmation saved to My Reports!');
      return next;
    });
  };

  const handleMarkAllNotifsRead = () => {
    const next = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(next);
    saveNotifications(next);
  };

  const handleSelectNotif = (notif: AppNotification) => {
    const next = notifications.map((n) => (n.id === notif.id ? { ...n, read: true } : n));
    setNotifications(next);
    saveNotifications(next);
    if (notif.targetScreen) {
      navigate(notif.targetScreen);
    }
  };

  const handleLogout = () => {
    saveProfile(null);
    setStoredProfile(null);
    setNavStack([]);
    setScreen('welcome');
    showToast('Signed out of NumeriSync.');
  };

  let title: string | undefined;
  let rightAction: React.ReactNode | undefined;

  switch (screen) {
    case 'onboarding':
      title = 'Cosmic Setup';
      break;
    case 'report':
      title = strings.numerologyReport;
      rightAction = (
        <ReportShareButton profile={activeProfile} chart={chart} onToast={showToast} />
      );
      break;
    case 'palm':
      title = strings.palmReading;
      break;
    case 'daily':
      title = strings.dailyInsights;
      rightAction = (
        <button
          type="button"
          onClick={() => navigate('reports')}
          aria-label="View saved affirmations and reports"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e6b873]/20 bg-[#141126]/70 text-[#e6b873] transition hover:border-[#e6b873]/55"
        >
          <Bookmark className="h-4 w-4" />
        </button>
      );
      break;
    case 'compatibility':
      title = strings.compatibility;
      break;
    case 'personal-year':
      title = strings.personalYear;
      break;
    case 'ai-guide':
      title = `${strings.aiGuide}`;
      rightAction = (
        <span className="rounded-full border border-[#e6b873]/45 bg-[#e6b873]/18 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#f6d89c]">
          Beta
        </span>
      );
      break;
    case 'profile':
      title = strings.profile;
      rightAction = (
        <button
          type="button"
          onClick={() => setOpenProfileEdit(true)}
          aria-label="Edit profile settings"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e6b873]/20 bg-[#141126]/70 text-[#e6b873] transition hover:border-[#e6b873]/55"
        >
          <Settings className="h-4 w-4" />
        </button>
      );
      break;
    case 'reports':
      title = strings.myReports;
      break;
    default:
      title = undefined;
  }

  return (
    <>
      <AppShell
        screen={screen}
        onNavigate={navigate}
        onBack={goBack}
        title={title}
        rightAction={rightAction}
        profile={activeProfile}
        theme={settings.theme}
        strings={strings}
        notifications={notifications}
        onMarkAllNotificationsRead={handleMarkAllNotifsRead}
        onSelectNotification={handleSelectNotif}
        bgVariant={screen === 'welcome' ? 'welcome' : 'mountains'}
        hideHeader={screen === 'welcome'}
        showBottomNav={screen === 'home' || screen === 'reports'}
      >
        {screen === 'welcome' && (
          <WelcomeScreen onGetStarted={() => navigate('onboarding')} />
        )}

        {screen === 'onboarding' && (
          <OnboardingScreen
            initialProfile={storedProfile}
            onComplete={handleCompleteOnboarding}
          />
        )}

        {screen === 'home' && (
          <HomeScreen
            profile={activeProfile}
            chart={chart}
            daily={dailyInsight}
            personalYear={personalYear}
            strings={strings}
            onNavigate={navigate}
          />
        )}

        {screen === 'report' && (
          <ReportScreen
            profile={activeProfile}
            chart={chart}
            onNavigate={navigate}
            onToast={showToast}
          />
        )}

        {screen === 'palm' && (
          <PalmReadingScreen
            latestScan={latestPalmScan}
            defaultHand={activeProfile.dominantHand}
            strings={strings}
            onSaveScan={handleSavePalmScan}
            onToast={showToast}
          />
        )}

        {screen === 'daily' && (
          <DailyInsightsScreen
            profile={activeProfile}
            selectedDate={dailyDate}
            onChangeDate={setDailyDate}
            savedAffirmations={savedAffirmations}
            onToggleSaveAffirmation={handleToggleAffirmation}
          />
        )}

        {screen === 'compatibility' && (
          <CompatibilityScreen
            profile={activeProfile}
            onSaveResult={handleSaveCompat}
            onToast={showToast}
          />
        )}

        {screen === 'personal-year' && <PersonalYearScreen profile={activeProfile} />}

        {screen === 'ai-guide' && (
          <AiGuideScreen
            context={{
              profile: activeProfile,
              chart,
              daily: dailyInsight,
              personalYear,
              latestPalm: latestPalmScan,
              latestCompatibility: compatHistory[0] ?? null,
            }}
            messages={chatMessages}
            onUpdateMessages={handleUpdateMessages}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            profile={activeProfile}
            chart={chart}
            settings={settings}
            strings={strings}
            onUpdateProfile={handleUpdateProfile}
            onUpdateSettings={handleUpdateSettings}
            onNavigate={navigate}
            onLogout={handleLogout}
            onToast={showToast}
            openEditRequest={openProfileEdit}
            onClearEditRequest={() => setOpenProfileEdit(false)}
          />
        )}

        {screen === 'reports' && (
          <MyReportsScreen
            chart={chart}
            personalYear={personalYear}
            palmScans={palmScans}
            compatibilityHistory={compatHistory}
            savedAffirmations={savedAffirmations}
            onNavigate={navigate}
            onSelectPalmScan={(scan) => setSelectedPalmId(scan.id)}
            onDeletePalmScan={handleDeletePalmScan}
          />
        )}
      </AppShell>

      {/* Global Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="pointer-events-none fixed left-1/2 top-20 z-[60] max-w-[340px] -translate-x-1/2 whitespace-nowrap rounded-full border border-[#e6b873]/55 bg-[#151128]/95 px-4 py-2 text-xs font-medium text-[#f7da9d] shadow-[0_8px_30px_rgba(0,0,0,0.7)] backdrop-blur-md"
        >
          {toastMsg}
        </div>
      )}
    </>
  );
}

export default App;
