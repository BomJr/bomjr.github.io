'use strict';

// qr matrix helper (uses cdn qrcode-generator, falls back to a tiny hash grid offline)
// if someone opens this on a flight to tokyo for wonder festival with no wifi, fallback matrix still draws
function getQrMatrix(text, ecc) {
  const level = ecc || 'M';
  try {
    if (typeof qrcode === 'function') {
      const qr = qrcode(0, level);
      qr.addData(text || 'https://example.com');
      qr.make();
      const n = qr.getModuleCount();
      const mat = [];
      for (let r = 0; r < n; r++) {
        const row = [];
        for (let c = 0; c < n; c++) row.push(qr.isDark(r, c));
        mat.push(row);
      }
      return mat;
    }
  } catch (err) {
    console.warn('CDN qrcode failed, using fallback:', err);
  }
  // Compact deterministic fallback matrix (21x21) if offline
  const n = 21;
  const mat = Array.from({ length: n }, () => new Array(n).fill(false));
  const finder = (tr, tc) => {
    for (let dr = 0; dr < 7; dr++) {
      for (let dc = 0; dc < 7; dc++) {
        mat[tr + dr][tc + dc] =
          dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
      }
    }
  };
  finder(0, 0);
  finder(0, n - 7);
  finder(n - 7, 0);
  let h = 2166136261;
  const str = text || 'sofubi-studio';
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const inF = (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8);
      if (!inF) {
        h = Math.imul(h ^ (r * 31 + c), 16777619);
        mat[r][c] = (h & 1) === 1;
      }
    }
  }
  return mat;
}

// font catalog + on-demand google fonts loader
// half of these are chunky display fonts because subtle typography dies on prism foil
const TITLE_FONTS = [
  { family: 'Alfa Slab One', weight: 400, url: 'Alfa+Slab+One' },
  { family: 'Dela Gothic One', weight: 400, url: 'Dela+Gothic+One' },
  { family: 'Reggae One', weight: 400, url: 'Reggae+One' },
  { family: 'Ultra', weight: 400, url: 'Ultra' },
  { family: 'Bungee', weight: 400, url: 'Bungee' },
  { family: 'Black Ops One', weight: 400, url: 'Black+Ops+One' },
  { family: 'Anton', weight: 400, url: 'Anton' },
  { family: 'Rubik Mono One', weight: 400, url: 'Rubik+Mono+One' },
  { family: 'Shrikhand', weight: 400, url: 'Shrikhand' },
  { family: 'Bangers', weight: 400, url: 'Bangers' },
  { family: 'Oswald', weight: 700, url: 'Oswald:wght@700' },
  { family: 'Montserrat', weight: 900, url: 'Montserrat:wght@600;700;900' },
  { family: 'Archivo Black', weight: 400, url: 'Archivo+Black' },
  { family: 'Righteous', weight: 400, url: 'Righteous' },
  { family: 'Black Han Sans', weight: 400, url: 'Black+Han+Sans' },
  { family: 'Noto Sans TC', weight: 900, url: 'Noto+Sans+TC:wght@900' },
  { family: 'Noto Serif SC', weight: 900, url: 'Noto+Serif+SC:wght@900' },
  { family: 'Kanit', weight: 800, url: 'Kanit:wght@800' },
  { family: 'Chonburi', weight: 400, url: 'Chonburi' },
];

const KANJI_FONTS = [
  { family: 'Yuji Boku', weight: 400, url: 'Yuji+Boku' },
  { family: 'Yuji Syuku', weight: 400, url: 'Yuji+Syuku' },
  { family: 'Yuji Mai', weight: 400, url: 'Yuji+Mai' },
  { family: 'Kaisei Decol', weight: 700, url: 'Kaisei+Decol:wght@700' },
  { family: 'Kaisei Tokumin', weight: 800, url: 'Kaisei+Tokumin:wght@800' },
  { family: 'Kaisei Opti', weight: 700, url: 'Kaisei+Opti:wght@700' },
  { family: 'Dela Gothic One', weight: 400, url: 'Dela+Gothic+One' },
  { family: 'Reggae One', weight: 400, url: 'Reggae+One' },
  { family: 'Rampart One', weight: 400, url: 'Rampart+One' },
  { family: 'RocknRoll One', weight: 400, url: 'RocknRoll+One' },
  { family: 'Shippori Mincho', weight: 800, url: 'Shippori+Mincho:wght@800' },
  { family: 'Noto Serif JP', weight: 900, url: 'Noto+Serif+JP:wght@900' },
  { family: 'Noto Serif TC', weight: 900, url: 'Noto+Serif+TC:wght@900' },
  { family: 'Noto Serif SC', weight: 900, url: 'Noto+Serif+SC:wght@900' },
  { family: 'Noto Serif KR', weight: 900, url: 'Noto+Serif+KR:wght@900' },
  { family: 'Black Han Sans', weight: 400, url: 'Black+Han+Sans' },
  { family: 'Chonburi', weight: 400, url: 'Chonburi' },
];

