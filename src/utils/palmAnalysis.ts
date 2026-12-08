import type {
  AppLanguage,
  HandSide,
  PalmLandmarkKey,
  PalmLandmarkPin,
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

export const PALM_LINE_COLORS: Record<PalmLineKey, string> = {
  heart: '#ef4444', // Red
  head: '#3b82f6',  // Blue
  life: '#22c55e',  // Green
  fate: '#a855f7',  // Purple
  sun: '#f59e0b',   // Amber Gold
};

function isSkinPixel(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max < 42) return false;
  if (r > g && r >= b && max - min > 9) {
    return r - b > 7 && g >= b * 0.7;
  }
  return r > 78 && g > 58 && b > 44 && r >= b - 8;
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

  const glow = ctx.createRadialGradient(162, 175, 30, 162, 168, 128);
  glow.addColorStop(0, 'rgba(230, 184, 115, 0.22)');
  glow.addColorStop(0.65, 'rgba(130, 88, 180, 0.08)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  const skinGrad = ctx.createRadialGradient(162, 185, 18, 160, 170, 145);
  skinGrad.addColorStop(0, '#edc3a1');
  skinGrad.addColorStop(0.45, '#dfa882');
  skinGrad.addColorStop(0.8, '#bd835f');
  skinGrad.addColorStop(1, '#8c5a3e');

  ctx.fillStyle = skinGrad;
  ctx.strokeStyle = 'rgba(248, 214, 168, 0.35)';
  ctx.lineWidth = 1.5;

  // Anatomical open right palm + fingers + thumb + wrist
  ctx.beginPath();
  ctx.moveTo(126, 315);
  ctx.bezierCurveTo(124, 280, 121, 250, 118, 232);
  // Thumb outward on left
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

  // Shading inside palm hollow & Venus mount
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

  // Subtle finger & wrist bracelet creases
  ctx.strokeStyle = 'rgba(122, 68, 42, 0.4)';
  ctx.lineWidth = 1.1;
  const joints: [number, number, number, number][] = [
    [124, 65, 141, 65], [123, 90, 144, 90],
    [154, 52, 173, 52], [152, 82, 174, 82],
    [186, 64, 202, 64], [183, 92, 201, 92],
    [215, 88, 230, 88], [210, 114, 226, 114],
    [77, 174, 91, 166],
    [128, 274, 195, 274], [127, 286, 195, 286],
  ];
  for (const [x1, y1, x2, y2] of joints) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Realistic 5 palm crease valleys for edge/ridge detector
  ctx.strokeStyle = 'rgba(108, 56, 32, 0.62)';
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.9;

  // Heart line (percussion edge curving up under index/middle)
  ctx.beginPath();
  ctx.moveTo(219, 152);
  ctx.bezierCurveTo(194, 157, 168, 149, 139, 130);
  ctx.stroke();

  // Head line (above thumb sweeping across mid palm)
  ctx.beginPath();
  ctx.moveTo(123, 163);
  ctx.bezierCurveTo(155, 169, 184, 180, 213, 194);
  ctx.stroke();

  // Life line (wrapping Mount of Venus down toward wrist)
  ctx.beginPath();
  ctx.moveTo(123, 164);
  ctx.bezierCurveTo(153, 185, 162, 220, 152, 260);
  ctx.stroke();

  // Fate line (ascending centrally toward Saturn)
  ctx.beginPath();
  ctx.moveTo(164, 264);
  ctx.bezierCurveTo(168, 222, 171, 178, 173, 132);
  ctx.stroke();

  // Sun / Apollo line (rising toward ring finger)
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(199, 234);
  ctx.bezierCurveTo(196, 208, 193, 178, 190, 146);
  ctx.stroke();

  ctx.restore();
  return canvas.toDataURL('image/png');
}

interface PalmAnatomy {
  palmLeft: number;
  palmRight: number;
  knuckleY: number;
  wristY: number;
  handTopY: number;
  thumbTip: [number, number];
  fingerTip: [number, number];
  braceletPt: [number, number];
  aspectRatio: number;
  brightness: number;
  totalEdge: number;
  seed: number;
  luma: Float32Array;
  skin: Uint8Array;
  crease: Float32Array;
}

function analyzePalmAnatomy(
  ctx: CanvasRenderingContext2D,
  size: number,
  handSide: HandSide,
): PalmAnatomy {
  const { data } = ctx.getImageData(0, 0, size, size);
  const totalPixels = size * size;
  const luma = new Float32Array(totalPixels);
  const rawSkin = new Uint8Array(totalPixels);
  const skin = new Uint8Array(totalPixels);
  const crease = new Float32Array(totalPixels);

  let totalLuma = 0;
  let hash = 2166136261;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const p = y * size + x;
      const idx = p * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const L = 0.299 * r + 0.587 * g + 0.114 * b;
      luma[p] = L;
      totalLuma += L;
      if (isSkinPixel(r, g, b)) rawSkin[p] = 1;

      if ((x + y) % 19 === 0) {
        hash ^= Math.round(L);
        hash = Math.imul(hash, 16777619) >>> 0;
      }
    }
  }

  // 3x3 morphological majority smooth on skin mask
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const p = y * size + x;
      let count = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          count += rawSkin[(y + dy) * size + (x + dx)];
        }
      }
      skin[p] = count >= 5 ? 1 : 0;
    }
  }

  // Row scan to locate hand top, finger-base cleft row (knuckleY), and wrist row (wristY)
  const rowWidth = new Int32Array(size);
  const rowMinX = new Int32Array(size).fill(size);
  const rowMaxX = new Int32Array(size).fill(0);
  const rowSegments = new Int32Array(size);

  let handTopY = size;
  let handBottomY = 0;
  let maxRowWidth = 0;

  for (let y = 8; y < size - 4; y++) {
    let segs = 0;
    let inSeg = false;
    let count = 0;
    for (let x = 8; x < size - 8; x++) {
      const s = skin[y * size + x];
      if (s) {
        count++;
        if (x < rowMinX[y]) rowMinX[y] = x;
        if (x > rowMaxX[y]) rowMaxX[y] = x;
        if (!inSeg) {
          segs++;
          inSeg = true;
        }
      } else {
        inSeg = false;
      }
    }
    rowWidth[y] = count;
    rowSegments[y] = segs;
    if (count > 12) {
      if (y < handTopY) handTopY = y;
      if (y > handBottomY) handBottomY = y;
      if (count > maxRowWidth) maxRowWidth = count;
    }
  }

  const hasHand = maxRowWidth >= 50 && handBottomY - handTopY >= 80;
  if (!hasHand) {
    handTopY = 24;
    handBottomY = 304;
    maxRowWidth = 140;
  }

  const handHeight = handBottomY - handTopY;

  // Locate knuckleY: row where separated fingers merge into continuous palm body
  let knuckleY = Math.round(handTopY + handHeight * 0.38);
  if (hasHand) {
    const startSearch = Math.round(handTopY + handHeight * 0.24);
    const endSearch = Math.round(handTopY + handHeight * 0.56);
    for (let y = startSearch; y <= endSearch; y++) {
      const span = rowMaxX[y] - rowMinX[y];
      if (rowSegments[y] <= 2 && rowWidth[y] >= maxRowWidth * 0.54 && span >= maxRowWidth * 0.58) {
        knuckleY = y;
        break;
      }
    }
  }

  // Measure thumb-free upper palm core width right below knuckles (before thumb protrudes)
  const upperStart = Math.round(knuckleY + Math.max(2, handHeight * 0.015));
  const upperEnd = Math.round(knuckleY + Math.max(18, handHeight * 0.14));
  const upperLefts: number[] = [];
  const upperRights: number[] = [];
  for (let y = upperStart; y <= upperEnd; y++) {
    if (rowWidth[y] > 35 && rowSegments[y] <= 2) {
      upperLefts.push(rowMinX[y]);
      upperRights.push(rowMaxX[y]);
    }
  }
  upperLefts.sort((a, b) => a - b);
  upperRights.sort((a, b) => a - b);

  // Use inner percentile on thumb side so any high thumb never pulls palm edge outward
  const palmLeft =
    upperLefts.length > 0
      ? upperLefts[
          Math.floor(upperLefts.length * (handSide === 'right' ? 0.72 : 0.5))
        ]
      : 118;
  const palmRight =
    upperRights.length > 0
      ? upperRights[
          Math.floor(upperRights.length * (handSide === 'left' ? 0.28 : 0.5))
        ]
      : 222;
  const palmW = Math.max(70, palmRight - palmLeft);

  // Locate wristY: where lower palm tapers below 88% of palmW (bounded by anatomical palm aspect)
  const idealPalmH = Math.round(palmW * 1.42);
  let wristY = Math.round(Math.min(handBottomY - 10, knuckleY + idealPalmH));
  if (hasHand) {
    const wStart = Math.round(knuckleY + palmW * 0.92);
    const wEnd = Math.round(Math.min(handBottomY - 6, knuckleY + palmW * 1.56));
    let foundTaper = false;
    for (let y = wStart; y <= wEnd; y++) {
      if (rowWidth[y] > 32 && rowWidth[y] <= palmW * 0.86) {
        wristY = y;
        foundTaper = true;
        break;
      }
    }
    if (!foundTaper) {
      wristY = Math.min(handBottomY - 8, knuckleY + idealPalmH);
    }
    if (wristY - knuckleY < 72) {
      wristY = Math.min(size - 14, knuckleY + 125);
    }
  }

  // Locate Thumb Tip landmark on the thumb side
  const thumbSearchStart = Math.round(knuckleY + (wristY - knuckleY) * 0.14);
  const thumbSearchEnd = Math.round(knuckleY + (wristY - knuckleY) * 0.65);
  let thumbTip: [number, number] =
    handSide === 'right'
      ? [Math.max(24, palmLeft - 42), Math.round((thumbSearchStart + thumbSearchEnd) / 2)]
      : [Math.min(296, palmRight + 42), Math.round((thumbSearchStart + thumbSearchEnd) / 2)];

  if (hasHand) {
    let bestExt = handSide === 'right' ? size : 0;
    for (let y = thumbSearchStart; y <= thumbSearchEnd; y++) {
      if (rowWidth[y] < 24) continue;
      if (handSide === 'right' && rowMinX[y] < bestExt) {
        bestExt = rowMinX[y];
        thumbTip = [Math.min(300, rowMinX[y] + 10), y];
      } else if (handSide === 'left' && rowMaxX[y] > bestExt) {
        bestExt = rowMaxX[y];
        thumbTip = [Math.max(20, rowMaxX[y] - 10), y];
      }
    }
  }

  // Locate Finger Shapes landmark near upper ring/middle finger tip
  const fingerRow = Math.round(handTopY + Math.max(12, (knuckleY - handTopY) * 0.25));
  let fingerTip: [number, number] = [
    Math.round((palmLeft + palmRight) / 2 + (handSide === 'right' ? 14 : -14)),
    fingerRow,
  ];
  if (hasHand && rowWidth[fingerRow] > 10) {
    fingerTip = [
      Math.round(
        handSide === 'right'
          ? rowMinX[fingerRow] + (rowMaxX[fingerRow] - rowMinX[fingerRow]) * 0.66
          : rowMinX[fingerRow] + (rowMaxX[fingerRow] - rowMinX[fingerRow]) * 0.34,
      ),
      fingerRow,
    ];
  }

  // Locate Bracelet Lines landmark at wrist center
  const braceletPt: [number, number] = [
    Math.round(
      rowWidth[wristY] > 20 ? (rowMinX[wristY] + rowMaxX[wristY]) / 2 : (palmLeft + palmRight) / 2,
    ),
    Math.min(308, wristY + 6),
  ];

  // Build 2D Crease Valley + Directional Gradient map inside palm region
  let edgeSum = 0;
  let edgeCount = 0;
  const cLeft = Math.max(6, palmLeft - 8);
  const cRight = Math.min(size - 7, palmRight + 8);
  const cTop = Math.max(6, knuckleY - 6);
  const cBot = Math.min(size - 7, wristY + 4);

  for (let y = cTop; y <= cBot; y++) {
    for (let x = cLeft; x <= cRight; x++) {
      const p = y * size + x;
      if (!skin[p]) continue;
      // Ignore hand silhouette boundary pixels so background contrast never masquerades as a palm crease
      if (
        !skin[(y - 5) * size + x] ||
        !skin[(y + 5) * size + x] ||
        !skin[y * size + (x - 5)] ||
        !skin[y * size + (x + 5)]
      ) {
        continue;
      }

      const L = luma[p];
      // Surrounding 4-pixel ring average (5px radius) to isolate local palm crease valleys
      const localAvg =
        (luma[(y - 5) * size + x] +
          luma[(y + 5) * size + x] +
          luma[y * size + (x - 5)] +
          luma[y * size + (x + 5)] +
          luma[(y - 4) * size + (x - 4)] +
          luma[(y + 4) * size + (x + 4)] +
          luma[(y - 4) * size + (x + 4)] +
          luma[(y + 4) * size + (x - 4)]) /
        8;

      const valley = Math.max(0, localAvg - L);
      const gx = Math.abs(luma[y * size + (x + 1)] - luma[y * size + (x - 1)]);
      const gy = Math.abs(luma[(y + 1) * size + x] - luma[(y - 1) * size + x]);
      const grad = gx + gy;

      crease[p] = valley * 1.65 + grad * 0.35;
      edgeSum += grad;
      edgeCount++;
    }
  }

  return {
    palmLeft,
    palmRight,
    knuckleY,
    wristY,
    handTopY,
    thumbTip,
    fingerTip,
    braceletPt,
    aspectRatio: handHeight / Math.max(60, palmW),
    brightness: totalLuma / totalPixels,
    totalEdge: edgeSum / Math.max(1, edgeCount),
    seed: hash,
    luma,
    skin,
    crease,
  };
}

