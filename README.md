# NumeriSync — Cosmic Numerology & Live Camera Palm Reading

A full-featured mobile-first web application combining Pythagorean numerology, live WebRTC camera palm scanning, relationship compatibility, personal year & monthly forecasts, daily insights, and an interactive AI Cosmic Guide.

## Features

- **Pythagorean Numerology Engine**: Calculates Life Path, Expression, Soul Urge, Personality, Personal Year, 12-Month Personal Months, and Daily Insights with Master Number (`11`, `22`, `33`) support and step-by-step calculation breakdown.
- **Live Camera Palm Scanner**: Opens your device camera (`getUserMedia`) with an alignment guide, live lighting/framing readiness indicator, 3-second self-timer, front/rear camera toggle, photo upload fallback, and canvas crease analysis overlaying **Heart**, **Head**, **Life**, and **Fate** lines.
- **Compatibility Analyzer**: Compares your Life Path and name vibrations with any partner across 4 dimensions.
- **AI Guide (Beta)**: Context-aware cosmic assistant tailored to your chart, daily forecast, and palm scan history.
- **Local Persistence**: Saves your profile, palm scans, compatibility checks, affirmations, and settings in browser `localStorage`.

## Local Development

```bash
npm install
npm run dev
```

## Build & Test

```bash
npm run build
npm test
```

> **Note on Camera Access on Mobile Devices:** Browsers require a secure **HTTPS** context (or `localhost`) for `navigator.mediaDevices.getUserMedia`. Deploying via GitHub Pages (`.github/workflows/deploy.yml`), Vercel, or Netlify provides HTTPS automatically so you can scan your palm on any phone or laptop.
