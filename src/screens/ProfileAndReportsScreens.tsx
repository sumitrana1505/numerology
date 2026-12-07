import React, { useState } from 'react';
import {
  Bell,
  Bookmark,
  Calendar,
  Check,
  ChevronRight,
  Edit3,
  FileText,
  Globe,
  Hand,
  Heart,
  HelpCircle,
  Info,
  LogOut,
  Moon,
  Share2,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import type {
  AppLanguage,
  AppSettings,
  AppTheme,
  CompatibilityResult,
  FullNumerologyChart,
  HandSide,
  PalmScanResult,
  PersonalYearForecast,
  ScreenId,
  UserProfile,
} from '../types/numerisync';
import { formatHandElement, formatHandSide, type UiStrings } from '../utils/i18n';
import { getInitials } from '../utils/numerology';
import { CosmicModal } from '../components/CosmicModal';

interface ProfileScreenProps {
  profile: UserProfile;
  chart: FullNumerologyChart;
  settings: AppSettings;
  strings: UiStrings;
  onUpdateProfile: (profile: UserProfile) => void;
  onUpdateSettings: (settings: AppSettings) => void;
  onNavigate: (screen: ScreenId) => void;
  onLogout: () => void;
  onToast: (msg: string) => void;
  openEditRequest?: boolean;
  onClearEditRequest?: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  chart,
  settings,
  strings,
  onUpdateProfile,
  onUpdateSettings,
  onNavigate,
  onLogout,
  onToast,
  openEditRequest,
  onClearEditRequest,
}) => {
  const [editingProfile, setEditingProfile] = useState(Boolean(openEditRequest));
  const [nameInput, setNameInput] = useState(profile.name);
  const [dobInput, setDobInput] = useState(profile.birthDate);
  const [handInput, setHandInput] = useState<HandSide>(profile.dominantHand);

  const [activeModal, setActiveModal] = useState<
    null | 'language' | 'appearance' | 'about' | 'contact'
  >(null);
  const [contactMsg, setContactMsg] = useState('');

  React.useEffect(() => {
    if (openEditRequest) {
      setNameInput(profile.name);
      setDobInput(profile.birthDate);
      setHandInput(profile.dominantHand);
      setEditingProfile(true);
      onClearEditRequest?.();
    }
  }, [openEditRequest, profile, onClearEditRequest]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (cleaned.length < 2) {
      onToast('Please enter a valid name.');
      return;
    }
    onUpdateProfile({
      ...profile,
      name: cleaned,
      birthDate: dobInput,
      dominantHand: handInput,
      avatarInitials: getInitials(cleaned),
    });
    setEditingProfile(false);
    onToast('Cosmic profile updated — all numbers recalculated!');
  };

  const handleShareApp = async () => {
    const text = `Discover your Life Path, Palm Reading & Cosmic Forecast with NumeriSync!`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'NumeriSync', text, url: window.location.href });
        onToast('Shared NumeriSync!');
        return;
      }
    } catch {
      // ignore cancelled share
    }
    try {
      await navigator.clipboard.writeText(`${text} ${window.location.href}`);
      onToast('App link copied to clipboard!');
    } catch {
      onToast('NumeriSync ready to share.');
    }
  };

  const languages: { value: AppLanguage; label: string }[] = [
    { value: 'English', label: 'English' },
    { value: 'Hindi', label: 'हिन्दी (Hindi)' },
  ];
  const themes: AppTheme[] = ['Midnight Gold', 'Nebula Violet', 'Obsidian Starlight'];

  return (
    <div className="space-y-4 pt-1">
      {/* Avatar & Identity Header */}
      <div className="flex flex-col items-center py-2 text-center">
        <div className="cosmic-ring-glow relative flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#e6b873]/80 bg-gradient-to-b from-[#231b42] to-[#110d22] font-cosmic text-3xl font-bold text-[#f7da9d]">
          {profile.avatarInitials}
          <button
            type="button"
            onClick={() => {
              setNameInput(profile.name);
              setDobInput(profile.birthDate);
              setHandInput(profile.dominantHand);
              setEditingProfile(true);
            }}
            aria-label="Edit profile"
            className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-[#e6b873]/70 bg-[#151228] text-[#e6b873] hover:bg-[#1e1938]"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
        </div>

        <h2 className="font-cosmic mt-3 text-[26px] font-semibold text-[#faf3e6]">
          {profile.name}
        </h2>
        <p className="text-xs font-medium text-[#c5bcd0]">
          {strings.lifePathWord} {chart.lifePath.number} · {chart.lifePath.title}
        </p>
      </div>

      {/* Inline Profile Editor */}
      {editingProfile && (
        <form onSubmit={handleSaveProfile} className="cosmic-card space-y-3 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#e6b873]">
              {strings.editProfile}
            </span>
            <button
              type="button"
              onClick={() => setEditingProfile(false)}
              className="text-xs text-[#a79fb5] hover:text-white"
            >
              {strings.cancel}
            </button>
          </div>
          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] text-[#cfc6d8]">
              <User className="h-3 w-3 text-[#e6b873]" />
              <span>{strings.fullNameLabel}</span>
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-xl border border-[#e6b873]/25 bg-[#0c0a18] px-3 py-2 text-xs text-[#faf4ea] outline-none focus:border-[#e6b873]"
            />
          </div>
          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] text-[#cfc6d8]">
              <Calendar className="h-3 w-3 text-[#e6b873]" />
              <span>{strings.dobLabel}</span>
            </label>
            <input
              type="date"
              value={dobInput}
              onChange={(e) => setDobInput(e.target.value)}
              className="w-full rounded-xl border border-[#e6b873]/25 bg-[#0c0a18] px-3 py-2 text-xs text-[#faf4ea] outline-none focus:border-[#e6b873] [color-scheme:dark]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['right', 'left'] as HandSide[]).map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => setHandInput(side)}
                className={`rounded-xl border py-1.5 text-xs font-medium ${
                  handInput === side
                    ? 'border-[#e6b873] bg-[#e6b873]/20 text-[#f6d89c]'
                    : 'border-white/10 text-[#a79fb5]'
                }`}
              >
                {side === 'right' ? strings.rightHand : strings.leftHand}
              </button>
            ))}
          </div>
          <button
            type="submit"
            className="gold-cta-btn w-full rounded-full py-2 text-xs font-semibold"
          >
            {strings.saveChanges}
          </button>
        </form>
      )}

      {/* Settings Menu Card */}
      <div className="cosmic-card divide-y divide-white/10 rounded-2xl px-4 py-1">
        <button
          type="button"
          onClick={() => onNavigate('reports')}
          className="flex w-full items-center justify-between py-3.5 text-left transition hover:opacity-90"
        >
          <span className="flex items-center gap-3 text-sm font-medium text-[#eee6d8]">
            <FileText className="h-4 w-4 text-[#e6b873]" />
            <span>{strings.myReports}</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[#9d94ab]" />
        </button>

        <div className="flex items-center justify-between py-3.5">
          <span className="flex items-center gap-3 text-sm font-medium text-[#eee6d8]">
            <Bell className="h-4 w-4 text-[#e6b873]" />
            <span>{strings.notifications}</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={settings.notificationsEnabled}
            aria-label="Toggle notifications"
            onClick={() => {
              const next = !settings.notificationsEnabled;
              onUpdateSettings({ ...settings, notificationsEnabled: next });
              onToast(next ? 'Daily cosmic alerts enabled' : 'Notifications paused');
            }}
            className={`relative h-6 w-11 rounded-full transition ${
              settings.notificationsEnabled ? 'bg-[#e6b873]' : 'bg-[#2a2442]'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-[#120e1e] shadow transition-transform ${
                settings.notificationsEnabled ? 'left-[22px]' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setActiveModal('language')}
          className="flex w-full items-center justify-between py-3.5 text-left"
        >
          <span className="flex items-center gap-3 text-sm font-medium text-[#eee6d8]">
            <Globe className="h-4 w-4 text-[#e6b873]" />
            <span>{strings.language}</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs text-[#bdb3c7]">
            <span>{settings.language === 'Hindi' ? 'हिन्दी' : 'English'}</span>
            <ChevronRight className="h-4 w-4 text-[#9d94ab]" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('appearance')}
          className="flex w-full items-center justify-between py-3.5 text-left"
        >
          <span className="flex items-center gap-3 text-sm font-medium text-[#eee6d8]">
            <Moon className="h-4 w-4 text-[#e6b873]" />
            <span>{strings.appearance}</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs text-[#bdb3c7]">
            <span>{settings.theme}</span>
            <ChevronRight className="h-4 w-4 text-[#9d94ab]" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('about')}
          className="flex w-full items-center justify-between py-3.5 text-left"
        >
          <span className="flex items-center gap-3 text-sm font-medium text-[#eee6d8]">
            <Info className="h-4 w-4 text-[#e6b873]" />
            <span>{strings.aboutUs}</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[#9d94ab]" />
        </button>

        <button
          type="button"
          onClick={handleShareApp}
          className="flex w-full items-center justify-between py-3.5 text-left"
        >
          <span className="flex items-center gap-3 text-sm font-medium text-[#eee6d8]">
            <Share2 className="h-4 w-4 text-[#e6b873]" />
            <span>{strings.shareApp}</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[#9d94ab]" />
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('contact')}
          className="flex w-full items-center justify-between py-3.5 text-left"
        >
          <span className="flex items-center gap-3 text-sm font-medium text-[#eee6d8]">
            <HelpCircle className="h-4 w-4 text-[#e6b873]" />
            <span>{strings.contactUs}</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[#9d94ab]" />
        </button>
      </div>

      {/* Log Out CTA */}
      <button
        type="button"
        onClick={onLogout}
        className="gold-cta-btn flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold"
      >
        <LogOut className="h-4 w-4" />
        <span>{strings.logOut}</span>
      </button>

      {/* Modals for Language / Appearance / About / Contact */}
      <CosmicModal
        open={activeModal !== null}
        onClose={() => setActiveModal(null)}
        title={
          activeModal === 'language'
            ? strings.language
            : activeModal === 'appearance'
              ? strings.appearance
              : activeModal === 'about'
                ? strings.aboutUs
                : strings.contactUs
        }
      >
        {activeModal === 'language' && (
          <div className="space-y-2">
            {languages.map((lang) => (
              <button
                key={lang.value}
                type="button"
                onClick={() => {
                  onUpdateSettings({ ...settings, language: lang.value });
                  setActiveModal(null);
                  onToast(
                    lang.value === 'Hindi'
                      ? 'भाषा हिन्दी में बदल दी गई है'
                      : 'Language switched to English',
                  );
                }}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm ${
                  settings.language === lang.value
                    ? 'border-[#e6b873] bg-[#e6b873]/15 text-[#f7da9d]'
                    : 'border-white/10 bg-white/[0.03] text-[#dfd7ca]'
                }`}
              >
                <span>{lang.label}</span>
                {settings.language === lang.value && <Check className="h-4 w-4 text-[#e6b873]" />}
              </button>
            ))}
          </div>
        )}

        {activeModal === 'appearance' && (
          <div className="space-y-2">
            {themes.map((th) => (
              <button
                key={th}
                type="button"
                onClick={() => {
                  onUpdateSettings({ ...settings, theme: th });
                  setActiveModal(null);
                  onToast(`Theme set to ${th}`);
                }}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm ${
                  settings.theme === th
                    ? 'border-[#e6b873] bg-[#e6b873]/15 text-[#f7da9d]'
                    : 'border-white/10 bg-white/[0.03] text-[#dfd7ca]'
                }`}
              >
                <span>{th}</span>
                {settings.theme === th && <Check className="h-4 w-4 text-[#e6b873]" />}
              </button>
            ))}
          </div>
        )}

        {activeModal === 'about' && (
          <div className="space-y-3 text-xs leading-relaxed text-[#cfc6d8]">
            <p>
              <strong className="text-[#f4cf8a]">NumeriSync</strong> blends classical
              Pythagorean numerology with live computer-vision palmistry to turn birthdays,
              names, and hand geometry into reflective daily insights.
            </p>
            <p>
              All calculations and camera palm scans happen directly on your device — your
              camera stream and personal profile never leave your browser.
            </p>
          </div>
        )}

        {activeModal === 'contact' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!contactMsg.trim()) return;
              setContactMsg('');
              setActiveModal(null);
              onToast('Message logged! Thank you for reaching out.');
            }}
            className="space-y-3"
          >
            <textarea
              rows={4}
              value={contactMsg}
              onChange={(e) => setContactMsg(e.target.value)}
              placeholder="Share feedback, feature ideas, or questions..."
              className="w-full rounded-2xl border border-[#e6b873]/25 bg-[#0c0a18] p-3 text-xs text-[#faf4ea] outline-none focus:border-[#e6b873]"
            />
            <button
              type="submit"
              className="gold-cta-btn w-full rounded-full py-2.5 text-xs font-semibold"
            >
              Send Message
            </button>
          </form>
        )}
      </CosmicModal>
    </div>
  );
};

interface MyReportsScreenProps {
  chart: FullNumerologyChart;
  personalYear: PersonalYearForecast;
  palmScans: PalmScanResult[];
  compatibilityHistory: CompatibilityResult[];
  savedAffirmations: string[];
  language: AppLanguage;
  strings: UiStrings;
  onNavigate: (screen: ScreenId) => void;
  onSelectPalmScan: (scan: PalmScanResult) => void;
  onDeletePalmScan: (id: string) => void;
}

export const MyReportsScreen: React.FC<MyReportsScreenProps> = ({
  chart,
  personalYear,
  palmScans,
  compatibilityHistory,
  savedAffirmations,
  language,
  strings,
  onNavigate,
  onSelectPalmScan,
  onDeletePalmScan,
}) => {
  return (
    <div className="space-y-5 pt-1">
      {/* Complete Detailed Report Banner */}
      <button
        type="button"
        onClick={() => onNavigate('detailed-report')}
        className="cosmic-card group flex w-full items-center justify-between gap-3 rounded-3xl border-[#e6b873]/45 bg-gradient-to-br from-[#231941]/90 to-[#141028]/90 p-4 text-left transition hover:border-[#e6b873]/80"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f6d89c]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{strings.openDetailedReportBanner}</span>
          </div>
          <p className="mt-1 text-[11.5px] leading-snug text-[#cfc6d8]">
            {strings.openDetailedReportDesc}
          </p>
        </div>
        <div className="gold-cta-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full">
          <ChevronRight className="h-4 w-4" />
        </div>
      </button>

      {/* Core Numerology Summary Grid */}
      <section className="space-y-2">
        <h2 className="font-cosmic text-xl font-semibold text-[#faf3e6]">
          {strings.numerologyBlueprint}
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="cosmic-card rounded-2xl p-3.5 text-left transition hover:border-[#e6b873]/55"
          >
            <div className="text-[11px] text-[#b4abc0]">{strings.lifePathTab}</div>
            <div className="font-cosmic mt-0.5 text-3xl font-bold text-[#f6d89c]">
              {chart.lifePath.number}
            </div>
            <div className="text-xs font-medium text-[#e9dfd0]">{chart.lifePath.title}</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="cosmic-card rounded-2xl p-3.5 text-left transition hover:border-[#e6b873]/55"
          >
            <div className="text-[11px] text-[#b4abc0]">{strings.expressionTab}</div>
            <div className="font-cosmic mt-0.5 text-3xl font-bold text-[#f6d89c]">
              {chart.expression.number}
            </div>
            <div className="text-xs font-medium text-[#e9dfd0]">{chart.expression.title}</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="cosmic-card rounded-2xl p-3.5 text-left transition hover:border-[#e6b873]/55"
          >
            <div className="text-[11px] text-[#b4abc0]">{strings.soulUrgeTab}</div>
            <div className="font-cosmic mt-0.5 text-3xl font-bold text-[#f6d89c]">
              {chart.soulUrge.number}
            </div>
            <div className="text-xs font-medium text-[#e9dfd0]">{chart.soulUrge.title}</div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('personal-year')}
            className="cosmic-card rounded-2xl p-3.5 text-left transition hover:border-[#e6b873]/55"
          >
            <div className="text-[11px] text-[#b4abc0]">
              {strings.personalYear} ({personalYear.year})
            </div>
            <div className="font-cosmic mt-0.5 text-3xl font-bold text-[#f6d89c]">
              {personalYear.personalYearNumber}
            </div>
            <div className="truncate text-xs font-medium text-[#e9dfd0]">{personalYear.headline}</div>
          </button>
        </div>
      </section>

      {/* Saved Palm Scans */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-cosmic text-xl font-semibold text-[#faf3e6]">
            {strings.palmScanArchive}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('palm')}
            className="text-xs font-medium text-[#e6b873] hover:underline"
          >
            + {strings.palmTab}
          </button>
        </div>

        {palmScans.length === 0 ? (
          <div className="cosmic-card rounded-2xl p-4 text-center text-xs text-[#b8afc4]">
            {strings.noPalmYetPrompt}
          </div>
        ) : (
          <div className="space-y-2.5">
            {palmScans.map((scan) => (
              <div
                key={scan.id}
                className="cosmic-card flex items-center gap-3 rounded-2xl p-3"
              >
                <img
                  src={scan.imageDataUrl}
                  alt={`${scan.handSide} palm scan`}
                  className="h-14 w-14 shrink-0 rounded-xl border border-[#e6b873]/30 object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    onSelectPalmScan(scan);
                    onNavigate('palm');
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#faf3e6]">
                    <Hand className="h-3.5 w-3.5 text-[#e6b873]" />
                    <span>
                      {formatHandSide(scan.handSide, language)}{' '}
                      {formatHandElement(scan.handElement, language)} {strings.handWord}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#e6b873]">
                    {scan.overallHarmonyScore}% · {scan.source}
                  </div>
                  <div className="mt-0.5 text-[10.5px] text-[#9f96ad]">
                    {new Date(scan.scannedAt).toLocaleDateString()}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePalmScan(scan.id)}
                  aria-label="Delete palm scan"
                  className="rounded-full p-2 text-[#9f96ad] hover:bg-white/5 hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Compatibility Matches */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-cosmic text-xl font-semibold text-[#faf3e6]">
            {strings.compatibilityHistory}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('compatibility')}
            className="text-xs font-medium text-[#e6b873] hover:underline"
          >
            + {strings.compatibility}
          </button>
        </div>

        {compatibilityHistory.length === 0 ? (
          <div className="cosmic-card rounded-2xl p-4 text-center text-xs text-[#b8afc4]">
            {strings.compatibilityScore}
          </div>
        ) : (
          <div className="space-y-2">
            {compatibilityHistory.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate('compatibility')}
                className="cosmic-card flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left"
              >
                <div className="flex items-center gap-3">
                  <Heart className="h-4 w-4 text-[#e6b873]" />
                  <div>
                    <div className="text-sm font-semibold text-[#faf3e6]">
                      {strings.youLabel} ({item.userNumber}) & {item.partnerName} ({item.partnerNumber})
                    </div>
                    <div className="text-[11px] text-[#b4abc0]">{item.verdict}</div>
                  </div>
                </div>
                <span className="font-cosmic text-xl font-bold text-[#f6d89c]">{item.score}%</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Saved Affirmations */}
      {savedAffirmations.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-cosmic flex items-center gap-1.5 text-xl font-semibold text-[#faf3e6]">
            <Bookmark className="h-4 w-4 text-[#e6b873]" />
            <span>{strings.savedAffirmations}</span>
          </h2>
          <div className="cosmic-card space-y-2 rounded-2xl p-3.5">
            {savedAffirmations.map((aff) => (
              <div key={aff} className="flex items-start gap-2 text-xs italic text-[#dbd2e3]">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#e6b873]" />
                <span>“{aff}”</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
