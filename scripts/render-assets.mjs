// Renders the app icon and splash screens (SVG designs below) to the PNG files
// that @capacitor/assets needs in resources/. Uses Playwright's Chromium, so the
// Shippori Mincho font (node_modules) is used for the splash text.
//
// Usage: npm run assets   (renders the PNGs, then runs "capacitor-assets generate")
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { chromium } from '@playwright/test';

// Colours from docs/theme.md
const C = {
  red: '#C8402E',
  redLight: '#E0584A',
  redDark: '#9E2F21',
  amber: '#E8A33D',
  amberLight: '#F0B55A',
  indigo: '#2E3A59',
  night: '#15131F',
  paper: '#F7F1E6',
  ink: '#1E1B2E',
};

/**
 * Red paper lantern with a compass needle, drawn in a 1024 × 1024 box.
 * The lantern itself spans y 150–900 (centre y 525) and x 276–748.
 */
function lantern({ glow = true } = {}) {
  const ribs = [-150, -90, -30, 30, 90, 150]
    .map((dy) => {
      const half = Math.sqrt(1 - (dy / 250) ** 2) * 228;
      return `<path d="M${512 - half} ${520 + dy} Q512 ${520 + dy + 26} ${512 + half} ${520 + dy}" fill="none" stroke="${C.redDark}" stroke-width="7" stroke-opacity="0.55"/>`;
    })
    .join('');
  return `
    <defs>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="${C.amberLight}" stop-opacity="0.55"/>
        <stop offset="1" stop-color="${C.amber}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="paperLight" cx="42%" cy="40%" r="65%">
        <stop offset="0" stop-color="${C.redLight}"/>
        <stop offset="1" stop-color="${C.red}"/>
      </radialGradient>
    </defs>
    ${glow ? '<circle cx="512" cy="520" r="420" fill="url(#glow)"/>' : ''}
    <line x1="512" y1="150" x2="512" y2="262" stroke="${C.ink}" stroke-width="12"/>
    <rect x="402" y="250" width="220" height="44" rx="14" fill="${C.ink}"/>
    <ellipse cx="512" cy="520" rx="236" ry="252" fill="url(#paperLight)"/>
    ${ribs}
    <rect x="402" y="748" width="220" height="44" rx="14" fill="${C.ink}"/>
    <path d="M490 792 L478 890 M512 792 L512 900 M534 792 L546 890" stroke="${C.amber}" stroke-width="10" stroke-linecap="round"/>
    <path d="M512 360 L566 520 L458 520 Z" fill="${C.paper}"/>
    <path d="M512 680 L566 520 L458 520 Z" fill="${C.ink}" fill-opacity="0.6"/>
    <circle cx="512" cy="520" r="18" fill="${C.amber}"/>`;
}

const iconBackground = (size) => `
  <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">
    <defs>
      <radialGradient id="night" cx="50%" cy="45%" r="70%">
        <stop offset="0" stop-color="${C.indigo}"/>
        <stop offset="1" stop-color="${C.night}"/>
      </radialGradient>
    </defs>
    <rect width="1024" height="1024" fill="url(#night)"/>
  </svg>`;

/**
 * Full icon (legacy Android, PWA). The PWA icons are "maskable": the lantern
 * stays inside the safe zone (circle with 80 % diameter).
 */
const iconOnly = (size) => `
  <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">
    ${iconBackground(1024).replace(/<\/?svg[^>]*>/g, '')}
    <g transform="translate(512 512) scale(1.05) translate(-512 -525)">${lantern()}</g>
  </svg>`;

/** Android adaptive icon foreground: only the inner circle (~61 % diameter) is always visible. */
const iconForeground = (size) => `
  <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">
    <g transform="translate(512 512) scale(0.8) translate(-512 -525)">${lantern()}</g>
  </svg>`;

/** Browser favicon: only the lantern, filling the whole square, transparent background. */
const favicon = (size) => `
  <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">
    <g transform="translate(512 512) scale(1.34) translate(-512 -525)">${lantern({ glow: false })}</g>
  </svg>`;

/** Splash screen 2732 × 2732: lantern, name and Japanese name, light or dark. */
const splash = (dark) => `
  <svg xmlns="http://www.w3.org/2000/svg" width="2732" height="2732" viewBox="0 0 2732 2732">
    <rect width="2732" height="2732" fill="${dark ? C.night : C.paper}"/>
    <g transform="translate(1366 1180) scale(0.9) translate(-512 -520)">${lantern()}</g>
    <text x="1366" y="1830" text-anchor="middle" font-family="Shippori Mincho" font-weight="600" font-size="150"
      fill="${dark ? C.paper : C.ink}">Omoide Yokocho</text>
    <text x="1366" y="1990" text-anchor="middle" font-family="Shippori Mincho" font-weight="600" font-size="100"
      fill="${dark ? C.redLight : C.red}">思い出横丁</text>
  </svg>`;

const outputs = [
  { file: 'resources/icon-only.png', size: 1024, svg: iconOnly(1024) },
  { file: 'resources/icon-foreground.png', size: 1024, svg: iconForeground(1024), transparent: true },
  { file: 'resources/icon-background.png', size: 1024, svg: iconBackground(1024) },
  { file: 'resources/splash.png', size: 2732, svg: splash(false) },
  { file: 'resources/splash-dark.png', size: 2732, svg: splash(true) },
  { file: 'src/assets/icon/favicon.png', size: 64, svg: favicon(64), transparent: true },
  // PWA icons (public/manifest.webmanifest)
  ...[72, 96, 128, 144, 152, 192, 384, 512].map((size) => ({
    file: `public/icons/icon-${size}x${size}.png`,
    size,
    svg: iconOnly(size),
  })),
];

const fontCss = pathToFileURL(resolve('node_modules/@fontsource/shippori-mincho/600.css')).href;
mkdirSync('resources', { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const { file, size, svg, transparent } of outputs) {
    await page.setViewportSize({ width: size, height: size });
    const html = join(tmpdir(), 'omoide-asset.html');
    writeFileSync(
      html,
      `<!doctype html><link rel="stylesheet" href="${fontCss}">
      <style>html,body{margin:0;background:transparent}svg{display:block}</style>${svg}`,
    );
    await page.goto(pathToFileURL(html).href);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: file, omitBackground: !!transparent });
    console.log(`✔ ${file} (${size}px)`);
  }
} finally {
  await browser.close();
}
