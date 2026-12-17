import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT, 'profile', 'config.json');
const DATA_PATH = path.join(ROOT, 'profile', 'data', 'github.json');
const CARDS_DIR = path.join(ROOT, 'profile', 'cards');
const README_PATH = path.join(ROOT, 'README.md');

const FONT_REGULAR_PATH = path.join(
  ROOT,
  'node_modules',
  '@fontsource',
  'jetbrains-mono',
  'files',
  'jetbrains-mono-latin-400-normal.woff2'
);
const FONT_BOLD_PATH = path.join(
  ROOT,
  'node_modules',
  '@fontsource',
  'jetbrains-mono',
  'files',
  'jetbrains-mono-latin-700-normal.woff2'
);

// 5x7 pixel font for header short name (A-Z, 0-9, -, _, space)
const PIXEL_FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  0: ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['01110', '10000', '11110', '10001', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '.': ['00', '00', '00', '00', '00', '11', '11'],
  ' ': ['000', '000', '000', '000', '000', '000', '000'],
};

// Custom line/glyph fallback icons (24x24 viewBox) when not in simple-icons
const CUSTOM_ICONS = {
  globe: {
    stroke: true,
    markup: `<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19"/><path d="M12 2.5a14.5 14.5 0 0 1 0 19"/><path d="M12 2.5a14.5 14.5 0 0 0 0 19"/>`,
  },
  linkedin: {
    stroke: false,
    markup: `<path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z"/>`,
  },
  mail: {
    stroke: true,
    markup: `<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="M3.5 6l8.5 6.5L20.5 6"/>`,
  },
  repo: {
    stroke: true,
    markup: `<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>`,
  },
  code: {
    stroke: true,
    markup: `<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>`,
  },
};

const LANG_COLORS = {
  TypeScript: '#3178C6',
  JavaScript: '#F1E05A',
  PHP: '#4F5D95',
  Python: '#3572A5',
  HTML: '#E34C26',
  CSS: '#563D7C',
  Shell: '#89E051',
};

// Build slug -> simple-icons lookup once
const ICON_BY_SLUG = new Map();
for (const key of Object.keys(simpleIcons)) {
  const icon = simpleIcons[key];
  if (icon && typeof icon === 'object' && icon.slug && icon.path) {
    ICON_BY_SLUG.set(icon.slug, icon.path);
  }
}

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function shortHash(text) {
  return crypto.createHash('sha1').update(text).digest('hex').slice(0, 7);
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function formatNum(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

function formatDateShort(iso) {
  if (!iso) return '—';
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function wrapText(text, maxChars) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if ((current + ' ' + word).length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function renderIconSvg(slug, x, y, size, color) {
  const siPath = ICON_BY_SLUG.get(slug);
  if (siPath) {
    const scale = (size / 24).toFixed(4);
    return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${color}"><path d="${siPath}"/></g>`;
  }
  const custom = CUSTOM_ICONS[slug] || CUSTOM_ICONS.code;
  const scale = (size / 24).toFixed(4);
  if (custom.stroke) {
    return `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${custom.markup}</g>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${color}">${custom.markup}</g>`;
}

async function buildFontFaceCss(text, regularBuf, boldBuf) {
  const uniqueChars = [...new Set((text + ' 0123456789').split(''))].join('');
  const [subReg, subBold] = await Promise.all([
    subsetFont(regularBuf, uniqueChars, { targetFormat: 'woff2' }),
    subsetFont(boldBuf, uniqueChars, { targetFormat: 'woff2' }),
  ]);
  return [
    `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:400;src:url(data:font/woff2;base64,${subReg.toString('base64')}) format('woff2');}`,
    `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:700;src:url(data:font/woff2;base64,${subBold.toString('base64')}) format('woff2');}`,
  ].join('');
}

function buildSampleData(username) {
  const rand = seededRand(20260417);
  const weeks = [];
  const totalWeeks = 52;
  const end = new Date('2026-12-17T00:00:00Z');
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (totalWeeks * 7 - 1));

  // Create a realistic calendar with a 19-day longest streak and 6-day current streak
  const streakStartIdx = 220;
  const streakLen = 19;
  const flatDays = [];
  for (let i = 0; i < totalWeeks * 7; i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const iso = d.toISOString().slice(0, 10);
    let level = 0;
    let count = 0;
    if (i >= streakStartIdx && i < streakStartIdx + streakLen) {
      level = 2 + Math.floor(rand() * 3);
      count = level * 3 + Math.floor(rand() * 3);
    } else if (i >= totalWeeks * 7 - 6) {
      level = 1 + Math.floor(rand() * 3);
      count = level * 2 + 1;
    } else {
      const r = rand();
      if (r > 0.56) {
        level = r > 0.92 ? 4 : r > 0.82 ? 3 : r > 0.7 ? 2 : 1;
        count = level * 2 + Math.floor(rand() * 3);
      }
    }
    flatDays.push({ date: iso, count, level });
  }

  for (let w = 0; w < totalWeeks; w++) {
    weeks.push(flatDays.slice(w * 7, w * 7 + 7));
  }

  const longestDates = flatDays.slice(streakStartIdx, streakStartIdx + streakLen).map((d) => d.date);
  const currentDates = flatDays.slice(totalWeeks * 7 - 6).map((d) => d.date);
  const totalContributions = flatDays.reduce((sum, d) => sum + d.count, 0);

  return {
    isSample: true,
    username,
    stats: {
      commits: 412,
      prs: 28,
      issues: 19,
      stars: 24,
      repos: 31,
      followers: 18,
    },
    languages: [
      { name: 'TypeScript', percent: 42, color: '#3178C6' },
      { name: 'JavaScript', percent: 26, color: '#F1E05A' },
      { name: 'PHP', percent: 14, color: '#4F5D95' },
      { name: 'Python', percent: 10, color: '#3572A5' },
      { name: 'CSS / HTML', percent: 8, color: '#563D7C' },
    ],
    calendar: {
      totalContributions,
      weeks,
    },
    streaks: {
      longest: {
        length: streakLen,
        startDate: longestDates[0],
        endDate: longestDates[longestDates.length - 1],
        dates: longestDates,
      },
      current: {
        length: currentDates.length,
        startDate: currentDates[0],
        endDate: currentDates[currentDates.length - 1],
      },
    },
  };
}

/**
 * Reads profile/avatar.jpg and converts it into a 40x40 grid of shade indices:
 * 0 = empty background square
 * 1..6 = foreground tones (1 = lightest skin/highlight, 6 = darkest hair/shadow)
 */
async function processAvatarGrid(avatarConfig) {
  const size = 40;
  const imgPath = path.join(ROOT, avatarConfig.path);
  const base = sharp(imgPath).rotate();
  const meta = await base.metadata();
  const w = meta.width || 1000;
  const h = meta.height || 1000;

  const crop = avatarConfig.crop || { top: 0.04, left: 0.14, width: 0.72, height: 0.72 };
  const extractLeft = Math.max(0, Math.round(w * crop.left));
  const extractTop = Math.max(0, Math.round(h * crop.top));
  const extractWidth = Math.min(w - extractLeft, Math.round(w * crop.width));
  const extractHeight = Math.min(h - extractTop, Math.round(h * crop.height));

  const { data, info } = await sharp(imgPath)
    .rotate()
    .extract({
      left: extractLeft,
      top: extractTop,
      width: extractWidth,
      height: extractHeight,
    })
    .resize(size, size, { fit: 'cover', position: 'north' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const ch = info.channels;
  const getRgb = (x, y) => {
    const idx = (y * size + x) * ch;
    return [data[idx], data[idx + 1], data[idx + 2]];
  };

  // Sample border pixels (top row + left/right top halves) to find plain background color
  const borderSamples = [];
  for (let x = 0; x < size; x++) {
    borderSamples.push(getRgb(x, 0));
  }
  for (let y = 1; y < Math.floor(size * 0.65); y++) {
    borderSamples.push(getRgb(0, y), getRgb(size - 1, y));
  }
  const bgAvg = borderSamples
    .reduce((acc, rgb) => [acc[0] + rgb[0], acc[1] + rgb[1], acc[2] + rgb[2]], [0, 0, 0])
    .map((v) => v / borderSamples.length);

  const colorDist = (rgb) =>
    Math.hypot(rgb[0] - bgAvg[0], rgb[1] - bgAvg[1], rgb[2] - bgAvg[2]);

  // Flood-fill from outer edges to mark uniform background
  const isBg = new Uint8Array(size * size);
  const queue = [];
  const bgDistThreshold = avatarConfig.bgDistThreshold ?? 34;

  const trySeed = (x, y) => {
    const id = y * size + x;
    if (isBg[id]) return;
    if (colorDist(getRgb(x, y)) <= bgDistThreshold) {
      isBg[id] = 1;
      queue.push([x, y]);
    }
  };

  for (let x = 0; x < size; x++) {
    trySeed(x, 0);
    trySeed(x, size - 1);
  }
  for (let y = 0; y < size; y++) {
    trySeed(0, y);
    trySeed(size - 1, y);
  }

  while (queue.length > 0) {
    const [cx, cy] = queue.shift();
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || nx >= size || ny < 0 || ny >= size) continue;
      const nid = ny * size + nx;
      if (isBg[nid]) continue;
      if (colorDist(getRgb(nx, ny)) <= bgDistThreshold) {
        isBg[nid] = 1;
        queue.push([nx, ny]);
      }
    }
  }

  // Compute perceptual luminance for foreground pixels
  const lums = [];
  const lumGrid = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const id = y * size + x;
      const [r, g, b] = getRgb(x, y);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      lumGrid[id] = lum;
      if (!isBg[id]) lums.push(lum);
    }
  }

  lums.sort((a, b) => a - b);
  const minLum = lums[Math.floor(lums.length * 0.04)] ?? 20;
  const maxLum = lums[Math.floor(lums.length * 0.96)] ?? 220;
  const span = Math.max(1, maxLum - minLum);
  const gamma = avatarConfig.gamma ?? 1.05;

  // Return 40x40 array of 0 (bg) or 1..6 (lightest..darkest)
  const grid = [];
  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) {
      const id = y * size + x;
      if (isBg[id]) {
        row.push(0);
      } else {
        const norm = Math.max(0, Math.min(1, (lumGrid[id] - minLum) / span));
        const adjusted = Math.pow(norm, gamma);
        // 1 = brightest highlight, 6 = darkest shadow
        const level = Math.max(1, Math.min(6, 6 - Math.floor(adjusted * 5.999)));
        row.push(level);
      }
    }
    grid.push(row);
  }
  return grid;
}