function normToPixel(
  u: number,
  v: number,
  anatomy: PalmAnatomy,
  handSide: HandSide,
): [number, number] {
  const palmW = Math.max(70, anatomy.palmRight - anatomy.palmLeft);
  const palmH = Math.max(90, anatomy.wristY - anatomy.knuckleY);
  // u = 0 is Thumb/Index side, u = 1 is Outer/Percussion side
  const x =
    handSide === 'right'
      ? anatomy.palmLeft + u * palmW
      : anatomy.palmRight - u * palmW;
  const y = anatomy.knuckleY + v * palmH;
  return [
    Math.max(12, Math.min(308, x)),
    Math.max(12, Math.min(308, y)),
  ];
}

interface TracedLineResult {
  svgPath: string;
  anchorPoint: [number, number];
  creaseStrength: number;
}

function pointsToSmoothSvgPath(pts: [number, number][]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${Math.round(pts[0][0])} ${Math.round(pts[0][1])}`;

  let d = `M ${Math.round(pts[0][0])} ${Math.round(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];

    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;

    d += ` C ${Math.round(cp1x)} ${Math.round(cp1y)}, ${Math.round(cp2x)} ${Math.round(cp2y)}, ${Math.round(p2[0])} ${Math.round(p2[1])}`;
  }
  return d;
}

