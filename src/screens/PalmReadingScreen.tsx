import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Brain,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  FlipHorizontal2,
  Hand,
  Heart,
  Leaf,
  RefreshCw,
  ScanLine,
  Sparkles,
  Star,
  Timer,
  Upload,
  X,
} from 'lucide-react';
import type { AppLanguage, HandSide, PalmLineKey, PalmScanResult } from '../types/numerisync';
import {
  formatHandElement,
  formatHandSide,
  formatPalmLineName,
  type UiStrings,
} from '../utils/i18n';
import {
  analyzePalmImage,
  createSamplePalmDataUrl,
  evaluateLiveVideoFrame,
  type LiveFrameReadiness,
} from '../utils/palmAnalysis';
import { ZodiacMandalaSvg } from '../components/CosmicArtwork';
import { CosmicModal } from '../components/CosmicModal';

interface PalmReadingScreenProps {
  latestScan: PalmScanResult | null;
  defaultHand: HandSide;
  language: AppLanguage;
  strings: UiStrings;
  onSaveScan: (scan: PalmScanResult) => void;
  onToast: (msg: string) => void;
}

const LINE_ORDER: PalmLineKey[] = ['heart', 'head', 'life', 'fate'];

const LINE_COLORS: Record<PalmLineKey, string> = {
  heart: '#f6d89c',
  head: '#74d0ff',
  life: '#85e6a8',
  fate: '#e4a6ff',
};

function getLineIcon(key: PalmLineKey) {
  switch (key) {
    case 'heart':
      return <Heart className="h-4 w-4 text-[#f0c77c]" />;
    case 'head':
      return <Brain className="h-4 w-4 text-[#f0c77c]" />;
    case 'life':
      return <Leaf className="h-4 w-4 text-[#f0c77c]" />;
    case 'fate':
      return <Star className="h-4 w-4 text-[#f0c77c]" />;
  }
}

