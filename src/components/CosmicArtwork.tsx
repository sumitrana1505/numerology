import React from 'react';

const STARS = [
  { x: '8%', y: '10%', r: 1.4, o: 0.7 },
  { x: '18%', y: '22%', r: 1.0, o: 0.5 },
  { x: '29%', y: '8%', r: 1.8, o: 0.85 },
  { x: '42%', y: '15%', r: 1.1, o: 0.55 },
  { x: '56%', y: '9%', r: 1.5, o: 0.75 },
  { x: '68%', y: '19%', r: 1.0, o: 0.45 },
  { x: '79%', y: '11%', r: 1.7, o: 0.85 },
  { x: '90%', y: '24%', r: 1.2, o: 0.6 },
  { x: '14%', y: '38%', r: 1.3, o: 0.6 },
  { x: '34%', y: '33%', r: 1.0, o: 0.4 },
  { x: '74%', y: '36%', r: 1.5, o: 0.65 },
  { x: '86%', y: '44%', r: 1.2, o: 0.5 },
  { x: '11%', y: '56%', r: 1.6, o: 0.6 },
  { x: '62%', y: '52%', r: 1.1, o: 0.45 },
  { x: '93%', y: '58%', r: 1.4, o: 0.65 },
  { x: '24%', y: '68%', r: 1.1, o: 0.4 },
  { x: '48%', y: '63%', r: 1.5, o: 0.55 },
  { x: '81%', y: '72%', r: 1.2, o: 0.5 },
];

export const CosmicBackground: React.FC<{ variant?: 'welcome' | 'mountains' | 'nebula' }> = ({
  variant = 'mountains',
}) => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Base cosmic gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 22%, var(--ns-nebula-primary) 0%, rgba(16, 12, 34, 0.72) 45%, var(--ns-bg-deep) 85%)',
        }}
      />

      {/* Warm horizon / golden nebula glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-[55%]"
        style={{
          background:
            variant === 'welcome'
              ? 'radial-gradient(ellipse at 50% 62%, rgba(230, 184, 115, 0.24) 0%, rgba(118, 72, 168, 0.14) 42%, transparent 75%)'
              : 'radial-gradient(ellipse at 50% 38%, var(--ns-nebula-secondary) 0%, rgba(72, 46, 118, 0.12) 45%, transparent 75%)',
        }}
      />

      {/* Subtle twinkling starfield */}
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        {STARS.map((s, idx) => (
          <circle
            key={idx}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill={idx % 3 === 0 ? '#f7deb0' : '#ffffff'}
            opacity={s.o}
          />
        ))}
        {/* Four-point sparkle stars */}
        <path d="M52 84 l2 7 7 2 -7 2 -2 7 -2 -7 -7 -2 7 -2z" fill="#f7deb0" opacity="0.65" />
        <path d="M342 128 l1.6 5.5 5.5 1.6 -5.5 1.6 -1.6 5.5 -1.6 -5.5 -5.5 -1.6 5.5 -1.6z" fill="#e9c4ff" opacity="0.6" />
        <path d="M298 62 l1.4 4.5 4.5 1.4 -4.5 1.4 -1.4 4.5 -1.4 -4.5 -4.5 -1.4 4.5 -1.4z" fill="#f7deb0" opacity="0.55" />
      </svg>

      {/* Mountain horizon silhouette */}
      {variant !== 'nebula' && (
        <svg
          viewBox="0 0 430 220"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[210px] w-full opacity-90"
        >
          <defs>
            <linearGradient id="mtnBack" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#261c42" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#07060f" stopOpacity="0.98" />
            </linearGradient>
            <linearGradient id="mtnFront" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#161128" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#06050c" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="rimGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e6b873" stopOpacity="0" />
              <stop offset="50%" stopColor="#f3cc8a" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#e6b873" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 165 L65 118 L128 148 L195 96 L252 132 L322 86 L385 128 L430 105 L430 220 L0 220 Z"
            fill="url(#mtnBack)"
          />
          <path
            d="M0 185 L52 152 L116 172 L182 126 L216 112 L252 128 L314 156 L372 132 L430 166 L430 220 L0 220 Z"
            fill="url(#mtnFront)"
          />
          <path
            d="M116 172 L182 126 L216 112 L252 128 L314 156"
            fill="none"
            stroke="url(#rimGlow)"
            strokeWidth="1.5"
          />
        </svg>
      )}
    </div>
  );
};