const BADGE_FONTS = [
  { family: 'Montserrat', weight: 900, url: 'Montserrat:wght@600;700;900' },
  { family: 'Outfit', weight: 800, url: 'Outfit:wght@800' },
  { family: 'Space Grotesk', weight: 700, url: 'Space+Grotesk:wght@700' },
  { family: 'Oswald', weight: 700, url: 'Oswald:wght@700' },
  { family: 'Rubik', weight: 800, url: 'Rubik:wght@800' },
  { family: 'Anton', weight: 400, url: 'Anton' },
];

const LOCAL_FONTS = [];
const loadedUrls = new Set();
const fontEmbedCssCache = new Map();

function arrayBufferToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

async function fetchEmbeddedFontFaceCss(fontObj, sampleText) {
  if (!fontObj) return '';
  if (fontObj.dataUrl) {
    const fmt = fontObj.format || 'truetype';
    return `@font-face{font-family:'${fontObj.family}';font-weight:${fontObj.weight || 400};font-style:normal;src:url('${fontObj.dataUrl}') format('${fmt}');}`;
  }
  if (!fontObj.url) return '';
  const uniq = Array.from(new Set((sampleText || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-×•首').split(''))).sort().join('');
  const cacheKey = `${fontObj.url}|${uniq}`;
  if (fontEmbedCssCache.has(cacheKey)) return fontEmbedCssCache.get(cacheKey);
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=${fontObj.url}&text=${encodeURIComponent(uniq)}&display=swap`;
    let resp = await fetch(cssUrl);
    if (!resp.ok) {
      resp = await fetch(`https://fonts.googleapis.com/css2?family=${fontObj.url}&display=swap`);
    }
    if (!resp.ok) return '';
    let css = await resp.text();
    const urlMatches = [...css.matchAll(/url\(([^)]+)\)/g)];
    const uniqueUrls = Array.from(new Set(urlMatches.map((m) => m[1].replace(/^['"]|['"]$/g, ''))));
    for (const rawUrl of uniqueUrls) {
      if (!/^https?:\/\//i.test(rawUrl)) continue;
      try {
        const fResp = await fetch(rawUrl);
        if (!fResp.ok) continue;
        const fBuf = await fResp.arrayBuffer();
        const mime = fResp.headers.get('content-type') || 'font/woff2';
        const dataUri = `data:${mime};base64,${arrayBufferToBase64(fBuf)}`;
        css = css.split(rawUrl).join(dataUri);
      } catch (e) {
        // Skip unreachable glyph file gracefully
      }
    }
    fontEmbedCssCache.set(cacheKey, css);
    return css;
  } catch (err) {
    console.warn('Font embed skipped:', fontObj.family, err);
    return '';
  }
}

async function injectEmbeddedFontsIntoSvg(svgStr, fontSpecs) {
  if (!ui.embedFonts || !fontSpecs || !fontSpecs.length) return svgStr;
  const blocks = await Promise.all(
    fontSpecs.map((sp) => fetchEmbeddedFontFaceCss(findFont(sp.family, sp.list), sp.text))
  );
  const css = blocks.filter(Boolean).join('\n').replace(/</g, '');
  if (!css) return svgStr;
  const styleTag = `<style>\n${css}\n</style>`;
  if (svgStr.includes('<defs>')) return svgStr.replace('<defs>', `<defs>${styleTag}`);
  return svgStr.replace(/(<svg[^>]*>)/, `$1<defs>${styleTag}</defs>`);
}

function getStickerFontSpecs(s) {
  return [
    { family: s.titleFont, list: TITLE_FONTS, text: (s.titleText || 'TOY') + ' ' },
    { family: s.kanjiFont, list: KANJI_FONTS, text: `${s.kanjiText || '首'}${s.tategakiText || ''} ` },
    { family: s.badgeFont, list: BADGE_FONTS, text: `${s.badgePrefix || ''}${s.badgeNum || ''}${s.plateText || ''}0123456789` },
  ];
}

function getCardFontSpecs() {
  const s = stickers[ui.activeIdx] || stickers[0];
  const credText = card.credits.map((c) => `${c.label}${c.value}`).join('');
  return [
    { family: card.headFont, list: TITLE_FONTS, text: `${card.brandLeft || ''}${card.brandRight || ''}${card.backTitle || ''}×` },
    { family: s ? s.kanjiFont : 'Yuji Boku', list: KANJI_FONTS, text: `${(s && s.kanjiText) || '首'}${card.rakkanText || ''}` },
    { family: 'Montserrat', list: BADGE_FONTS, text: `${credText}${card.eggCaption || ''}${card.qrCaption || ''}${card.footerText || ''}×0123456789` },
  ];
}

function findFont(family, list) {
  return (
    LOCAL_FONTS.find((f) => f.family === family) ||
    (list && list.find((f) => f.family === family)) ||
    TITLE_FONTS.find((f) => f.family === family) ||
    KANJI_FONTS.find((f) => f.family === family) ||
    BADGE_FONTS.find((f) => f.family === family) ||
    { family: family || 'sans-serif', weight: 400, url: null }
  );
}

async function ensureFontLoaded(fontObj, sampleText) {
  if (!fontObj) return;
  const badge = document.getElementById('fontStatusBadge');
  if (badge) {
    badge.dataset.loading = '1';
    badge.textContent = typeof tUi === 'function' ? tUi('Loading…') : 'Loading…';
    badge.className = 'font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] bg-oxblood-wash text-oxblood border border-oxblood/40';
  }
  try {
    if (fontObj.url && !loadedUrls.has(fontObj.url)) {
      loadedUrls.add(fontObj.url);
      await new Promise((resolve) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.dataset.dynFont = '1';
        link.href = `https://fonts.googleapis.com/css2?family=${fontObj.url}&display=swap`;
        link.onload = () => resolve();
        link.onerror = () => resolve();
        document.head.appendChild(link);
      });
    }
    const probe = document.getElementById('fontProbe');
    if (probe) {
      probe.style.fontFamily = `'${fontObj.family}', sans-serif`;
      probe.style.fontWeight = String(fontObj.weight || 400);
      probe.textContent = sampleText || '首鬼怪獣魔龍TOY01';
    }
    if (document.fonts && document.fonts.load) {
      await document.fonts.load(`${fontObj.weight || 400} 48px "${fontObj.family}"`, sampleText || '首TOY');
    }
  } catch (err) {
    console.warn('Font load warning:', err);
  }
  if (badge) {
    badge.dataset.loading = '0';
    badge.textContent = typeof tUi === 'function' ? tUi('Ready') : 'Ready';
    badge.className = 'font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] bg-brass-wash text-brass-dark border border-brass';
  }
}

// cutler 1880 palettes + dentoshoku traditional pigments
const CUTLER_EMBLEMS = [
  { id: 'kanji', label: 'Kanji Seal Crest (首 / Custom)' },
  { id: 'monster-egg', label: 'Active Monster Head (Behind Sticker)' },
  { id: 'custom-egg', label: 'Custom Uploaded PNG / SVG' },
  { id: 'kiku', label: 'Kiku-mon (16-Petal Chrysanthemum — p. xi)' },
  { id: 'kiri', label: 'Kiri-mon (Paulownia Crest — p. xi)' },
  { id: 'crane-sun', label: 'Title-Page Crane in Sun Disk (1880)' },
  { id: 'fan-crane', label: 'Page 31 Conventionalized Fan-Crane' },
  { id: 'bat', label: 'Page 25 Flying Bat Crest (Plate 22)' },
  { id: 'tomoe', label: 'Mitsudomoe (Triple Swirl — Plate A)' },
  { id: 'hanabishi', label: 'Hanabishi (Floral Diamond — Plate A)' },
  { id: 'sakura', label: 'Sakura-mon (5-Petal Blossom — Pl. 51)' },
  { id: 'uroko', label: 'Mitsu-uroko (Three Dragon Scales — Pl. 51)' },
  { id: 'none', label: 'None' },
];

const CARD_PALETTES = {
  makie: { baseBg: '#111114', gold: '#d6a842', accent: '#b82025', patInk: '#d6a842', textCol: '#f5f2ea' },
  plate47: { baseBg: '#241710', gold: '#e2b651', accent: '#c93b2b', patInk: '#9e762b', textCol: '#f5ebd6' },
  cover1880: { baseBg: '#5a1b18', gold: '#c89b3c', accent: '#ede3cc', patInk: '#c89b3c', textCol: '#ede3cc' },
  plate32: { baseBg: '#111b2e', gold: '#d8ab46', accent: '#cfd8e3', patInk: '#cfd8e3', textCol: '#eef3f9' },
  aiiro: { baseBg: '#1b2d45', gold: '#c89b3c', accent: '#b83227', patInk: '#e8dfc9', textCol: '#f3ede0' },
  shuiro: { baseBg: '#9e2a22', gold: '#d4a847', accent: '#1c1a17', patInk: '#f4eee1', textCol: '#f4eee1' },
  uguisu: { baseBg: '#3b3a28', gold: '#d4a847', accent: '#b5442a', patInk: '#c9b98b', textCol: '#f2ebdc' },
  washi: { baseBg: '#efe6d2', gold: '#9c7c3b', accent: '#a82820', patInk: '#5c5243', textCol: '#1e1c19' },
};

const DENTOSHOKU_SWATCHES = [
  { id: 'shuiro', name: 'Shu-iro', jp: '朱', col1: '#C83B2B', col2: '#7F1D18', accent: '#6B1713', gold: '#D6A842' },
  { id: 'aiiro', name: 'Ai-iro', jp: '藍', col1: '#26466D', col2: '#13263E', accent: '#102036', gold: '#D2A647' },
  { id: 'uguisu', name: 'Uguisu', jp: '鶯', col1: '#6D7A3F', col2: '#3B4521', accent: '#2E3619', gold: '#D4A847' },
  { id: 'kitsune', name: 'Kitsune', jp: '狐', col1: '#C87D2F', col2: '#7C4314', accent: '#5E310D', gold: '#E2BA59' },
  { id: 'fuji', name: 'Edo-Murasaki', jp: '紫', col1: '#6B3D7A', col2: '#391C45', accent: '#2C1436', gold: '#D4A847' },
  { id: 'sumi', name: 'Sumi-cha', jp: '墨', col1: '#4A433B', col2: '#1E1B18', accent: '#8B2320', gold: '#C89B3C' },
];

const KASANE_SETS = [
  {
    id: 'momiji',
    name: 'Momiji (Autumn Maple)',
    plates: [
      { col1: '#C83B2B', col2: '#7F1D18', accent: '#6B1713', gold: '#D6A842' },
      { col1: '#D47B2A', col2: '#8B4310', accent: '#6B3008', gold: '#E2BA59' },
      { col1: '#6D7A3F', col2: '#3B4521', accent: '#2E3619', gold: '#D4A847' },
      { col1: '#8E2832', col2: '#4E1119', accent: '#3B0C12', gold: '#D6A842' },
      { col1: '#C69A32', col2: '#7A5912', accent: '#5E420B', gold: '#EFE2B8' },
    ],
  },
  {
    id: 'shobu',
    name: 'Shōbu (Edo Iris)',
    plates: [
      { col1: '#6B3D7A', col2: '#391C45', accent: '#2C1436', gold: '#D4A847' },
      { col1: '#26466D', col2: '#13263E', accent: '#102036', gold: '#D2A647' },
      { col1: '#3E6B5C', col2: '#1D3C32', accent: '#162E26', gold: '#D4A847' },
      { col1: '#9C5C8E', col2: '#5A2B52', accent: '#421D3C', gold: '#E2BA59' },
      { col1: '#4A433B', col2: '#1E1B18', accent: '#6B3D7A', gold: '#C89B3C' },
    ],
  },
  {
    id: 'sakura',
    name: 'Sakura-gasane (Spring)',
    plates: [
      { col1: '#D87A86', col2: '#8E3846', accent: '#6E2632', gold: '#D6A842' },
      { col1: '#C83B2B', col2: '#7A1C16', accent: '#5E130F', gold: '#E2BA59' },
      { col1: '#7E9158', col2: '#46542B', accent: '#333E1E', gold: '#D4A847' },
      { col1: '#526B84', col2: '#293A4D', accent: '#1E2B3A', gold: '#D4A847' },
      { col1: '#B56348', col2: '#6E3220', accent: '#542314', gold: '#DFB654' },
    ],
  },
  {
    id: 'yokai',
    name: 'Hyakki Yagyō (Night Parade)',
    plates: [
      { col1: '#A9261D', col2: '#5A110C', accent: '#420B08', gold: '#D6A842' },
      { col1: '#1E3A5F', col2: '#0D1C30', accent: '#091322', gold: '#CFD8E3' },
      { col1: '#2E6B4E', col2: '#143827', accent: '#0D261A', gold: '#D4A847' },
      { col1: '#5C2C6D', col2: '#2E1138', accent: '#210B29', gold: '#E0B44A' },
      { col1: '#3B3630', col2: '#141210', accent: '#8B2320', gold: '#C89B3C' },
    ],
  },
];

const FULL_KIT_PRESETS = [
  {
    id: 'showa-bikkuri',
    name: 'Showa Prism (Classic Foil)',
    sticker: {
      borderStyle: 'raimon', layoutMode: 'rails', titleFill: 'gradient',
      col1: '#E01B24', col2: '#990C15', gold: '#DDB241', accent: '#8E1616',
      backdrop: 'holo', holoStyle: 'prism', holoTexture: 'diamond',
      crestShape: 'double-circle', roughBorder: false, titleHalftone: false,
    },
    card: {
      palettePreset: 'makie', baseBg: '#111114', gold: '#d6a842', accent: '#b82025', patInk: '#d6a842', textCol: '#f5f2ea',
      pattern: 'sayagata', patOp: 16, frameStyle: 'plateB', overlay: 'none', groundStyle: 'solid', groundHalftone: false, washiGrain: false, woodblockOffset: false,
    },
  },
  {
    id: 'edo-makie',
    name: 'Edo Maki-e Lacquer & Gold',
    sticker: {
      borderStyle: 'meiji', layoutMode: 'band', titleFill: 'gold',
      col1: '#D6A842', col2: '#7A5612', gold: '#E5B83B', accent: '#5A1B18',
      backdrop: 'holo', holoStyle: 'gold', holoTexture: 'cross',
      crestShape: 'octagon', roughBorder: false, titleHalftone: false,
    },
    card: {
      palettePreset: 'makie', baseBg: '#12100E', gold: '#E2B651', accent: '#A82820', patInk: '#C89B3C', textCol: '#F5EBD6',
      pattern: 'blotted47', patOp: 22, frameStyle: 'plate46', overlay: 'medallions47', groundStyle: 'bokashi-vignette', groundHalftone: false, washiGrain: true, woodblockOffset: false,
    },
  },
  {
    id: 'cloisonne-indigo',
    name: 'Cloisonné Indigo & Cosmos',
    sticker: {
      borderStyle: 'seigaiha', layoutMode: 'band', titleFill: 'chrome',
      col1: '#0099CC', col2: '#15B3B8', gold: '#D8AB46', accent: '#111B2E',
      backdrop: 'holo', holoStyle: 'cosmos', holoTexture: 'dot',
      crestShape: 'double-circle', roughBorder: false, titleHalftone: false,
    },
    card: {
      palettePreset: 'plate32', baseBg: '#111b2e', gold: '#d8ab46', accent: '#cfd8e3', patInk: '#cfd8e3', textCol: '#eef3f9',
      pattern: 'seigaiha', patOp: 20, frameStyle: 'plateG', overlay: 'clouds6', groundStyle: 'bokashi-vignette', groundHalftone: false, washiGrain: false, woodblockOffset: false,
    },
  },
  {
    id: 'washi-woodblock',
    name: 'Washi Woodblock & Vermilion',
    sticker: {
      borderStyle: 'kikko', layoutMode: 'rails', titleFill: 'solid',
      col1: '#A9261D', col2: '#6B1713', gold: '#C89B3C', accent: '#1D1B18',
      backdrop: 'white', holoStyle: 'silver', holoTexture: 'none',
      crestShape: 'hanko', roughBorder: true, titleHalftone: true,
    },
    card: {
      palettePreset: 'washi', baseBg: '#efe6d2', gold: '#9c7c3b', accent: '#a82820', patInk: '#5c5243', textCol: '#1e1c19',
      pattern: 'kikko', patOp: 18, frameStyle: 'plateC', overlay: 'bambooC', groundStyle: 'kumo-split', groundHalftone: true, washiGrain: true, woodblockOffset: true,
    },
  },
  {
    id: 'cyber-prism',
    name: 'Neo-Tokyo Cyber Prism',
    sticker: {
      borderStyle: 'asanoha', layoutMode: 'band', titleFill: 'sunset',
      col1: '#FF2A55', col2: '#5B127D', gold: '#E5B83B', accent: '#0D1B2A',
      backdrop: 'holo', holoStyle: 'radiant', holoTexture: 'triangle',
      crestShape: 'diamond', roughBorder: false, titleHalftone: true,
    },
    card: {
      palettePreset: 'makie', baseBg: '#0E0D14', gold: '#E5B83B', accent: '#FF2A55', patInk: '#9B5DE5', textCol: '#F5F2EA',
      pattern: 'kagome', patOp: 20, frameStyle: 'raimon', overlay: 'none', groundStyle: 'solid', groundHalftone: true, washiGrain: false, woodblockOffset: false,
    },
  },
  {
    id: 'aventurine-autumn',
    name: 'Plate 47 Aventurine Autumn',
    sticker: {
      borderStyle: 'hanabishi', layoutMode: 'rails', titleFill: 'gradient',
      col1: '#D47B2A', col2: '#8B2320', gold: '#E2B651', accent: '#4E1119',
      backdrop: 'holo', holoStyle: 'secret-gold', holoTexture: 'ring',
      crestShape: 'hanko-gourd', roughBorder: false, titleHalftone: false,
    },
    card: {
      palettePreset: 'plate47', baseBg: '#241710', gold: '#e2b651', accent: '#c93b2b', patInk: '#9e762b', textCol: '#f5ebd6',
      pattern: 'shippo', patOp: 20, frameStyle: 'plateB', overlay: 'blossoms56', groundStyle: 'bokashi-top', groundHalftone: false, washiGrain: true, woodblockOffset: false,
    },
  },
];

const KANJI_CHIPS = ['首', '鬼', '怪', '獣', '魔', '龍', '妖', '魂', '毒', '呪', '牙', '頭'];

// random sofubi store & kaiju name generator
// marusan kicked off soft vinyl kaiju in 1966 and we are still naming things -gon and -ra
const SOFUBI_STORE_PREFIX = [
  'NAKANO', 'GRAVEYARD', 'SECRET', 'LULUBELL', 'KOENJI', 'SHOWA',
  'MARUSAN', 'BULLMARK', 'T-BASE', 'ONE-UP', 'HARAJUKU', 'MANDARA',
  'KAIDAN', 'SUPERFEST', 'SHIMOKITA', 'GARGAMEL', 'RAMPAGE', 'MEDICOM',
  'KAIJU', 'BIKKURI',
];
const SOFUBI_STORE_SUFFIX = [
  'TOYS', 'GALLERY', 'BASE', 'FOUNDRY', 'GARAGE', 'WORKS',
  'SOFT VINYL', 'PRESS', 'PARADISE', 'DEPT.', 'SALON', 'WORKSHOP',
  'VINYL LAB', 'CLUB', 'MART',
];
const SOFUBI_TOY_PREFIX = [
  'MARU', 'BULL', 'LULU', 'MANDA', 'GARO', 'KAI', 'ONI', 'DOKU',
  'BAKE', 'SHIN', 'BIKKU', 'ZET', 'MOGU', 'GYAO', 'KORO', 'TENGU',
];
const SOFUBI_TOY_SUFFIX = [
  'GON', 'RA', 'MON', 'ZAN', 'BO', 'DON', 'RON', 'KAI', 'JIN', 'MARU', 'ZOR',
];
const SOFUBI_LOCATIONS = ['JAPAN'];

function pickRand(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const LOCALIZED_SOFUBI_DATA = {
  en: {
    titleFont: 'Alfa Slab One',
    kanjiFont: 'Yuji Boku',
    creditsLabels: { toy: 'TOY:', char: 'CHARACTER:', series: 'SERIES:' },
    seriesVal: 'PRISM SEAL 01',
    footerText: 'MADE IN JAPAN • EDITION OF ___',
    hcColorway: '1ST COLOR',
    hcMaterial: 'PVC / SOFT VINYL · MADE IN JAPAN',
    hcAgeNote: '対象年齢15歳以上 / FOR ADULT COLLECTORS AGES 15+',
    hcCautionBody: 'Small parts. Keep away from young children. Avoid direct sunlight and high heat to prevent soft vinyl warping.',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: 'SOFT VINYL TOY',
    hcStampCenter: '限定',
  },
  ja: {
    studios: ['マルサン工房', '中野トイベース', '昭和ソフビ堂', '怪獣製作所', '高円寺トイラボ', '下北沢ビニル堂', '墓場トイ工房'],
    toys: ['マルゴン', 'バケドン', 'ドクラ', 'ガロモン', 'オニザン', 'ギヤオロン', 'マンダモン', 'テング丸'],
    titleFont: 'Dela Gothic One',
    kanjiFont: 'Yuji Boku',
    creditsLabels: { toy: '製作:', char: '怪獣名:', series: 'シリーズ:' },
    seriesVal: 'プリズムシール 01',
    footerText: '日本製 • 限定 ___ 体',
    hcColorway: '1期カラー',
    hcMaterial: 'ソフビ製 (PVC) · 日本製',
    hcAgeNote: '対象年齢15歳以上 / ADULT COLLECTORS 15+',
    hcCautionBody: '小さな部品があります。誤飲・窒息の危険がありますので小さなお子様には与えないでください。高温多湿・直射日光を避けて保管してください。',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: '日本製ソフビ',
    hcStampCenter: '限定',
  },
  'zh-TW': {
    studios: ['台北軟膠工房', '怪獸製造所', '昭和玩具堂', '九龍軟膠社', '玩具基地', '暗黑軟膠館'],
    toys: ['丸獸王', '鬼牙獸', '毒龍丸', '怪獸ドン', '魔神丸', '牙龍獸', '赤鬼丸'],
    titleFont: 'Noto Sans TC',
    kanjiFont: 'Noto Serif TC',
    creditsLabels: { toy: '品牌:', char: '角色:', series: '系列:' },
    seriesVal: '閃卡貼紙 01',
    footerText: '日本製 • 限量 ___ 體',
    hcColorway: '初版配色',
    hcMaterial: '軟膠 (PVC) · 日本製',
    hcAgeNote: '適用年齡15歲以上 / ADULT COLLECTORS 15+',
    hcCautionBody: '本產品含細小零件，請勿讓幼童放入口中以免誤食。請避免陽光直射與高溫環境，以防軟膠變形。',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: '原創軟膠玩具',
    hcStampCenter: '限定',
  },
  'zh-CN': {
    studios: ['上海软胶工坊', '怪兽制造所', '昭和玩具堂', '胶玩研究所', '暗黑软胶馆', '东京胶玩社'],
    toys: ['丸兽王', '鬼牙兽', '毒龙丸', '怪兽王', '魔神丸', '牙龙兽', '赤鬼丸'],
    titleFont: 'Noto Serif SC',
    kanjiFont: 'Noto Serif SC',
    creditsLabels: { toy: '品牌:', char: '角色:', series: '系列:' },
    seriesVal: '闪卡贴纸 01',
    footerText: '日本制 • 限量 ___ 体',
    hcColorway: '初版配色',
    hcMaterial: '软胶 (PVC) · 日本制',
    hcAgeNote: '适用年龄15岁以上 / ADULT COLLECTORS 15+',
    hcCautionBody: '本产品含细小零件，请勿让幼童放入口中以免误食。请避免阳光直射与高温环境，以防软胶变形。',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: '原创软胶玩具',
    hcStampCenter: '限定',
  },
  ko: {
    studios: ['서울 소프비 공방', '괴수 제작소', '쇼와 토이 랩', '홍대 비닐 클럽', '도쿄 소프비'],
    toys: ['마루곤', '바케돈', '도쿠라', '오니잔', '괴수몬', '갸오론', '만다몬'],
    titleFont: 'Black Han Sans',
    kanjiFont: 'Noto Serif KR',
    creditsLabels: { toy: '제작:', char: '캐릭터:', series: '시리즈:' },
    seriesVal: '프리즘 씰 01',
    footerText: '일본 제조 • 한정 ___ 체',
    hcColorway: '1기 컬러',
    hcMaterial: '소프비 (PVC) · 일본 제조',
    hcAgeNote: '사용연령 15세 이상 / ADULT COLLECTORS 15+',
    hcCautionBody: '작은 부품이 포함되어 있으므로 어린이의 손이 닿지 않는 곳에 보관하세요. 직사광선과 고온을 피해 보관하세요.',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: '소프비 아트토이',
    hcStampCenter: '한정',
  },
  th: {
    studios: ['บางกอก ซอฟบี', 'ไคจู สตูดิโอ', 'โรงงานไวนิล', 'โชวะ ทอยส์', 'โตเกียว ซอฟบี'],
    toys: ['มารุกอน', 'บาเคดอน', 'โอนิซัน', 'ไคจูมอน', 'โดคุระ', 'มันดามอน'],
    titleFont: 'Kanit',
    kanjiFont: 'Chonburi',
    creditsLabels: { toy: 'สตูดิโอ:', char: 'ตัวละคร:', series: 'ซีรีส์:' },
    seriesVal: 'สติกเกอร์โฮโล 01',
    footerText: 'ผลิตในญี่ปุ่น • จำนวนจำกัด ___',
    hcColorway: 'สีรุ่นแรก',
    hcMaterial: 'ซอฟบี (PVC) · ผลิตในญี่ปุ่น',
    hcAgeNote: 'สำหรับนักสะสมอายุ 15 ปีขึ้นไป / AGES 15+',
    hcCautionBody: 'มีชิ้นส่วนขนาดเล็ก ควรเก็บให้พ้นมือเด็กเล็ก หลีกเลี่ยงแสงแดดและความร้อนสูงเพื่อป้องกันซอฟบีเสียรูป',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: 'ซอฟบี อาร์ตทอย',
    hcStampCenter: 'พิเศษ',
  },
};

function generateSofubiIdentity(langOpt) {
  const lang = langOpt || (typeof studioLang !== 'undefined' ? studioLang : 'en');
  const locData = LOCALIZED_SOFUBI_DATA[lang] || LOCALIZED_SOFUBI_DATA.en;

  let studioName = '';
  let toyName = '';
  let slug = 'hakupress';

  if (lang === 'en' || !locData.studios) {
    let pre = pickRand(SOFUBI_STORE_PREFIX);
    let suf = pickRand(SOFUBI_STORE_SUFFIX);
    let guard = 0;
    while (
      guard++ < 15 &&
      ((pre.includes('BASE') && suf.includes('BASE')) ||
        (pre === 'KAIJU' && suf === 'SOFT VINYL') ||
        (pre === 'SECRET' && suf === 'BASE'))
    ) {
      pre = pickRand(SOFUBI_STORE_PREFIX);
      suf = pickRand(SOFUBI_STORE_SUFFIX);
    }
    studioName = `${pre} ${suf}`;

    let tPre = pickRand(SOFUBI_TOY_PREFIX);
    let tSuf = pickRand(SOFUBI_TOY_SUFFIX);
    guard = 0;
    while (
      guard++ < 15 &&
      (tPre === tSuf ||
        tPre.endsWith(tSuf[0]) ||
        (tPre === 'TENGU' && tSuf.length > 2) ||
        (tPre + tSuf).length > 8)
    ) {
      tPre = pickRand(SOFUBI_TOY_PREFIX);
      tSuf = pickRand(SOFUBI_TOY_SUFFIX);
    }
    toyName = `${tPre}${tSuf}`;
    slug = studioName.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'hakupress';
  } else {
    studioName = pickRand(locData.studios);
    toyName = pickRand(locData.toys);
    slug = `${pickRand(SOFUBI_STORE_PREFIX)}${pickRand(SOFUBI_STORE_SUFFIX)}`.toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  return {
    lang,
    studioName,
    toyName,
    slug,
    titleFont: locData.titleFont,
    kanjiFont: locData.kanjiFont,
    creditsLabels: locData.creditsLabels,
    seriesVal: locData.seriesVal,
    qrUrl: `https://www.instagram.com/${slug}`,
    qrCaption: `www.instagram.com/${slug}`,
    eggCaption: `${studioName} • ${locData.seriesVal}`,
    footerText: locData.footerText,
    hcColorway: locData.hcColorway,
    hcMaterial: locData.hcMaterial,
    hcAgeNote: locData.hcAgeNote,
    hcCautionBody: locData.hcCautionBody,
    hcStampTop: locData.hcStampTop,
    hcStampBottom: locData.hcStampBottom,
    hcStampCenter: locData.hcStampCenter,
  };
}

const INITIAL_IDENTITY = generateSofubiIdentity('en');