export const PalmReadingScreen: React.FC<PalmReadingScreenProps> = ({
  latestScan,
  defaultHand,
  language,
  strings,
  onSaveScan,
  onToast,
}) => {
  const [handSide, setHandSide] = useState<HandSide>(latestScan?.handSide ?? defaultHand);
  const [activeScan, setActiveScan] = useState<PalmScanResult | null>(latestScan);
  const [selectedLine, setSelectedLine] = useState<PalmLineKey | null>(null);
  const [showOverlayLines, setShowOverlayLines] = useState(true);
  const [showDetailedModal, setShowDetailedModal] = useState(false);

  // Camera & Scanning states
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [mirrored, setMirrored] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [readiness, setReadiness] = useState<LiveFrameReadiness>({
    brightness: 0,
    skinRatio: 0,
    detailScore: 0,
    status: 'align',
    label: 'Align open palm inside golden brackets',
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  // Initialize default sample scan cleanly on first visit so screen is immediately informative
  useEffect(() => {
    let mounted = true;
    if (!activeScan) {
      const sampleUrl = createSamplePalmDataUrl(handSide);
      analyzePalmImage(sampleUrl, handSide, 'sample').then((res) => {
        if (mounted) setActiveScan(res);
      });
    }
    return () => {
      mounted = false;
    };
  }, [activeScan, handSide]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  // Live readiness evaluation loop while camera is open
  useEffect(() => {
    if (!cameraOpen || isScanning) return;
    const id = window.setInterval(() => {
      if (videoRef.current) {
        setReadiness(evaluateLiveVideoFrame(videoRef.current));
      }
    }, 320);
    return () => window.clearInterval(id);
  }, [cameraOpen, isScanning]);

  const startCamera = useCallback(
    async (mode: 'environment' | 'user' = facingMode) => {
      setCameraError(null);
      stopCameraStream();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Live camera API is unavailable in this browser context. You can upload a palm photo instead.',
        );
        return;
      }

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: mode },
              width: { ideal: 1080 },
              height: { ideal: 1080 },
            },
            audio: false,
          });
        } catch {
          // Graceful fallback for desktop webcams that reject facingMode constraints
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }

        streamRef.current = stream;
        setCameraOpen(true);
        setMirrored(mode === 'user');

        // Attach stream after render
        window.requestAnimationFrame(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
        });
      } catch (err) {
        const name = err instanceof Error ? err.name : '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setCameraError(
            'Camera permission was denied. Allow camera access in browser settings or upload a palm photo below.',
          );
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setCameraError(
            'No camera device was found on this device. Upload a palm photo or try a Sample Scan.',
          );
        } else {
          setCameraError(
            'Unable to start live camera feed. Please close other apps using the camera or upload a photo.',
          );
        }
        setCameraOpen(false);
      }
    },
    [facingMode, stopCameraStream],
  );

  const handleToggleCameraFacing = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    startCamera(next);
  };

  const runScanAnimationAndAnalyze = useCallback(
    async (imageUrl: string, source: 'camera' | 'upload' | 'sample') => {
      setIsScanning(true);
      try {
        const [result] = await Promise.all([
          analyzePalmImage(imageUrl, handSide, source),
          new Promise((r) => setTimeout(r, 1450)),
        ]);
        setActiveScan(result);
        setSelectedLine(null);
        setShowOverlayLines(true);
        onSaveScan(result);
        onToast(
          source === 'camera'
            ? `Live ${handSide} palm scanned & saved!`
            : source === 'upload'
              ? 'Uploaded palm image analyzed & saved!'
              : 'Sample palm analysis refreshed!',
        );
      } finally {
        setIsScanning(false);
      }
    },
    [handSide, onSaveScan, onToast],
  );

  const captureFromCamera = useCallback(async () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      onToast('Waiting for camera frame...');
      return;
    }

    const size = 480;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const minDim = Math.min(video.videoWidth, video.videoHeight);
    const sx = (video.videoWidth - minDim) / 2;
    const sy = (video.videoHeight - minDim) / 2;

    ctx.save();
    if (mirrored) {
      ctx.translate(size, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, sx, sy, minDim, minDim, 0, 0, size, size);
    ctx.restore();

    const capturedUrl = canvas.toDataURL('image/jpeg', 0.92);
    stopCameraStream();
    setCameraOpen(false);
    await runScanAnimationAndAnalyze(capturedUrl, 'camera');
  }, [mirrored, onToast, runScanAnimationAndAnalyze, stopCameraStream]);

  // Countdown auto-capture helper
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      captureFromCamera();
      return;
    }
    const timer = window.setTimeout(() => {
      setCountdown((c) => (c !== null ? c - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [countdown, captureFromCamera]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        stopCameraStream();
        setCameraOpen(false);
        setCameraError(null);
        await runScanAnimationAndAnalyze(reader.result, 'upload');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSampleRescan = async () => {
    stopCameraStream();
    setCameraOpen(false);
    setCameraError(null);
    const sampleUrl = createSamplePalmDataUrl(handSide);
    await runScanAnimationAndAnalyze(sampleUrl, 'sample');
  };

  const handleCloseCamera = () => {
    setCountdown(null);
    stopCameraStream();
    setCameraOpen(false);
  };

  return (
    <div className="space-y-4 pt-1">
      {/* Hand selector + overlay toggle */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-full border border-[#e6b873]/25 bg-[#120f24]/85 p-1">
          {(['right', 'left'] as HandSide[]).map((side) => (
            <button
              key={side}
              type="button"
              onClick={() => setHandSide(side)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                handSide === side ? 'gold-cta-btn' : 'text-[#bdb4c7] hover:text-[#faf4ea]'
              }`}
            >
              {side === 'right' ? strings.rightPalm : strings.leftPalm}
            </button>
          ))}
        </div>

        {!cameraOpen && activeScan && (
          <button
            type="button"
            onClick={() => setShowOverlayLines((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e6b873]/25 bg-[#120f24]/85 px-3 py-1.5 text-[11px] font-medium text-[#e6b873] transition hover:border-[#e6b873]/55"
          >
            {showOverlayLines ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{showOverlayLines ? strings.linesOn : strings.linesOff}</span>
          </button>
        )}
      </div>

      {/* Scanner Frame */}
      <div className="relative mx-auto aspect-square w-full max-w-[300px] overflow-hidden rounded-3xl border border-[#e6b873]/30 bg-[#0b0916]/90 shadow-[0_14px_40px_rgba(0,0,0,0.65)]">
        {/* Background Zodiac Mandala */}
        <ZodiacMandalaSvg className="pointer-events-none absolute inset-0 h-full w-full opacity-30" />

        {/* Live Camera Feed OR Captured/Sample Palm Image */}
        {cameraOpen ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full object-cover ${mirrored ? '-scale-x-100' : ''}`}
            />
            {/* Semi-transparent Palm Alignment Guide SVG */}
            <svg
              viewBox="0 0 320 320"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <g
                transform={handSide === 'left' ? 'translate(320 0) scale(-1 1)' : undefined}
                fill="none"
                stroke="#f5d598"
                strokeOpacity="0.6"
                strokeWidth="1.8"
                strokeDasharray="5 5"
              >
                <path d="M124 300 C122 260, 118 230, 116 218 C95 202, 72 184, 62 162 C57 150, 68 140, 81 148 C96 158, 108 175, 118 184 L121 116 C119 84, 121 52, 127 40 C134 30, 143 33, 144 46 L148 112 C151 80, 152 40, 158 25 C164 16, 174 18, 175 32 L177 111 C181 82, 184 52, 190 39 C197 30, 205 34, 205 46 L202 119 C208 98, 214 75, 221 64 C228 56, 236 61, 234 74 L222 150 C224 190, 215 225, 202 256 L196 300" />
              </g>
            </svg>

            {/* Live Readiness Pill */}
            <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-medium backdrop-blur-md ${
                  readiness.status === 'ready'
                    ? 'border border-emerald-400/50 bg-emerald-950/75 text-emerald-200'
                    : readiness.status === 'low-light'
                      ? 'border border-amber-400/50 bg-amber-950/75 text-amber-200'
                      : 'border border-[#e6b873]/40 bg-[#0d0b1a]/80 text-[#f2d49b]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    readiness.status === 'ready' ? 'bg-emerald-400' : 'bg-[#e6b873]'
                  }`}
                />
                {readiness.label}
              </span>

              <button
                type="button"
                onClick={handleCloseCamera}
                aria-label="Close camera"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Countdown overlay */}
            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#f4cf8a] bg-[#120e22]/90 font-cosmic text-5xl font-bold text-[#f6d89c] shadow-[0_0_30px_rgba(230,184,115,0.6)]">
                  {countdown}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {activeScan?.imageDataUrl && (
              <img
                src={activeScan.imageDataUrl}
                alt={`${activeScan.handSide} palm scan`}
                className="h-full w-full object-cover"
              />
            )}

            {/* Animated Glowing Palm Lines Overlay */}
            {activeScan && showOverlayLines && (
              <svg
                viewBox="0 0 320 320"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <filter id="goldGlow" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="2.6" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {LINE_ORDER.map((lineKey) => {
                  const line = activeScan.lines[lineKey];
                  const isFocused = selectedLine === null || selectedLine === lineKey;
                  const strokeColor =
                    selectedLine === lineKey ? LINE_COLORS[lineKey] : '#f6cf86';
                  return (
                    <path
                      key={lineKey}
                      d={line.svgPath}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={selectedLine === lineKey ? 4 : 2.6}
                      strokeLinecap="round"
                      strokeOpacity={isFocused ? 0.95 : 0.28}
                      filter="url(#goldGlow)"
                      className="animate-trace-line"
                    />
                  );
                })}
              </svg>
            )}

            {/* Source badge */}
            {activeScan && (
              <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-[#e6b873]/30 bg-[#0b0916]/80 px-2.5 py-1 text-[10px] font-medium text-[#e8bd7c] backdrop-blur-md">
                <Sparkles className="h-3 w-3" />
                <span>
                  {activeScan.source === 'camera'
                    ? 'Live Camera Scan'
                    : activeScan.source === 'upload'
                      ? 'Uploaded Palm'
                      : 'Sample Preview'}
                </span>
              </div>
            )}
          </>
        )}

        {/* Laser Scanning Animation Overlay */}
        {isScanning && (
          <div className="absolute inset-0 z-20 bg-[#080612]/45 backdrop-blur-[1px]">
            <div className="animate-scan-sweep absolute inset-x-4 h-1 rounded-full bg-gradient-to-r from-transparent via-[#f7da9d] to-transparent shadow-[0_0_20px_#f6d89c]" />
            <div className="absolute inset-x-0 bottom-4 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e6b873]/50 bg-[#120e22]/90 px-3.5 py-1 text-xs font-medium text-[#f7da9d]">
                <ScanLine className="h-3.5 w-3.5 animate-pulse" />
                Tracing Heart, Head, Life & Fate lines...
              </span>
            </div>
          </div>
        )}

        {/* Golden Corner Brackets */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 h-6 w-6 rounded-tl-xl border-l-2 border-t-2 border-[#f2ca85]" />
        <div className="pointer-events-none absolute right-2.5 top-2.5 h-6 w-6 rounded-tr-xl border-r-2 border-t-2 border-[#f2ca85]" />
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 h-6 w-6 rounded-bl-xl border-b-2 border-l-2 border-[#f2ca85]" />
        <div className="pointer-events-none absolute bottom-2.5 right-2.5 h-6 w-6 rounded-br-xl border-b-2 border-r-2 border-[#f2ca85]" />
      </div>

      {/* Camera / Upload / Sample Action Controls */}
      {cameraOpen ? (
        <div className="cosmic-card space-y-2.5 rounded-2xl p-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isScanning}
              onClick={captureFromCamera}
              className="gold-cta-btn flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold disabled:opacity-60"
            >
              <Camera className="h-4 w-4" />
              <span>{strings.captureAndScan}</span>
            </button>

            <button
              type="button"
              disabled={isScanning || countdown !== null}
              onClick={() => setCountdown(3)}
              title="3-second self-timer"
              className="flex items-center gap-1 rounded-full border border-[#e6b873]/30 bg-[#17132b] px-3 py-2.5 text-xs font-medium text-[#f2ca85] transition hover:border-[#e6b873]/60 disabled:opacity-50"
            >
              <Timer className="h-3.5 w-3.5" />
              <span>3s</span>
            </button>

            <button
              type="button"
              onClick={handleToggleCameraFacing}
              title="Switch Front/Rear Camera"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e6b873]/30 bg-[#17132b] text-[#f2ca85] transition hover:border-[#e6b873]/60"
            >
              <RefreshCw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setMirrored((m) => !m)}
              title="Flip Mirror"
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                mirrored
                  ? 'border-[#e6b873] bg-[#e6b873]/20 text-[#f6d89c]'
                  : 'border-[#e6b873]/30 bg-[#17132b] text-[#f2ca85]'
              }`}
            >
              <FlipHorizontal2 className="h-4 w-4" />
            </button>
          </div>
          <p className="text-center text-[11px] text-[#b4abc0]">
            Hold your open {handSide} palm steady in good lighting for clear crease detection.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="grid grid-cols-[1.35fr_1fr] gap-2">
            <button
              type="button"
              disabled={isScanning}
              onClick={() => startCamera(facingMode)}
              className="gold-cta-btn flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold disabled:opacity-60"
            >
              <Camera className="h-4 w-4" />
              <span>{strings.openCameraScan}</span>
            </button>

            <button
              type="button"
              disabled={isScanning}
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 rounded-full border border-[#e6b873]/35 bg-[#151228]/90 py-2.5 text-xs font-semibold text-[#f3d194] transition hover:border-[#e6b873]/70 disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{strings.uploadPhoto}</span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          <div className="flex items-center justify-center gap-3 text-[11px] text-[#a79fb5]">
            <button
              type="button"
              onClick={handleSampleRescan}
              className="inline-flex items-center gap-1 text-[#e6b873] hover:underline"
            >
              <Hand className="h-3 w-3" />
              <span>
                {strings.rescanSamplePrefix} {formatHandSide(handSide, language)} {strings.palmLabel}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Helpful Camera Error Banner (with quick Upload fallback) */}
      {cameraError && (
        <div className="rounded-2xl border border-amber-400/35 bg-amber-950/35 p-3 text-xs text-amber-100">
          <div className="font-semibold text-amber-300">Camera Access Notice</div>
          <p className="mt-1 leading-relaxed text-amber-100/85">{cameraError}</p>
        </div>
      )}

      {/* Your Palm Analysis List */}
      {activeScan && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-cosmic text-[22px] font-semibold text-[#faf3e6]">
              {strings.yourPalmAnalysis}
            </h2>
            <span className="rounded-full border border-[#e6b873]/30 bg-[#e6b873]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#f2cb85]">
              {formatHandElement(activeScan.handElement, language)} {strings.handWord} ·{' '}
              {activeScan.overallHarmonyScore}%
            </span>
          </div>

          <div className="cosmic-card divide-y divide-white/10 rounded-2xl px-4 py-1">
            {LINE_ORDER.map((key) => {
              const line = activeScan.lines[key];
              const isSelected = selectedLine === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedLine((prev) => (prev === key ? null : key))}
                  className={`flex w-full items-start gap-3 py-3 text-left transition ${
                    isSelected ? 'bg-[#e6b873]/8 -mx-2 rounded-xl px-2' : ''
                  }`}
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e6b873]/25 bg-[#17132c]">
                    {getLineIcon(key)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-[#faf3e6]">
                        {formatPalmLineName(key, language)}
                      </span>
                      <span className="text-[11px] font-semibold text-[#e6b873]">{line.score}%</span>
                    </div>
                    <p className="mt-0.5 text-[12px] text-[#c3bad0]">{line.shortSummary}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowDetailedModal(true)}
            className="gold-cta-btn flex w-full items-center justify-center gap-2 rounded-full py-3 text-[13.5px] font-semibold"
          >
            <span>{strings.viewDetailedAnalysis}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* Detailed Palm Analysis Modal */}
      {activeScan && (
        <CosmicModal
          open={showDetailedModal}
          onClose={() => setShowDetailedModal(false)}
          title={strings.detailedPalmistryReport}
          subtitle={`${formatHandSide(activeScan.handSide, language)} ${strings.handWord} · ${formatHandElement(activeScan.handElement, language)} ${strings.elementWord} · ${activeScan.lightingQuality}`}
        >
          <div className="mb-4 rounded-2xl border border-[#e6b873]/30 bg-[#151128] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#e6b873]">
                  {strings.overallPalmHarmony}
                </span>
                <span className="font-cosmic text-2xl font-bold text-[#f6d89c]">
                  {activeScan.overallHarmonyScore}%
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#d0c7da]">
                {activeScan.elementDescription}
              </p>
            </div>

            <div className="space-y-3">
              {LINE_ORDER.map((key) => {
                const line = activeScan.lines[key];
                return (
                  <div
                    key={key}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getLineIcon(key)}
                        <span className="text-sm font-semibold text-[#faf3e6]">
                          {formatPalmLineName(key, language)}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-[#e6b873]">{line.score}%</span>
                    </div>
                    <div className="mt-1.5 flex gap-2 text-[10.5px] text-[#afa6bd]">
                      <span className="rounded-full border border-white/10 px-2 py-0.5">
                        {strings.lengthWord}: {line.lengthLabel}
                      </span>
                      <span className="rounded-full border border-white/10 px-2 py-0.5">
                        {strings.clarityWord}: {line.clarityLabel}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#cfc6d8]">
                      {line.detailedReading}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-4">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#e6b873]">
                {strings.planetaryMounts}
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {activeScan.mounts.map((m) => (
                  <div
                    key={m.name}
                    className="rounded-xl border border-white/10 bg-[#120e22]/85 p-2.5"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold text-[#faf3e6]">{m.name}</span>
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#e6b873]" />
                    </div>
                    <div className="text-[10px] text-[#e6b873]">{m.strength}</div>
                    <p className="mt-1 text-[11px] leading-snug text-[#bcb2c7]">{m.meaning}</p>
                  </div>
                ))}
              </div>
            </div>
        </CosmicModal>
      )}
    </div>
  );
};