function traceCorridorLine(
  priorUV: [number, number][],
  corridorAxis: 'y' | 'x',
  corridorRadiusPx: number,
  anatomy: PalmAnatomy,
  handSide: HandSide,
  anchorIndex: number,
): TracedLineResult {
  const size = 320;
  const tracedPts: [number, number][] = [];
  let sumCrease = 0;

  for (let i = 0; i < priorUV.length; i++) {
    const [priorX, priorY] = normToPixel(priorUV[i][0], priorUV[i][1], anatomy, handSide);
    let bestX = priorX;
    let bestY = priorY;
    let bestObjective = -Infinity;
    let bestCreaseVal = 0;

    for (let offset = -corridorRadiusPx; offset <= corridorRadiusPx; offset++) {
      const cx = Math.round(corridorAxis === 'x' ? priorX + offset : priorX);
      const cy = Math.round(corridorAxis === 'y' ? priorY + offset : priorY);
      if (cx < 6 || cx >= size - 6 || cy < 6 || cy >= size - 6) continue;
      const idx = cy * size + cx;
      if (!anatomy.skin[idx]) continue;

      const creaseScore = anatomy.crease[idx];
      const priorPenalty = (offset * offset) * 0.18;
      let continuityPenalty = 0;
      if (tracedPts.length > 0) {
        const prev = tracedPts[tracedPts.length - 1];
        const expected =
          corridorAxis === 'y' ? prev[1] + (priorY - normToPixel(priorUV[i - 1][0], priorUV[i - 1][1], anatomy, handSide)[1]) : prev[0] + (priorX - normToPixel(priorUV[i - 1][0], priorUV[i - 1][1], anatomy, handSide)[0]);
        const actual = corridorAxis === 'y' ? cy : cx;
        continuityPenalty = Math.pow(actual - expected, 2) * 0.25;
      }

      const obj = creaseScore - priorPenalty - continuityPenalty;
      if (obj > bestObjective) {
        bestObjective = obj;
        bestX = cx;
        bestY = cy;
        bestCreaseVal = creaseScore;
      }
    }

    // Lightly regularize toward anatomical prior so noisy spots never kink the curve
    const smoothedX = bestX * 0.68 + priorX * 0.32;
    const smoothedY = bestY * 0.68 + priorY * 0.32;
    tracedPts.push([smoothedX, smoothedY]);
    sumCrease += bestCreaseVal;
  }

  // 3-point moving average smoothing on interior control points for natural curve flow
  const finalPts: [number, number][] = tracedPts.map((pt, i) => {
    if (i === 0 || i === tracedPts.length - 1) return pt;
    const prev = tracedPts[i - 1];
    const next = tracedPts[i + 1];
    return [
      prev[0] * 0.2 + pt[0] * 0.6 + next[0] * 0.2,
      prev[1] * 0.2 + pt[1] * 0.6 + next[1] * 0.2,
    ];
  });

  const anchor = finalPts[Math.min(finalPts.length - 1, Math.max(0, anchorIndex))];
  return {
    svgPath: pointsToSmoothSvgPath(finalPts),
    anchorPoint: [Math.round(anchor[0]), Math.round(anchor[1])],
    creaseStrength: sumCrease / Math.max(1, finalPts.length),
  };
}

// Anatomical normalized UV corridors for the 5 major palmistry lines
// u: 0 = Thumb/Index side, 1 = Outer/Pinky percussion side
// v: 0 = Knuckle base, 1 = Wrist
const HEART_PRIOR_UV: [number, number][] = [
  [0.95, 0.24],
  [0.82, 0.26],
  [0.68, 0.25],
  [0.54, 0.22],
  [0.38, 0.16],
  [0.21, 0.10],
];

