import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Edit3, Heart, Sparkles, User } from 'lucide-react';
import type { AppLanguage, CompatibilityResult, UserProfile } from '../types/numerisync';
import type { UiStrings } from '../utils/i18n';
import { calculateCompatibility, getFirstName, getInitials } from '../utils/numerology';
import { CosmicModal } from '../components/CosmicModal';

interface CompatibilityScreenProps {
  profile: UserProfile;
  language: AppLanguage;
  strings: UiStrings;
  onSaveResult: (result: CompatibilityResult) => void;
  onToast: (msg: string) => void;
}

const SAMPLE_PARTNERS = [
  { name: 'Partner', birthDate: '1994-01-06' }, // Life Path 3 -> 82% with 7
  { name: 'Ananya Sharma', birthDate: '1995-11-11' },
  { name: 'Rohan Mehta', birthDate: '1991-08-14' },
  { name: 'Maya Kapoor', birthDate: '1996-06-21' },
];

export const CompatibilityScreen: React.FC<CompatibilityScreenProps> = ({
  profile,
  language,
  strings,
  onSaveResult,
  onToast,
}) => {
  const [partnerName, setPartnerName] = useState('Partner');
  const [partnerBirthDate, setPartnerBirthDate] = useState('1994-01-06'); // Life Path 3
  const [editingPartner, setEditingPartner] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const result = useMemo(
    () =>
      calculateCompatibility(
        profile.name,
        profile.birthDate,
        partnerName,
        partnerBirthDate,
        language,
      ),
    [profile.name, profile.birthDate, partnerName, partnerBirthDate, language],
  );

  const handleApplyPartner = (e: React.FormEvent) => {
    e.preventDefault();
    setEditingPartner(false);
    onSaveResult(result);
    onToast(`${result.partnerName}: ${result.score}%`);
  };

  const handleOpenDetails = () => {
    onSaveResult(result);
    setShowDetailsModal(true);
  };

  return (
    <div className="space-y-4 pt-1">
      {/* Connected Avatars Visual */}
      <div className="relative flex items-center justify-between px-3 py-3">
        {/* You */}
        <div className="flex flex-col items-center">
          <div className="cosmic-ring-glow flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#e6b873]/75 bg-gradient-to-b from-[#231b42] to-[#110d22] font-cosmic text-2xl font-bold text-[#f7da9d]">
            {profile.avatarInitials}
          </div>
          <div className="mt-2 text-sm font-medium text-[#e9dfd0]">
            {strings.youLabel} ({getFirstName(profile.name)})
          </div>
          <div className="font-cosmic text-2xl font-bold text-[#faf3e6]">{result.userNumber}</div>
        </div>

        {/* Infinity Bridge */}
        <div className="relative -mt-8 flex flex-col items-center">
          <div className="h-[1px] w-16 bg-gradient-to-r from-[#e6b873]/20 via-[#e6b873]/75 to-[#e6b873]/20" />
          <div className="-mt-4 flex h-8 w-12 items-center justify-center rounded-full border border-[#e6b873]/40 bg-[#120e24] shadow-[0_0_20px_rgba(230,184,115,0.4)]">
            <span className="font-cosmic text-2xl font-bold text-[#f4cf8a]">∞</span>
          </div>
        </div>

        {/* Partner */}
        <button
          type="button"
          onClick={() => setEditingPartner((v) => !v)}
          className="group flex flex-col items-center"
        >
          <div className="cosmic-ring-glow relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#e6b873]/75 bg-gradient-to-b from-[#231b42] to-[#110d22] font-cosmic text-2xl font-bold text-[#f7da9d] transition group-hover:scale-105">
            {getInitials(partnerName)}
            <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border border-[#e6b873]/60 bg-[#141026] text-[#e6b873]">
              <Edit3 className="h-3 w-3" />
            </span>
          </div>
          <div className="mt-2 max-w-[110px] truncate text-sm font-medium text-[#e9dfd0]">
            {partnerName === 'Partner' ? strings.partnerLabel : partnerName || strings.partnerLabel}
          </div>
          <div className="font-cosmic text-2xl font-bold text-[#faf3e6]">{result.partnerNumber}</div>
        </button>
      </div>

      {/* Inline Partner Input Editor */}
      {editingPartner && (
        <form onSubmit={handleApplyPartner} className="cosmic-card space-y-3 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#e6b873]">
              {strings.partnerDetails}
            </span>
            <button
              type="button"
              onClick={() => setEditingPartner(false)}
              className="text-xs text-[#a79fb5] hover:text-white"
            >
              {strings.cancel}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <div>
              <label className="mb-1 flex items-center gap-1 text-[11px] text-[#cfc6d8]">
                <User className="h-3 w-3 text-[#e6b873]" />
                <span>{strings.partnerName}</span>
              </label>
              <input
                type="text"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder={strings.partnerName}
                className="w-full rounded-xl border border-[#e6b873]/25 bg-[#0c0a18] px-3 py-2 text-xs text-[#faf4ea] outline-none focus:border-[#e6b873]"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-[11px] text-[#cfc6d8]">
                <Calendar className="h-3 w-3 text-[#e6b873]" />
                <span>{strings.partnerDob}</span>
              </label>
              <input
                type="date"
                value={partnerBirthDate}
                onChange={(e) => setPartnerBirthDate(e.target.value)}
                className="w-full rounded-xl border border-[#e6b873]/25 bg-[#0c0a18] px-3 py-2 text-xs text-[#faf4ea] outline-none focus:border-[#e6b873] [color-scheme:dark]"
              />
            </div>
          </div>

          {/* Quick presets */}
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_PARTNERS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  setPartnerName(p.name);
                  setPartnerBirthDate(p.birthDate);
                }}
                className="rounded-full border border-[#e6b873]/25 bg-white/[0.03] px-2.5 py-1 text-[10.5px] text-[#ded5c7] hover:border-[#e6b873]/60"
              >
                {p.name}
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="gold-cta-btn w-full rounded-full py-2 text-xs font-semibold"
          >
            {strings.updateAndSaveMatch}
          </button>
        </form>
      )}

      {/* Compatibility Score Card */}
      <section className="cosmic-card rounded-3xl px-5 py-6 text-center">
        <div className="text-sm font-medium text-[#dfd5c7]">{strings.compatibilityScore}</div>
        <div className="font-cosmic gold-gradient-text my-1.5 text-[54px] font-bold leading-none">
          {result.score}%
        </div>

        {/* Glowing Gradient Progress Bar */}
        <div className="mx-auto mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#1a1630] p-[2px]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${result.score}%`,
              background: 'linear-gradient(90deg, #e6b873 0%, #f7da9d 55%, #b26ce8 100%)',
              boxShadow: '0 0 12px rgba(230, 184, 115, 0.5)',
            }}
          />
        </div>
      </section>

      <div className="px-2 text-center">
        <p className="text-[13px] leading-relaxed text-[#cfc6d8]">{result.summary}</p>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={handleOpenDetails}
          className="gold-cta-btn flex w-full items-center justify-center gap-2 rounded-full py-3 text-[13.5px] font-semibold"
        >
          <span>{strings.exploreDetails}</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        {!editingPartner && (
          <button
            type="button"
            onClick={() => setEditingPartner(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[#e6b873]/30 bg-[#141126]/80 py-2.5 text-xs font-medium text-[#e6b873] transition hover:border-[#e6b873]/60"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{strings.compareAnotherPartner}</span>
          </button>
        )}
      </div>

      {/* Detailed Compatibility Modal */}
      <CosmicModal
        open={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title={result.verdict}
        subtitle={`${strings.lifePathWord} ${result.userNumber} & ${strings.lifePathWord} ${result.partnerNumber} (${result.score}%)`}
      >
        <div className="space-y-3">
          {result.dimensions.map((dim) => (
            <div
              key={dim.label}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
            >
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#faf3e6]">{dim.label}</span>
                <span className="text-[#e6b873]">{dim.score}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1a1630]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#e6b873] to-[#b26ce8]"
                  style={{ width: `${dim.score}%` }}
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#c6bdd0]">{dim.insight}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border border-[#e6b873]/25 bg-[#151128] p-3.5">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#e6b873]">
            <Heart className="h-3.5 w-3.5" />
            <span>{strings.sharedStrengths}</span>
          </div>
          <ul className="space-y-1 text-xs text-[#d6cde0]">
            {result.strengths.map((s) => (
              <li key={s}>• {s}</li>
            ))}
          </ul>
          <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#e6b873]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{strings.growthTip}</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#d6cde0]">{result.growthAdvice}</p>
        </div>
      </CosmicModal>
    </div>
  );
};
