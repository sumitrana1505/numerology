import React, { useState } from 'react';
import { ArrowRight, Calendar, Hand, Sparkles, User } from 'lucide-react';
import type { HandSide, UserProfile } from '../types/numerisync';
import { calculateLifePath, getArchetype, getInitials } from '../utils/numerology';
import { DEMO_PROFILE } from '../utils/storage';
import { InfinityMandala, MeditatingSilhouette } from '../components/CosmicArtwork';

export const WelcomeScreen: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  return (
    <div className="flex min-h-full flex-col justify-between pb-4 pt-6 text-center">
      <div className="mt-2">
        <InfinityMandala />
        <h1 className="font-cosmic mt-1 text-[44px] font-semibold leading-tight tracking-wide text-[#faf3e6] drop-shadow-[0_2px_18px_rgba(230,184,115,0.28)]">
          NumeriSync
        </h1>
        <p className="mx-auto mt-2 max-w-[240px] text-[15px] leading-relaxed text-[#cfc6ba]">
          Discover the Numbers Behind You
        </p>
      </div>

      <div className="my-2">
        <MeditatingSilhouette />
      </div>

      <div className="px-2 pb-2">
        <button
          type="button"
          onClick={onGetStarted}
          className="gold-cta-btn flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-[15px] font-semibold"
        >
          <span>Get Started</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

interface OnboardingProps {
  initialProfile?: UserProfile | null;
  onComplete: (profile: UserProfile) => void;
}

export const OnboardingScreen: React.FC<OnboardingProps> = ({ initialProfile, onComplete }) => {
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [birthDate, setBirthDate] = useState(initialProfile?.birthDate ?? '1992-05-08');
  const [dominantHand, setDominantHand] = useState<HandSide>(initialProfile?.dominantHand ?? 'right');
  const [error, setError] = useState('');

  const previewLifePath = birthDate ? calculateLifePath(birthDate).number : 7;
  const previewArch = getArchetype(previewLifePath);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    if (cleanedName.length < 2) {
      setError('Please enter your full name so we can calculate your Expression & Soul Urge numbers.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      setError('Please select a valid date of birth.');
      return;
    }

    onComplete({
      name: cleanedName,
      birthDate,
      dominantHand,
      avatarInitials: getInitials(cleanedName),
      onboardedAt: new Date().toISOString(),
    });
  };

  const handleUseDemo = () => {
    onComplete({
      ...DEMO_PROFILE,
      onboardedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="flex min-h-full flex-col justify-between py-1">
      <div>
        <div className="mb-3 text-center">
          <div className="mx-auto mb-1.5 flex h-10 w-10 items-center justify-center rounded-full border border-[#e6b873]/40 bg-[#17132c] text-[#e8bd7c] shadow-[0_0_24px_rgba(230,184,115,0.2)]">
            <Sparkles className="h-4 w-4" />
          </div>
          <h2 className="font-cosmic text-[26px] font-semibold leading-tight text-[#faf3e6]">
            Align Your Cosmic Chart
          </h2>
          <p className="mt-0.5 text-[11.5px] text-[#b5acbf]">
            Every number in NumeriSync is calculated live from your name and birthdate.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="cosmic-card space-y-3 rounded-3xl p-4">
          <div>
            <label htmlFor="onboard-name" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#e6b873]">
              <User className="h-3.5 w-3.5" />
              <span>Full Birth or Everyday Name</span>
            </label>
            <input
              id="onboard-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g., Sumit Rana"
              className="w-full rounded-xl border border-[#e6b873]/25 bg-[#0c0a18]/90 px-3.5 py-2.5 text-sm text-[#faf4ea] placeholder-[#7e758d] outline-none transition focus:border-[#e6b873]"
            />
          </div>

          <div>
            <label htmlFor="onboard-dob" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#e6b873]">
              <Calendar className="h-3.5 w-3.5" />
              <span>Date of Birth</span>
            </label>
            <input
              id="onboard-dob"
              type="date"
              value={birthDate}
              onChange={(e) => {
                setBirthDate(e.target.value);
                setError('');
              }}
              className="w-full rounded-xl border border-[#e6b873]/25 bg-[#0c0a18]/90 px-3.5 py-2.5 text-sm text-[#faf4ea] outline-none transition focus:border-[#e6b873] [color-scheme:dark]"
            />
          </div>

          <div>
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#e6b873]">
              <Hand className="h-3.5 w-3.5" />
              <span>Primary Palm for Reading</span>
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(['right', 'left'] as HandSide[]).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => setDominantHand(side)}
                  className={`rounded-xl border py-2 text-xs font-medium capitalize transition ${
                    dominantHand === side
                      ? 'border-[#e6b873] bg-[#e6b873]/18 text-[#fae0a8]'
                      : 'border-white/10 bg-white/[0.03] text-[#a79fb5] hover:border-[#e6b873]/30'
                  }`}
                >
                  {side} Hand
                </button>
              ))}
            </div>
          </div>

          {/* Live Life Path preview */}
          <div className="flex items-center justify-between rounded-2xl border border-[#e6b873]/20 bg-[#141028]/90 px-3.5 py-2.5">
            <div>
              <div className="text-[10.5px] uppercase tracking-wider text-[#a99fb6]">Live Preview</div>
              <div className="font-cosmic text-base font-semibold text-[#faf4ea]">
                Life Path {previewLifePath} · {previewArch.title}
              </div>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e6b873]/60 font-cosmic text-lg font-bold text-[#f6d89c]">
              {previewLifePath}
            </div>
          </div>

          {error && <p className="text-xs text-rose-300">{error}</p>}

          <button
            type="submit"
            className="gold-cta-btn flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold"
          >
            <span>Reveal My Cosmic Chart</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>

      <div className="mt-2.5 pb-1 text-center">
        <button
          type="button"
          onClick={handleUseDemo}
          className="text-xs font-medium text-[#e6b873] underline-offset-4 hover:underline"
        >
          Or continue with Demo Profile (Sumit Rana · Life Path 7)
        </button>
      </div>
    </div>
  );
};