const HEAD_PRIOR_UV: [number, number][] = [
  [0.05, 0.30],
  [0.22, 0.33],
  [0.40, 0.37],
  [0.58, 0.41],
  [0.75, 0.46],
  [0.91, 0.51],
];

const LIFE_PRIOR_UV: [number, number][] = [
  [0.05, 0.31],
  [0.21, 0.39],
  [0.33, 0.51],
  [0.38, 0.66],
  [0.36, 0.81],
  [0.30, 0.94],
];

const FATE_PRIOR_UV: [number, number][] = [
  [0.44, 0.96],
  [0.46, 0.81],
  [0.48, 0.66],
  [0.50, 0.50],
  [0.51, 0.32],
  [0.52, 0.12],
];

const SUN_PRIOR_UV: [number, number][] = [
  [0.77, 0.78],
  [0.75, 0.67],
  [0.73, 0.55],
  [0.71, 0.44],
  [0.69, 0.32],
  [0.68, 0.21],
];

interface LocalizedLineBundle {
  name: string;
  badgeLabel: string;
  shortSummary: string;
  detailedReading: string;
}

function getLineCopy(
  key: PalmLineKey,
  variantIdx: number,
  lang: AppLanguage,
): LocalizedLineBundle {
  const isHi = lang === 'Hindi';

  const EN: Record<PalmLineKey, LocalizedLineBundle[]> = {
    heart: [
      {
        name: 'Heart Line',
        badgeLabel: 'Emotional Depth',
        shortSummary: 'Loyal, emotionally deep, values meaningful relationships.',
        detailedReading:
          'Your Heart Line is steady and gently curved beneath the Apollo and Saturn mounts — showing loyalty, emotional sincerity and a preference for quality over quantity in relationships.',
      },
      {
        name: 'Heart Line',
        badgeLabel: 'Warm Affection',
        shortSummary: 'Shows a caring, expressive and devoted heart.',
        detailedReading:
          'A sweeping Heart Line reveals natural warmth, deep empathy and strong emotional investment in those you truly trust.',
      },
    ],
    head: [
      {
        name: 'Head Line',
        badgeLabel: 'Strategic Mind',
        shortSummary: 'Analytical, independent thinker with creative problem-solving.',
        detailedReading:
          'Your Head Line tracks clearly across the center of the palm — signaling a sharp strategic mind that blends analytical logic with original, creative solutions.',
      },
      {
        name: 'Head Line',
        badgeLabel: 'Focused Insight',
        shortSummary: 'Indicates sharp focus and resourceful judgment.',
        detailedReading:
          'A distinct, gently sloping Head Line connects practical focus with intuition, supporting independent decision-making under pressure.',
      },
    ],
    life: [
      {
        name: 'Life Line',
        badgeLabel: 'Good Vitality & Longevity',
        shortSummary: 'Strong, prominent curve; associated with vitality and adaptability.',
        detailedReading:
          'Your Life Line forms a prominent, healthy arc around the Mount of Venus — indicating strong stamina, resilience and smooth recovery from busy seasons.',
      },
      {
        name: 'Life Line',
        badgeLabel: 'Resilient Energy',
        shortSummary: 'Suggests vibrant endurance and grounded health.',
        detailedReading:
          'A wide, steady Life Line reflects natural physical vitality and balanced endurance when paired with consistent sleep and routine.',
      },
    ],
    fate: [
      {
        name: 'Fate Line',
        badgeLabel: 'Self-Made Success',
        shortSummary: 'Associated with ambition, career direction and self-made progress.',
        detailedReading:
          'Your Fate Line ascends steadily toward the Mount of Saturn — highlighting self-made career progress, independent ownership and steady long-term rewards.',
      },
      {
        name: 'Fate Line',
        badgeLabel: 'Purposeful Path',
        shortSummary: 'A clear, self-directed career path ahead.',
        detailedReading:
          'Clear vertical continuity along the Fate Line reflects consistent drive and breakthrough potential through disciplined mastery.',
      },
    ],
    sun: [
      {
        name: 'Sun Line',
        badgeLabel: 'Recognition & Success',
        shortSummary: 'Traditionally linked with recognition and professional achievement.',
        detailedReading:
          'Your Sun (Apollo) Line rises beneath the ring finger — signaling earned public recognition, creative influence and strong success in digital, marketing or analytical fields.',
      },
      {
        name: 'Sun Line',
        badgeLabel: 'Creative Distinction',
        shortSummary: 'Signals charisma, visibility and earned appreciation.',
        detailedReading:
          'An emerging Sun Line highlights steady upward visibility where consistent creative or strategic work earns lasting respect.',
      },
    ],
  };

  const HI: Record<PalmLineKey, LocalizedLineBundle[]> = {
    heart: [
      {
        name: 'हृदय रेखा',
        badgeLabel: 'भावनात्मक गहराई',
        shortSummary: 'निष्ठावान, संवेदनशील और सार्थक रिश्तों को महत्व देने वाले।',
        detailedReading:
          'आपकी हृदय रेखा स्थिर और सौम्य वक्र के साथ चलती है — जो रिश्तों में गहरी निष्ठा, सच्ची देखभाल और संख्या से अधिक गुणवत्ता की प्राथमिकता दर्शाती है।',
      },
      {
        name: 'हृदय रेखा',
        badgeLabel: 'गहरा स्नेह',
        shortSummary: 'देखभाल करने वाला और समर्पित स्वभाव दर्शाती है।',
        detailedReading:
          'स्पष्ट हृदय रेखा भावनात्मक परिपक्वता और अपनों के प्रति गहरे जुड़ाव का संकेत देती है।',
      },
    ],
    head: [
      {
        name: 'मस्तिष्क रेखा',
        badgeLabel: 'रणनीतिक बुद्धि',
        shortSummary: 'विश्लेषणात्मक, स्वतंत्र विचारक और रचनात्मक समाधानकर्ता।',
        detailedReading:
          'आपकी मस्तिष्क रेखा हथेली के मध्य में स्पष्ट रूप से फैली है — यह तेज रणनीतिक सोच, तर्क और रचनात्मक समस्या-समाधान की क्षमता दिखाती है।',
      },
      {
        name: 'मस्तिष्क रेखा',
        badgeLabel: 'केंद्रित दृष्टि',
        shortSummary: 'तीक्ष्ण एकाग्रता और स्वतंत्र निर्णय क्षमता।',
        detailedReading:
          'संतुलित ढलान वाली मस्तिष्क रेखा व्यावहारिक बुद्धिमत्ता और दूरदर्शिता का सुंदर मेल दर्शाती है।',
      },
    ],
    life: [
      {
        name: 'जीवन रेखा',
        badgeLabel: 'उत्तम जीवन शक्ति',
        shortSummary: 'मजबूत व स्पष्ट घुमाव; उत्तम ऊर्जा और अनुकूलन क्षमता।',
        detailedReading:
          'आपकी जीवन रेखा शुक्र पर्वत के चारों ओर एक मजबूत और स्पष्ट चाप बनाती है — यह अच्छी सहनशक्ति, तनाव से उबरने की क्षमता और दीर्घायु का संकेत देती है।',
      },
      {
        name: 'जीवन रेखा',
        badgeLabel: 'सशक्त स्वास्थ्य',
        shortSummary: 'संतुलित जीवन ऊर्जा और शारीरिक दृढ़ता।',
        detailedReading:
          'गहरी जीवन रेखा नियमित दिनचर्या और पर्याप्त विश्राम के साथ उत्तम जीवन शक्ति दर्शाती है।',
      },
    ],
    fate: [
      {
        name: 'भाग्य रेखा',
        badgeLabel: 'स्व-निर्मित सफलता',
        shortSummary: 'महत्वाकांक्षा, स्पष्ट करियर दिशा और आत्मनिर्भर प्रगति।',
        detailedReading:
          'आपकी भाग्य रेखा शनि पर्वत की ओर स्पष्ट रूप से बढ़ती है — यह दर्शाती है कि आप अपने परिश्रम, स्वामित्व और निरंतरता से अपना करियर स्वयं बनाते हैं।',
      },
      {
        name: 'भाग्य रेखा',
        badgeLabel: 'उद्देश्यपूर्ण मार्ग',
        shortSummary: 'निरंतर परिश्रम से उज्ज्वल करियर प्रगति।',
        detailedReading:
          'स्पष्ट भाग्य रेखा स्वतंत्र निर्णयों और दीर्घकालिक उपलब्धियों की ओर संकेत करती है।',
      },
    ],
    sun: [
      {
        name: 'सूर्य रेखा',
        badgeLabel: 'पहचान और सफलता',
        shortSummary: 'पारंपरिक रूप से मान-सम्मान और व्यावसायिक उपलब्धियों से जुड़ी।',
        detailedReading:
          'अनामिका के नीचे उभरती सूर्य रेखा रचनात्मक, डिजिटल, मार्केटिंग या विश्लेषणात्मक क्षेत्रों में विशिष्ट पहचान और सफलता का संकेत देती है।',
      },
      {
        name: 'सूर्य रेखा',
        badgeLabel: 'रचनात्मक प्रतिष्ठा',
        shortSummary: 'निरंतर कार्य से अर्जित सम्मान और प्रभाव दर्शाती है।',
        detailedReading:
          'सूर्य रेखा यह बताती है कि आपकी निरंतर मेहनत आपको दीर्घकालिक सम्मान और पहचान दिलाएगी।',
      },
    ],
  };

  const pool = (isHi ? HI : EN)[key];
  return pool[variantIdx % pool.length];
}

