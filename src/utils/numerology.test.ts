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
import { DEMO_PROFILE } from './storage';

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
});