function wrapSvg({ width, height, title, css, body, theme }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
  <style>
    ${css}
    text { font-family: 'JetBrains Mono', monospace; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
      }
    }
  </style>
  <rect x="0.75" y="0.75" width="${width - 1.5}" height="${height - 1.5}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/>
  ${body}
</svg>
`;
}

function sampleBadge(x, y, theme) {
  return `<g transform="translate(${x} ${y})">
    <rect x="0" y="0" width="96" height="22" rx="6" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    <text x="48" y="14.5" text-anchor="middle" font-size="10.5" fill="${theme.secondary}">Sample data</text>
  </g>`;
}

// ============================================================================
// 1. HEADER CARD (1280 x 320 full-width, or 1280 x 420 with avatar)
// ============================================================================
async function renderHeaderCard(config, theme, mode, avatarGrid, fonts) {
  const hasAvatar = Boolean(avatarGrid);
  const width = 1280;
  const height = hasAvatar ? 420 : 320;
  const name = config.shortName.toUpperCase().slice(0, hasAvatar ? 8 : 18);
  const role = config.role;
  const location = config.location;
  const handle = `@${config.username}`;

  const textUsed = `${name}${role}${location}${handle}profile · status: active`;
  const fontCss = await buildFontFaceCss(textUsed, fonts.regular, fonts.bold);

  let portraitSection = '';
  if (hasAvatar) {
    const pSize = 40;
    const cell = 7;
    const gap = 1.5;
    const step = cell + gap;
    const gridPx = pSize * step - gap;
    const pOriginX = 42;
    const pOriginY = Math.round((height - gridPx) / 2);

    const mapPortraitShade = (lvl) => {
      if (lvl === 0) return theme.portrait[0];
      if (mode === 'light') return theme.portrait[lvl];
      return theme.portrait[7 - lvl];
    };

    let portraitRects = '';
    for (let y = 0; y < pSize; y++) {
      for (let x = 0; x < pSize; x++) {
        const lvl = avatarGrid[y][x];
        const fill = mapPortraitShade(lvl);
        const rx = (pOriginX + x * step).toFixed(1);
        const ry = (pOriginY + y * step).toFixed(1);
        if (lvl === 0) {
          portraitRects += `<rect x="${rx}" y="${ry}" width="${cell}" height="${cell}" rx="1.6" fill="${fill}" opacity="0.55"/>`;
        } else {
          const wave = ((x + y) / (pSize * 2)).toFixed(3);
          const delay = (Number(wave) * 1.6).toFixed(2);
          portraitRects += `<rect class="p-sq" style="animation-delay:${delay}s" x="${rx}" y="${ry}" width="${cell}" height="${cell}" rx="1.6" fill="${fill}"/>`;
        }
      }
    }
    portraitSection = `<rect x="28" y="28" width="366" height="364" rx="12" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/><g>${portraitRects}</g>`;
  }

  // Pixel font name on contribution square grid (supports variable glyph widths)
  const letters = name.split('').map((ch) => PIXEL_FONT[ch] || PIXEL_FONT[' ']);
  const textCols =
    letters.reduce((sum, g) => sum + g[0].length, 0) + Math.max(0, letters.length - 1);
  const gridCols = hasAvatar ? Math.max(35, textCols + 6) : textCols + 6;
  const gridRows = 11;
  const padLeft = Math.floor((gridCols - textCols) / 2);
  const padTop = Math.floor((gridRows - 7) / 2);

  const nameMask = Array.from({ length: gridRows }, () => Array(gridCols).fill(false));
  let cursorCol = padLeft;
  letters.forEach((glyph) => {
    const gw = glyph[0].length;
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < gw; c++) {
        if (glyph[r][c] === '1') {
          nameMask[padTop + r][cursorCol + c] = true;
        }
      }
    }
    cursorCol += gw + 1;
  });

  const availW = hasAvatar ? width - 434 - 42 : width - 72;
  const nStep = hasAvatar ? 22.5 : Math.min(22.5, availW / gridCols);
  const nGap = hasAvatar ? 4.5 : Math.max(2.6, Number((nStep * 0.22).toFixed(2)));
  const nCell = Number((nStep - nGap).toFixed(2));
  const nRadius = Math.max(2.5, Number((nCell * 0.22).toFixed(2)));
  const totalGridW = gridCols * nStep - nGap;
  const totalGridH = gridRows * nStep - nGap;
  const nOriginX = hasAvatar ? 434 : Number(((width - totalGridW) / 2).toFixed(1));
  const nOriginY = hasAvatar ? 58 : 42;
  const rand = seededRand(90210);

  let nameGridRects = '';
  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      const x = (nOriginX + c * nStep).toFixed(1);
      const y = (nOriginY + r * nStep).toFixed(1);
      const isLetter = nameMask[r][c];
      const bgLvl = rand() > 0.62 ? (rand() > 0.88 ? 2 : 1) : 0;
      const baseFill = theme.squares[bgLvl];

      if (isLetter) {
        const colRatio = c / gridCols;
        const delay = (0.35 + colRatio * 1.35).toFixed(2);
        const sweepDelay = (2.1 + colRatio * 0.9).toFixed(2);
        nameGridRects += `<rect x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="${nRadius}" fill="${baseFill}"/>`;
        nameGridRects += `<rect class="n-lit" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="${nRadius}" fill="${theme.squares[4]}"/>`;
        nameGridRects += `<rect class="n-sweep" style="animation-delay:${sweepDelay}s" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="${nRadius}" fill="${theme.accentBright}"/>`;
      } else {
        const bgDelay = ((c * 0.015 + r * 0.04)).toFixed(2);
        nameGridRects += `<rect class="n-bg" style="animation-delay:${bgDelay}s" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="${nRadius}" fill="${baseFill}"/>`;
      }
    }
  }

  const css = `
    ${fontCss}
    @keyframes portraitPop {
      0%, 4% { opacity: 0; transform: scale(0.4); }
      14%, 82% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0; transform: scale(0.4); }
    }
    @keyframes nameLit {
      0%, 8% { opacity: 0; transform: scale(0.5); }
      18%, 82% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0; transform: scale(0.5); }
    }
    @keyframes nameSweep {
      0%, 10% { opacity: 0; }
      15% { opacity: 0.95; }
      26%, 100% { opacity: 0; }
    }
    @keyframes bgPulse {
      0%, 6% { opacity: 0.35; }
      16%, 82% { opacity: 0.85; }
      92%, 100% { opacity: 0.35; }
    }
    @keyframes fadeMeta {
      0%, 10% { opacity: 0; transform: translateY(6px); }
      22%, 82% { opacity: 1; transform: translateY(0); }
      92%, 100% { opacity: 0; transform: translateY(4px); }
    }
    .p-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: portraitPop 13s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
    .n-lit {
      transform-box: fill-box;
      transform-origin: center;
      animation: nameLit 13s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
    .n-sweep {
      opacity: 0;
      animation: nameSweep 13s ease-in-out infinite;
    }
    .n-bg {
      animation: bgPulse 13s ease-in-out infinite;
    }
    .meta-row {
      animation: fadeMeta 13s ease-out infinite;
    }
  `;

  const roleY = hasAvatar ? 338 : Math.round(nOriginY + totalGridH + 52);
  const locY = roleY + 36;
  const metaSection = hasAvatar
    ? `<g class="meta-row">
        <text x="434" y="${roleY}" font-size="22" font-weight="700" fill="${theme.text}">${escapeXml(role)}</text>
        <circle cx="441" cy="${locY - 5}" r="4.5" fill="${theme.accent}"/>
        <text x="456" y="${locY}" font-size="15.5" fill="${theme.secondary}">${escapeXml(location)}  ·  ${escapeXml(handle)}</text>
      </g>`
    : `<g class="meta-row">
        <text x="${width / 2}" y="${roleY}" text-anchor="middle" font-size="23" font-weight="700" fill="${theme.text}">${escapeXml(role)}</text>
        <text x="${width / 2}" y="${locY}" text-anchor="middle" font-size="15.5" fill="${theme.secondary}">${escapeXml(location)}  ·  ${escapeXml(handle)}</text>
      </g>`;

  const body = `
    ${portraitSection}
    <g>${nameGridRects}</g>
    ${metaSection}
  `;

  return wrapSvg({
    width,
    height,
    title: `${name} — ${role} (${location})`,
    css,
    body,
    theme,
  });
}

// ============================================================================
// 2. ABOUT CARD (1280 x 280) — git log --graph
// ============================================================================
async function renderAboutCard(config, theme, fonts) {
  const width = 1280;
  const height = 280;
  const commits = config.about.map((item, idx) => ({
    ...item,
    hash: shortHash(`${item.date}:${item.message}`),
    isHead: idx === 0,
  }));

  const headerCmd = '$ git log --graph --oneline -n 4';
  const textUsed =
    headerCmd +
    'about(HEAD -> main)' +
    commits.map((c) => `${c.hash}${c.message}${c.date}`).join('');
  const fontCss = await buildFontFaceCss(textUsed, fonts.regular, fonts.bold);

  const startY = 92;
  const rowGap = 46;
  const branchX = 56;
  const lineEndY = startY + (commits.length - 1) * rowGap;
  const lineLen = lineEndY - startY;

  let rowsMarkup = '';
  commits.forEach((c, idx) => {
    const y = startY + idx * rowGap;
    const delay = (0.35 + idx * 0.45).toFixed(2);
    const headBadge = c.isHead
      ? `<rect x="180" y="${y - 16}" width="132" height="22" rx="6" fill="${theme.surface}" stroke="${theme.accent}" stroke-width="1"/>
         <text x="246" y="${y - 1}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${theme.accent}">HEAD -&gt; main</text>`
      : '';
    const msgX = c.isHead ? 328 : 180;

    rowsMarkup += `
      <g class="commit-row" style="animation-delay:${delay}s">
        <rect x="${branchX - 6}" y="${y - 11}" width="12" height="12" rx="3" fill="${c.isHead ? theme.squares[4] : theme.squares[3]}" stroke="${theme.card}" stroke-width="2"/>
        <text x="84" y="${y}" font-size="15" font-weight="700" fill="${theme.accent}">${c.hash}</text>
        ${headBadge}
        <text x="${msgX}" y="${y}" font-size="15.5" fill="${theme.text}">${escapeXml(c.message)}</text>
        <text x="${width - 42}" y="${y}" text-anchor="end" font-size="13.5" fill="${theme.secondary}">${escapeXml(c.date)}</text>
      </g>
    `;
  });

  const css = `
    ${fontCss}
    @keyframes drawBranch {
      0%, 4% { stroke-dashoffset: ${lineLen}; opacity: 0.2; }
      24%, 82% { stroke-dashoffset: 0; opacity: 1; }
      92%, 100% { stroke-dashoffset: ${lineLen}; opacity: 0.2; }
    }
    @keyframes commitIn {
      0%, 5% { opacity: 0; transform: translateX(-10px); }
      16%, 82% { opacity: 1; transform: translateX(0); }
      92%, 100% { opacity: 0; transform: translateX(-6px); }
    }
    .branch-line {
      stroke-dasharray: ${lineLen};
      stroke-dashoffset: 0;
      animation: drawBranch 12s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
    .commit-row {
      animation: commitIn 12s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
  `;

  const body = `
    <text x="36" y="42" font-size="13" font-weight="700" fill="${theme.secondary}">${escapeXml(headerCmd)}</text>
    <text x="${width - 36}" y="42" text-anchor="end" font-size="12.5" fill="${theme.secondary}">about</text>
    <line x1="36" y1="56" x2="${width - 36}" y2="56" stroke="${theme.border}" stroke-width="1"/>
    <line class="branch-line" x1="${branchX}" y1="${startY - 5}" x2="${branchX}" y2="${lineEndY - 5}" stroke="${theme.squares[2]}" stroke-width="2.5" stroke-linecap="round"/>
    ${rowsMarkup}
  `;

  return wrapSvg({
    width,
    height,
    title: `About ${config.shortName} — git log`,
    css,
    body,
    theme,
  });
}

// ============================================================================
// 3. STACK CARD (1280 x 290) — 8 tiles per row (2 rows)
// ============================================================================
async function renderStackCard(config, theme, fonts) {
  const width = 1280;
  const height = 290;
  const items = config.stack.slice(0, 16);
  const headerCmd = `$ ls ~/stack | wc -l`;
  const textUsed = headerCmd + String(items.length) + 'stack' + items.map((i) => i.name).join('');
  const fontCss = await buildFontFaceCss(textUsed, fonts.regular, fonts.bold);

  const cols = 8;
  const padX = 36;
  const startY = 74;
  const gapX = 12;
  const gapY = 12;
  const tileW = Math.floor((width - padX * 2 - gapX * (cols - 1)) / cols); // 140
  const tileH = 90;

  let tilesMarkup = '';
  items.forEach((item, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = padX + col * (tileW + gapX);
    const y = startY + row * (tileH + gapY);
    const delay = (0.12 + idx * 0.07).toFixed(2);
    const iconSize = 30;
    const iconX = x + Math.round((tileW - iconSize) / 2);
    const iconY = y + 18;

    tilesMarkup += `
      <g class="stack-tile" style="animation-delay:${delay}s">
        <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="10" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1.2"/>
        <rect x="${x + 8}" y="${y + 8}" width="6" height="6" rx="1.5" fill="${theme.squares[3]}"/>
        ${renderIconSvg(item.icon, iconX, iconY, iconSize, theme.accent)}
        <text x="${x + tileW / 2}" y="${y + 72}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${theme.text}">${escapeXml(item.name)}</text>
      </g>
    `;
  });

  const css = `
    ${fontCss}
    @keyframes tileFlip {
      0%, 4% { opacity: 0; transform: scaleX(0.15) scaleY(0.85); }
      14%, 82% { opacity: 1; transform: scaleX(1) scaleY(1); }
      92%, 100% { opacity: 0; transform: scaleX(0.15) scaleY(0.85); }
    }
    .stack-tile {
      transform-box: fill-box;
      transform-origin: center;
      animation: tileFlip 12s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
  `;

  const body = `
    <text x="36" y="42" font-size="13" font-weight="700" fill="${theme.secondary}">${escapeXml(headerCmd)}</text>
    <rect x="206" y="26" width="34" height="22" rx="6" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    <text x="223" y="41" text-anchor="middle" font-size="12" font-weight="700" fill="${theme.accent}">${items.length}</text>
    <text x="${width - 36}" y="42" text-anchor="end" font-size="12.5" fill="${theme.secondary}">stack</text>
    <line x1="36" y1="56" x2="${width - 36}" y2="56" stroke="${theme.border}" stroke-width="1"/>
    ${tilesMarkup}
  `;

  return wrapSvg({
    width,
    height,
    title: `Tech Stack (${items.length} tools)`,
    css,
    body,
    theme,
  });
}

// ============================================================================
// 4. STATS CARD (630 x 340) — half width, logarithmic block towers
// ============================================================================
async function renderStatsCard(data, theme, fonts) {
  const width = 630;
  const height = 340;
  const metrics = [
    { label: 'Commits', value: data.stats.commits },
    { label: 'PRs', value: data.stats.prs },
    { label: 'Issues', value: data.stats.issues },
    { label: 'Stars', value: data.stats.stars },
    { label: 'Repos', value: data.stats.repos },
  ];

  const textUsed =
    'stats · log scaleSample data' +
    metrics.map((m) => `${m.label}${formatNum(m.value)}`).join('');
  const fontCss = await buildFontFaceCss(textUsed, fonts.regular, fonts.bold);

  const maxBlocks = 9;
  const blockW = 54;
  const blockH = 16;
  const blockGap = 4;
  const baseY = 278;
  const colSpacing = 112;
  const startX = 64;

  let towersMarkup = '';
  metrics.forEach((m, colIdx) => {
    const cx = startX + colIdx * colSpacing;
    // Log10 scale so small values still show visibly
    const rawBlocks = m.value > 0 ? Math.round(Math.log10(m.value + 1) * 3.1) : 0;
    const blocks = Math.max(m.value > 0 ? 1 : 0, Math.min(maxBlocks, rawBlocks));

    // Faint ghost column slots
    for (let b = 0; b < maxBlocks; b++) {
      const by = baseY - (b + 1) * (blockH + blockGap);
      towersMarkup += `<rect x="${cx}" y="${by}" width="${blockW}" height="${blockH}" rx="4" fill="${theme.squares[0]}" opacity="0.45"/>`;
    }

    // Stacked blocks dropping in
    for (let b = 0; b < blocks; b++) {
      const by = baseY - (b + 1) * (blockH + blockGap);
      const shadeIdx = Math.min(4, Math.max(1, Math.ceil(((b + 1) / Math.max(1, blocks)) * 4)));
      const delay = (0.2 + colIdx * 0.22 + b * 0.09).toFixed(2);
      towersMarkup += `<rect class="stat-blk" style="animation-delay:${delay}s" x="${cx}" y="${by}" width="${blockW}" height="${blockH}" rx="4" fill="${theme.squares[shadeIdx]}"/>`;
    }

    const numY = baseY - blocks * (blockH + blockGap) - 10;
    const numDelay = (0.35 + colIdx * 0.22 + blocks * 0.09).toFixed(2);
    towersMarkup += `
      <text class="stat-num" style="animation-delay:${numDelay}s" x="${cx + blockW / 2}" y="${numY}" text-anchor="middle" font-size="16" font-weight="700" fill="${theme.text}">${formatNum(m.value)}</text>
      <text x="${cx + blockW / 2}" y="306" text-anchor="middle" font-size="13" fill="${theme.secondary}">${escapeXml(m.label)}</text>
    `;
  });

  const css = `
    ${fontCss}
    @keyframes blockDrop {
      0%, 4% { opacity: 0; transform: translateY(-28px); }
      14%, 82% { opacity: 1; transform: translateY(0); }
      92%, 100% { opacity: 0; transform: translateY(-16px); }
    }
    @keyframes numPop {
      0%, 6% { opacity: 0; transform: translateY(6px); }
      16%, 82% { opacity: 1; transform: translateY(0); }
      92%, 100% { opacity: 0; transform: translateY(4px); }
    }
    .stat-blk {
      animation: blockDrop 11s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
    .stat-num {
      animation: numPop 11s ease-out infinite;
    }
  `;

  const body = `
    <text x="32" y="40" font-size="13.5" font-weight="700" fill="${theme.secondary}">stats · log scale</text>
    ${data.isSample ? sampleBadge(width - 124, 24, theme) : ''}
    <line x1="32" y1="54" x2="${width - 32}" y2="54" stroke="${theme.border}" stroke-width="1"/>
    ${towersMarkup}
  `;

  return wrapSvg({
    width,
    height,
    title: `GitHub Stats — ${data.stats.commits} commits, ${data.stats.repos} repos`,
    css,
    body,
    theme,
  });
}

// ============================================================================
// 5. LANGUAGES CARD (630 x 340) — half width, 10x10 = 100 squares (1% each)
// ============================================================================
async function renderLanguagesCard(data, theme, mode, fonts) {
  const width = 630;
  const height = 340;

  // Pick top 5 languages and normalize to exactly 100 integer squares
  const rawLangs = (data.languages || []).slice(0, 5);
  const sumRaw = rawLangs.reduce((s, l) => s + l.percent, 0) || 1;
  const normalized = rawLangs.map((l) => ({
    name: l.name,
    exact: (l.percent / sumRaw) * 100,
    count: Math.floor((l.percent / sumRaw) * 100),
  }));
  let remainder = 100 - normalized.reduce((s, l) => s + l.count, 0);
  const byFrac = [...normalized].sort((a, b) => (b.exact - b.count) - (a.exact - a.count));
  for (let i = 0; i < remainder && byFrac.length > 0; i++) {
    byFrac[i % byFrac.length].count += 1;
  }

  // High-separation 5-shade blue/cyan palette for languages
  const langShades =
    mode === 'light'
      ? ['#0F3D91', '#2563EB', '#0EA5E9', '#7DD3FC', '#94A3B8']
      : ['#38BDF8', '#2563EB', '#1D5694', '#123456', '#64748B'];

  const cells = [];
  normalized.forEach((lang, idx) => {
    for (let k = 0; k < lang.count; k++) {
      cells.push(langShades[idx % langShades.length]);
    }
  });
  while (cells.length < 100) cells.push(theme.squares[0]);

  const textUsed =
    'languages · 1 sq = 1%Sample data' +
    normalized.map((l) => `${l.name}${l.count}%`).join('');
  const fontCss = await buildFontFaceCss(textUsed, fonts.regular, fonts.bold);

  const gOriginX = 36;
  const gOriginY = 78;
  const sq = 19;
  const gap = 4;
  const step = sq + gap;

  let gridMarkup = '';
  for (let i = 0; i < 100; i++) {
    const row = Math.floor(i / 10);
    const col = i % 10;
    const x = gOriginX + col * step;
    const y = gOriginY + row * step;
    const delay = (0.15 + i * 0.022).toFixed(2);
    gridMarkup += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="4" fill="${theme.squares[0]}" opacity="0.5"/>`;
    gridMarkup += `<rect class="lang-sq" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="4" fill="${cells[i]}"/>`;
  }

  let legendMarkup = '';
  const legX = 304;
  const legStartY = 98;
  const legGap = 42;
  normalized.forEach((lang, idx) => {
    const y = legStartY + idx * legGap;
    const delay = (0.4 + idx * 0.2).toFixed(2);
    legendMarkup += `
      <g class="lang-leg" style="animation-delay:${delay}s">
        <rect x="${legX}" y="${y - 12}" width="14" height="14" rx="3.5" fill="${langShades[idx % langShades.length]}"/>
        <text x="${legX + 24}" y="${y}" font-size="15" font-weight="700" fill="${theme.text}">${escapeXml(lang.name)}</text>
        <text x="${width - 36}" y="${y}" text-anchor="end" font-size="14.5" fill="${theme.secondary}">${lang.count}%</text>
        <line x1="${legX}" y1="${y + 13}" x2="${width - 36}" y2="${y + 13}" stroke="${theme.border}" stroke-width="1" opacity="0.55"/>
      </g>
    `;
  });

  const css = `
    ${fontCss}
    @keyframes sqFill {
      0%, 4% { opacity: 0; transform: scale(0.35); }
      14%, 82% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0; transform: scale(0.35); }
    }
    @keyframes legIn {
      0%, 6% { opacity: 0; transform: translateX(8px); }
      16%, 82% { opacity: 1; transform: translateX(0); }
      92%, 100% { opacity: 0; transform: translateX(6px); }
    }
    .lang-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: sqFill 11.5s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
    .lang-leg {
      animation: legIn 11.5s ease-out infinite;
    }
  `;

  const body = `
    <text x="32" y="40" font-size="13.5" font-weight="700" fill="${theme.secondary}">languages · 1 sq = 1%</text>
    ${data.isSample ? sampleBadge(width - 124, 24, theme) : ''}
    <line x1="32" y1="54" x2="${width - 32}" y2="54" stroke="${theme.border}" stroke-width="1"/>
    ${gridMarkup}
    ${legendMarkup}
  `;

  return wrapSvg({
    width,
    height,
    title: `Top Languages — ${normalized.map((l) => `${l.name} ${l.count}%`).join(', ')}`,
    css,
    body,
    theme,
  });
}

// ============================================================================
// 6. STREAK CARD (1280 x 260) — full year graph + longest streak spotlight
// ============================================================================
async function renderStreakCard(data, theme, fonts) {
  const width = 1280;
  const height = 260;
  const weeks = data.calendar.weeks.slice(-53);
  const longestDates = data.streaks.longest.dates || [];
  const longestIndexMap = new Map(longestDates.map((d, i) => [d, i]));

  const totalStr = String(data.calendar.totalContributions);
  const curStr = `${data.streaks.current.length}d`;
  const longStr = `${data.streaks.longest.length}d`;
  const curRange = data.streaks.current.startDate
    ? `${formatDateShort(data.streaks.current.startDate)} – ${formatDateShort(data.streaks.current.endDate)}`
    : 'No active streak';
  const longRange = data.streaks.longest.startDate
    ? `${formatDateShort(data.streaks.longest.startDate)} – ${formatDateShort(data.streaks.longest.endDate)}`
    : '—';

  const textUsed =
    'contributions & streakSample dataTotalCurrent StreakLongest Streakdays' +
    totalStr +
    curStr +
    longStr +
    curRange +
    longRange;
  const fontCss = await buildFontFaceCss(textUsed, fonts.regular, fonts.bold);

  const gOriginX = 36;
  const gOriginY = 82;
  const sq = 13;
  const gap = 3.5;
  const step = sq + gap;

  let calMarkup = '';
  weeks.forEach((week, wIdx) => {
    week.forEach((day, dIdx) => {
      const x = (gOriginX + wIdx * step).toFixed(1);
      const y = (gOriginY + dIdx * step).toFixed(1);
      const baseFill = theme.squares[Math.min(4, Math.max(0, day.level))];
      const streakPos = longestIndexMap.get(day.date);

      const baseDelay = (wIdx * 0.025).toFixed(2);
      calMarkup += `<rect class="cal-sq" style="animation-delay:${baseDelay}s" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2.8" fill="${baseFill}"/>`;

      if (streakPos !== undefined) {
        const sDelay = (1.5 + streakPos * 0.1).toFixed(2);
        calMarkup += `<rect class="streak-sq" style="animation-delay:${sDelay}s" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="2.8" fill="${theme.accentBright}" stroke="${theme.text}" stroke-width="0.9"/>`;
      }
    });
  });

  const panelX = 946;
  const panelW = width - panelX - 36;

  const css = `
    ${fontCss}
    @keyframes calIn {
      0%, 4% { opacity: 0; transform: scale(0.5); }
      14%, 82% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0; transform: scale(0.5); }
    }
    @keyframes streakLit {
      0%, 10% { opacity: 0; transform: scale(0.4); }
      20%, 82% { opacity: 1; transform: scale(1.06); }
      92%, 100% { opacity: 0; transform: scale(0.4); }
    }
    .cal-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: calIn 13.5s ease-out infinite;
    }
    .streak-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: streakLit 13.5s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
  `;

  const body = `
    <text x="36" y="42" font-size="13.5" font-weight="700" fill="${theme.secondary}">contributions &amp; streak</text>
    ${data.isSample ? sampleBadge(width - 132, 24, theme) : ''}
    <line x1="36" y1="56" x2="${width - 36}" y2="56" stroke="${theme.border}" stroke-width="1"/>
    <g>${calMarkup}</g>
    <g transform="translate(${panelX} 76)">
      <rect x="0" y="0" width="${panelW}" height="48" rx="10" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
      <text x="14" y="21" font-size="11" fill="${theme.secondary}">Total</text>
      <text x="14" y="39" font-size="17" font-weight="700" fill="${theme.text}">${totalStr}</text>

      <rect x="0" y="56" width="${panelW}" height="48" rx="10" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
      <text x="14" y="77" font-size="11" fill="${theme.secondary}">Current Streak</text>
      <text x="14" y="95" font-size="17" font-weight="700" fill="${theme.accent}">${curStr}</text>
      <text x="${panelW - 14}" y="94" text-anchor="end" font-size="10.5" fill="${theme.secondary}">${escapeXml(curRange)}</text>

      <rect x="0" y="112" width="${panelW}" height="48" rx="10" fill="${theme.surface}" stroke="${theme.accent}" stroke-width="1.2"/>
      <text x="14" y="133" font-size="11" fill="${theme.secondary}">Longest Streak</text>
      <text x="14" y="151" font-size="17" font-weight="700" fill="${theme.accentBright}">${longStr}</text>
      <text x="${panelW - 14}" y="150" text-anchor="end" font-size="10.5" fill="${theme.secondary}">${escapeXml(longRange)}</text>
    </g>
  `;

  return wrapSvg({
    width,
    height,
    title: `Contribution Streak — ${totalStr} total, ${longStr} longest streak`,
    css,
    body,
    theme,
  });
}

// ============================================================================
// 7. PROJECTS HEADING (1280 x 70) + 4 PROJECT CARDS (630 x 205)
// ============================================================================
async function renderProjectsHeadingCard(config, theme, fonts) {
  const width = 1280;
  const height = 70;
  const cmd = '$ ls ~/projects --featured';
  const countText = `${config.projects.length} repos`;
  const fontCss = await buildFontFaceCss(cmd + countText, fonts.regular, fonts.bold);

  let squares = '';
  for (let i = 0; i < 4; i++) {
    const delay = (0.15 + i * 0.14).toFixed(2);
    squares += `<rect class="ph-sq" style="animation-delay:${delay}s" x="${width - 180 + i * 16}" y="29" width="11" height="11" rx="2.5" fill="${theme.squares[i + 1]}"/>`;
  }

  const css = `
    ${fontCss}
    @keyframes phPop {
      0%, 5% { opacity: 0; transform: scale(0.4); }
      16%, 82% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0; transform: scale(0.4); }
    }
    .ph-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: phPop 10.5s ease-out infinite;
    }
  `;

  const body = `
    <text x="36" y="40" font-size="14" font-weight="700" fill="${theme.text}">${escapeXml(cmd)}</text>
    ${squares}
    <text x="${width - 36}" y="40" text-anchor="end" font-size="13" fill="${theme.secondary}">${escapeXml(countText)}</text>
  `;

  return wrapSvg({
    width,
    height,
    title: 'Featured Projects',
    css,
    body,
    theme,
  });
}

async function renderProjectCard(project, idx, theme, fonts) {
  const width = 630;
  const height = 205;
  const descLines = wrapText(project.description, 56).slice(0, 2);
  const langColor = LANG_COLORS[project.language] || theme.accent;
  const textUsed =
    project.name +
    descLines.join('') +
    project.language +
    project.tags.join('') +
    '->';
  const fontCss = await buildFontFaceCss(textUsed, fonts.regular, fonts.bold);

  // Decorative mini contribution squares in top-right corner
  let cornerSq = '';
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 2; r++) {
      const shade = ((c + r + idx) % 4) + 1;
      const delay = (0.2 + idx * 0.12 + (c + r) * 0.08).toFixed(2);
      cornerSq += `<rect class="pr-sq" style="animation-delay:${delay}s" x="${width - 96 + c * 15}" y="${24 + r * 15}" width="11" height="11" rx="2.5" fill="${theme.squares[shade]}"/>`;
    }
  }

  let tagsMarkup = '';
  let tagX = 164;
  for (const tag of project.tags.slice(0, 3)) {
    const tagW = Math.max(58, tag.length * 8.2 + 20);
    tagsMarkup += `
      <rect x="${tagX}" y="148" width="${tagW}" height="26" rx="7" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
      <text x="${tagX + tagW / 2}" y="165" text-anchor="middle" font-size="11.5" fill="${theme.secondary}">${escapeXml(tag)}</text>
    `;
    tagX += tagW + 8;
  }

  const css = `
    ${fontCss}
    @keyframes prSq {
      0%, 4% { opacity: 0; transform: scale(0.35); }
      15%, 82% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0; transform: scale(0.35); }
    }
    @keyframes prBody {
      0%, 5% { opacity: 0; transform: translateY(6px); }
      18%, 82% { opacity: 1; transform: translateY(0); }
      92%, 100% { opacity: 0; transform: translateY(4px); }
    }
    .pr-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: prSq 11s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
    .pr-body {
      animation: prBody 11s ease-out infinite;
    }
  `;

  const body = `
    ${cornerSq}
    <g class="pr-body" style="animation-delay:${(0.15 + idx * 0.15).toFixed(2)}s">
      ${renderIconSvg('repo', 32, 26, 22, theme.accent)}
      <text x="64" y="43" font-size="19" font-weight="700" fill="${theme.text}">${escapeXml(project.name)}</text>
      <text x="32" y="84" font-size="14" fill="${theme.secondary}">${escapeXml(descLines[0] || '')}</text>
      ${descLines[1] ? `<text x="32" y="106" font-size="14" fill="${theme.secondary}">${escapeXml(descLines[1])}</text>` : ''}
      <line x1="32" y1="132" x2="${width - 32}" y2="132" stroke="${theme.border}" stroke-width="1" opacity="0.7"/>
      <circle cx="40" cy="161" r="5.5" fill="${langColor}"/>
      <text x="54" y="166" font-size="13" font-weight="700" fill="${theme.text}">${escapeXml(project.language)}</text>
      ${tagsMarkup}
    </g>
  `;

  return wrapSvg({
    width,
    height,
    title: `Project: ${project.name} (${project.language}) — ${project.description}`,
    css,
    body,
    theme,
  });
}

// ============================================================================
// 8. LINK CARDS (300 x 92) — 4 individual clickable buttons
// ============================================================================
async function renderLinkCard(link, idx, theme, fonts) {
  const width = 300;
  const height = 92;
  const textUsed = link.label + link.handle;
  const fontCss = await buildFontFaceCss(textUsed, fonts.regular, fonts.bold);

  let accentSquares = '';
  for (let i = 0; i < 3; i++) {
    const delay = (0.2 + idx * 0.14 + i * 0.1).toFixed(2);
    accentSquares += `<rect class="lk-sq" style="animation-delay:${delay}s" x="${width - 24}" y="${22 + i * 16}" width="9" height="9" rx="2" fill="${theme.squares[i + 2]}"/>`;
  }

  const css = `
    ${fontCss}
    @keyframes lkPop {
      0%, 5% { opacity: 0; transform: scale(0.4); }
      16%, 82% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0; transform: scale(0.4); }
    }
    .lk-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: lkPop 10.5s ease-out infinite;
    }
  `;

  const body = `
    <rect x="18" y="20" width="52" height="52" rx="12" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1.2"/>
    ${renderIconSvg(link.icon, 31, 33, 26, theme.accent)}
    <text x="84" y="43" font-size="16" font-weight="700" fill="${theme.text}">${escapeXml(link.label)}</text>
    <text x="84" y="64" font-size="10.5" fill="${theme.secondary}">${escapeXml(link.handle)}</text>
    ${accentSquares}
  `;

  return wrapSvg({
    width,
    height,
    title: `${link.label} — ${link.handle}`,
    css,
    body,
    theme,
  });
}

// ============================================================================
// 9. FOOTER CARD (1280 x 112) — git push origin main + square progress bar
// ============================================================================
async function renderFooterCard(theme, fonts) {
  const width = 1280;
  const height = 112;
  const cmd = '$ git push origin main';
  const doneText = 'Everything up-to-date';
  const fontCss = await buildFontFaceCss(cmd + doneText, fonts.regular, fonts.bold);

  const count = 48;
  const startX = 36;
  const y = 66;
  const sq = 16;
  const gap = 4.2;
  const step = sq + gap;

  let barMarkup = '';
  for (let i = 0; i < count; i++) {
    const x = (startX + i * step).toFixed(1);
    const delay = (0.3 + i * 0.042).toFixed(2);
    const shade = i > count - 8 ? 4 : i > count * 0.55 ? 3 : i > count * 0.25 ? 2 : 1;
    barMarkup += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="3.5" fill="${theme.squares[0]}" opacity="0.55"/>`;
    barMarkup += `<rect class="ft-sq" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${sq}" height="${sq}" rx="3.5" fill="${theme.squares[shade]}"/>`;
  }

  const css = `
    ${fontCss}
    @keyframes ftSq {
      0%, 4% { opacity: 0; transform: scale(0.35); }
      14%, 82% { opacity: 1; transform: scale(1); }
      92%, 100% { opacity: 0; transform: scale(0.35); }
    }
    @keyframes ftDone {
      0%, 22% { opacity: 0; transform: translateX(8px); }
      30%, 82% { opacity: 1; transform: translateX(0); }
      92%, 100% { opacity: 0; transform: translateX(4px); }
    }
    .ft-sq {
      transform-box: fill-box;
      transform-origin: center;
      animation: ftSq 11.5s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
    .ft-done {
      animation: ftDone 11.5s ease-out infinite;
    }
  `;

  const body = `
    <text x="36" y="42" font-size="14.5" font-weight="700" fill="${theme.text}">${escapeXml(cmd)}</text>
    <text class="ft-done" x="${width - 36}" y="42" text-anchor="end" font-size="14" font-weight="700" fill="${theme.accent}">${escapeXml(doneText)}</text>
    ${barMarkup}
  `;

  return wrapSvg({
    width,
    height,
    title: 'git push origin main — Everything up-to-date',
    css,
    body,
    theme,
  });
}

// ============================================================================
// README.md GENERATOR
// ============================================================================
function pictureTag(cardName, alt, widthAttr) {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/${cardName}-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./profile/cards/${cardName}-light.svg" />
  <img alt="${escapeXml(alt)}" src="./profile/cards/${cardName}-dark.svg" width="${widthAttr}" />
</picture>`;
}

function linkedPictureTag(cardName, alt, widthAttr, href) {
  return `<a href="${escapeXml(href)}">
${pictureTag(cardName, alt, widthAttr)}
</a>`;
}

function buildReadme(config) {
  const p = config.projects;
  const l = config.links;

  return `<p align="center">
${pictureTag('header', `${config.shortName} — ${config.role} (${config.location})`, '100%')}
</p>

<p align="center">
${pictureTag('about', `About ${config.shortName} — git log`, '100%')}
</p>

<p align="center">
${pictureTag('stack', `Tech Stack — ${config.stack.map((s) => s.name).join(', ')}`, '100%')}
</p>

<p align="center">
${pictureTag('stats', `GitHub Stats for ${config.username}`, '49%')}
${pictureTag('languages', `Top Languages for ${config.username}`, '49%')}
</p>

<p align="center">
${pictureTag('streak', `Contribution Graph and Streak for ${config.username}`, '100%')}
</p>

<p align="center">
${pictureTag('projects-heading', 'Featured Projects', '100%')}
</p>

<p align="center">
${linkedPictureTag('project-1', `${p[0].name} — ${p[0].description}`, '49%', p[0].url)}
${linkedPictureTag('project-2', `${p[1].name} — ${p[1].description}`, '49%', p[1].url)}
</p>

<p align="center">
${linkedPictureTag('project-3', `${p[2].name} — ${p[2].description}`, '49%', p[2].url)}
${linkedPictureTag('project-4', `${p[3].name} — ${p[3].description}`, '49%', p[3].url)}
</p>

<p align="center">
${linkedPictureTag('link-1', `${l[0].label} — ${l[0].handle}`, '23%', l[0].url)}
${linkedPictureTag('link-2', `${l[1].label} — ${l[1].handle}`, '23%', l[1].url)}
${linkedPictureTag('link-3', `${l[2].label} — ${l[2].handle}`, '23%', l[2].url)}
${linkedPictureTag('link-4', `${l[3].label} — ${l[3].handle}`, '23%', l[3].url)}
</p>

<p align="center">
${pictureTag('footer', 'git push origin main — Everything up-to-date', '100%')}
</p>
`;
}

// ============================================================================
// MAIN
// ============================================================================
async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const [regularBuf, boldBuf] = await Promise.all([
    fs.readFile(FONT_REGULAR_PATH),
    fs.readFile(FONT_BOLD_PATH),
  ]);
  const fonts = { regular: regularBuf, bold: boldBuf };

  let data;
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    data = { ...JSON.parse(raw), isSample: false };
    console.log(`Loaded real GitHub data from ${path.relative(ROOT, DATA_PATH)}`);
  } catch {
    data = buildSampleData(config.username);
    console.log('No profile/data/github.json found — rendering with sample data.');
  }

  const avatarGrid = config.avatar?.path ? await processAvatarGrid(config.avatar) : null;
  await fs.mkdir(CARDS_DIR, { recursive: true });

  const tasks = [];
  for (const mode of ['light', 'dark']) {
    const theme = config.theme[mode];
    const emit = async (name, svgPromise) => {
      const svg = await svgPromise;
      await fs.writeFile(path.join(CARDS_DIR, `${name}-${mode}.svg`), svg, 'utf8');
    };

    tasks.push(
      emit('header', renderHeaderCard(config, theme, mode, avatarGrid, fonts)),
      emit('about', renderAboutCard(config, theme, fonts)),
      emit('stack', renderStackCard(config, theme, fonts)),
      emit('stats', renderStatsCard(data, theme, fonts)),
      emit('languages', renderLanguagesCard(data, theme, mode, fonts)),
      emit('streak', renderStreakCard(data, theme, fonts)),
      emit('projects-heading', renderProjectsHeadingCard(config, theme, fonts)),
      ...config.projects.slice(0, 4).map((proj, i) =>
        emit(`project-${i + 1}`, renderProjectCard(proj, i, theme, fonts))
      ),
      ...config.links.slice(0, 4).map((lnk, i) =>
        emit(`link-${i + 1}`, renderLinkCard(lnk, i, theme, fonts))
      ),
      emit('footer', renderFooterCard(theme, fonts))
    );
  }

  await Promise.all(tasks);
  await fs.writeFile(README_PATH, buildReadme(config), 'utf8');

  console.log(`Rendered ${tasks.length} SVG cards to profile/cards/ and updated README.md.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