function buildDetailedPalmCopy(
  handSide: HandSide,
  handElement: PalmScanResult['handElement'],
  harmony: number,
  anatomy: PalmAnatomy,
  lang: AppLanguage,
): {
  elementDescription: string;
  landmarks: Record<PalmLandmarkKey, PalmLandmarkPin>;
  mounts: PalmMountReading[];
  summary: string;
  overallReading: string;
  careerSection: { bullets: string[]; bestFields: string[] };
  loveSection: { bullets: string[] };
  healthSection: { bullets: string[] };
  personalityTraits: string[];
  keyInsights: string[];
  finalAdvice: string;
} {
  const isHi = lang === 'Hindi';

  const elementMapEn: Record<PalmScanResult['handElement'], string> = {
    Air: 'Air Hand — Analytical yet creative mind, agile communication and keen strategic clarity.',
    Water: 'Water Hand — Deep intuition, artistic empathy and perceptive emotional intelligence.',
    Fire: 'Fire Hand — Driven, charismatic energy with bold leadership and creative momentum.',
    Earth: 'Earth Hand — Grounded reliability, practical craftsmanship and steady perseverance.',
  };
  const elementMapHi: Record<PalmScanResult['handElement'], string> = {
    Air: 'वायु हाथ — विश्लेषणात्मक और रचनात्मक मस्तिष्क, स्पष्ट संवाद और तेज रणनीतिक समझ।',
    Water: 'जल हाथ — गहन अंतर्ज्ञान, कलात्मक संवेदनशीलता और भावनात्मक बुद्धिमत्ता।',
    Fire: 'अग्नि हाथ — ऊर्जावान, आकर्षक व्यक्तित्व और साहसी नेतृत्व क्षमता।',
    Earth: 'पृथ्वी हाथ — व्यावहारिक स्थिरता, विश्वसनीयता और धैर्यपूर्ण परिश्रम।',
  };

  const landmarks: Record<PalmLandmarkKey, PalmLandmarkPin> = isHi
    ? {
        thumb: {
          key: 'thumb',
          name: 'अंगूठा',
          subtitle: 'दृढ़ इच्छाशक्ति और आत्म-नियंत्रण',
          detail: 'संतुलित अंगूठा मजबूत इच्छाशक्ति, स्वतंत्र निर्णय क्षमता और आत्म-अनुशासन दर्शाता है।',
          point: anatomy.thumbTip,
        },
        fingers: {
          key: 'fingers',
          name: 'उंगलियों का आकार',
          subtitle: 'विश्लेषणात्मक + रचनात्मक',
          detail: 'सुडौल उंगलियां तार्किक विश्लेषण और रचनात्मक कल्पना के बीच सुंदर संतुलन दिखाती हैं।',
          point: anatomy.fingerTip,
        },
        bracelets: {
          key: 'bracelets',
          name: 'मणिबंध रेखाएं',
          subtitle: 'स्थिरता और आधार',
          detail: 'कलाई पर स्पष्ट मणिबंध रेखाएं जीवन में स्थिरता, सहयोग और मजबूत आधार की ओर संकेत करती हैं।',
          point: anatomy.braceletPt,
        },
      }
    : {
        thumb: {
          key: 'thumb',
          name: 'Thumb',
          subtitle: 'Strong Will & Self Control',
          detail: 'A balanced thumb structure points to strong willpower, clear boundaries and independent decision-making.',
          point: anatomy.thumbTip,
        },
        fingers: {
          key: 'fingers',
          name: 'Finger Shapes',
          subtitle: 'Analytical + Creative',
          detail: 'Finger proportions suggest an analytical yet creative mind that learns quickly and spots patterns.',
          point: anatomy.fingerTip,
        },
        bracelets: {
          key: 'bracelets',
          name: 'Bracelet Lines',
          subtitle: 'Stability & Support',
          detail: 'Clear wrist rascettes reflect grounding stability, steady support and resilience across life chapters.',
          point: anatomy.braceletPt,
        },
      };

  const mounts: PalmMountReading[] = isHi
    ? [
        {
          name: 'गुरु पर्वत',
          planet: 'Jupiter',
          strength: 'Prominent',
          meaning: 'स्वाभाविक नेतृत्व, उच्च आदर्श और स्वाभिमान दर्शाता है।',
        },
        {
          name: 'सूर्य पर्वत',
          planet: 'Sun',
          strength: 'Prominent',
          meaning: 'रचनात्मक प्रतिभा, आकर्षण और सार्थक पहचान को बल देता है।',
        },
        {
          name: 'शुक्र पर्वत',
          planet: 'Venus',
          strength: 'Elevated',
          meaning: 'जीवन शक्ति, स्नेह और सौंदर्य के प्रति प्रेम को बढ़ाता है।',
        },
        {
          name: 'बुध पर्वत',
          planet: 'Mercury',
          strength: 'Balanced',
          meaning: 'व्यावसायिक सूझबूझ, वाक्पटुता और त्वरित समझ को तेज करता है।',
        },
      ]
    : [
        {
          name: 'Mount of Jupiter',
          planet: 'Jupiter',
          strength: 'Prominent',
          meaning: 'Highlights quiet leadership, integrity and high personal ideals.',
        },
        {
          name: 'Mount of Apollo',
          planet: 'Sun',
          strength: 'Prominent',
          meaning: 'Supports creative brilliance, charisma and earned recognition.',
        },
        {
          name: 'Mount of Venus',
          planet: 'Venus',
          strength: 'Elevated',
          meaning: 'Radiates warmth, physical vitality and deep devotion in love.',
        },
        {
          name: 'Mount of Mercury',
          planet: 'Mercury',
          strength: 'Balanced',
          meaning: 'Sharpens business intuition, communication and quick adaptability.',
        },
      ];

  const bestFieldsByElement: Record<PalmScanResult['handElement'], string[]> = isHi
    ? {
        Air: ['ई-कॉमर्स', 'मार्केटिंग', 'टेक्नोलॉजी', 'बिज़नेस स्ट्रैटेजी'],
        Water: ['डिज़ाइन', 'मनोविज्ञान', 'मीडिया व लेखन', 'रणनीतिक परामर्श'],
        Fire: ['उद्यमिता', 'उत्पाद नेतृत्व', 'ब्रांड ग्रोथ', 'मार्केटिंग'],
        Earth: ['संचालन', 'फाइनेंस', 'टेक आर्किटेक्चर', 'दीर्घकालिक व्यवसाय'],
      }
    : {
        Air: ['E-commerce', 'Marketing', 'Technology', 'Business Strategy'],
        Water: ['UX & Creative Direction', 'Strategy', 'Media & Storytelling', 'Consulting'],
        Fire: ['Entrepreneurship', 'Product Leadership', 'Marketing', 'Venture Building'],
        Earth: ['Business Operations', 'Technology', 'Finance', 'Architecture & Systems'],
      };

  if (isHi) {
    return {
      elementDescription: elementMapHi[handElement],
      landmarks,
      mounts,
      summary: `आपकी ${handSide === 'right' ? 'दाईं' : 'बाईं'} ${handElement} हथेली ${harmony}% समग्र सामंजस्य दर्शाती है — तेज मस्तिष्क रेखा, स्थिर हृदय रेखा और प्रगतिशील भाग्य व सूर्य रेखा के साथ।`,
      overallReading:
        'आपकी हथेली संतुलित और महत्वाकांक्षी व्यक्तित्व को दर्शाती है — तेज मस्तिष्क, संवेदनशील हृदय और सफलता के प्रति दृढ़ लगन के साथ। आपकी रेखाएं बताती हैं कि आप निरंतर सीखते हैं, परिस्थितियों में सहज ढलते हैं और जीवन में बड़े उद्देश्य की ओर बढ़ते हैं।',
      careerSection: {
        bullets: [
          'भाग्य रेखा स्पष्ट है — आप स्वतंत्र रूप से कार्य करना पसंद करते हैं और निरंतर परिश्रम से अपना करियर बनाते हैं।',
          'सूर्य रेखा रचनात्मक, डिजिटल या विश्लेषणात्मक क्षेत्रों में विशेष पहचान और उपलब्धि दर्शाती है।',
          'रातोंरात सफलता के बजाय लगातार कौशल निर्माण से स्थायी सम्मान प्राप्त होता है।',
        ],
        bestFields: bestFieldsByElement[handElement],
      },
      loveSection: {
        bullets: [
          'हृदय रेखा स्थिर और सौम्य वक्र वाली है — आप निष्ठावान, देखभाल करने वाले और गहरे बंधन को महत्व देते हैं।',
          'रिश्तों में आप दिखावे या संख्या के बजाय सच्चाई और गुणवत्ता को प्राथमिकता देते हैं।',
        ],
      },
      healthSection: {
        bullets: [
          'जीवन रेखा मजबूत है — अच्छी शारीरिक ऊर्जा, सहनशक्ति और तनाव से जल्दी उबरने की क्षमता।',
          'व्यस्त दिनचर्या के बीच नींद, तनाव प्रबंधन और संतुलित आदतों का विशेष ध्यान रखें।',
        ],
      },
      personalityTraits: [
        'विश्लेषणात्मक और रचनात्मक सोच',
        'मजबूत इच्छाशक्ति व आत्म-नियंत्रण',
        'स्वतंत्र निर्णय लेने की क्षमता',
        'महत्वाकांक्षी, पर कभी-कभी अधिक सोचने की प्रवृत्ति',
      ],
      keyInsights: [
        'विश्लेषणात्मक + रचनात्मक व्यक्तित्व',
        'दृढ़ इच्छाशक्ति और स्वतंत्रता',
        'दीर्घकालिक सफलता की प्रबल संभावना',
        'यात्रा और नए अनुभवों के योग',
        'अधिक सोचने (Overthinking) से बचें',
      ],
      finalAdvice:
        'निरंतरता पर ध्यान दें, दीर्घकालिक कौशल विकसित करें और महत्वाकांक्षा को अपने स्वास्थ्य व निजी जीवन की शांति पर हावी न होने दें।',
    };
  }

  return {
    elementDescription: elementMapEn[handElement],
    landmarks,
    mounts,
    summary: `Your ${handSide} ${handElement} palm reveals a ${harmony}% harmony index, combining a strategic Head Line, steady Heart Line, and clear upward Fate & Sun lines.`,
    overallReading:
      'You have a balanced and ambitious palm, with a strong mind, a kind heart and a clear drive for success. Your lines suggest someone who learns constantly, adapts smoothly and aims for a bigger purpose in life.',
    careerSection: {
      bullets: [
        'Fate Line is clear — independent career development and self-made progress through consistent hard work.',
        'Sun Line shows earned recognition, especially in creative, digital or analytical fields.',
        'Preference for taking ownership rather than merely following instructions; steady skill-building brings lasting rewards.',
      ],
      bestFields: bestFieldsByElement[handElement],
    },
    loveSection: {
      bullets: [
        'Heart Line is steady and slightly curved — you are loyal, caring and invest deeply in meaningful bonds.',
        'You consistently prefer depth and quality over quantity in relationships.',
      ],
    },
    healthSection: {
      bullets: [
        'Life Line is strong and well-defined — good physical vitality, stamina and steady stress recovery.',
        'Protect sleep quality, mindfulness and daily routine, especially during demanding work sprints.',
      ],
    },
    personalityTraits: [
      'Analytical yet creative problem-solver',
      'Strong willpower & self-control',
      'Independent decision-making style',
      'Ambitious, with a mindful check on overthinking',
    ],
    keyInsights: [
      'Analytical + Creative Personality',
      'Strong Will & Independence',
      'Long-Term Success Potential',
      'Travel & Exploration Likely',
      'Be Mindful of Overthinking',
    ],
    finalAdvice:
      'Focus on consistency, build long-term skills, trust your intuition, and never let ambition come at the expense of your health and personal peace.',
  };
}

