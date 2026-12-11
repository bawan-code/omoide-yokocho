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
 * Japanese paper lantern (chōchin) with a compass needle, drawn in a 1024 × 1024 box.
 * Same drawing as the lantern in the compass (src/app/components/compass/).
 * Body: centre 512/520, half width 236, from y 282 to 758. The whole lantern spans y 150–908 (centre y ≈ 525).
 */
const LANTERN_BODY =
  'M394 282 C300 300 276 400 276 520 C276 640 300 740 394 758 Q512 770 630 758 ' +
  'C724 740 748 640 748 520 C748 400 724 300 630 282 Q512 270 394 282 Z';

function lantern({ glow = true } = {}) {
  // Bamboo hoops (front half of a flat ellipse) and faint paper seams
  const ribs = [-195, -130, -65, 0, 65, 130, 195]
    .map((dy) => {
      const half = 240 * Math.sqrt(Math.max(0, 1 - (dy / 265) ** 2));
      const y = 520 + dy;
      return `<path d="M${512 - half} ${y} A${half} ${half * 0.12} 0 0 0 ${512 + half} ${y}" fill="none" stroke="#7d2215" stroke-width="6" stroke-opacity="0.4"/>`;
    })
    .join('');
  const seams = [-0.62, -0.22, 0.22, 0.62]
    .map(
      (k) =>
        `<path d="M512 276 Q${512 + 2 * k * 236} 520 512 764" fill="none" stroke="#7d2215" stroke-width="3" stroke-opacity="0.18"/>`,
    )
    .join('');
  const cap = (y) => `
    <rect x="378" y="${y}" width="268" height="42" rx="12" fill="url(#lacquer)"/>
    <rect x="394" y="${y + 6}" width="236" height="5" rx="2.5" fill="#fff4e0" opacity="0.18"/>`;
  return `
    <defs>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="${C.amberLight}" stop-opacity="0.55"/>
        <stop offset="1" stop-color="${C.amber}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="paperLight" cx="50%" cy="54%" r="58%">
        <stop offset="0" stop-color="#ffb070"/>
        <stop offset="0.35" stop-color="#f06a45"/>
        <stop offset="0.75" stop-color="#cc3d29"/>
        <stop offset="1" stop-color="#8f2618"/>
      </radialGradient>
      <radialGradient id="sheen" cx="34%" cy="30%" r="40%">
        <stop offset="0" stop-color="#fff4e0" stop-opacity="0.45"/>
        <stop offset="1" stop-color="#fff4e0" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="lacquer" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4a4560"/>
        <stop offset="0.35" stop-color="#1e1b2e"/>
        <stop offset="1" stop-color="#0e0c16"/>
      </linearGradient>
      <clipPath id="body"><path d="${LANTERN_BODY}"/></clipPath>
    </defs>
    ${glow ? '<circle cx="512" cy="520" r="420" fill="url(#glow)"/>' : ''}
    <g fill="none" stroke="#b8862f" stroke-linecap="round">
      <line x1="512" y1="150" x2="512" y2="178" stroke-width="10"/>
      <circle cx="512" cy="202" r="22" stroke-width="11"/>
      <line x1="512" y1="224" x2="512" y2="252" stroke-width="10"/>
    </g>
    <path d="${LANTERN_BODY}" fill="url(#paperLight)"/>
    <g clip-path="url(#body)">
      ${seams}
      ${ribs}
      <path d="${LANTERN_BODY}" fill="url(#sheen)"/>
    </g>
    ${cap(250)}
    ${cap(748)}
    <line x1="512" y1="790" x2="512" y2="812" stroke="${C.red}" stroke-width="8" stroke-linecap="round"/>
    <circle cx="512" cy="824" r="15" fill="${C.amber}" stroke="#9a5b0e" stroke-width="3"/>
    <path d="M500 838 L490 902 M507 840 L503 906 M512 840 L512 908 M517 840 L521 906 M524 838 L534 902" fill="none" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/>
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
    <g transform="translate(512 512) scale(1.3) translate(-512 -529)">${lantern({ glow: false })}</g>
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
