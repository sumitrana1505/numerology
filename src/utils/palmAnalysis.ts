import type {
  HandSide,
  PalmLineKey,
  PalmLineReading,
  PalmMountReading,
  PalmScanResult,
} from '../types/numerisync';

export interface LiveFrameReadiness {
  brightness: number;
  skinRatio: number;
  detailScore: number;
  status: 'align' | 'low-light' | 'ready';
  label: string;
}

function isSkinPixel(r: number, g: number, b: number): boolean {
  // Broad inclusive skin/palm tone classifier across varied lighting & skin tones
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max < 45) return false;
  if (r > g && r >= b && max - min > 10) {
    return r - b > 8 && g >= b * 0.72;
  }
  // Handle warm/neutral flash or cool webcam white balance
  return r > 80 && g > 60 && b > 45 && r >= b - 8;
}

export function evaluateLiveVideoFrame(video: HTMLVideoElement): LiveFrameReadiness {
  if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
    return {
      brightness: 0,
      skinRatio: 0,
      detailScore: 0,
      status: 'align',
      label: 'Initializing camera sensor...',
    };
  }

  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return {
      brightness: 128,
      skinRatio: 0.5,
      detailScore: 20,
      status: 'ready',
      label: 'Camera active — Hold palm steady',
    };
  }

  // Center crop square
  const minDim = Math.min(video.videoWidth, video.videoHeight);
  const sx = (video.videoWidth - minDim) / 2;
  const sy = (video.videoHeight - minDim) / 2;
  ctx.drawImage(video, sx, sy, minDim, minDim, 0, 0, size, size);

  const { data } = ctx.getImageData(0, 0, size, size);
  let totalLuma = 0;
  let skinPixels = 0;
  let centerPixels = 0;
  let edgeSum = 0;

  for (let y = 14; y < 52; y++) {
    for (let x = 16; x < 48; x++) {
      const idx = (y * size + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      totalLuma += luma;
      centerPixels++;

      if (isSkinPixel(r, g, b)) {
        skinPixels++;
      }

      const rightIdx = (y * size + (x + 1)) * 4;
      const downIdx = ((y + 1) * size + x) * 4;
      const lumaR = 0.299 * data[rightIdx] + 0.587 * data[rightIdx + 1] + 0.114 * data[rightIdx + 2];
      const lumaD = 0.299 * data[downIdx] + 0.587 * data[downIdx + 1] + 0.114 * data[downIdx + 2];
      edgeSum += Math.abs(luma - lumaR) + Math.abs(luma - lumaD);
    }
  }

  const brightness = Math.round(totalLuma / Math.max(1, centerPixels));
  const skinRatio = skinPixels / Math.max(1, centerPixels);
  const detailScore = Math.round(edgeSum / Math.max(1, centerPixels));

  if (brightness < 48) {
    return {
      brightness,
      skinRatio,
      detailScore,
      status: 'low-light',
      label: 'Low light — Move toward brighter lighting',
    };
  }

  if (skinRatio < 0.22) {
    return {
      brightness,
      skinRatio,
      detailScore,
      status: 'align',
      label: 'Place open palm inside golden frame',
    };
  }

  return {
    brightness,
    skinRatio,
    detailScore,
    status: 'ready',
    label: 'Palm aligned — Tap Capture & Scan',
  };
}