export function localizePalmScan(scan: PalmScanResult, lang: AppLanguage): PalmScanResult {
  const keys: PalmLineKey[] = ['heart', 'head', 'life', 'fate', 'sun'];

  const updatedLines: Record<PalmLineKey, PalmLineReading> = { ...scan.lines };
  for (const key of keys) {
    const existing = scan.lines[key];
    if (existing) {
      const idx = existing.score % 2;
      const copy = getLineCopy(key, idx, lang);
      updatedLines[key] = {
        ...existing,
        name: copy.name,
        badgeLabel: copy.badgeLabel,
        colorHex: existing.colorHex || PALM_LINE_COLORS[key],
        shortSummary: copy.shortSummary,
        detailedReading: copy.detailedReading,
      };
    } else {
      // Backfill Sun Line for legacy cached scans from earlier versions
      const copy = getLineCopy(key, 0, lang);
      updatedLines[key] = {
        key,
        name: copy.name,
        badgeLabel: copy.badgeLabel,
        colorHex: PALM_LINE_COLORS[key],
        shortSummary: copy.shortSummary,
        detailedReading: copy.detailedReading,
        score: 88,
        lengthLabel: 'Balanced',
        clarityLabel: 'Clear',
        svgPath: 'M 200 232 C 197 205, 193 175, 190 144',
        anchorPoint: [194, 190],
      };
    }
  }

  // Fallback lightweight anatomy for regenerating localized landmarks if missing
  const fallbackAnatomy: PalmAnatomy = {
    palmLeft: 118,
    palmRight: 222,
    knuckleY: 116,
    wristY: 274,
    handTopY: 24,
    thumbTip: scan.landmarks?.thumb?.point ?? (scan.handSide === 'right' ? [68, 166] : [252, 166]),
    fingerTip: scan.landmarks?.fingers?.point ?? (scan.handSide === 'right' ? [194, 42] : [126, 42]),
    braceletPt: scan.landmarks?.bracelets?.point ?? [162, 280],
    aspectRatio: 1.45,
    brightness: 115,
    totalEdge: 16,
    seed: 7,
    luma: new Float32Array(0),
    skin: new Uint8Array(0),
    crease: new Float32Array(0),
  };

  const rich = buildDetailedPalmCopy(
    scan.handSide,
    scan.handElement,
    scan.overallHarmonyScore,
    fallbackAnatomy,
    lang,
  );

  return {
    ...scan,
    elementDescription: rich.elementDescription,
    lines: updatedLines,
    landmarks: rich.landmarks,
    mounts: rich.mounts,
    summary: rich.summary,
    overallReading: rich.overallReading,
    careerSection: rich.careerSection,
    loveSection: rich.loveSection,
    healthSection: rich.healthSection,
    personalityTraits: rich.personalityTraits,
    keyInsights: rich.keyInsights,
    finalAdvice: rich.finalAdvice,
  };
}

