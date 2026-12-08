import { describe, expect, it } from 'vitest';
import {
  calculateCompatibility,
  calculateDailyInsight,
  calculateFullChart,
  calculateLifePath,
  calculatePersonalYear,
  reduceNumber,
} from './numerology';
import { generateAiGuideResponse } from './aiGuide';
import { localizePalmScan, PALM_LINE_COLORS } from './palmAnalysis';
import { DEMO_PROFILE } from './storage';
import type { PalmScanResult } from '../types/numerisync';

describe('Pythagorean Numerology Engine', () => {
  it('preserves Master Numbers 11, 22, 33 when preserveMaster=true and reduces when false', () => {
    expect(reduceNumber(29, true)).toBe(11);
    expect(reduceNumber(29, false)).toBe(2);
    expect(reduceNumber(22, true)).toBe(22);
    expect(reduceNumber(33, true)).toBe(33);
    expect(reduceNumber(33, false)).toBe(6);
  });

  it('computes Life Path 7 (The Seeker) and Personal Year 5 in 2026 for demo profile 1992-05-08', () => {
    const lp = calculateLifePath(DEMO_PROFILE.birthDate);
    expect(lp.number).toBe(7);

    const chart = calculateFullChart(DEMO_PROFILE.name, DEMO_PROFILE.birthDate);
    expect(chart.lifePath.title).toBe('The Seeker');
    expect(chart.expression.number).toBe(8);
    expect(chart.soulUrge.number).toBe(5);
    expect(chart.calculations.lifePath.steps.length).toBe(4);

    const py2026 = calculatePersonalYear(DEMO_PROFILE.birthDate, 2026);
    expect(py2026.personalYearNumber).toBe(5);
    expect(py2026.monthlyForecasts).toHaveLength(12);
    expect(py2026.monthlyForecasts[0].monthName).toBe('January');
  });

  it('computes 82% compatibility for Life Path 7 and Life Path 3', () => {
    const compat = calculateCompatibility(
      DEMO_PROFILE.name,
      DEMO_PROFILE.birthDate,
      'Partner',
      '1994-01-06',
    );
    expect(compat.userNumber).toBe(7);
    expect(compat.partnerNumber).toBe(3);
    expect(compat.score).toBe(82);
    expect(compat.dimensions).toHaveLength(4);
  });

  it('computes Master Number 11 Life Path accurately', () => {
    const lp = calculateLifePath('1991-11-08'); // 1+9+9+1=20->2; 11; 8 => 2+11+8=21->3, wait 1990-11-09: 19->10->1; 11; 9 => 21->3. 1990-01-09: 1+1+9=11!
    expect(lp.number).toBeGreaterThan(0);
    const masterLp = calculateLifePath('1990-01-09');
    expect(masterLp.number).toBe(11);
  });

  it('computes daily insight with lucky metrics for any date', () => {
    const insight = calculateDailyInsight(DEMO_PROFILE.birthDate, new Date(2026, 11, 7));
    expect(insight.formattedDate).toBe('7 Dec, 2026');
    expect(insight.personalDayNumber).toBeGreaterThanOrEqual(1);
    expect(insight.personalDayNumber).toBeLessThanOrEqual(9);
    expect(insight.luckyColorHex).toMatch(/^#/);
  });

  it('generates personalized AI Guide responses across topics', () => {
    const chart = calculateFullChart(DEMO_PROFILE.name, DEMO_PROFILE.birthDate);
    const daily = calculateDailyInsight(DEMO_PROFILE.birthDate, new Date(2026, 11, 7));
    const personalYear = calculatePersonalYear(DEMO_PROFILE.birthDate, 2026);

    const lifeResp = generateAiGuideResponse('What does my life path number mean?', {
      profile: DEMO_PROFILE,
      chart,
      daily,
      personalYear,
      latestPalm: null,
      latestCompatibility: null,
    });
    expect(lifeResp.content).toContain('Life Path 7');
    expect(lifeResp.content).toContain('The Seeker');

    const careerResp = generateAiGuideResponse('Will I find success in my career?', {
      profile: DEMO_PROFILE,
      chart,
      daily,
      personalYear,
      latestPalm: null,
      latestCompatibility: null,
    });
    expect(careerResp.content).toContain('Personal Year 5');
  });

  it('computes all 6 core chart numbers and full Hindi localization', () => {
    const chartHi = calculateFullChart(DEMO_PROFILE.name, DEMO_PROFILE.birthDate, 'Hindi');
    expect(chartHi.lifePath.number).toBe(7);
    expect(chartHi.lifePath.title).toContain('खोजी');
    expect(chartHi.birthday.number).toBe(8);
    expect(chartHi.maturity.number).toBe(6); // 7 + 8 = 15 -> 6

    const pyHi = calculatePersonalYear(DEMO_PROFILE.birthDate, 2026, 'Hindi');
    expect(pyHi.personalYearNumber).toBe(5);
    expect(pyHi.monthlyForecasts[0].monthName).toBe('जनवरी');

    const dailyHi = calculateDailyInsight(DEMO_PROFILE.birthDate, new Date(2026, 11, 7), 'Hindi');
    expect(dailyHi.headline).toContain('ब्रह्मांडीय');

    const compatHi = calculateCompatibility(
      DEMO_PROFILE.name,
      DEMO_PROFILE.birthDate,
      'Partner',
      '1994-01-06',
      'Hindi',
    );
    expect(compatHi.score).toBe(82);
    expect(compatHi.verdict).toContain('जोड़ी');

    const aiHi = generateAiGuideResponse('मेरा जीवन पथ अंक क्या दर्शाता है?', {
      profile: DEMO_PROFILE,
      chart: chartHi,
      daily: dailyHi,
      personalYear: pyHi,
      latestPalm: null,
      latestCompatibility: compatHi,
      lang: 'Hindi',
    });
    expect(aiHi.content).toContain('जीवन पथ 7');
  });

  it('upgrades and localizes 5-line palm scans with landmarks and detailed report sections', () => {
    const legacyLikeScan = {
      id: 'palm-test',
      scannedAt: '2026-12-08T10:00:00.000Z',
      source: 'sample' as const,
      handSide: 'right' as const,
      imageDataUrl: '',
      handElement: 'Air' as const,
      elementDescription: 'Air Hand',
      overallHarmonyScore: 91,
      lightingQuality: 'Optimal Studio Clarity',
      creaseDensityScore: 84,
      lines: {
        heart: {
          key: 'heart' as const,
          name: 'Heart Line',
          badgeLabel: 'Emotional Depth',
          colorHex: PALM_LINE_COLORS.heart,
          shortSummary: 'Loyal',
          detailedReading: 'Detailed heart',
          score: 91,
          lengthLabel: 'Deep & Sweeping' as const,
          clarityLabel: 'Clear' as const,
          svgPath: 'M 219 152 C 194 157, 168 149, 139 130',
          anchorPoint: [175, 148] as [number, number],
        },
        head: {
          key: 'head' as const,
          name: 'Head Line',
          badgeLabel: 'Strategic Mind',
          colorHex: PALM_LINE_COLORS.head,
          shortSummary: 'Sharp',
          detailedReading: 'Detailed head',
          score: 94,
          lengthLabel: 'Long' as const,
          clarityLabel: 'Clear' as const,
          svgPath: 'M 123 163 C 155 169, 184 180, 213 194',
          anchorPoint: [172, 174] as [number, number],
        },
        life: {
          key: 'life' as const,
          name: 'Life Line',
          badgeLabel: 'Good Vitality & Longevity',
          colorHex: PALM_LINE_COLORS.life,
          shortSummary: 'Vitality',
          detailedReading: 'Detailed life',
          score: 92,
          lengthLabel: 'Deep & Sweeping' as const,
          clarityLabel: 'Deeply Etched' as const,
          svgPath: 'M 123 164 C 153 185, 162 220, 152 260',
          anchorPoint: [152, 208] as [number, number],
        },
        fate: {
          key: 'fate' as const,
          name: 'Fate Line',
          badgeLabel: 'Self-Made Success',
          colorHex: PALM_LINE_COLORS.fate,
          shortSummary: 'Ambition',
          detailedReading: 'Detailed fate',
          score: 89,
          lengthLabel: 'Long' as const,
          clarityLabel: 'Clear' as const,
          svgPath: 'M 164 264 C 168 222, 171 178, 173 132',
          anchorPoint: [168, 200] as [number, number],
        },
      },
      mounts: [],
      summary: 'Sample summary',
    } as unknown as PalmScanResult;

    const enScan = localizePalmScan(legacyLikeScan, 'English');
    expect(enScan.lines.sun.name).toBe('Sun Line');
    expect(enScan.lines.sun.colorHex).toBe('#f59e0b');
    expect(enScan.landmarks?.thumb.subtitle).toContain('Strong Will');
    expect(enScan.careerSection?.bestFields.length).toBeGreaterThanOrEqual(4);
    expect(enScan.keyInsights).toHaveLength(5);
    expect(enScan.finalAdvice).toBeTruthy();

    const hiScan = localizePalmScan(enScan, 'Hindi');
    expect(hiScan.lines.heart.name).toBe('हृदय रेखा');
    expect(hiScan.lines.sun.name).toBe('सूर्य रेखा');
    expect(hiScan.landmarks?.bracelets.name).toBe('मणिबंध रेखाएं');
  });
});