export const ZodiacMandalaSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 260 260" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="mandalaGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fae0a8" stopOpacity="0.6" />
        <stop offset="50%" stopColor="#d9a156" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#f2ca85" stopOpacity="0.5" />
      </linearGradient>
    </defs>
    <circle cx="130" cy="130" r="122" fill="none" stroke="url(#mandalaGold)" strokeWidth="0.9" strokeDasharray="3 5" />
    <circle cx="130" cy="130" r="106" fill="none" stroke="url(#mandalaGold)" strokeWidth="1" />
    <circle cx="130" cy="130" r="84" fill="none" stroke="url(#mandalaGold)" strokeWidth="0.8" strokeOpacity="0.7" />
    <circle cx="130" cy="130" r="62" fill="none" stroke="url(#mandalaGold)" strokeWidth="0.7" strokeDasharray="2 4" />
    {Array.from({ length: 12 }).map((_, i) => {
      const angle = (i * 30 * Math.PI) / 180;
      const x1 = 130 + Math.cos(angle) * 84;
      const y1 = 130 + Math.sin(angle) * 84;
      const x2 = 130 + Math.cos(angle) * 106;
      const y2 = 130 + Math.sin(angle) * 106;
      const tx = 130 + Math.cos(angle + Math.PI / 12) * 95;
      const ty = 130 + Math.sin(angle + Math.PI / 12) * 95;
      return (
        <g key={i}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e6b873" strokeOpacity="0.35" strokeWidth="0.9" />
          <circle cx={tx} cy={ty} r="1.5" fill="#f5d598" opacity="0.55" />
        </g>
      );
    })}
  </svg>
);