export async function analyzePalmImage(
  sourceUrl: string,
  handSide: HandSide,
  source: 'camera' | 'upload' | 'sample',
  lang: AppLanguage = 'English',
): Promise<PalmScanResult> {
  const size = 320;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  let finalDataUrl = sourceUrl;
  let anatomy: PalmAnatomy = {
    palmLeft: 118,
    palmRight: 222,
    knuckleY: 116,
    wristY: 272,
    handTopY: 22,
    thumbTip: handSide === 'right' ? [68, 166] : [252, 166],
    fingerTip: handSide === 'right' ? [195, 42] : [125, 42],
    braceletPt: [162, 278],
    aspectRatio: 1.45,
    brightness: 115,
    totalEdge: 16,
    seed: 7,
    luma: new Float32Array(size * size),
    skin: new Uint8Array(size * size),
    crease: new Float32Array(size * size),
  };

  if (ctx && sourceUrl) {
    try {
      const img = await loadImage(sourceUrl);
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      finalDataUrl = canvas.toDataURL('image/jpeg', 0.9);
      anatomy = analyzePalmAnatomy(ctx, size, handSide);
    } catch {
      // Fallback cleanly if image decoding fails
    }
  }

  // Trace all 5 lines directly through real detected palm crease corridors
  const corridorRadius = Math.max(6, Math.round((anatomy.wristY - anatomy.knuckleY) * 0.06));
  const heartTraced = traceCorridorLine(HEART_PRIOR_UV, 'y', corridorRadius, anatomy, handSide, 2);
  const headTraced = traceCorridorLine(HEAD_PRIOR_UV, 'y', corridorRadius, anatomy, handSide, 3);
  const lifeTraced = traceCorridorLine(LIFE_PRIOR_UV, 'x', corridorRadius, anatomy, handSide, 2);
  const fateTraced = traceCorridorLine(FATE_PRIOR_UV, 'x', corridorRadius, anatomy, handSide, 2);
  const sunTraced = traceCorridorLine(SUN_PRIOR_UV, 'x', corridorRadius, anatomy, handSide, 2);

  const scoreFromCrease = (base: number, strength: number) =>
    Math.min(97, Math.max(76, Math.round(base + Math.min(14, strength * 0.55))));

  const heartScore = source === 'sample' ? 91 : scoreFromCrease(82, heartTraced.creaseStrength);
  const headScore = source === 'sample' ? 94 : scoreFromCrease(83, headTraced.creaseStrength);
  const lifeScore = source === 'sample' ? 92 : scoreFromCrease(84, lifeTraced.creaseStrength);
  const fateScore = source === 'sample' ? 89 : scoreFromCrease(80, fateTraced.creaseStrength);
  const sunScore = source === 'sample' ? 87 : scoreFromCrease(79, sunTraced.creaseStrength);

  let handElement: PalmScanResult['handElement'] = 'Air';
  if (source !== 'sample') {
    if (anatomy.aspectRatio > 1.72) handElement = 'Water';
    else if (anatomy.aspectRatio > 1.44) handElement = 'Air';
    else if (anatomy.totalEdge > 17) handElement = 'Fire';
    else handElement = 'Earth';
  }

  const overallHarmonyScore = Math.round(
    (heartScore + headScore + lifeScore + fateScore + sunScore) / 5,
  );

  const buildLine = (
    key: PalmLineKey,
    score: number,
    traced: TracedLineResult,
    defaultLength: PalmLineReading['lengthLabel'],
    defaultClarity: PalmLineReading['clarityLabel'],
  ): PalmLineReading => {
    const idx = source === 'sample' ? 0 : (anatomy.seed + score) % 2;
    const copy = getLineCopy(key, idx, lang);
    return {
      key,
      name: copy.name,
      badgeLabel: copy.badgeLabel,
      colorHex: PALM_LINE_COLORS[key],
      shortSummary: copy.shortSummary,
      detailedReading: copy.detailedReading,
      score,
      lengthLabel: score >= 90 ? defaultLength : 'Balanced',
      clarityLabel: score >= 88 ? 'Deeply Etched' : defaultClarity,
      svgPath: traced.svgPath,
      anchorPoint: traced.anchorPoint,
    };
  };

  const lines: Record<PalmLineKey, PalmLineReading> = {
    heart: buildLine('heart', heartScore, heartTraced, 'Deep & Sweeping', 'Clear'),
    head: buildLine('head', headScore, headTraced, 'Long', 'Clear'),
    life: buildLine('life', lifeScore, lifeTraced, 'Deep & Sweeping', 'Deeply Etched'),
    fate: buildLine('fate', fateScore, fateTraced, 'Long', 'Clear'),
    sun: buildLine('sun', sunScore, sunTraced, 'Balanced', 'Clear'),
  };

  const rich = buildDetailedPalmCopy(handSide, handElement, overallHarmonyScore, anatomy, lang);

  const lightingQuality =
    anatomy.brightness < 55
      ? 'Low Ambient Light'
      : anatomy.brightness > 215
        ? 'Bright Highlight'
        : 'Optimal Studio Clarity';

  return {
    id: `palm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    scannedAt: new Date().toISOString(),
    source,
    handSide,
    imageDataUrl: finalDataUrl,
    handElement,
    elementDescription: rich.elementDescription,
    overallHarmonyScore,
    lightingQuality,
    creaseDensityScore: Math.min(98, Math.max(68, Math.round(anatomy.totalEdge * 3.8))),
    lines,
    landmarks: rich.landmarks,
    mounts: rich.mounts,
    summary: rich.summary,
    overallReading: rich.overallReading,
    careerSection: rich.careerSection,
    loveSection: rich.loveSection,
    healthSection: rich.healthSection,
    personalityTraits: rich.personalityTraits,
    keyInsights: rich.keyInsights,
    finalAdvice: rich.finalAdvice,
  };
}

export function formatPalmAttribute(value: string, lang: AppLanguage): string {
  if (lang !== 'Hindi') return value;
  const map: Record<string, string> = {
    Short: 'संक्षिप्त',
    Balanced: 'संतुलित',
    Long: 'लंबी',
    'Deep & Sweeping': 'गहरी व विस्तृत',
    Subtle: 'हल्की',
    Clear: 'स्पष्ट',
    'Deeply Etched': 'अत्यंत स्पष्ट',
    Prominent: 'प्रमुख',
    Elevated: 'उन्नत',
    'Live Camera Scan': 'लाइव कैमरा स्कैन',
    'Uploaded Palm': 'अपलोड की गई हथेली',
    'Sample Preview': 'सैंपल झलक',
  };
  return map[value] ?? value;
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