export function createSamplePalmDataUrl(handSide: HandSide = 'right'): string {
  const size = 320;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Deep cosmic dark background
  const bgGrad = ctx.createRadialGradient(160, 150, 20, 160, 160, 180);
  bgGrad.addColorStop(0, '#1e1633');
  bgGrad.addColorStop(0.55, '#0d0b1a');
  bgGrad.addColorStop(1, '#06050d');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  if (handSide === 'left') {
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
  }

  // Soft warm rim glow behind palm
  const glow = ctx.createRadialGradient(162, 175, 30, 162, 168, 128);
  glow.addColorStop(0, 'rgba(230, 184, 115, 0.22)');
  glow.addColorStop(0.65, 'rgba(130, 88, 180, 0.08)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Palm skin radial lighting
  const skinGrad = ctx.createRadialGradient(162, 185, 18, 160, 170, 145);
  skinGrad.addColorStop(0, '#edc3a1');
  skinGrad.addColorStop(0.45, '#dfa882');
  skinGrad.addColorStop(0.8, '#bd835f');
  skinGrad.addColorStop(1, '#8c5a3e');

  ctx.fillStyle = skinGrad;
  ctx.strokeStyle = 'rgba(248, 214, 168, 0.35)';
  ctx.lineWidth = 1.5;

  // Draw anatomical open palm + fingers + thumb
  ctx.beginPath();
  // Wrist left
  ctx.moveTo(126, 315);
  ctx.bezierCurveTo(124, 280, 121, 250, 118, 232);
  // Thumb outward on left (right hand palm facing viewer)
  ctx.bezierCurveTo(101, 218, 76, 198, 63, 172);
  ctx.bezierCurveTo(56, 158, 66, 147, 79, 154);
  ctx.bezierCurveTo(93, 162, 108, 180, 118, 188);
  // Side of palm up to index
  ctx.bezierCurveTo(116, 156, 118, 134, 121, 118);
  // Index finger
  ctx.bezierCurveTo(118, 86, 119, 54, 126, 40);
  ctx.bezierCurveTo(132, 30, 142, 32, 143, 45);
  ctx.bezierCurveTo(145, 70, 146, 98, 148, 114);
  // Middle finger
  ctx.bezierCurveTo(150, 82, 151, 42, 157, 25);
  ctx.bezierCurveTo(163, 15, 174, 17, 175, 30);
  ctx.bezierCurveTo(176, 60, 176, 92, 177, 113);
  // Ring finger
  ctx.bezierCurveTo(181, 84, 183, 52, 190, 38);
  ctx.bezierCurveTo(196, 29, 205, 32, 205, 45);
  ctx.bezierCurveTo(204, 72, 202, 102, 202, 121);
  // Pinky finger
  ctx.bezierCurveTo(208, 99, 213, 76, 220, 64);
  ctx.bezierCurveTo(226, 56, 235, 60, 234, 73);
  ctx.bezierCurveTo(230, 96, 224, 126, 222, 152);
  // Outer percussion edge down to wrist
  ctx.bezierCurveTo(224, 192, 216, 228, 204, 258);
  ctx.bezierCurveTo(198, 278, 197, 298, 196, 315);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle anatomical palm shading (hollow of palm & mounts)
  const hollow = ctx.createRadialGradient(168, 186, 5, 168, 186, 42);
  hollow.addColorStop(0, 'rgba(110, 58, 36, 0.34)');
  hollow.addColorStop(1, 'rgba(110, 58, 36, 0)');
  ctx.fillStyle = hollow;
  ctx.fillRect(110, 125, 120, 130);

  const venusHighlight = ctx.createRadialGradient(142, 220, 4, 142, 220, 34);
  venusHighlight.addColorStop(0, 'rgba(255, 226, 198, 0.25)');
  venusHighlight.addColorStop(1, 'rgba(255, 226, 198, 0)');
  ctx.fillStyle = venusHighlight;
  ctx.fillRect(105, 180, 75, 85);

  // Subtle finger joint creases
  ctx.strokeStyle = 'rgba(122, 68, 42, 0.36)';
  ctx.lineWidth = 1.1;
  const joints: [number, number, number, number][] = [
    [124, 65, 141, 65], [123, 90, 144, 90],
    [154, 52, 173, 52], [152, 82, 174, 82],
    [186, 64, 202, 64], [183, 92, 201, 92],
    [215, 88, 230, 88], [210, 114, 226, 114],
    [77, 174, 91, 166],
  ];
  for (const [x1, y1, x2, y2] of joints) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Natural skin crease lines (for edge detection & realistic look)
  ctx.strokeStyle = 'rgba(115, 62, 36, 0.58)';
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.8;

  // Heart line
  ctx.beginPath();
  ctx.moveTo(217, 152);
  ctx.bezierCurveTo(192, 156, 166, 148, 137, 133);
  ctx.stroke();

  // Head line
  ctx.beginPath();
  ctx.moveTo(126, 163);
  ctx.bezierCurveTo(156, 167, 184, 176, 208, 190);
  ctx.stroke();

  // Life line
  ctx.beginPath();
  ctx.moveTo(126, 164);
  ctx.bezierCurveTo(152, 184, 162, 218, 155, 256);
  ctx.stroke();

  // Fate line
  ctx.beginPath();
  ctx.moveTo(169, 254);
  ctx.bezierCurveTo(169, 216, 167, 178, 165, 134);
  ctx.stroke();

  ctx.restore();
  return canvas.toDataURL('image/png');
}

interface ImageMetrics {
  cx: number;
  cy: number;
  scaleX: number;
  scaleY: number;
  aspectRatio: number;
  brightness: number;
  heartEdge: number;
  headEdge: number;
  lifeEdge: number;
  fateEdge: number;
  totalEdge: number;
  seed: number;
}

function extractImageMetrics(ctx: CanvasRenderingContext2D, size: number): ImageMetrics {
  const { data } = ctx.getImageData(0, 0, size, size);

  let minX = size;
  let maxX = 0;
  let minY = size;
  let maxY = 0;
  let skinCount = 0;
  let sumX = 0;
  let sumY = 0;
  let totalLuma = 0;

  let heartEdge = 0;
  let headEdge = 0;
  let lifeEdge = 0;
  let fateEdge = 0;
  let totalEdge = 0;
  let hash = 2166136261;

  for (let y = 24; y < size - 16; y++) {
    for (let x = 24; x < size - 24; x++) {
      const idx = (y * size + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      totalLuma += luma;

      if ((x + y) % 17 === 0) {
        hash ^= Math.round(luma);
        hash = Math.imul(hash, 16777619) >>> 0;
      }

      if (isSkinPixel(r, g, b)) {
        skinCount++;
        sumX += x;
        sumY += y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }

      // Sobel-style directional gradient
      const idxR = (y * size + (x + 1)) * 4;
      const idxL = (y * size + (x - 1)) * 4;
      const idxD = ((y + 1) * size + x) * 4;
      const idxU = ((y - 1) * size + x) * 4;

      const gx = Math.abs(
        (0.299 * data[idxR] + 0.587 * data[idxR + 1] + 0.114 * data[idxR + 2]) -
          (0.299 * data[idxL] + 0.587 * data[idxL + 1] + 0.114 * data[idxL + 2]),
      );
      const gy = Math.abs(
        (0.299 * data[idxD] + 0.587 * data[idxD + 1] + 0.114 * data[idxD + 2]) -
          (0.299 * data[idxU] + 0.587 * data[idxU + 1] + 0.114 * data[idxU + 2]),
      );
      const mag = gx + gy;
      totalEdge += mag;

      // Zone attribution relative to normalized palm window
      if (y >= 115 && y <= 160 && x >= 120 && x <= 225) {
        heartEdge += gy * 1.15 + gx * 0.4;
      }
      if (y >= 152 && y <= 198 && x >= 118 && x <= 215) {
        headEdge += gy + gx * 0.5;
      }
      if (y >= 162 && y <= 262 && x >= 116 && x <= 172) {
        lifeEdge += gx * 1.1 + gy * 0.6;
      }
      if (y >= 132 && y <= 258 && x >= 152 && x <= 188) {
        fateEdge += gx * 1.2 + gy * 0.35;
      }
    }
  }

  const pixelArea = (size - 40) * (size - 48);
  const cx = skinCount > 200 ? sumX / skinCount : 162;
  const cy = skinCount > 200 ? sumY / skinCount : 168;
  const detectedW = Math.max(80, maxX - minX);
  const detectedH = Math.max(100, maxY - minY);

  return {
    cx: Math.max(125, Math.min(198, cx)),
    cy: Math.max(135, Math.min(200, cy)),
    scaleX: Math.max(0.84, Math.min(1.16, detectedW / 160)),
    scaleY: Math.max(0.84, Math.min(1.16, detectedH / 240)),
    aspectRatio: detectedH / detectedW,
    brightness: totalLuma / Math.max(1, pixelArea),
    heartEdge,
    headEdge,
    lifeEdge,
    fateEdge,
    totalEdge: totalEdge / Math.max(1, pixelArea),
    seed: hash,
  };
}

function buildLinePaths(
  metrics: ImageMetrics,
  handSide: HandSide,
  isSample: boolean,
): Record<PalmLineKey, string> {
  // For sample palm, align cleanly with our rendered anatomical lines
  const baseCx = isSample ? 164 : metrics.cx;
  const baseCy = isSample ? 174 : metrics.cy;
  const sx = isSample ? 1 : metrics.scaleX * 0.96;
  const sy = isSample ? 1 : metrics.scaleY * 0.96;

  const mapPt = (x: number, y: number): [number, number] => {
    const mirrorX = handSide === 'left' ? 320 - x : x;
    const dx = (mirrorX - 164) * sx;
    const dy = (y - 174) * sy;
    return [Math.round(baseCx + dx), Math.round(baseCy + dy)];
  };

  const p = (pts: [number, number][]) => pts.map(([x, y]) => mapPt(x, y));

  const [h1, h2, h3, h4] = p([
    [217, 152],
    [192, 156],
    [166, 148],
    [137, 133],
  ]);
  const [hd1, hd2, hd3, hd4] = p([
    [126, 163],
    [156, 167],
    [184, 176],
    [208, 190],
  ]);
  const [l1, l2, l3, l4] = p([
    [126, 164],
    [152, 184],
    [162, 218],
    [155, 256],
  ]);
  const [f1, f2, f3, f4] = p([
    [169, 254],
    [169, 216],
    [167, 178],
    [165, 134],
  ]);

  return {
    heart: `M ${h1[0]} ${h1[1]} C ${h2[0]} ${h2[1]}, ${h3[0]} ${h3[1]}, ${h4[0]} ${h4[1]}`,
    head: `M ${hd1[0]} ${hd1[1]} C ${hd2[0]} ${hd2[1]}, ${hd3[0]} ${hd3[1]}, ${hd4[0]} ${hd4[1]}`,
    life: `M ${l1[0]} ${l1[1]} C ${l2[0]} ${l2[1]}, ${l3[0]} ${l3[1]}, ${l4[0]} ${l4[1]}`,
    fate: `M ${f1[0]} ${f1[1]} C ${f2[0]} ${f2[1]}, ${f3[0]} ${f3[1]}, ${f4[0]} ${f4[1]}`,
  };
}

const HEART_READINGS = [
  {
    shortSummary: 'Shows a caring and loyal nature.',
    detailedReading:
      'Your Heart Line arches gracefully beneath the index and middle mounts, indicating emotional sincerity, deep loyalty and thoughtful devotion in close relationships.',
  },
  {
    shortSummary: 'Reflects warm passion and open affection.',
    detailedReading:
      'A richly curved Heart Line reveals expressive warmth, magnetic empathy and a natural ability to make loved ones feel deeply understood.',
  },
  {
    shortSummary: 'Indicates balanced emotion and quiet wisdom.',
    detailedReading:
      'Your steady Heart Line reflects thoughtful romantic judgment, blending deep caring with calm emotional boundaries.',
  },
];

const HEAD_READINGS = [
  {
    shortSummary: 'Indicates a sharp and focused mind.',
    detailedReading:
      'A well-defined Head Line sweeping cleanly across the palm highlights analytical precision, mental clarity and resourceful problem-solving.',
  },
  {
    shortSummary: 'Reveals imaginative creativity and insight.',
    detailedReading:
      'Your gently sloping Head Line connects logic with intuition, favoring original thinking, storytelling and visionary strategy.',
  },
  {
    shortSummary: 'Signals pragmatic decisiveness and agility.',
    detailedReading:
      'Strong clarity along the Head Line points to quick comprehension, steady focus under pressure and practical intelligence.',
  },
];

const LIFE_READINGS = [
  {
    shortSummary: 'Suggests a long and healthy life.',
    detailedReading:
      'Your sweeping, unbroken Life Line curves generously around the Mount of Venus, reflecting resilient vitality, grounded energy and steady endurance.',
  },
  {
    shortSummary: 'Reflects vibrant stamina and adaptive spirit.',
    detailedReading:
      'A deeply etched Life Line highlights robust physical resilience and a strong capacity to bounce back from busy chapters.',
  },
  {
    shortSummary: 'Indicates serene longevity and steady energy.',
    detailedReading:
      'Smooth curvature along the Life Line favors mindful pacing, restorative habits and sustainable lifelong vitality.',
  },
];

const FATE_READINGS = [
  {
    shortSummary: 'A promising career path ahead.',
    detailedReading:
      'Your rising Fate Line ascends toward the Mount of Saturn, signifying purposeful ambition, earned recognition and unfolding career breakthroughs.',
  },
  {
    shortSummary: 'Highlights self-made destiny and new chapters.',
    detailedReading:
      'Clear vertical alignment in the Fate Line suggests milestone opportunities shaped by independent initiative and timely pivots.',
  },
  {
    shortSummary: 'Points to steady leadership and lasting reward.',
    detailedReading:
      'Your balanced Fate Line marks consistent upward momentum where disciplined focus yields tangible influence.',
  },
];

export async function analyzePalmImage(
  sourceUrl: string,
  handSide: HandSide,
  source: 'camera' | 'upload' | 'sample',
): Promise<PalmScanResult> {
  const size = 320;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  let finalDataUrl = sourceUrl;
  let metrics: ImageMetrics = {
    cx: 164,
    cy: 174,
    scaleX: 1,
    scaleY: 1,
    aspectRatio: 1.45,
    brightness: 115,
    heartEdge: 4200,
    headEdge: 4600,
    lifeEdge: 5100,
    fateEdge: 3900,
    totalEdge: 16,
    seed: 7,
  };

  if (ctx && sourceUrl) {
    try {
      const img = await loadImage(sourceUrl);
      // Center crop square cleanly to preserve palm framing
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      finalDataUrl = canvas.toDataURL('image/jpeg', 0.9);
      metrics = extractImageMetrics(ctx, size);
    } catch {
      // Fallback safely to precomputed defaults if image decoding fails
    }
  }

  const paths = buildLinePaths(metrics, handSide, source === 'sample');

  const pickIndex = (edgeVal: number, offset: number, len: number) =>
    source === 'sample' ? 0 : Math.abs(Math.round(edgeVal) + metrics.seed + offset) % len;

  const heartCopy = HEART_READINGS[pickIndex(metrics.heartEdge, 1, HEART_READINGS.length)];
  const headCopy = HEAD_READINGS[pickIndex(metrics.headEdge, 2, HEAD_READINGS.length)];
  const lifeCopy = LIFE_READINGS[pickIndex(metrics.lifeEdge, 3, LIFE_READINGS.length)];
  const fateCopy = FATE_READINGS[pickIndex(metrics.fateEdge, 5, FATE_READINGS.length)];

  const clampScore = (base: number, val: number) =>
    Math.min(97, Math.max(74, Math.round(base + ((val % 19) - 4))));

  const heartScore = source === 'sample' ? 91 : clampScore(82, metrics.heartEdge / 180);
  const headScore = source === 'sample' ? 94 : clampScore(83, metrics.headEdge / 180);
  const lifeScore = source === 'sample' ? 92 : clampScore(84, metrics.lifeEdge / 200);
  const fateScore = source === 'sample' ? 89 : clampScore(80, metrics.fateEdge / 160);

  const elementCycle: Array<'Air' | 'Water' | 'Earth' | 'Fire'> = ['Air', 'Water', 'Earth', 'Fire'];
  let handElement: 'Earth' | 'Air' | 'Fire' | 'Water' = 'Air';
  if (source !== 'sample') {
    if (metrics.aspectRatio > 1.55) handElement = 'Water';
    else if (metrics.aspectRatio > 1.38) handElement = 'Air';
    else if (metrics.totalEdge > 18) handElement = 'Fire';
    else handElement = elementCycle[metrics.seed % elementCycle.length];
  }

  const elementDescriptions: Record<PalmScanResult['handElement'], string> = {
    Air: 'Air Hand — Marked by intellectual curiosity, clear communication and sharp pattern insight.',
    Water: 'Water Hand — Guided by deep intuition, artistic sensitivity and rich emotional intelligence.',
    Fire: 'Fire Hand — Driven by bold passion, natural magnetism and spontaneous creative action.',
    Earth: 'Earth Hand — Anchored in steady reliability, craftsmanship and grounded practical wisdom.',
  };

  const overallHarmonyScore = Math.round((heartScore + headScore + lifeScore + fateScore) / 4);

  const lines: Record<PalmLineKey, PalmLineReading> = {
    heart: {
      key: 'heart',
      name: 'Heart Line',
      shortSummary: heartCopy.shortSummary,
      detailedReading: heartCopy.detailedReading,
      score: heartScore,
      lengthLabel: heartScore >= 90 ? 'Deep & Sweeping' : 'Long',
      clarityLabel: heartScore >= 88 ? 'Deeply Etched' : 'Clear',
      svgPath: paths.heart,
    },
    head: {
      key: 'head',
      name: 'Head Line',
      shortSummary: headCopy.shortSummary,
      detailedReading: headCopy.detailedReading,
      score: headScore,
      lengthLabel: headScore >= 90 ? 'Long' : 'Balanced',
      clarityLabel: headScore >= 86 ? 'Deeply Etched' : 'Clear',
      svgPath: paths.head,
    },
    life: {
      key: 'life',
      name: 'Life Line',
      shortSummary: lifeCopy.shortSummary,
      detailedReading: lifeCopy.detailedReading,
      score: lifeScore,
      lengthLabel: lifeScore >= 90 ? 'Deep & Sweeping' : 'Long',
      clarityLabel: 'Deeply Etched',
      svgPath: paths.life,
    },
    fate: {
      key: 'fate',
      name: 'Fate Line',
      shortSummary: fateCopy.shortSummary,
      detailedReading: fateCopy.detailedReading,
      score: fateScore,
      lengthLabel: fateScore >= 88 ? 'Long' : 'Balanced',
      clarityLabel: fateScore >= 85 ? 'Clear' : 'Subtle',
      svgPath: paths.fate,
    },
  };

  const mounts: PalmMountReading[] = [
    {
      name: 'Mount of Jupiter',
      planet: 'Jupiter',
      strength: headScore >= 90 ? 'Elevated' : 'Prominent',
      meaning: 'Highlights quiet leadership, integrity and high personal ideals.',
    },
    {
      name: 'Mount of Apollo',
      planet: 'Sun',
      strength: fateScore >= 88 ? 'Prominent' : 'Balanced',
      meaning: 'Supports creative brilliance, charisma and meaningful recognition.',
    },
    {
      name: 'Mount of Venus',
      planet: 'Venus',
      strength: heartScore >= 89 ? 'Elevated' : 'Prominent',
      meaning: 'Radiates warmth, vitality and appreciation for beauty and love.',
    },
    {
      name: 'Mount of Mercury',
      planet: 'Mercury',
      strength: 'Balanced',
      meaning: 'Sharpens communication, resourcefulness and intuition in decisions.',
    },
  ];

  const lightingQuality =
    metrics.brightness < 55
      ? 'Low Ambient Light'
      : metrics.brightness > 215
        ? 'Bright Highlight'
        : 'Optimal Studio Clarity';

  return {
    id: `palm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    scannedAt: new Date().toISOString(),
    source,
    handSide,
    imageDataUrl: finalDataUrl,
    handElement,
    elementDescription: elementDescriptions[handElement],
    overallHarmonyScore,
    lightingQuality,
    creaseDensityScore: Math.min(98, Math.max(68, Math.round(metrics.totalEdge * 3.8))),
    lines,
    mounts,
    summary: `Your ${handSide} ${handElement} palm reveals a ${overallHarmonyScore}% line harmony index, anchored by a strong ${
      headScore >= heartScore ? 'Head' : 'Heart'
    } Line and purposeful Fate alignment.`,
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}