export const InfinityMandala: React.FC = () => (
  <div className="relative mx-auto flex h-56 w-56 items-center justify-center">
    <ZodiacMandalaSvg className="animate-spin-slow absolute inset-0 h-full w-full opacity-75" />
    <div
      className="absolute h-28 w-28 rounded-full blur-2xl"
      style={{ background: 'radial-gradient(circle, rgba(240, 198, 128, 0.42), transparent 72%)' }}
    />
    <svg viewBox="0 0 140 80" className="relative h-24 w-36 drop-shadow-[0_0_16px_rgba(240,198,128,0.65)]">
      <defs>
        <linearGradient id="infStroke" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fff2cf" />
          <stop offset="50%" stopColor="#eab76b" />
          <stop offset="100%" stopColor="#fff2cf" />
        </linearGradient>
      </defs>
      <path
        d="M37 40 C37 22, 59 20, 70 40 C81 60, 103 58, 103 40 C103 22, 81 20, 70 40 C59 60, 37 58, 37 40 Z"
        fill="none"
        stroke="url(#infStroke)"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

export const MeditatingSilhouette: React.FC = () => (
  <div className="relative mx-auto flex h-44 w-full items-end justify-center overflow-hidden">
    <div
      className="animate-pulse-soft absolute bottom-8 h-32 w-52 rounded-full blur-2xl"
      style={{ background: 'radial-gradient(circle, rgba(240, 196, 122, 0.36), rgba(142, 86, 198, 0.14) 60%, transparent 80%)' }}
    />
    <svg viewBox="0 0 320 155" className="relative h-full w-full max-w-[330px]">
      <defs>
        <linearGradient id="peakGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#221938" />
          <stop offset="100%" stopColor="#07060f" />
        </linearGradient>
      </defs>
      {/* Mountain peak */}
      <path d="M10 155 L110 92 L160 72 L210 92 L310 155 Z" fill="url(#peakGrad)" />
      <path d="M110 92 L160 72 L210 92" fill="none" stroke="#e8bd7c" strokeOpacity="0.45" strokeWidth="1.2" />
      {/* Meditating figure */}
      <g fill="#0c0916" stroke="#e8bd7c" strokeOpacity="0.42" strokeWidth="0.9">
        <circle cx="160" cy="40" r="7.2" />
        <path d="M153 49 C155 47, 165 47, 167 49 L172 64 C177 67, 184 73, 181 78 C176 82, 167 80, 160 80 C153 80, 144 82, 139 78 C136 73, 143 67, 148 64 Z" />
        <path d="M140 76 C148 73, 172 73, 180 76 C181 81, 171 84, 160 84 C149 84, 139 81, 140 76 Z" />
      </g>
    </svg>
  </div>
);

export const CosmicSunArt: React.FC = () => (
  <div className="relative mx-auto flex h-36 w-full items-center justify-center overflow-hidden">
    <div
      className="animate-pulse-soft absolute h-32 w-32 rounded-full blur-xl"
      style={{ background: 'radial-gradient(circle, rgba(246, 204, 122, 0.45), rgba(212, 140, 62, 0.14) 65%, transparent 80%)' }}
    />
    <svg viewBox="0 0 240 130" className="relative h-32 w-60">
      <defs>
        <radialGradient id="sunCore" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#fff4cf" />
          <stop offset="55%" stopColor="#f0bd6b" />
          <stop offset="100%" stopColor="#c78536" />
        </radialGradient>
      </defs>
      {/* Radiating rays */}
      {Array.from({ length: 17 }).map((_, i) => {
        const angle = ((-170 + i * 10.6) * Math.PI) / 180;
        const r1 = 36;
        const r2 = i % 2 === 0 ? 64 : 52;
        return (
          <line
            key={i}
            x1={120 + Math.cos(angle) * r1}
            y1={78 + Math.sin(angle) * r1}
            x2={120 + Math.cos(angle) * r2}
            y2={78 + Math.sin(angle) * r2}
            stroke="#f4cc84"
            strokeWidth={i % 2 === 0 ? 1.8 : 1}
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
        );
      })}
      <circle cx="120" cy="78" r="31" fill="url(#sunCore)" />
      {/* Serene celestial sun face arcs */}
      <path d="M107 74 Q112 71 116 74" fill="none" stroke="#854f1a" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M124 74 Q128 71 133 74" fill="none" stroke="#854f1a" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M115 84 Q120 87.5 125 84" fill="none" stroke="#854f1a" strokeWidth="1.4" strokeLinecap="round" />
      {/* Horizon */}
      <path d="M10 112 Q70 96 120 106 Q170 96 230 112 L230 130 L10 130 Z" fill="#100d1f" opacity="0.88" />
    </svg>
  </div>
);

export const CosmicAiOrb: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'md' }) => {
  const dim = size === 'sm' ? 'h-11 w-11' : 'h-16 w-16';
  return (
    <div className={`relative flex shrink-0 items-center justify-center ${dim}`}>
      <div
        className="animate-pulse-soft absolute inset-0 rounded-full blur-md"
        style={{
          background:
            'conic-gradient(from 40deg, rgba(145, 92, 240, 0.7), rgba(88, 178, 255, 0.55), rgba(235, 186, 112, 0.7), rgba(145, 92, 240, 0.7))',
        }}
      />
      <svg viewBox="0 0 80 80" className="relative h-full w-full">
        <defs>
          <radialGradient id="aiOrb" cx="42%" cy="38%" r="58%">
            <stop offset="0%" stopColor="#fff4dc" />
            <stop offset="35%" stopColor="#9d74f5" />
            <stop offset="72%" stopColor="#2e3f8f" />
            <stop offset="100%" stopColor="#120c29" />
          </radialGradient>
        </defs>
        <circle cx="40" cy="40" r="31" fill="url(#aiOrb)" stroke="#e8bd7c" strokeOpacity="0.45" strokeWidth="1.2" />
        <ellipse
          cx="40"
          cy="40"
          rx="34"
          ry="13"
          fill="none"
          stroke="#f0cb8b"
          strokeOpacity="0.65"
          strokeWidth="1.3"
          transform="rotate(-24 40 40)"
        />
        <ellipse
          cx="40"
          cy="40"
          rx="32"
          ry="12"
          fill="none"
          stroke="#80bfff"
          strokeOpacity="0.5"
          strokeWidth="1.1"
          transform="rotate(28 40 40)"
        />
      </svg>
    </div>
  );
};
