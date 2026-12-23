'use strict';

// 63x88mm backing card svg generator (69x94mm with 3mm bleed) + header card & ofuda strip
// inspired by thomas w. cutler's 1880 grammar of japanese ornament (public domain goldmine)
function getCardColors() {
  const s = stickers[ui.activeIdx];
  if (card.palettePreset === 'sync' && s) {
    return { baseBg: '#141518', gold: s.gold, accent: s.col1, patInk: s.gold, textCol: '#f5f2ea' };
  }
  return { baseBg: card.baseBg, gold: card.gold, accent: card.accent, patInk: card.patInk, textCol: card.textCol };
}

function buildCardFrameCorner(style, gold, accent, baseBg) {
  if (style === 'plateB') {
    return `<g fill="none" stroke="${gold}" stroke-width="0.65" stroke-linecap="round">
      <path d="M5.5,12.5 L5.5,5.5 L12.5,5.5"/>
      <path d="M6.8,11.2 C6.8,7.6 7.6,6.8 11.2,6.8"/>
      <path d="M7.6,10.2 Q9.4,7.6 11.8,9.2" stroke="${accent}" stroke-width="0.5"/>
      <circle cx="8.4" cy="8.4" r="0.65" fill="${gold}" stroke="none"/>
    </g>`;
  }
  if (style === 'raimon') {
    return `<g fill="none" stroke="${gold}" stroke-width="0.55" stroke-linecap="square">
      <rect x="5.5" y="5.5" width="5.8" height="5.8" fill="${baseBg}" stroke="${gold}" stroke-width="0.6"/>
      <path d="M6.6,10.2 V6.6 H10.2 V9.4 H7.7 V7.7 H9.1 V8.6" stroke="${accent}" stroke-width="0.48"/>
    </g>`;
  }
  if (style === 'plateC') {
    return `<g>
      <circle cx="5.5" cy="5.5" r="0.9" fill="${gold}"/>
      <path d="M6.2,6.2 L11.5,8.2 L7.8,9.2 Z" fill="${gold}"/>
      <path d="M6.2,6.2 L8.2,11.5 L9.2,7.8 Z" fill="${accent}"/>
    </g>`;
  }
  if (style === 'plateG') {
    return `<g fill="none" stroke="${gold}" stroke-width="0.55">
      <path d="M5.5,12.5 A7,7 0 0,1 12.5,5.5"/>
      <path d="M5.5,10.4 A4.9,4.9 0 0,1 10.4,5.5" stroke="${accent}"/>
      <path d="M5.5,8.3 A2.8,2.8 0 0,1 8.3,5.5"/>
    </g>`;
  }
  if (style === 'plate46') {
    return `<g>
      <path d="M5.5,5.5 L12.2,5.5 A6.7,6.7 0 0,1 5.5,12.2 Z" fill="${accent}" stroke="${gold}" stroke-width="0.55"/>
      <line x1="5.5" y1="5.5" x2="11.4" y2="7.8" stroke="${gold}" stroke-width="0.3"/>
      <line x1="5.5" y1="5.5" x2="10.0" y2="10.0" stroke="${gold}" stroke-width="0.3"/>
      <line x1="5.5" y1="5.5" x2="7.8" y2="11.4" stroke="${gold}" stroke-width="0.3"/>
    </g>`;
  }
  return '';
}

function buildCardOverlaysSVG(cols) {
  if (card.overlay === 'none') return '';
  const op = (card.ovOp / 100).toFixed(2);
  let out = '';
  if (card.overlay === 'medallions47') {
    const pts = [[12, 12], [57, 12], [12, 82], [57, 82], [6.5, 47], [62.5, 47]];
    pts.forEach(([x, y]) => {
      out += `<circle cx="${x}" cy="${y}" r="2.6" fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="0.35"/>` + buildCutlerEmblemSVG('kiku', x, y, 2.0, cols.gold, cols.accent, cols.baseBg);
    });
  } else if (card.overlay === 'blossoms56') {
    const pts = [[11, 14, 2.2], [58, 16, 1.9], [9, 32, 1.6], [60, 30, 2.1], [10, 76, 1.8], [59, 78, 2.2], [34.5, 86.5, 1.8]];
    pts.forEach(([x, y, r]) => {
      out += buildCutlerEmblemSVG('sakura', x, y, r, cols.gold, cols.accent, cols.baseBg);
    });
  } else if (card.overlay === 'clouds6') {
    const cloud = (tx, ty, sc) => `<g transform="translate(${tx},${ty}) scale(${sc})" fill="none" stroke="${cols.gold}" stroke-width="0.45" stroke-linecap="round">
      <path d="M-8,0 C-7,-2.5 -4,-2.5 -3,-0.8 C-1.5,-3 2.5,-3 4,-0.5 C6,-2 8.5,-1 8.5,1 C8.5,2.5 5.5,2.8 3,2.2 C1,3.2 -2.5,3 -4,1.8 C-6.5,2.4 -9,1.6 -8,0 Z"/>
    </g>`;
    out = cloud(16, 10.5, 0.9) + cloud(53, 10.5, -0.9) + cloud(16, 86.2, 0.85) + cloud(53, 86.2, -0.85);
  } else if (card.overlay === 'bambooC') {
    const spray = (tx, ty, rot) => `<g transform="translate(${tx},${ty}) rotate(${rot})" fill="${cols.gold}">
      <path d="M0,0 Q4,-3 9,-1 Q4,1 0,0 Z"/><path d="M0,0 Q3,-5 7,-6 Q4,-2 0,0 Z"/><path d="M0,0 Q5,1 8,4 Q3,2 0,0 Z"/>
    </g>`;
    out = spray(7, 29, -15) + spray(62, 65, 165);
  }
  return `<g id="cutler-overlays" opacity="${op}">${out}</g>`;
}

function buildCardBaseLayers(idPrefix, cols, includeBleed) {
  const vb = includeBleed ? '0 0 69 94' : '3 3 63 88';
  const patTile = parseFloat((6.0 * card.patScale).toFixed(2));
  const patDef = card.pattern !== 'none' ? buildCutlerPatternDef(`${idPrefix}diaper`, card.pattern, cols.patInk, cols.patInk, patTile, 0.24) : '';
  const cornerDef = buildCardFrameCorner(card.frameStyle, cols.gold, cols.accent, cols.baseBg);

  let diaperLayer = '';
  if (card.pattern !== 'none') {
    const op = (card.patOp / 100).toFixed(2);
    diaperLayer = `<g id="cutler-diaper" opacity="${op}"><rect x="0" y="0" width="69" height="94" fill="url(#${idPrefix}diaper)"/>`;
    if (card.pattern === 'blotted47') {
      diaperLayer += `<ellipse cx="18" cy="20" rx="7" ry="4.5" fill="${cols.baseBg}" opacity="0.85"/><ellipse cx="52" cy="76" rx="8" ry="5" fill="${cols.baseBg}" opacity="0.85"/>`;
    }
    diaperLayer += `</g>`;
    if (card.patMarginOnly) {
      diaperLayer += `<rect x="7.8" y="7.8" width="53.4" height="78.4" fill="${cols.baseBg}"/>`;
    }
  }

  let frameSvg = `
    <rect x="5.5" y="5.5" width="58" height="83" fill="none" stroke="${cols.gold}" stroke-width="${card.frameStyle === 'plateC' ? '0.85' : '0.6'}"/>
    <rect x="7.1" y="7.1" width="54.8" height="79.8" fill="none" stroke="${cols.accent}" stroke-width="0.4"/>`;
  if (card.frameStyle === 'plateC') {
    [22, 39, 56, 73].forEach((y) => {
      frameSvg += `<line x1="4.7" y1="${y}" x2="6.3" y2="${y}" stroke="${cols.gold}" stroke-width="0.6"/><line x1="62.7" y1="${y}" x2="64.3" y2="${y}" stroke="${cols.gold}" stroke-width="0.6"/>`;
    });
    [20, 34.5, 49].forEach((x) => {
      frameSvg += `<line x1="${x}" y1="4.7" x2="${x}" y2="6.3" stroke="${cols.gold}" stroke-width="0.6"/><line x1="${x}" y1="87.7" x2="${x}" y2="89.3" stroke="${cols.gold}" stroke-width="0.6"/>`;
    });
  }

  const cornersLayer = cornerDef
    ? `<use href="#${idPrefix}cfCorner"/>
       <use href="#${idPrefix}cfCorner" transform="translate(69,0) scale(-1,1)"/>
       <use href="#${idPrefix}cfCorner" transform="translate(0,94) scale(1,-1)"/>
       <use href="#${idPrefix}cfCorner" transform="translate(69,94) scale(-1,-1)"/>`
    : '';

  // Ground wash & asymmetric Ma styles
  let groundDefs = '';
  let groundLayer = `<g id="card-ground"><rect x="0" y="0" width="69" height="94" fill="${cols.baseBg}"/></g>`;
  const gStyle = card.groundStyle || 'solid';
  if (gStyle === 'bokashi-top') {
    groundDefs += `<linearGradient id="${idPrefix}bokashiTop" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${cols.baseBg}"/>
      <stop offset="46%" stop-color="${cols.baseBg}" stop-opacity="0.94"/>
      <stop offset="82%" stop-color="#EFE6D2" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#EFE6D2" stop-opacity="0.52"/>
    </linearGradient>`;
    groundLayer = `<g id="card-ground"><rect x="0" y="0" width="69" height="94" fill="#EFE6D2"/><rect x="0" y="0" width="69" height="94" fill="url(#${idPrefix}bokashiTop)"/></g>`;
  } else if (gStyle === 'bokashi-vignette') {
    groundDefs += `<radialGradient id="${idPrefix}bokashiVig" cx="50%" cy="50%" r="64%">
      <stop offset="0%" stop-color="#EFE6D2" stop-opacity="0.22"/>
      <stop offset="62%" stop-color="${cols.baseBg}" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#0b0a09" stop-opacity="0.52"/>
    </radialGradient>`;
    groundLayer = `<g id="card-ground"><rect x="0" y="0" width="69" height="94" fill="${cols.baseBg}"/><rect x="0" y="0" width="69" height="94" fill="url(#${idPrefix}bokashiVig)"/></g>`;
  } else if (gStyle === 'kumo-split') {
    const splitCol = cols.baseBg.toLowerCase() === '#efe6d2' ? '#1d1b18' : '#efe6d2';
    groundLayer = `<g id="card-ground">
      <rect x="0" y="0" width="69" height="94" fill="${cols.baseBg}"/>
      <path d="M0,64 C14,58 20,68 33,61 C44,55 52,65 69,56 L69,94 L0,94 Z" fill="${splitCol}" opacity="0.22"/>
      <path d="M0,64 C14,58 20,68 33,61 C44,55 52,65 69,56" fill="none" stroke="${cols.gold}" stroke-width="0.45" opacity="0.85"/>
    </g>`;
  }

  // Optional Offset Litho Halftone Dot Screen (Ami-ten)
  let halftoneDef = '';
  let halftoneLayer = '';
  if (card.groundHalftone) {
    halftoneDef = `<pattern id="${idPrefix}cardAmiTen" width="1.15" height="1.15" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <circle cx="0.58" cy="0.58" r="0.22" fill="${cols.patInk}"/>
    </pattern>`;
    halftoneLayer = `<rect id="${idPrefix}halftone-overlay" x="0" y="0" width="69" height="94" fill="url(#${idPrefix}cardAmiTen)" opacity="0.16" pointer-events="none"/>`;
  }

  // Optional Baren / Washi Paper Fiber Grain
  let grainDef = '';
  let grainLayer = '';
  if (card.washiGrain) {
    grainDef = `<filter id="${idPrefix}washiGrain" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.95 0.35" numOctaves="3" seed="11" result="fibers"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>`;
    grainLayer = `<rect id="${idPrefix}grain-overlay" x="0" y="0" width="69" height="94" filter="url(#${idPrefix}washiGrain)" opacity="0.11" pointer-events="none"/>`;
  }

  // Optional Nishiki-e Multi-Block Plate Misregistration (0.24mm / 0.18mm subtle hand-print shift)
  const misregAttr = card.woodblockOffset ? ' transform="translate(0.24,0.18)"' : '';

  const customGroundTex = typeof getCardGroundTexUrl === 'function' ? getCardGroundTexUrl() : null;
  const groundTexLayer = customGroundTex
    ? `<image id="${idPrefix}ground-tex" href="${customGroundTex}" x="0" y="0" width="69" height="94" preserveAspectRatio="xMidYMid slice" opacity="${((card.groundTexOp ?? 28) / 100).toFixed(2)}" pointer-events="none"/>`
    : '';

  return {
    vb,
    defs: `${patDef}${groundDefs}${halftoneDef}${grainDef}${cornerDef ? `<g id="${idPrefix}cfCorner">${cornerDef}</g>` : ''}`,
    layers: `
      ${groundLayer}
      ${groundTexLayer}
      ${halftoneLayer}
      <g${misregAttr}>${diaperLayer}</g>
      <g${misregAttr}>${buildCardOverlaysSVG(cols)}</g>
      <g id="cutler-frame">${frameSvg}${cornersLayer}</g>
      ${grainLayer}`,
  };
}

let _svgMeasureCtx = null;
// real canvas measureText() because alfa slab one is built like a brick wall and broke my old guess math
function measureSvgTextWidth(text, fontFamily, fontWeight, fontSize, letterSpacing) {
  const str = String(text || '');
  if (!str) return 0;
  const chars = Array.from(str);
  const gaps = Math.max(0, chars.length - 1);
  const track = letterSpacing || 0;
  try {
    if (!_svgMeasureCtx && typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      _svgMeasureCtx = c.getContext('2d');
    }
    if (_svgMeasureCtx) {
      const refSize = 100;
      const fam = fontFamily ? `'${fontFamily}', sans-serif` : 'sans-serif';
      _svgMeasureCtx.font = `${fontWeight || 400} ${refSize}px ${fam}`;
      const rawPx = _svgMeasureCtx.measureText(str).width;
      if (rawPx > 0) {
        return (rawPx / refSize) * fontSize + gaps * track;
      }
    }
  } catch (e) {}
  // Fallback heuristic if canvas unavailable
  let units = 0;
  for (const ch of chars) {
    const code = ch.codePointAt(0) || 0;
    if (code >= 0x2e80) units += 1.02;
    else if (ch === ' ') units += 0.34;
    else if ('ilI1|.,!:\';'.includes(ch)) units += 0.38;
    else if ('MW@#%&'.includes(ch)) units += 0.96;
    else units += 0.72;
  }
  return units * fontSize + gaps * track;
}

function fitSvgTextToWidth(text, desiredSize, maxWidth, letterSpacing, minSize, fontFamily, fontWeight) {
  const est = measureSvgTextWidth(text, fontFamily, fontWeight, desiredSize, letterSpacing);
  if (est <= maxWidth || est <= 0) {
    return { fontSize: +desiredSize.toFixed(2), tracking: +(letterSpacing || 0).toFixed(2), textLengthAttr: '' };
  }
  const ratio = maxWidth / est;
  const floor = minSize || Math.max(1.25, desiredSize * 0.42);
  const nextSize = Math.max(floor, desiredSize * ratio);
  const nextTrack = (letterSpacing || 0) * Math.min(1, ratio);
  const estAfter = measureSvgTextWidth(text, fontFamily, fontWeight, nextSize, nextTrack);
  const textLengthAttr = estAfter > maxWidth * 1.01
    ? ` textLength="${maxWidth.toFixed(1)}" lengthAdjust="spacingAndGlyphs"`
    : '';
  return { fontSize: +nextSize.toFixed(2), tracking: +nextTrack.toFixed(2), textLengthAttr };
}

const CARD_HEADER_CENTER_Y = 19.2;
const CARD_HEADER_MAX_BOTTOM_Y = 30.2;

function getCardHeaderBottomY(isBack) {
  const sc = Math.max(0.6, Math.min(1.5, card.headSize || 1.0));
  if (isBack && !card.mirrorHeader) {
    const hasEmb = card.backEmblem && card.backEmblem !== 'none';
    const fs = Math.min(5.2, 3.8 * sc);
    const ty = hasEmb ? Math.min(CARD_HEADER_MAX_BOTTOM_Y - fs * 0.55, CARD_HEADER_CENTER_Y + 4.4) : CARD_HEADER_CENTER_Y;
    return ty + fs * 0.6;
  }
  if (card.headerMode === 'logos') return CARD_HEADER_CENTER_Y + 9.0;
  if (card.headerMode === 'collab') return CARD_HEADER_CENTER_Y + Math.min(5.2, 4.2 * sc) * 0.65;
  const hasEmb = card.headEmblem !== 'none';
  const fs = Math.min(5.6, 4.4 * sc);
  const ty = hasEmb ? Math.min(CARD_HEADER_MAX_BOTTOM_Y - fs * 0.55, CARD_HEADER_CENTER_Y + 4.4) : CARD_HEADER_CENTER_Y;
  return ty + fs * 0.6;
}

function buildCardHeaderSVG(cols, centerY, isBack) {
  const s = stickers[ui.activeIdx];
  const hFont = findFont(card.headFont, TITLE_FONTS);
  const sc = Math.max(0.6, Math.min(1.5, card.headSize || 1.0));
  const maxBottomY = CARD_HEADER_MAX_BOTTOM_Y;

  if (isBack && !card.mirrorHeader) {
    const hasEmb = card.backEmblem && card.backEmblem !== 'none';
    const fit = fitSvgTextToWidth(card.backTitle, Math.min(5.2, 3.8 * sc), 47.0, 0.4, 1.8, hFont.family, hFont.weight);
    const ty = hasEmb ? Math.min(maxBottomY - fit.fontSize * 0.55, centerY + 4.4) : centerY;
    const embY = Math.max(12.2, ty - fit.fontSize * 0.6 - 4.5);
    const embR = Math.min(4.3, Math.max(2.9, (ty - fit.fontSize * 0.55 - 8.6) * 0.52));
    const emb = hasEmb ? buildCutlerEmblemSVG(card.backEmblem, 34.5, embY, embR, cols.gold, cols.accent, cols.baseBg, s.kanjiText, s.kanjiFont) : '';
    return `<g id="card-header">${emb}<text x="34.5" y="${ty.toFixed(2)}" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="${cols.gold}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fit.tracking}"${fit.textLengthAttr}>${escXml(card.backTitle)}</text></g>`;
  }

  if (card.headerMode === 'logos') {
    const logoL = getCardLogoLeftUrl();
    const logoR = getCardLogoRightUrl();
    const hasL = !!logoL;
    const hasR = !!logoR;
    if (!hasL && !hasR) {
      return `<g id="card-header"><text x="34.5" y="${centerY}" font-family="Inter, sans-serif" font-size="2.5" fill="#94a3b8" text-anchor="middle" dominant-baseline="central">Upload Logo in Front &amp; Art Tab</text></g>`;
    }
    if (hasL && !hasR) {
      const w = Math.min(47, 36 * card.logoLeftScale);
      const h = Math.min(18.0, 14 * card.logoLeftScale);
      return `<g id="card-header"><image href="${logoL}" x="${(34.5 - w / 2).toFixed(2)}" y="${(centerY - h / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/></g>`;
    }
    const wL = Math.min(19.5, 20 * card.logoLeftScale), hL = Math.min(16.0, 13 * card.logoLeftScale);
    const wR = Math.min(19.5, 20 * card.logoRightScale), hR = Math.min(16.0, 13 * card.logoRightScale);
    return `<g id="card-header">
      ${hasL ? `<image href="${logoL}" x="${(20.5 - wL / 2).toFixed(2)}" y="${(centerY - hL / 2).toFixed(2)}" width="${wL.toFixed(2)}" height="${hL.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>` : ''}
      <text x="34.5" y="${centerY}" font-family="Montserrat, sans-serif" font-weight="900" font-size="5.2" fill="${card.collabXCol}" text-anchor="middle" dominant-baseline="central">×</text>
      ${hasR ? `<image href="${logoR}" x="${(48.5 - wR / 2).toFixed(2)}" y="${(centerY - hR / 2).toFixed(2)}" width="${wR.toFixed(2)}" height="${hR.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>` : ''}
    </g>`;
  }

  if (card.headerMode === 'collab') {
    const rawFs = Math.min(5.2, 4.2 * sc);
    const fitL = fitSvgTextToWidth(card.brandLeft, rawFs, 19.5, 0.2, 1.6, hFont.family, hFont.weight);
    const fitR = fitSvgTextToWidth(card.brandRight, rawFs, 19.5, 0.2, 1.6, hFont.family, hFont.weight);
    const sharedFs = Math.min(fitL.fontSize, fitR.fontSize);
    const xFs = Math.min(5.4, sharedFs * 1.24).toFixed(2);
    return `<g id="card-header" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" text-anchor="middle" dominant-baseline="central">
      <text x="20.5" y="${centerY}" font-size="${sharedFs}" fill="${cols.gold}"${fitL.textLengthAttr}>${escXml(card.brandLeft)}</text>
      <text x="34.5" y="${centerY}" font-family="Montserrat, sans-serif" font-weight="900" font-size="${xFs}" fill="${card.collabXCol}">×</text>
      <text x="48.5" y="${centerY}" font-size="${sharedFs}" fill="${cols.textCol}"${fitR.textLengthAttr}>${escXml(card.brandRight)}</text>
    </g>`;
  }

  const hasEmb = card.headEmblem !== 'none';
  const fit = fitSvgTextToWidth(card.brandLeft, Math.min(5.6, 4.4 * sc), 47.5, 0.45, 1.8, hFont.family, hFont.weight);
  const ty = hasEmb ? Math.min(maxBottomY - fit.fontSize * 0.55, centerY + 4.4) : centerY;
  const embY = Math.max(12.2, ty - fit.fontSize * 0.6 - 4.5);
  const embR = Math.min(4.3, Math.max(2.9, (ty - fit.fontSize * 0.55 - 8.6) * 0.52));
  const emb = hasEmb ? buildCutlerEmblemSVG(card.headEmblem, 34.5, embY, embR, cols.gold, cols.accent, cols.baseBg, s.kanjiText, s.kanjiFont) : '';
  return `<g id="card-header">${emb}<text x="34.5" y="${ty.toFixed(2)}" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="${cols.gold}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fit.tracking}"${fit.textLengthAttr}>${escXml(card.brandLeft)}</text></g>`;
}

function buildCardGuidesSVG(showPocket) {
  return `<g id="print-guides" pointer-events="none">
    <rect x="0.2" y="0.2" width="68.6" height="93.6" fill="none" stroke="#ef4444" stroke-width="0.25" stroke-dasharray="1.6,1"/>
    <rect x="3" y="3" width="63" height="88" fill="none" stroke="#00ebff" stroke-width="0.28"/>
    <rect x="6" y="6" width="57" height="82" fill="none" stroke="#facc15" stroke-width="0.22" stroke-dasharray="1.2,0.9"/>
    ${showPocket ? `<rect x="9.5" y="34.5" width="50" height="50" fill="none" stroke="#34d399" stroke-width="0.24" stroke-dasharray="1.2,0.8"/>` : ''}
    <rect x="3.2" y="0.55" width="56" height="2.2" rx="0.4" fill="rgba(10,10,14,0.82)"/>
    <text x="4.0" y="2.1" font-family="'Noto Sans JP', Inter, sans-serif" font-size="1.4" font-weight="700" fill="#00ebff">${escXml(typeof tUi === 'function' ? tUi('TRIM 63×88mm · BLEED 3mm (RED) · SAFE 57×82mm (YELLOW)') : 'TRIM 63×88mm · BLEED 3mm (RED) · SAFE 57×82mm (YELLOW)')}</text>
  </g>`;
}

function buildCardCropMarksSVG() {
  const lines = `
    <line x1="0.2" y1="3" x2="2.4" y2="3"/><line x1="3" y1="0.2" x2="3" y2="2.4"/>
    <line x1="66.6" y1="3" x2="68.8" y2="3"/><line x1="66" y1="0.2" x2="66" y2="2.4"/>
    <line x1="0.2" y1="91" x2="2.4" y2="91"/><line x1="3" y1="91.6" x2="3" y2="93.8"/>
    <line x1="66.6" y1="91" x2="68.8" y2="91"/><line x1="66" y1="91.6" x2="66" y2="93.8"/>`;
  return `<g id="press-crop-marks" pointer-events="none" stroke-linecap="butt">
    <g stroke="#ffffff" stroke-width="0.34" opacity="0.8">${lines}</g>
    <g stroke="#000000" stroke-width="0.14">${lines}</g>
  </g>`;
}

function renderCardFrontSVG(idPrefix, opts) {
  const { includeBleed = true, includeGuides = false, includeCropMarks = false, includeCutContour = false, showSleeve = false, widthAttr = '100%', heightAttr = '100%' } = opts || {};
  const cols = getCardColors();
  const s = stickers[ui.activeIdx];
  const base = buildCardBaseLayers(idPrefix, cols, includeBleed);

  const eggOp = (card.eggOp / 100).toFixed(2);
  const customEggHref = getCardEggCustomUrl();
  const eggSvg = `<g id="${idPrefix}pocket-easter-egg" opacity="${eggOp}">
    ${card.eggEmblem === 'custom-egg' && customEggHref
      ? `<image href="${customEggHref}" x="19.5" y="42.5" width="30" height="30" preserveAspectRatio="xMidYMid meet"/>`
      : buildCutlerEmblemSVG(card.eggEmblem, 34.5, 57.5, 13.5, cols.gold, cols.accent, cols.baseBg, s.kanjiText, s.kanjiFont)}
    ${card.eggCaption ? `<text x="34.5" y="77.5" font-family="Montserrat, sans-serif" font-weight="700" font-size="2.3" fill="${cols.gold}" text-anchor="middle" letter-spacing="0.35">${escXml(card.eggCaption)}</text>` : ''}
  </g>`;

  let sleeveSvg = '';
  if (showSleeve) {
    const sleeveSticker = card.sleeveHolo ? { ...s, backdrop: 'holo' } : { ...s, backdrop: 'transparent' };
    const innerSticker = renderStickerSVG(sleeveSticker, `${idPrefix}st-`, { includeBackdrop: card.sleeveHolo, includeGuides: false, includeArt: true, widthAttr: '48', heightAttr: '48' });
    sleeveSvg = `<g id="${idPrefix}sleeve-preview">
      <g transform="translate(10.5,35.5)">${innerSticker}</g>
      <rect x="9.8" y="34.8" width="49.4" height="49.4" rx="0.5" fill="url(#${idPrefix}sheen)" stroke="rgba(255,255,255,0.38)" stroke-width="0.25"/>
    </g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${base.vb}" width="${widthAttr}" height="${heightAttr}">
    <defs>
      ${base.defs}
      <linearGradient id="${idPrefix}sheen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.16"/>
        <stop offset="40%" stop-color="#ffffff" stop-opacity="0.02"/>
        <stop offset="55%" stop-color="#ffffff" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0.03"/>
      </linearGradient>
    </defs>
    ${base.layers}
    ${buildCardHeaderSVG(cols, CARD_HEADER_CENTER_Y, false)}
    <g id="${idPrefix}sticker-pocket">
      <rect x="9.5" y="34.5" width="50" height="50" fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="0.55"/>
      <rect x="8.6" y="33.6" width="51.8" height="51.8" fill="none" stroke="${cols.accent}" stroke-width="0.32"/>
      ${eggSvg}
    </g>
    ${sleeveSvg}
    ${includeCutContour ? (() => { const cr = Math.max(0, Math.min(6, Number(card.cornerRadius ?? 2.5))); return `<g id="CutContour"><rect x="3" y="3" width="63" height="88"${cr > 0 ? ` rx="${cr}" ry="${cr}"` : ''} fill="none" stroke="#EC008C" stroke-width="0.2"/></g>`; })() : ''}
    ${includeBleed && includeCropMarks ? buildCardCropMarksSVG() : ''}
    ${includeGuides ? buildCardGuidesSVG(true) : ''}
  </svg>`;
}

function buildBarcodeBarsSVG(value, format, x, y, w, h) {
  const val = (value || '4589000100014').trim();
  const fmt = format || 'CODE128';
  // Try JsBarcode first for spec-accurate EAN13/CODE128 bars
  try {
    if (typeof JsBarcode === 'function' && typeof document !== 'undefined') {
      const tmpSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const useFmt = fmt === 'EAN13' && /^\d{12,13}$/.test(val) ? 'EAN13' : 'CODE128';
      JsBarcode(tmpSvg, val, {
        format: useFmt,
        displayValue: false,
        margin: 0,
        width: 1,
        height: 40,
        background: 'transparent',
        lineColor: '#0c0d10',
      });
      const vb = (tmpSvg.getAttribute('viewBox') || '0 0 100 40').split(/\s+/).map(Number);
      const srcW = vb[2] || parseFloat(tmpSvg.getAttribute('width')) || 100;
      const srcH = vb[3] || parseFloat(tmpSvg.getAttribute('height')) || 40;
      const rects = Array.from(tmpSvg.querySelectorAll('rect'))
        .filter((r) => r.getAttribute('fill') !== 'transparent' && r.getAttribute('width') !== String(srcW))
        .map((r) => {
          const rx = +(x + (parseFloat(r.getAttribute('x')) / srcW) * w).toFixed(3);
          const rw = +((parseFloat(r.getAttribute('width')) / srcW) * w).toFixed(3);
          return `<rect x="${rx}" y="${y}" width="${rw}" height="${h}" fill="#0c0d10"/>`;
        })
        .join('');
      if (rects) return rects;
    }
  } catch (e) {}

  // Deterministic fallback bars if offline
  let out = '';
  const totalCols = 51;
  const colW = w / totalCols;
  let hash = 2166136261;
  for (let i = 0; i < val.length; i++) hash = Math.imul(hash ^ val.charCodeAt(i), 16777619);
  for (let c = 0; c < totalCols; c++) {
    const isGuard = c === 0 || c === 2 || c === 25 || c === 48 || c === 50;
    hash = Math.imul(hash ^ (c * 37), 16777619);
    if (isGuard || (hash & 1)) {
      out += `<rect x="${(x + c * colW).toFixed(3)}" y="${y}" width="${(colW * 0.92).toFixed(3)}" height="${h}" fill="#0c0d10"/>`;
    }
  }
  return out;
}

// vertical stack solver for card back so credits, lore, qr, barcode, and stamps stay out of each other's way
function computeCardBackLayout() {
  const credStartY = +(Math.max(30.5, getCardHeaderBottomY(true) + 3.0)).toFixed(2);
  const lineH = Math.max(3.4, card.credSize * 1.65);
  const divY = +(credStartY + Math.max(1, card.credits.length) * lineH + 1.2).toFixed(2);

  const loreLines = [];
  let afterLoreY = divY + 2.6;
  const isStatsMode = card.backInfoMode === 'stats';
  const loreRaw = isStatsMode ? '' : (card.backLore || '').trim();
  if (isStatsMode) {
    afterLoreY = +(divY + 12.2).toFixed(2);
  } else if (loreRaw) {
    const words = loreRaw.split(/\s+/);
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > 34 && cur) {
        loreLines.push(cur);
        cur = w;
        if (loreLines.length === 2) break;
      } else {
        cur = (cur + ' ' + w).trim();
      }
    }
    if (cur && loreLines.length < 2) loreLines.push(cur);
    afterLoreY = +(divY + 3.4 + loreLines.length * 2.7 + 1.4).toFixed(2);
  }

  const edBoxReserve = card.showEditionBox ? 6.2 : 0;
  const barcodeReserve = card.showBarcode ? 12.2 : 0;

  let qrY = +(Math.max(afterLoreY, 44.5)).toFixed(2);
  let boxSize = card.qrSize;
  let overlapWarning = '';
  if (card.showQr) {
    const maxBottom = (card.footerText ? 81.2 : 85.0) - edBoxReserve - barcodeReserve;
    const captionH = card.qrCaption ? 4.2 : 0;
    const availableH = +(maxBottom - captionH - qrY).toFixed(2);
    if (availableH < card.qrSize) {
      boxSize = Math.max(12, availableH);
      overlapWarning = availableH < 16
        ? `Tight layout: ${card.credits.length} credit rows push the QR code down. Reduce credit font size, remove a row, or shrink QR.`
        : `QR auto-fit from ${card.qrSize}mm to ${boxSize.toFixed(1)}mm to avoid colliding with the footer.`;
    }
  }

  return { credStartY, lineH, divY, loreLines, afterLoreY, edBoxReserve, barcodeReserve, qrY, boxSize, overlapWarning };
}

function getHexLuminance(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
  if (!m) return 0;
  const toLin = (v) => {
    const c = parseInt(v, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(m[1]) + 0.7152 * toLin(m[2]) + 0.0722 * toLin(m[3]);
}

function getQrContrastWarning() {
  const fg = card.qrFgCol || '#0c0d10';
  const bg = card.qrBgCol || '#ffffff';
  const lFg = getHexLuminance(fg);
  const lBg = getHexLuminance(bg);
  if (lFg > lBg) {
    return 'Inverted QR colors (light ink on dark background) may fail on older phone cameras.';
  }
  const ratio = (Math.max(lFg, lBg) + 0.05) / (Math.min(lFg, lBg) + 0.05);
  if (ratio < 4.5) {
    return `Low QR contrast (${ratio.toFixed(1)}:1). Aim for 4.5:1+ for reliable scanning on matte paper.`;
  }
  return '';
}

function getCardBackOverlapWarning() {
  return computeCardBackLayout().overlapWarning;
}

function renderCardBackSVG(idPrefix, opts) {
  const { includeBleed = true, includeGuides = false, includeCropMarks = false, includeCutContour = false, widthAttr = '100%', heightAttr = '100%' } = opts || {};
  const cols = getCardColors();
  const base = buildCardBaseLayers(idPrefix, cols, includeBleed);
  const layout = computeCardBackLayout();
  const { credStartY, lineH, divY, loreLines, edBoxReserve, qrY, boxSize } = layout;

  // Two-column tracked credits (auto-fits per row so label & value never collide across center)
  let credSvg = `<g id="${idPrefix}credits-block" font-family="Montserrat, sans-serif" font-weight="700">`;
  card.credits.forEach((row, i) => {
    const y = +(credStartY + i * lineH).toFixed(2);
    const estL = measureSvgTextWidth(row.label, 'Montserrat', 700, card.credSize, card.credTrack);
    const estR = measureSvgTextWidth(row.value, 'Montserrat', 700, card.credSize, card.credTrack);
    const maxRowW = 43.5; // 46mm span minus 2.5mm center breathing gap
    const rowRatio = estL + estR > maxRowW && estL + estR > 0 ? maxRowW / (estL + estR) : 1;
    const rowFs = +Math.max(1.25, card.credSize * rowRatio).toFixed(2);
    const rowTr = +(card.credTrack * Math.min(1, rowRatio)).toFixed(2);
    credSvg += `<text x="11.5" y="${y}" font-size="${rowFs}" letter-spacing="${rowTr}" fill="${cols.gold}" text-anchor="start">${escXml(row.label)}</text>`;
    credSvg += `<text x="57.5" y="${y}" font-size="${rowFs}" letter-spacing="${rowTr}" fill="${cols.textCol}" text-anchor="end">${escXml(row.value)}</text>`;
  });
  credSvg += `</g>`;

  // Divider rule
  const divider = `<line x1="12" y1="${divY}" x2="57" y2="${divY}" stroke="${cols.gold}" stroke-width="0.3" opacity="0.65"/>`;

  // Optional Lore / Bio block OR Vintage Kaiju Stat Block below divider
  let loreSvg = '';
  if (card.backInfoMode === 'stats') {
    const ht = escXml((card.statHeight || '45m').trim());
    const wt = escXml((card.statWeight || '22,000t').trim());
    const orig = escXml((card.statOrigin || 'TOKYO BAY').trim());
    const metaStr = `HT ${ht} · WT ${wt} · ${orig}`;
    const mFit = fitSvgTextToWidth(metaStr, 1.7, 45.5, 0.14, 1.15, 'IBM Plex Mono', 700);
    const pwr = Math.max(10, Math.min(100, Number(card.statPower ?? 85)));
    const def = Math.max(10, Math.min(100, Number(card.statDefense ?? 70)));
    const spd = Math.max(10, Math.min(100, Number(card.statSpeed ?? 60)));
    const bars = [
      { lbl: 'PWR', val: pwr, y: +(divY + 5.2).toFixed(2) },
      { lbl: 'DEF', val: def, y: +(divY + 7.6).toFixed(2) },
      { lbl: 'SPD', val: spd, y: +(divY + 10.0).toFixed(2) },
    ];
    const barSvg = bars.map((b) => {
      const fillW = +((b.val / 100) * 33.5).toFixed(2);
      return `<text x="12.0" y="${b.y}" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="1.55" fill="${cols.gold}" dominant-baseline="central">${b.lbl}</text>
        <rect x="18.2" y="${(b.y - 0.85).toFixed(2)}" width="33.5" height="1.7" rx="0.35" fill="rgba(255,255,255,0.14)" stroke="${cols.gold}" stroke-width="0.18"/>
        <rect x="18.2" y="${(b.y - 0.85).toFixed(2)}" width="${fillW}" height="1.7" rx="0.35" fill="${cols.accent}"/>
        <text x="57.0" y="${b.y}" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="1.55" fill="${cols.textCol}" text-anchor="end" dominant-baseline="central">${b.val}</text>`;
    }).join('');
    loreSvg = `<g id="${idPrefix}kaiju-stats-block">
      <text x="34.5" y="${(divY + 2.5).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="${mFit.fontSize}" fill="${cols.textCol}" text-anchor="middle" letter-spacing="${mFit.tracking}"${mFit.textLengthAttr}>${metaStr}</text>
      ${barSvg}
    </g>`;
  } else if (loreLines.length) {
    loreSvg = `<g id="${idPrefix}lore-block" font-family="Montserrat, sans-serif" font-weight="500" font-size="1.85" fill="${cols.textCol}" opacity="0.92" text-anchor="middle">` +
      loreLines.map((ln, idx) => `<text x="34.5" y="${(divY + 3.4 + idx * 2.7).toFixed(2)}">${escXml(ln)}</text>`).join('') +
      `</g>`;
  }

  // Optional Hand-Numbering Box above footer
  let editionBoxSvg = '';
  if (card.showEditionBox) {
    const boxY = card.footerText ? 76.2 : 79.4;
    const edTotal = escXml((card.editionTotal || '50').trim() || '50');
    editionBoxSvg = `<g id="${idPrefix}edition-box">
      <rect x="21.5" y="${boxY}" width="26" height="5.2" rx="0.5" fill="none" stroke="${cols.gold}" stroke-width="0.35"/>
      <text x="24.5" y="${(boxY + 3.4).toFixed(2)}" font-family="Montserrat, sans-serif" font-weight="700" font-size="1.75" fill="${cols.gold}" letter-spacing="0.2">NO.</text>
      <line x1="29.5" y1="${(boxY + 3.9).toFixed(2)}" x2="38.2" y2="${(boxY + 3.9).toFixed(2)}" stroke="${cols.textCol}" stroke-width="0.25" opacity="0.75"/>
      <text x="45.2" y="${(boxY + 3.4).toFixed(2)}" font-family="Montserrat, sans-serif" font-weight="700" font-size="1.85" fill="${cols.textCol}" text-anchor="end">/ ${edTotal}</text>
    </g>`;
  }

  // Optional Retail Barcode (JAN / Code128) above edition box / footer
  let barcodeSvg = '';
  if (card.showBarcode) {
    const bcH = 10.6;
    const bcW = 32.0;
    const bcX = +(34.5 - bcW / 2).toFixed(2);
    const bcY = +((card.footerText ? 81.2 : 85.0) - edBoxReserve - bcH - 0.8).toFixed(2);
    const bars = buildBarcodeBarsSVG(card.barcodeVal, card.barcodeFormat, bcX + 2.0, bcY + 1.1, bcW - 4.0, 5.6);
    const valTxt = escXml((card.barcodeVal || '4589000100014').trim());
    const priceTxt = escXml((card.barcodePrice || '').trim());
    barcodeSvg = `<g id="${idPrefix}retail-barcode">
      <rect x="${bcX}" y="${bcY}" width="${bcW}" height="${bcH}" rx="0.6" fill="#ffffff" stroke="${cols.gold}" stroke-width="0.35"/>
      ${bars}
      <text x="${(bcX + 2.0).toFixed(2)}" y="${(bcY + 9.2).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="1.85" fill="#0c0d10" text-anchor="start">${valTxt}</text>
      ${priceTxt ? `<text x="${(bcX + bcW - 2.0).toFixed(2)}" y="${(bcY + 9.2).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="1.75" fill="#8B2320" text-anchor="end">${priceTxt}</text>` : ''}
    </g>`;
  }

  // Vector QR code block (Classic / Rounded / Dots / Kaiju Ink Creatures + Center Kaiju Emblem)
  let qrSvg = '';
  if (card.showQr) {
    const qrStyle = card.qrStyle || (card.qrRounded ? 'rounded' : 'classic');
    const qrFg = card.qrFgCol || '#0c0d10';
    const qrBg = card.qrBgCol || '#ffffff';
    const centerIcon = card.qrCenterIcon || 'kaiju';
    const effEcc = centerIcon !== 'none' ? 'H' : (qrStyle === 'kaiju' && card.qrEcc === 'L' ? 'M' : card.qrEcc);
    const mat = getQrMatrix(card.qrUrl, effEcc);
    const n = mat.length;
    const pad = Math.min(card.qrPad, +(boxSize * 0.16).toFixed(2));
    const innerSize = Math.max(8, boxSize - pad * 2);
    const mod = innerSize / n;
    const qrX = +(34.5 - boxSize / 2).toFixed(2);
    const ox = qrX + pad;
    const oy = qrY + pad;

    const isFinderCell = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

    // Reserve a clean ~15% center zone when a center Kaiju/Oni/Kanji badge is enabled (safe under ECC H 30%)
    const halfSpan = centerIcon !== 'none' ? Math.max(2, Math.floor(n * 0.175)) : -1;
    const midCell = (n - 1) / 2;
    const isCenterReserved = (r, c) =>
      halfSpan > 0 && Math.abs(r - midCell) <= halfSpan && Math.abs(c - midCell) <= halfSpan;

    let modulesSvg = '';

    if (qrStyle === 'kaiju') {
      // 1. Crisp unaltered 7x7 corner finder squares so phone cameras lock on immediately
      const drawFinder = (fr, fc) => {
        const fx = +(ox + fc * mod).toFixed(3);
        const fy = +(oy + fr * mod).toFixed(3);
        const s7 = +(7 * mod).toFixed(3);
        const s5 = +(5 * mod).toFixed(3);
        const s3 = +(3 * mod).toFixed(3);
        return `<rect x="${fx}" y="${fy}" width="${s7}" height="${s7}" rx="${(mod * 0.35).toFixed(3)}" fill="${qrFg}"/>
          <rect x="${(fx + mod).toFixed(3)}" y="${(fy + mod).toFixed(3)}" width="${s5}" height="${s5}" rx="${(mod * 0.22).toFixed(3)}" fill="${qrBg}"/>
          <rect x="${(fx + mod * 2).toFixed(3)}" y="${(fy + mod * 2).toFixed(3)}" width="${s3}" height="${s3}" rx="${(mod * 0.25).toFixed(3)}" fill="${qrFg}"/>`;
      };
      modulesSvg += drawFinder(0, 0) + drawFinder(0, n - 7) + drawFinder(n - 7, 0);

      // 2. Build organic merged ink creature bodies from touching data modules
      let bodyCircles = '';
      let bodyBridges = '';
      let solidBlocks = '';
      const isDataDark = (r, c) =>
        r >= 0 && r < n && c >= 0 && c < n && mat[r][c] && !isFinderCell(r, c) && !isCenterReserved(r, c);

      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (!isDataDark(r, c)) continue;
          const cx = +(ox + (c + 0.5) * mod).toFixed(3);
          const cy = +(oy + (r + 0.5) * mod).toFixed(3);
          bodyCircles += `<circle cx="${cx}" cy="${cy}" r="${(mod * 0.52).toFixed(3)}"/>`;
          if (isDataDark(r, c + 1)) {
            bodyBridges += `M${cx},${cy} H${(cx + mod).toFixed(3)} `;
          }
          if (isDataDark(r + 1, c)) {
            bodyBridges += `M${cx},${cy} V${(cy + mod).toFixed(3)} `;
          }
          if (isDataDark(r, c + 1) && isDataDark(r + 1, c) && isDataDark(r + 1, c + 1)) {
            solidBlocks += `<rect x="${cx}" y="${cy}" width="${mod.toFixed(3)}" height="${mod.toFixed(3)}"/>`;
          }
        }
      }

      // 3. Connected-component creature detailing: white woodblock eyes, dorsal ticks & highlights
      const visited = Array.from({ length: n }, () => new Uint8Array(n));
      let whiteDetails = '';
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (!isDataDark(r, c) || visited[r][c]) continue;
          const comp = [];
          const q = [[r, c]];
          visited[r][c] = 1;
          while (q.length) {
            const [cr, cc] = q.shift();
            comp.push([cr, cc]);
            for (const [dr, dc] of dirs) {
              const nr = cr + dr, nc = cc + dc;
              if (isDataDark(nr, nc) && !visited[nr][nc]) {
                visited[nr][nc] = 1;
                q.push([nr, nc]);
              }
            }
          }
          if (comp.length === 1) {
            // Tiny white ink specular fleck on standalone pebble dot
            const [pr, pc] = comp[0];
            const px = ox + (pc + 0.38) * mod;
            const py = oy + (pr + 0.36) * mod;
            whiteDetails += `<circle cx="${px.toFixed(3)}" cy="${py.toFixed(3)}" r="${(mod * 0.11).toFixed(3)}" fill="${qrBg}"/>`;
          } else if (comp.length >= 3) {
            // Find an endpoint or topmost cell to act as the kaiju creature's "head"
            let head = comp[0];
            for (const cell of comp) {
              let deg = 0;
              for (const [dr, dc] of dirs) if (isDataDark(cell[0] + dr, cell[1] + dc)) deg++;
              if (deg === 1) { head = cell; break; }
            }
            const hx = ox + (head[1] + 0.5) * mod;
            const hy = oy + (head[0] + 0.5) * mod;
            // Crisp white eye + tiny black pupil (kept small so cell center remains >82% dark)
            whiteDetails += `<circle cx="${(hx - mod * 0.08).toFixed(3)}" cy="${(hy - mod * 0.08).toFixed(3)}" r="${(mod * 0.17).toFixed(3)}" fill="${qrBg}"/>`;
            whiteDetails += `<circle cx="${(hx - mod * 0.06).toFixed(3)}" cy="${(hy - mod * 0.08).toFixed(3)}" r="${(mod * 0.075).toFixed(3)}" fill="${qrFg}"/>`;

            // Subtle white woodblock dorsal/belly rib hatches on longer creature bodies
            if (comp.length >= 5) {
              const sw = +(mod * 0.085).toFixed(3);
              const step = Math.max(2, Math.floor(comp.length / 3));
              for (let k = step; k < comp.length; k += step) {
                const [br, bc] = comp[k];
                if (br === head[0] && bc === head[1]) continue;
                const bx = ox + (bc + 0.5) * mod;
                const by = oy + (br + 0.5) * mod;
                const horiz = isDataDark(br, bc - 1) || isDataDark(br, bc + 1);
                if (horiz) {
                  whiteDetails += `<path d="M${(bx - mod * 0.14).toFixed(3)},${(by - mod * 0.24).toFixed(3)} Q${bx.toFixed(3)},${(by - mod * 0.12).toFixed(3)} ${(bx + mod * 0.14).toFixed(3)},${(by - mod * 0.24).toFixed(3)}" fill="none" stroke="${qrBg}" stroke-width="${sw}" stroke-linecap="round"/>`;
                } else {
                  whiteDetails += `<path d="M${(bx - mod * 0.24).toFixed(3)},${(by - mod * 0.14).toFixed(3)} Q${(bx - mod * 0.12).toFixed(3)},${by.toFixed(3)} ${(bx - mod * 0.24).toFixed(3)},${(by + mod * 0.14).toFixed(3)}" fill="none" stroke="${qrBg}" stroke-width="${sw}" stroke-linecap="round"/>`;
                }
              }
            }
          }
        }
      }

      modulesSvg += `<g fill="${qrFg}">${bodyCircles}${solidBlocks}</g>`;
      if (bodyBridges) {
        modulesSvg += `<path d="${bodyBridges}" fill="none" stroke="${qrFg}" stroke-width="${(mod * 0.9).toFixed(3)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      if (whiteDetails) {
        modulesSvg += `<g>${whiteDetails}</g>`;
      }
    } else {
      const rx = qrStyle === 'rounded' ? +(mod * 0.35).toFixed(3) : 0;
      let cells = '';
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (!mat[r][c] || isCenterReserved(r, c)) continue;
          const mx = +(ox + c * mod).toFixed(3);
          const my = +(oy + r * mod).toFixed(3);
          if (qrStyle === 'dots' && !isFinderCell(r, c)) {
            cells += `<circle cx="${(mx + mod * 0.5).toFixed(3)}" cy="${(my + mod * 0.5).toFixed(3)}" r="${(mod * 0.44).toFixed(3)}"/>`;
          } else {
            cells += `<rect x="${mx}" y="${my}" width="${(mod + 0.02).toFixed(3)}" height="${(mod + 0.02).toFixed(3)}"${rx ? ` rx="${rx}"` : ''}/>`;
          }
        }
      }
      modulesSvg = `<g fill="${qrFg}">${cells}</g>`;
    }

    // Optional Center Kaiju / Oni / Kanji Emblem
    let centerBadgeSvg = '';
    if (centerIcon !== 'none' && halfSpan > 0) {
      const cx = +(ox + innerSize / 2).toFixed(2);
      const cy = +(oy + innerSize / 2).toFixed(2);
      const badgeS = +((halfSpan * 2 + 1) * mod).toFixed(2);
      const halfB = badgeS / 2;
      let iconInner = '';
      if (centerIcon === 'kaiju') {
        // Stylized Godzilla / Kaiju roaring profile silhouette with jagged dorsal plates
        const sc = badgeS / 24;
        iconInner = `<g transform="translate(${(cx - halfB).toFixed(2)},${(cy - halfB).toFixed(2)}) scale(${sc.toFixed(4)})">
          <path d="M5.2,20.5 L6.2,16.5 L4.0,15.6 L5.6,13.6 L3.6,12.2 L5.8,10.5 L4.5,8.6 L7.0,7.8 L6.8,5.6 L9.4,5.4 L11.4,4.2 L16.8,4.6 L19.6,6.8 L19.4,8.6 L15.2,9.2 L18.6,10.6 L18.0,12.4 L13.8,12.2 L15.8,15.0 L18.4,16.2 L17.6,18.0 L14.4,17.4 L15.2,20.5 Z" fill="${qrFg}"/>
          <circle cx="13.8" cy="6.6" r="0.95" fill="${qrBg}"/>
          <path d="M16.2,8.4 L17.0,9.4 L17.8,8.5 M15.6,11.4 L16.5,10.5 L17.3,11.5" fill="none" stroke="${qrBg}" stroke-width="0.65" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M8.5,12.6 Q10.8,13.0 12.2,12.2 M8.2,15.0 Q10.6,15.5 12.0,14.6 M7.9,17.4 Q10.4,17.9 11.8,17.0" fill="none" stroke="${qrBg}" stroke-width="0.6" stroke-linecap="round"/>
        </g>`;
      } else if (centerIcon === 'oni') {
        const sc = badgeS / 24;
        iconInner = `<g transform="translate(${(cx - halfB).toFixed(2)},${(cy - halfB).toFixed(2)}) scale(${sc.toFixed(4)})">
          <path d="M7.2,8.2 L5.0,3.2 L9.5,6.2 Q12,5.4 14.5,6.2 L19.0,3.2 L16.8,8.2 C19.5,10.2 19.6,14.8 17.6,17.6 C15.8,20.1 8.2,20.1 6.4,17.6 C4.4,14.8 4.5,10.2 7.2,8.2 Z" fill="${qrFg}"/>
          <path d="M7.6,11.6 L10.6,12.6 L7.8,13.6 Z M16.4,11.6 L13.4,12.6 L16.2,13.6 Z" fill="${qrBg}"/>
          <path d="M8.4,16.4 Q12,18.2 15.6,16.4" fill="none" stroke="${qrBg}" stroke-width="1.1" stroke-linecap="round"/>
          <path d="M9.6,16.7 L10.3,15.1 L11.0,16.9 M13.0,16.9 L13.7,15.1 L14.4,16.7" fill="${qrBg}"/>
        </g>`;
      } else if (centerIcon === 'kanji') {
        const s = stickers[ui.activeIdx] || stickers[0];
        const kf = findFont((s && s.kanjiFont) || 'Yuji Boku', KANJI_FONTS);
        const kTxt = escXml((s && s.kanjiText) || '首');
        iconInner = `<text x="${cx}" y="${(cy + 0.15).toFixed(2)}" font-family="'${kf.family}', serif" font-weight="${kf.weight}" font-size="${(badgeS * 0.62).toFixed(2)}" fill="${qrFg}" text-anchor="middle" dominant-baseline="central">${kTxt}</text>`;
      }
      centerBadgeSvg = `<g id="${idPrefix}qr-center-badge">
        <rect x="${(cx - halfB).toFixed(2)}" y="${(cy - halfB).toFixed(2)}" width="${badgeS}" height="${badgeS}" rx="${(mod * 0.7).toFixed(2)}" fill="${qrBg}" stroke="${qrFg}" stroke-width="${(mod * 0.28).toFixed(3)}"/>
        ${iconInner}
      </g>`;
    }

    const boxRect = card.qrWhiteBox
      ? `<rect x="${qrX}" y="${qrY}" width="${boxSize}" height="${boxSize}" rx="0.8" fill="${qrBg}" stroke="${cols.gold}" stroke-width="0.45"/>`
      : `<rect x="${qrX}" y="${qrY}" width="${boxSize}" height="${boxSize}" rx="0.8" fill="${qrBg}"/>`;

    const capY = +(qrY + boxSize + 3.6).toFixed(2);
    qrSvg = `<g id="${idPrefix}qr-code">
      ${boxRect}
      ${modulesSvg}
      ${centerBadgeSvg}
      ${card.qrCaption ? (() => {
        const qFit = fitSvgTextToWidth(card.qrCaption, 2.05, 47.5, 0.18, 1.3, 'Montserrat', 600);
        return `<text x="34.5" y="${capY}" font-family="Montserrat, sans-serif" font-weight="600" font-size="${qFit.fontSize}" fill="${cols.textCol}" text-anchor="middle" letter-spacing="${qFit.tracking}"${qFit.textLengthAttr}>${escXml(card.qrCaption)}</text>`;
      })() : ''}
    </g>`;
  }

  // Optional Vermilion Artist Rakkan Stamp (bottom-right)
  let rakkanDef = '';
  let rakkanSvg = '';
  if (card.showRakkan) {
    const customRak = typeof getCardRakkanCustomUrl === 'function' ? getCardRakkanCustomUrl() : null;
    if (customRak) {
      rakkanSvg = `<g id="${idPrefix}rakkan-stamp" transform="translate(56.2,79.8)">
        <image href="${customRak}" x="-3.8" y="-3.8" width="7.6" height="7.6" preserveAspectRatio="xMidYMid meet"/>
      </g>`;
    } else {
      const s = stickers[ui.activeIdx] || stickers[0];
      const kf = findFont((s && s.kanjiFont) || 'Yuji Boku', KANJI_FONTS);
      const rTxt = escXml((card.rakkanText || '首').trim() || '首');
      const rSize = rTxt.length > 1 ? 3.2 : 4.4;
      rakkanDef = `<filter id="${idPrefix}rakkanF" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="3" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="0.32" xChannelSelector="R" yChannelSelector="G"/>
      </filter>`;
      rakkanSvg = `<g id="${idPrefix}rakkan-stamp" transform="translate(56.2,79.8)" filter="url(#${idPrefix}rakkanF)">
        <rect x="-3.4" y="-3.4" width="6.8" height="6.8" rx="0.5" fill="#A9261D" stroke="#7A1811" stroke-width="0.25"/>
        <rect x="-2.8" y="-2.8" width="5.6" height="5.6" rx="0.25" fill="none" stroke="#FAF3E3" stroke-width="0.24" stroke-dasharray="3.4,0.4,2.8,0.3"/>
        <text x="0" y="0.2" font-family="'${kf.family}', serif" font-weight="${kf.weight}" font-size="${rSize}" fill="#FAF3E3" text-anchor="middle" dominant-baseline="central">${rTxt}</text>
      </g>`;
    }
  }

  // Optional Print-Shop Quality Inspection Stamp (検 · Okuzuke, bottom-left)
  let kenSvg = '';
  if (card.showKenStamp) {
    const s = stickers[ui.activeIdx] || stickers[0];
    const kf = findFont((s && s.kanjiFont) || 'Yuji Boku', KANJI_FONTS);
    kenSvg = `<g id="${idPrefix}ken-stamp" transform="translate(12.8,79.8)" opacity="0.88">
      <circle cx="0" cy="0" r="2.75" fill="none" stroke="${cols.gold}" stroke-width="0.3"/>
      <circle cx="0" cy="0" r="2.25" fill="none" stroke="${cols.gold}" stroke-width="0.14" stroke-dasharray="1.8,0.4"/>
      <text x="0" y="0.18" font-family="'${kf.family}', serif" font-weight="${kf.weight}" font-size="2.9" fill="${cols.gold}" text-anchor="middle" dominant-baseline="central">検</text>
    </g>`;
  }

  const footerMaxW = card.showRakkan || card.showKenStamp ? 34.5 : 47.0;
  const footerSvg = card.footerText
    ? (() => {
        const fFit = fitSvgTextToWidth(card.footerText, 1.65, footerMaxW, 0.32, 1.15, 'Montserrat', 700);
        return `<text id="${idPrefix}footer-line" x="34.5" y="84.4" font-family="Montserrat, sans-serif" font-weight="700" font-size="${fFit.fontSize}" fill="${cols.gold}" opacity="0.85" text-anchor="middle" letter-spacing="${fFit.tracking}"${fFit.textLengthAttr}>${escXml(card.footerText)}</text>`;
      })()
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${base.vb}" width="${widthAttr}" height="${heightAttr}">
    <defs>${base.defs}${rakkanDef}</defs>
    ${base.layers}
    ${buildCardHeaderSVG(cols, CARD_HEADER_CENTER_Y, true)}
    ${credSvg}
    ${divider}
    ${loreSvg}
    ${qrSvg}
    ${barcodeSvg}
    ${editionBoxSvg}
    ${kenSvg}
    ${rakkanSvg}
    ${footerSvg}
    ${includeCutContour ? (() => { const cr = Math.max(0, Math.min(6, Number(card.cornerRadius ?? 2.5))); return `<g id="CutContour"><rect x="3" y="3" width="63" height="88"${cr > 0 ? ` rx="${cr}" ry="${cr}"` : ''} fill="none" stroke="#EC008C" stroke-width="0.2"/></g>`; })() : ''}
    ${includeBleed && includeCropMarks ? buildCardCropMarksSVG() : ''}
    ${includeGuides ? buildCardGuidesSVG(false) : ''}
  </svg>`;
}


// folded sofubi bag header card (100x80mm flat -> 100x40mm folded) & 30x110mm ofuda strip
// fun lore: vintage bullmark header cards were stapled right through the top bag lip
function buildRectCropMarksSVG(x, y, w, h, foldY) {
  const m = 2.6;
  const g = 0.6;
  let lines = `
    <line x1="${x - m}" y1="${y}" x2="${x - g}" y2="${y}"/><line x1="${x}" y1="${y - m}" x2="${x}" y2="${y - g}"/>
    <line x1="${x + w + g}" y1="${y}" x2="${x + w + m}" y2="${y}"/><line x1="${x + w}" y1="${y - m}" x2="${x + w}" y2="${y - g}"/>
    <line x1="${x - m}" y1="${y + h}" x2="${x - g}" y2="${y + h}"/><line x1="${x}" y1="${y + h + g}" x2="${x}" y2="${y + h + m}"/>
    <line x1="${x + w + g}" y1="${y + h}" x2="${x + w + m}" y2="${y + h}"/><line x1="${x + w}" y1="${y + h + g}" x2="${x + w}" y2="${y + h + m}"/>`;
  if (typeof foldY === 'number') {
    lines += `
    <line x1="${x - m}" y1="${foldY}" x2="${x - g}" y2="${foldY}" stroke-dasharray="0.8,0.5"/>
    <line x1="${x + w + g}" y1="${foldY}" x2="${x + w + m}" y2="${foldY}" stroke-dasharray="0.8,0.5"/>`;
  }
  return `<g id="press-crop-marks" pointer-events="none" stroke-linecap="butt">
    <g stroke="#ffffff" stroke-width="0.34" opacity="0.8">${lines}</g>
    <g stroke="#000000" stroke-width="0.14">${lines}</g>
  </g>`;
}

function buildHeaderHolePathD(holeType, cx, cy) {
  if (holeType === 'round') {
    const r = 3.0;
    return `M ${(cx - r).toFixed(2)},${cy.toFixed(2)} A ${r},${r} 0 1,0 ${(cx + r).toFixed(2)},${cy.toFixed(2)} A ${r},${r} 0 1,0 ${(cx - r).toFixed(2)},${cy.toFixed(2)} Z`;
  }
  if (holeType === 'euro') {
    const hw = 9.0, rh = 1.9, nw = 3.2, nh = 2.0;
    const yTop = cy - rh, yBot = cy + rh;
    return [
      `M ${(cx - hw + rh).toFixed(2)},${yTop.toFixed(2)}`,
      `L ${(cx - nw).toFixed(2)},${yTop.toFixed(2)}`,
      `A ${nw},${nh} 0 0,1 ${(cx + nw).toFixed(2)},${yTop.toFixed(2)}`,
      `L ${(cx + hw - rh).toFixed(2)},${yTop.toFixed(2)}`,
      `A ${rh},${rh} 0 0,1 ${(cx + hw - rh).toFixed(2)},${yBot.toFixed(2)}`,
      `L ${(cx - hw + rh).toFixed(2)},${yBot.toFixed(2)}`,
      `A ${rh},${rh} 0 0,1 ${(cx - hw + rh).toFixed(2)},${yTop.toFixed(2)} Z`,
    ].join(' ');
  }
  return '';
}

// Die-cut folded half silhouette (y=0 is fold edge, y=halfH is bottom staple edge)
function buildHeaderHalfSilhouetteD(shape, W, halfH) {
  if (shape === 'arched') {
    const sh = Math.min(18, W * 0.17);
    const drop = Math.min(6.5, halfH * 0.16);
    const r = 3.0;
    return `M ${sh.toFixed(2)},0 L ${(W - sh).toFixed(2)},0 Q ${W.toFixed(2)},0 ${W.toFixed(2)},${drop.toFixed(2)} L ${W.toFixed(2)},${(halfH - r).toFixed(2)} Q ${W.toFixed(2)},${halfH.toFixed(2)} ${(W - r).toFixed(2)},${halfH.toFixed(2)} L ${r.toFixed(2)},${halfH.toFixed(2)} Q 0,${halfH.toFixed(2)} 0,${(halfH - r).toFixed(2)} L 0,${drop.toFixed(2)} Q 0,0 ${sh.toFixed(2)},0 Z`;
  }
  if (shape === 'scalloped') {
    const segs = 6;
    const sw = W / segs;
    const baseY = halfH - 2.6;
    let bot = `L ${W.toFixed(2)},${baseY.toFixed(2)}`;
    for (let i = segs - 1; i >= 0; i--) {
      const x1 = i * sw;
      const xm = x1 + sw / 2;
      bot += ` Q ${xm.toFixed(2)},${(halfH + 1.4).toFixed(2)} ${x1.toFixed(2)},${baseY.toFixed(2)}`;
    }
    return `M 0,0 L ${W.toFixed(2)},0 ${bot} Z`;
  }
  if (shape === 'notched') {
    const n = 4.6;
    return `M ${n},0 L ${(W - n).toFixed(2)},0 A ${n},${n} 0 0,0 ${W.toFixed(2)},${n} L ${W.toFixed(2)},${(halfH - n).toFixed(2)} A ${n},${n} 0 0,0 ${(W - n).toFixed(2)},${halfH.toFixed(2)} L ${n},${halfH.toFixed(2)} A ${n},${n} 0 0,0 0,${(halfH - n).toFixed(2)} L 0,${n} A ${n},${n} 0 0,0 ${n},0 Z`;
  }
  return `M 0,0 H ${W} V ${halfH} H 0 Z`;
}

// Mirrored flat-sheet die-cut silhouette across the center fold line (y = H/2)
function buildHeaderFlatSilhouetteD(shape, W, H) {
  const halfH = H / 2;
  if (shape === 'arched') {
    const sh = Math.min(18, W * 0.17);
    const drop = Math.min(6.5, halfH * 0.16);
    const r = 3.0;
    return [
      `M ${r},0 L ${(W - r).toFixed(2)},0 Q ${W},0 ${W},${r}`,
      `L ${W},${(halfH - drop).toFixed(2)} Q ${W},${halfH} ${(W - sh).toFixed(2)},${halfH}`,
      `Q ${W},${halfH} ${W},${(halfH + drop).toFixed(2)}`,
      `L ${W},${(H - r).toFixed(2)} Q ${W},${H} ${(W - r).toFixed(2)},${H}`,
      `L ${r},${H} Q 0,${H} 0,${(H - r).toFixed(2)}`,
      `L 0,${(halfH + drop).toFixed(2)} Q 0,${halfH} ${sh.toFixed(2)},${halfH}`,
      `Q 0,${halfH} 0,${(halfH - drop).toFixed(2)}`,
      `L 0,${r} Q 0,0 ${r},0 Z`,
    ].join(' ');
  }
  if (shape === 'scalloped') {
    const segs = 6;
    const sw = W / segs;
    let topEdge = `M 0,2.6`;
    for (let i = 0; i < segs; i++) {
      const x2 = (i + 1) * sw;
      const xm = i * sw + sw / 2;
      topEdge += ` Q ${xm.toFixed(2)},-1.4 ${x2.toFixed(2)},2.6`;
    }
    let botEdge = `L ${W.toFixed(2)},${(H - 2.6).toFixed(2)}`;
    for (let i = segs - 1; i >= 0; i--) {
      const x1 = i * sw;
      const xm = x1 + sw / 2;
      botEdge += ` Q ${xm.toFixed(2)},${(H + 1.4).toFixed(2)} ${x1.toFixed(2)},${(H - 2.6).toFixed(2)}`;
    }
    return `${topEdge} ${botEdge} Z`;
  }
  if (shape === 'notched') {
    const n = 4.6;
    return [
      `M ${n},0 L ${(W - n).toFixed(2)},0 A ${n},${n} 0 0,0 ${W},${n}`,
      `L ${W},${(halfH - n).toFixed(2)} A ${n},${n} 0 0,0 ${(W - n).toFixed(2)},${halfH}`,
      `A ${n},${n} 0 0,0 ${W},${(halfH + n).toFixed(2)}`,
      `L ${W},${(H - n).toFixed(2)} A ${n},${n} 0 0,0 ${(W - n).toFixed(2)},${H}`,
      `L ${n},${H} A ${n},${n} 0 0,0 0,${(H - n).toFixed(2)}`,
      `L 0,${(halfH + n).toFixed(2)} A ${n},${n} 0 0,0 ${n},${halfH}`,
      `A ${n},${n} 0 0,0 0,${(halfH - n).toFixed(2)}`,
      `L 0,${n} A ${n},${n} 0 0,0 ${n},0 Z`,
    ].join(' ');
  }
  return `M 0,0 H ${W} V ${H} H 0 Z`;
}

// Weathered circular collector / studio rubber stamp (pure SVG curved arcs + ink distress)
function buildHeaderCollectorStampSVG(idPrefix, cx, cy, r, topText, botText, centerText, inkCol, kFont) {
  const topStr = escXml((topText || 'LIMITED EDITION').trim().toUpperCase());
  const botStr = escXml((botText || 'SOFT VINYL TOY').trim().toUpperCase());
  const ctrStr = escXml((centerText || '限定').trim());
  const arcR = +(r * 0.72).toFixed(2);
  const innerR = +(r * 0.52).toFixed(2);
  const topD = `M ${(cx - arcR).toFixed(2)},${cy.toFixed(2)} A ${arcR},${arcR} 0 1,1 ${(cx + arcR).toFixed(2)},${cy.toFixed(2)}`;
  const botD = `M ${(cx - arcR).toFixed(2)},${cy.toFixed(2)} A ${arcR},${arcR} 0 1,0 ${(cx + arcR).toFixed(2)},${cy.toFixed(2)}`;
  const ringFs = +(r * 0.21).toFixed(2);
  const ctrFs = +(ctrStr.length > 2 ? r * 0.34 : r * 0.54).toFixed(2);
  return `<g id="${idPrefix}collector-stamp" transform="rotate(-11 ${cx.toFixed(2)} ${cy.toFixed(2)})" filter="url(#${idPrefix}hcStampF)" opacity="0.88">
    <defs>
      <path id="${idPrefix}stTopArc" d="${topD}" fill="none"/>
      <path id="${idPrefix}stBotArc" d="${botD}" fill="none"/>
    </defs>
    <circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="rgba(169,38,29,0.08)" stroke="${inkCol}" stroke-width="0.52" stroke-dasharray="11,0.4,7,0.3"/>
    <circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(r - 0.85).toFixed(2)}" fill="none" stroke="${inkCol}" stroke-width="0.22"/>
    <circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${innerR}" fill="none" stroke="${inkCol}" stroke-width="0.28"/>
    <circle cx="${(cx - arcR).toFixed(2)}" cy="${cy.toFixed(2)}" r="0.38" fill="${inkCol}"/>
    <circle cx="${(cx + arcR).toFixed(2)}" cy="${cy.toFixed(2)}" r="0.38" fill="${inkCol}"/>
    <text font-family="IBM Plex Mono, Montserrat, sans-serif" font-weight="700" font-size="${ringFs}" fill="${inkCol}" letter-spacing="0.25"><textPath href="#${idPrefix}stTopArc" startOffset="50%" text-anchor="middle">${topStr}</textPath></text>
    <text font-family="IBM Plex Mono, Montserrat, sans-serif" font-weight="700" font-size="${ringFs}" fill="${inkCol}" letter-spacing="0.22"><textPath href="#${idPrefix}stBotArc" startOffset="50%" text-anchor="middle">${botStr}</textPath></text>
    <text x="${cx.toFixed(2)}" y="${(cy + 0.25).toFixed(2)}" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="${ctrFs}" fill="${inkCol}" text-anchor="middle" dominant-baseline="central">${ctrStr}</text>
  </g>`;
}

// Showa Kaiju Title Warper (Straight / Showa Arch / Kaiju Wave / 70s Hero Bulge) + optional Riso misregistration
function buildHeaderTitleSVG(idPrefix, titleStr, cx, cy, maxW, desiredFs, hFont, cols, warpMode, risoOn) {
  const fit = fitSvgTextToWidth(titleStr, desiredFs, maxW, 0.22, 3.2, hFont.family, hFont.weight);
  const esc = escXml(titleStr);
  const risoGhost = risoOn
    ? `<text x="${(cx + 0.55).toFixed(2)}" y="${(cy + 0.45).toFixed(2)}" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="#E12553" opacity="0.48" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>`
    : '';

  if (warpMode === 'arch') {
    const hw = +(maxW * 0.52).toFixed(2);
    const lift = +(Math.min(5.2, fit.fontSize * 0.55)).toFixed(2);
    const pathId = `${idPrefix}hcTitleArc`;
    const d = `M ${(cx - hw).toFixed(2)},${(cy + lift * 0.48).toFixed(2)} Q ${cx.toFixed(2)},${(cy - lift).toFixed(2)} ${(cx + hw).toFixed(2)},${(cy + lift * 0.48).toFixed(2)}`;
    const risoArc = risoOn
      ? `<text transform="translate(0.55,0.45)" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="#E12553" opacity="0.48"><textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${esc}</textPath></text>`
      : '';
    return `<defs><path id="${pathId}" d="${d}" fill="none"/></defs>
      ${risoArc}
      <text transform="translate(0,0.85)" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="#0a0a0c" stroke="#0a0a0c" stroke-width="0.95" stroke-linejoin="round"><textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${esc}</textPath></text>
      <text font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="${cols.gold}" stroke="#0a0a0c" stroke-width="0.55" paint-order="stroke fill" stroke-linejoin="round"><textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${esc}</textPath></text>`;
  }

  if (warpMode === 'wave') {
    const hw = +(maxW * 0.52).toFixed(2);
    const amp = +(Math.min(3.6, fit.fontSize * 0.42)).toFixed(2);
    const pathId = `${idPrefix}hcTitleWave`;
    const d = `M ${(cx - hw).toFixed(2)},${(cy + amp * 0.3).toFixed(2)} C ${(cx - hw * 0.35).toFixed(2)},${(cy - amp).toFixed(2)} ${(cx + hw * 0.35).toFixed(2)},${(cy + amp).toFixed(2)} ${(cx + hw).toFixed(2)},${(cy - amp * 0.3).toFixed(2)}`;
    const risoWave = risoOn
      ? `<text transform="translate(0.55,0.45)" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="#00A6A6" opacity="0.46"><textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${esc}</textPath></text>`
      : '';
    return `<defs><path id="${pathId}" d="${d}" fill="none"/></defs>
      ${risoWave}
      <text transform="translate(0.45,0.75)" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="${cols.accent}" stroke="#0a0a0c" stroke-width="0.85" stroke-linejoin="round"><textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${esc}</textPath></text>
      <text font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="${cols.gold}" stroke="#0a0a0c" stroke-width="0.55" paint-order="stroke fill" stroke-linejoin="round"><textPath href="#${pathId}" startOffset="50%" text-anchor="middle">${esc}</textPath></text>`;
  }

  if (warpMode === 'bulge') {
    return `<g transform="translate(${cx.toFixed(2)},${cy.toFixed(2)}) skewX(-9) scale(1.03,1.12)">
      ${risoOn ? `<text x="0.65" y="0.5" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="#E12553" opacity="0.52" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>` : ''}
      <text x="0.55" y="1.1" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="#0a0a0c" stroke="#0a0a0c" stroke-width="1.1" stroke-linejoin="round" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>
      <text x="0.28" y="0.55" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="${cols.accent}" stroke="${cols.accent}" stroke-width="0.7" stroke-linejoin="round" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>
      <text x="0" y="0" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="${cols.gold}" stroke="#0a0a0c" stroke-width="0.55" paint-order="stroke fill" stroke-linejoin="round" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>
    </g>`;
  }

  return `${risoGhost}<text x="${cx.toFixed(2)}" y="${cy.toFixed(2)}" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fit.fontSize}" fill="${cols.gold}" stroke="#0a0a0c" stroke-width="0.5" paint-order="stroke fill" text-anchor="middle" dominant-baseline="central"${fit.textLengthAttr}>${esc}</text>`;
}

function wrapTextToLines(str, maxWidthMm, fontFamily, fontWeight, fontSize, maxLines) {
  const clean = String(str || '').trim();
  if (!clean) return [];
  const hasSpaces = /\s/.test(clean) && !/[\u3040-\u9fff]/.test(clean);
  const tokens = hasSpaces ? clean.split(/\s+/) : Array.from(clean);
  const joiner = hasSpaces ? ' ' : '';
  const lines = [];
  let cur = '';
  for (const tok of tokens) {
    const test = cur ? cur + joiner + tok : tok;
    const w = measureSvgTextWidth(test, fontFamily, fontWeight, fontSize, 0.05);
    if (w > maxWidthMm && cur) {
      lines.push(cur);
      cur = tok;
      if (lines.length >= maxLines) break;
    } else {
      cur = test;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

function renderHeaderCardSVG(idPrefix, opts) {
  const {
    includeGuides = true,
    foldedOnly = false,
    viewMode = null,
    includeBleed = false,
    includeCropMarks = false,
    includeCutContour = false,
    layers = null,
    widthAttr = '100%',
    heightAttr = '100%',
  } = opts || {};

  const mode = viewMode || (foldedOnly ? 'folded-front' : 'flat');
  const isFlat = mode === 'flat';
  const showBackLayer = !layers || layers.back !== false;
  const showFrontLayer = !layers || layers.front !== false;

  const dims = typeof getHeaderCardDims === 'function' ? getHeaderCardDims() : { w: 100, h: 80 };
  const W = dims.w;
  const H = dims.h;
  const halfH = H / 2;
  const cx = W / 2;

  const cols = getCardColors();
  const backTheme = card.hcBackTheme || 'match';
  const bCols = backTheme === 'washi'
    ? { baseBg: '#F4ECDC', gold: '#8B2320', accent: '#B8862D', patInk: '#B89B66', textCol: '#1D1B18' }
    : backTheme === 'white'
    ? { baseBg: '#FFFFFF', gold: '#1D1B18', accent: '#8B2320', patInk: '#CBD5E1', textCol: '#111114' }
    : backTheme === 'sumi'
    ? { baseBg: '#111114', gold: '#D6A842', accent: '#B82025', patInk: '#D6A842', textCol: '#F5F2EA' }
    : cols;
  const s = stickers[ui.activeIdx] || stickers[0];
  const hFont = findFont(card.headFont, TITLE_FONTS);
  const kFont = findFont(s.kanjiFont || 'Yuji Boku', KANJI_FONTS);
  const patTile = parseFloat((5.5 * card.patScale).toFixed(2));
  const patDef = card.pattern !== 'none' ? buildCutlerPatternDef(`${idPrefix}hcPat`, card.pattern, cols.patInk, cols.patInk, patTile, 0.22) : '';
  const op = (card.patOp / 100).toFixed(2);
  const useBleed = !!includeBleed && isFlat;
  const bgX = useBleed ? -3 : 0;
  const bgY = useBleed ? -3 : 0;
  const bgW = useBleed ? W + 6 : W;
  const bgH = useBleed ? H + 6 : H;

  const holeType = card.hcHoleType || 'none';
  const hasHole = holeType !== 'none';
  const holeDist = 6.2;
  const shape = card.hcShape || 'rect';
  const warpMode = card.hcTitleWarp || 'none';
  const risoOn = !!card.hcRisoMode;
  const agedOn = !!card.hcAgedCard;
  const stampMode = card.hcStampMode || 'none';

  const topSafe = hasHole ? 10.6 : shape === 'arched' ? 6.6 : 5.4;
  const botSafe = halfH - (shape === 'scalloped' ? 7.8 : 6.6);
  const safeH = Math.max(15, botSafe - topSafe);
  const safeMidY = +(topSafe + safeH / 2).toFixed(2);

  const frontLayout = card.hcFrontLayout || 'left-art';
  const backLayout = card.hcBackLayout || 'caution';
  const fTitleStr = (s.titleText || 'TOY').trim();
  const fBrandStr = (card.brandLeft || 'SOFUBI STUDIO').trim();
  const colorwayStr = (card.hcColorway || '').trim();
  const matStr = (card.hcMaterial || 'PVC / SOFT VINYL · MADE IN JAPAN').trim();
  const copyStr = (card.hcCopyright || `© ${fBrandStr}`).trim();
  const ageStr = (card.hcAgeNote || '対象年齢15歳以上 / FOR ADULT COLLECTORS AGES 15+').trim();
  const cautionBody = (card.hcCautionBody || '').trim();

  const wornFilterAttr = agedOn ? ` filter="url(#${idPrefix}hcWornF)"` : '';

  const halfSilD = buildHeaderHalfSilhouetteD(shape, W, halfH);
  const flatSilD = buildHeaderFlatSilhouetteD(shape, W, H);
  const extraDefs = `
    <clipPath id="${idPrefix}hcHalfClip"><path d="${halfSilD}"/></clipPath>
    <clipPath id="${idPrefix}hcFlatClip"><path d="${flatSilD}"/></clipPath>
    <filter id="${idPrefix}hcStampF" x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" seed="11" result="stN"/>
      <feDisplacementMap in="SourceGraphic" in2="stN" scale="0.42" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    ${agedOn ? `<filter id="${idPrefix}hcWornF" x="-4%" y="-4%" width="108%" height="108%">
      <feTurbulence type="fractalNoise" baseFrequency="0.32" numOctaves="2" seed="19" result="wN"/>
      <feDisplacementMap in="SourceGraphic" in2="wN" scale="0.28" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="${idPrefix}hcPaperGrainF">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="42" result="gN"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.86  0 0 0 0 0.78  0 0 0 0 0.62  0 0 0 0.16 0"/>
    </filter>` : ''}
    ${risoOn ? `<pattern id="${idPrefix}hcRisoDots" width="1.65" height="1.65" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <circle cx="0.82" cy="0.82" r="0.34" fill="#0c0d10" opacity="0.28"/>
    </pattern>` : ''}
  `;

  const stampR = Math.min(7.4, safeH * 0.28);
  const frontStampSvg = stampMode === 'front'
    ? buildHeaderCollectorStampSVG(`${idPrefix}f`, W - stampR - 5.8, botSafe - stampR + 1.8, stampR, card.hcStampTop, card.hcStampBottom, card.hcStampCenter, '#A9261D', kFont)
    : '';
  const backStampSvg = stampMode === 'back'
    ? buildHeaderCollectorStampSVG(`${idPrefix}b`, W - stampR - 6.0, topSafe + stampR - 0.5, stampR, card.hcStampTop, card.hcStampBottom, card.hcStampCenter, '#A9261D', kFont)
    : '';

  const hcArtHref = (typeof getCardHeaderArtUrl === 'function' && getCardHeaderArtUrl()) || getStickerArtUrl(s);
  const buildFrontContent = () => {
    const risoFrameEcho = risoOn
      ? `<rect x="3.4" y="3.3" width="${W - 6}" height="${halfH - 6}" fill="none" stroke="#00A6A6" stroke-width="0.45" opacity="0.45"/>`
      : '';
    const frame = `${risoFrameEcho}
      <rect x="3" y="3" width="${W - 6}" height="${halfH - 6}" fill="none" stroke="${cols.gold}" stroke-width="0.6"/>
      <rect x="4.5" y="4.5" width="${W - 9}" height="${halfH - 9}" fill="none" stroke="${cols.accent}" stroke-width="0.32"/>`;

    let colorwayPill = '';
    if (colorwayStr) {
      const cwFit = fitSvgTextToWidth(colorwayStr, 2.2, Math.min(26, W * 0.25), 0.18, 1.4, 'IBM Plex Mono', 700);
      const pw = Math.min(28, Math.max(14, measureSvgTextWidth(colorwayStr, 'IBM Plex Mono', 700, cwFit.fontSize, cwFit.tracking) + 3.6));
      const px = +(W - 6.2 - pw).toFixed(2);
      const py = 5.6;
      colorwayPill = `<g id="${idPrefix}hc-colorway">
        <rect x="${px}" y="${py}" width="${pw.toFixed(2)}" height="4.4" rx="0.7" fill="${cols.accent}" stroke="${cols.gold}" stroke-width="0.28"/>
        <text x="${(px + pw / 2).toFixed(2)}" y="${(py + 2.3).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="${cwFit.fontSize}" fill="#FAF4E6" text-anchor="middle" dominant-baseline="central" letter-spacing="${cwFit.tracking}"${cwFit.textLengthAttr}>${escXml(colorwayStr)}</text>
      </g>`;
    }

    if (frontLayout === 'centered') {
      const titleMaxW = W - 18;
      const titleBase = Math.min(10.2, safeH * 0.40);
      const fBrand = fitSvgTextToWidth(fBrandStr, Math.min(3.1, safeH * 0.14), titleMaxW - 8, 0.35, 1.5, 'Montserrat', 700);
      const titleY = +(hasHole ? topSafe + safeH * 0.42 : topSafe + safeH * 0.54).toFixed(2);
      const brandY = +(Math.min(botSafe - 1.4, titleY + titleBase * 0.65 + 2.6)).toFixed(2);
      const titleSvg = buildHeaderTitleSVG(`${idPrefix}fc`, fTitleStr, cx, titleY, titleMaxW, titleBase, hFont, cols, warpMode, risoOn);
      const flank = hasHole
        ? `${buildCutlerEmblemSVG(card.headEmblem || 'kiku', 12.5, 9.2, 3.2, cols.gold, cols.accent, cols.baseBg, s.kanjiText, s.kanjiFont)}
           ${!colorwayStr ? `<text x="${(W - 11.5).toFixed(1)}" y="9.8" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="5.4" fill="${cols.accent}" text-anchor="middle" dominant-baseline="central">${escXml(s.kanjiText || '首')}</text>` : ''}`
        : buildCutlerEmblemSVG(card.headEmblem || 'kiku', cx, topSafe + 3.4, 3.4, cols.gold, cols.accent, cols.baseBg, s.kanjiText, s.kanjiFont);
      return `<g${wornFilterAttr}>${frame}${flank}${colorwayPill}${titleSvg}
        <text x="${cx}" y="${brandY}" font-family="Montserrat, sans-serif" font-weight="700" font-size="${fBrand.fontSize}" fill="${cols.textCol}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fBrand.tracking}"${fBrand.textLengthAttr}>${escXml(fBrandStr)}</text></g>${frontStampSvg}`;
    }

    if (frontLayout === 'split-banner') {
      const artSz = Math.min(25, safeH * 0.96);
      const artCx = +(W - 9 - artSz / 2).toFixed(2);
      const artCy = safeMidY;
      const bandY = +(topSafe + safeH * 0.14).toFixed(2);
      const bandH = +(safeH * 0.48).toFixed(2);
      const textAreaW = W - artSz - 20;
      const textCx = +(7.5 + textAreaW / 2).toFixed(2);
      const titleSvg = buildHeaderTitleSVG(`${idPrefix}fs`, fTitleStr, textCx, bandY + bandH / 2 + 0.3, textAreaW - 4, Math.min(8.4, bandH * 0.66), hFont, cols, warpMode, risoOn);
      const fBrand = fitSvgTextToWidth(fBrandStr, 2.6, textAreaW - 2, 0.3, 1.4, 'Montserrat', 700);
      const medArt = hcArtHref
        ? `<image href="${hcArtHref}" x="${(artCx - artSz / 2).toFixed(2)}" y="${(artCy - artSz / 2).toFixed(2)}" width="${artSz.toFixed(2)}" height="${artSz.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>`
        : buildCutlerEmblemSVG(card.headEmblem || 'kiku', artCx, artCy, artSz * 0.42, cols.gold, cols.accent, cols.baseBg, s.kanjiText, s.kanjiFont);
      return `<g${wornFilterAttr}>${frame}
        <rect x="6" y="${bandY}" width="${(W - artSz - 16).toFixed(2)}" height="${bandH}" rx="1.2" fill="${cols.accent}" fill-opacity="0.88" stroke="${cols.gold}" stroke-width="0.4"/>
        ${titleSvg}
        <text x="${textCx}" y="${(Math.min(botSafe - 1.5, bandY + bandH + 3.4)).toFixed(2)}" font-family="Montserrat, sans-serif" font-weight="700" font-size="${fBrand.fontSize}" fill="${cols.textCol}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fBrand.tracking}"${fBrand.textLengthAttr}>${escXml(fBrandStr)}</text>
        <circle cx="${artCx}" cy="${artCy}" r="${(artSz * 0.48).toFixed(2)}" fill="${cols.baseBg}" stroke="${cols.gold}" stroke-width="0.45"/>
        ${medArt}${colorwayPill}</g>${frontStampSvg}`;
    }

    const artSz = Math.min(26, safeH * 1.02);
    const artX = 7.5;
    const artY = +(safeMidY - artSz / 2).toFixed(2);
    const artEl = hcArtHref
      ? `<image href="${hcArtHref}" x="${artX}" y="${artY}" width="${artSz.toFixed(2)}" height="${artSz.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>`
      : buildCutlerEmblemSVG(card.headEmblem || 'kiku', artX + artSz / 2, safeMidY, artSz * 0.4, cols.gold, cols.accent, cols.baseBg, s.kanjiText, s.kanjiFont);
    const rightReserve = 12;
    const textLeft = artX + artSz + 3;
    const textRight = W - rightReserve;
    const textW = Math.max(30, textRight - textLeft);
    const textCx = +(textLeft + textW / 2).toFixed(2);
    const titleBase = Math.min(8.8, safeH * 0.37);
    const titleY = +(topSafe + safeH * 0.40).toFixed(2);
    const brandY = +(Math.min(botSafe - 1.4, titleY + titleBase * 0.66 + 2.4)).toFixed(2);
    const titleSvg = buildHeaderTitleSVG(`${idPrefix}fl`, fTitleStr, textCx, titleY, textW, titleBase, hFont, cols, warpMode, risoOn);
    const fBrand = fitSvgTextToWidth(fBrandStr, Math.min(2.9, safeH * 0.13), textW, 0.32, 1.5, 'Montserrat', 700);
    return `<g${wornFilterAttr}>${frame}${artEl}${colorwayPill}${titleSvg}
      <text x="${textCx}" y="${brandY}" font-family="Montserrat, sans-serif" font-weight="700" font-size="${fBrand.fontSize}" fill="${cols.textCol}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fBrand.tracking}"${fBrand.textLengthAttr}>${escXml(fBrandStr)}</text>
      <text x="${(W - 9.2).toFixed(1)}" y="${(colorwayStr ? safeMidY + 3.2 : safeMidY).toFixed(1)}" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="5.6" fill="${cols.accent}" text-anchor="middle" dominant-baseline="central">${escXml(s.kanjiText || '首')}</text></g>${frontStampSvg}`;
  };

  const buildBackContent = () => {
    const risoFrameEcho = risoOn
      ? `<rect x="3.4" y="3.3" width="${W - 6}" height="${halfH - 6}" fill="none" stroke="#00A6A6" stroke-width="0.4" opacity="0.42"/>`
      : '';
    const frame = `${risoFrameEcho}
      <rect x="3" y="3" width="${W - 6}" height="${halfH - 6}" fill="none" stroke="${bCols.gold}" stroke-width="0.55"/>
      <rect x="4.5" y="4.5" width="${W - 9}" height="${halfH - 9}" fill="none" stroke="${bCols.accent}" stroke-width="0.3"/>`;

    let miniQrSvg = '';
    let qrRightReserve = 0;
    if (card.hcShowBackQr && backLayout !== 'retail') {
      const qSz = Math.min(15.5, safeH * 0.72);
      qrRightReserve = qSz + 3.5;
      const qx = +(W - 6.8 - qSz).toFixed(2);
      const qy = +(safeMidY - qSz / 2).toFixed(2);
      const mat = getQrMatrix(card.qrUrl, 'M');
      const n = mat.length;
      const qPad = 1.1;
      const mod = (qSz - qPad * 2) / n;
      let cells = '';
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (mat[r][c]) {
            cells += `<rect x="${(qx + qPad + c * mod).toFixed(3)}" y="${(qy + qPad + r * mod).toFixed(3)}" width="${(mod + 0.02).toFixed(3)}" height="${(mod + 0.02).toFixed(3)}"/>`;
          }
        }
      }
      miniQrSvg = `<g id="${idPrefix}hc-back-qr"><rect x="${qx}" y="${qy}" width="${qSz.toFixed(2)}" height="${qSz.toFixed(2)}" rx="0.6" fill="#ffffff" stroke="${bCols.gold}" stroke-width="0.3"/><g fill="#0c0d10">${cells}</g></g>`;
    }

    const contentW = W - 14 - qrRightReserve;
    const contentCx = +(7 + contentW / 2).toFixed(2);

    if (backLayout === 'minimal') {
      const fBrand = fitSvgTextToWidth(fBrandStr, Math.min(5.2, safeH * 0.24), contentW - 4, 0.35, 2.0, hFont.family, hFont.weight);
      const fCopy = fitSvgTextToWidth(copyStr, 2.0, contentW - 4, 0.2, 1.3, 'Montserrat', 600);
      const fMat = fitSvgTextToWidth(matStr, 1.75, contentW - 4, 0.18, 1.2, 'IBM Plex Mono', 600);
      const emb = !hasHole
        ? buildCutlerEmblemSVG(card.backEmblem || card.headEmblem || 'kiku', contentCx, topSafe + 3.4, 3.2, bCols.gold, bCols.accent, bCols.baseBg, s.kanjiText, s.kanjiFont)
        : '';
      const brandY = +(hasHole ? topSafe + safeH * 0.28 : topSafe + safeH * 0.48).toFixed(2);
      return `<g${wornFilterAttr}>${frame}${emb}${miniQrSvg}
        <text x="${contentCx}" y="${brandY}" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fBrand.fontSize}" fill="${bCols.gold}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fBrand.tracking}"${fBrand.textLengthAttr}>${escXml(fBrandStr)}</text>
        <text x="${contentCx}" y="${(brandY + 5.6).toFixed(2)}" font-family="Montserrat, sans-serif" font-weight="600" font-size="${fCopy.fontSize}" fill="${bCols.textCol}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fCopy.tracking}"${fCopy.textLengthAttr}>${escXml(copyStr)}</text>
        <text x="${contentCx}" y="${(botSafe - 1.2).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="${fMat.fontSize}" fill="${bCols.gold}" opacity="0.88" text-anchor="middle" dominant-baseline="central" letter-spacing="${fMat.tracking}"${fMat.textLengthAttr}>${escXml(matStr)}</text></g>${backStampSvg}`;
    }

    if (backLayout === 'edition') {
      const edTotal = escXml((card.editionTotal || '50').trim() || '50');
      const fBrand = fitSvgTextToWidth(fBrandStr, 4.0, contentW - 14, 0.3, 1.9, hFont.family, hFont.weight);
      const fMat = fitSvgTextToWidth(matStr, 1.65, contentW - 14, 0.14, 1.15, 'IBM Plex Mono', 600);
      const credRows = (card.credits || []).slice(0, 2);
      const credStartX = 8.0;
      const credW = Math.max(36, contentW - 15);
      let credHtml = '';
      credRows.forEach((row, idx) => {
        const ry = +(topSafe + 6.4 + idx * 3.4).toFixed(2);
        const lineStr = `${row.label} ${row.value}`.trim();
        const rf = fitSvgTextToWidth(lineStr, 1.95, credW, 0.14, 1.25, 'Montserrat', 700);
        credHtml += `<text x="${credStartX}" y="${ry}" font-family="Montserrat, sans-serif" font-weight="700" font-size="${rf.fontSize}" fill="${bCols.textCol}" text-anchor="start" letter-spacing="${rf.tracking}"${rf.textLengthAttr}>${escXml(lineStr)}</text>`;
      });
      const edBoxY = +(botSafe - 8.4).toFixed(2);
      const customRak = typeof getCardRakkanCustomUrl === 'function' ? getCardRakkanCustomUrl() : null;
      const rakX = +(W - 12.2 - qrRightReserve).toFixed(2);
      const rakY = +(safeMidY + 0.8).toFixed(2);
      const rakEl = customRak
        ? `<image href="${customRak}" x="${(rakX - 4.2).toFixed(2)}" y="${(rakY - 4.2).toFixed(2)}" width="8.4" height="8.4" preserveAspectRatio="xMidYMid meet"/>`
        : `<g transform="translate(${rakX},${rakY})">
            <rect x="-3.8" y="-3.8" width="7.6" height="7.6" rx="0.5" fill="#A9261D" stroke="#7A1811" stroke-width="0.25"/>
            <rect x="-3.1" y="-3.1" width="6.2" height="6.2" rx="0.25" fill="none" stroke="#FAF3E3" stroke-width="0.24"/>
            <text x="0" y="0.2" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="4.4" fill="#FAF3E3" text-anchor="middle" dominant-baseline="central">${escXml((card.rakkanText || s.kanjiText || '首').trim())}</text>
          </g>`;
      return `<g${wornFilterAttr}>${frame}${miniQrSvg}
        <text x="${credStartX}" y="${(topSafe + 2.2).toFixed(2)}" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fBrand.fontSize}" fill="${bCols.gold}" text-anchor="start" dominant-baseline="central" letter-spacing="${fBrand.tracking}"${fBrand.textLengthAttr}>${escXml(fBrandStr)}</text>
        ${credHtml}
        <g id="${idPrefix}hc-edition-box">
          <rect x="${credStartX}" y="${edBoxY}" width="26" height="4.8" rx="0.45" fill="none" stroke="${bCols.gold}" stroke-width="0.32"/>
          <text x="${credStartX + 2.2}" y="${(edBoxY + 3.1).toFixed(2)}" font-family="Montserrat, sans-serif" font-weight="700" font-size="1.65" fill="${bCols.gold}">NO.</text>
          <line x1="${credStartX + 7.2}" y1="${(edBoxY + 3.6).toFixed(2)}" x2="${credStartX + 16.5}" y2="${(edBoxY + 3.6).toFixed(2)}" stroke="${bCols.textCol}" stroke-width="0.25" opacity="0.75"/>
          <text x="${credStartX + 24.0}" y="${(edBoxY + 3.1).toFixed(2)}" font-family="Montserrat, sans-serif" font-weight="700" font-size="1.75" fill="${bCols.textCol}" text-anchor="end">/ ${edTotal}</text>
        </g>
        ${rakEl}
        <text x="${credStartX}" y="${(botSafe - 0.8).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="${fMat.fontSize}" fill="${bCols.gold}" opacity="0.88" text-anchor="start" letter-spacing="${fMat.tracking}"${fMat.textLengthAttr}>${escXml(matStr)}</text></g>${backStampSvg}`;
    }

    if (backLayout === 'retail') {
      const bcW = Math.min(34, W * 0.34);
      const bcH = 11.2;
      const bcX = +(W - 7.0 - bcW).toFixed(2);
      const bcY = +(safeMidY - bcH / 2).toFixed(2);
      const leftW = Math.max(36, bcX - 10.5);
      const fBrand = fitSvgTextToWidth(fBrandStr, 3.8, leftW, 0.25, 1.8, hFont.family, hFont.weight);
      const fAge = fitSvgTextToWidth(ageStr, 1.75, leftW, 0.08, 1.15, 'Noto Sans JP', 700);
      const fMat = fitSvgTextToWidth(matStr, 1.6, leftW, 0.12, 1.1, 'IBM Plex Mono', 600);
      const fCopy = fitSvgTextToWidth(copyStr, 1.55, leftW, 0.12, 1.1, 'Montserrat', 600);
      const bars = buildBarcodeBarsSVG(card.barcodeVal, card.barcodeFormat, bcX + 1.8, bcY + 1.1, bcW - 3.6, 5.8);
      const valTxt = escXml((card.barcodeVal || '4589000100014').trim());
      const priceTxt = escXml((card.barcodePrice || '').trim());
      return `<g${wornFilterAttr}>${frame}
        <text x="7.5" y="${(topSafe + 2.4).toFixed(2)}" font-family="'${hFont.family}', sans-serif" font-weight="${hFont.weight}" font-size="${fBrand.fontSize}" fill="${bCols.gold}" text-anchor="start" dominant-baseline="central"${fBrand.textLengthAttr}>${escXml(fBrandStr)}</text>
        <text x="7.5" y="${(topSafe + 7.2).toFixed(2)}" font-family="'Noto Sans JP', Montserrat, sans-serif" font-weight="700" font-size="${fAge.fontSize}" fill="${bCols.textCol}" text-anchor="start"${fAge.textLengthAttr}>${escXml(ageStr)}</text>
        <text x="7.5" y="${(botSafe - 4.2).toFixed(2)}" font-family="Montserrat, sans-serif" font-weight="600" font-size="${fCopy.fontSize}" fill="${bCols.textCol}" opacity="0.88" text-anchor="start"${fCopy.textLengthAttr}>${escXml(copyStr)}</text>
        <text x="7.5" y="${(botSafe - 1.0).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="${fMat.fontSize}" fill="${bCols.gold}" opacity="0.88" text-anchor="start"${fMat.textLengthAttr}>${escXml(matStr)}</text>
        <g id="${idPrefix}hc-retail-barcode">
          <rect x="${bcX}" y="${bcY}" width="${bcW.toFixed(2)}" height="${bcH}" rx="0.6" fill="#ffffff" stroke="${bCols.gold}" stroke-width="0.35"/>
          ${bars}
          <text x="${(bcX + 1.8).toFixed(2)}" y="${(bcY + 9.6).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="1.75" fill="#0c0d10" text-anchor="start">${valTxt}</text>
          ${priceTxt ? `<text x="${(bcX + bcW - 1.8).toFixed(2)}" y="${(bcY + 9.6).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="1.65" fill="#8B2320" text-anchor="end">${priceTxt}</text>` : ''}
        </g></g>${backStampSvg}`;
    }

    const boxX = 7.2;
    const boxW = +(contentW - 0.4).toFixed(2);
    const fBrand = fitSvgTextToWidth(`${fBrandStr}  ·  ${copyStr}`, 2.4, boxW, 0.2, 1.35, 'Montserrat', 700);
    const boxY = +(topSafe + 4.4).toFixed(2);
    const boxH = +(Math.max(10.5, botSafe - boxY - 3.8)).toFixed(2);
    const fAge = fitSvgTextToWidth(`⚠ ${ageStr}`, 1.85, boxW - 3.6, 0.08, 1.15, 'Noto Sans JP', 700);
    const bodyFs = boxH >= 14 ? 1.55 : 1.35;
    const maxBodyLines = boxH >= 15 ? 3 : 2;
    const bodyLines = wrapTextToLines(cautionBody, boxW - 4.0, 'Noto Sans JP', 400, bodyFs, maxBodyLines);
    const bodyStartY = +(boxY + 5.8).toFixed(2);
    const bodyLineH = +(bodyFs * 1.42).toFixed(2);
    const bodySvg = bodyLines
      .map((ln, idx) => `<text x="${(boxX + 2.0).toFixed(2)}" y="${(bodyStartY + idx * bodyLineH).toFixed(2)}" font-family="'Noto Sans JP', Inter, sans-serif" font-weight="400" font-size="${bodyFs}" fill="${bCols.textCol}" opacity="0.92">${escXml(ln)}</text>`)
      .join('');
    const fMat = fitSvgTextToWidth(matStr, 1.75, boxW, 0.16, 1.2, 'IBM Plex Mono', 600);

    return `<g${wornFilterAttr}>${frame}${miniQrSvg}
      <text x="${contentCx}" y="${(topSafe + 1.8).toFixed(2)}" font-family="Montserrat, sans-serif" font-weight="700" font-size="${fBrand.fontSize}" fill="${bCols.gold}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fBrand.tracking}"${fBrand.textLengthAttr}>${escXml(`${fBrandStr}  ·  ${copyStr}`)}</text>
      <g id="${idPrefix}hc-caution-box">
        <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="0.6" fill="${backTheme === 'washi' || backTheme === 'white' ? 'rgba(29,27,24,0.05)' : 'rgba(0,0,0,0.22)'}" stroke="${bCols.gold}" stroke-width="0.3"/>
        <text x="${contentCx}" y="${(boxY + 2.6).toFixed(2)}" font-family="'Noto Sans JP', Montserrat, sans-serif" font-weight="700" font-size="${fAge.fontSize}" fill="${bCols.gold}" text-anchor="middle" dominant-baseline="central" letter-spacing="${fAge.tracking}"${fAge.textLengthAttr}>${escXml(`⚠ ${ageStr}`)}</text>
        <line x1="${(boxX + 1.8).toFixed(2)}" y1="${(boxY + 4.2).toFixed(2)}" x2="${(boxX + boxW - 1.8).toFixed(2)}" y2="${(boxY + 4.2).toFixed(2)}" stroke="${bCols.gold}" stroke-width="0.18" opacity="0.55"/>
        ${bodySvg}
      </g>
      <text x="${contentCx}" y="${(botSafe - 0.9).toFixed(2)}" font-family="IBM Plex Mono, monospace" font-weight="600" font-size="${fMat.fontSize}" fill="${bCols.gold}" opacity="0.88" text-anchor="middle" dominant-baseline="central" letter-spacing="${fMat.tracking}"${fMat.textLengthAttr}>${escXml(matStr)}</text></g>${backStampSvg}`;
  };

  const holeTopD = hasHole ? buildHeaderHolePathD(holeType, cx, halfH - holeDist) : '';
  const holeBotD = hasHole ? buildHeaderHolePathD(holeType, cx, halfH + holeDist) : '';
  const holeSingleD = hasHole ? buildHeaderHolePathD(holeType, cx, holeDist) : '';

  const showGuides = includeGuides && (!layers || layers.guides !== false);
  const guidesSvg = showGuides && isFlat
    ? `<g id="${idPrefix}hc-guides" pointer-events="none">
        ${useBleed ? `<rect x="-2.8" y="-2.8" width="${W + 5.6}" height="${H + 5.6}" fill="none" stroke="#ef4444" stroke-width="0.24" stroke-dasharray="1.6,1"/>` : ''}
        <path d="${flatSilD}" fill="none" stroke="#00ebff" stroke-width="0.3"/>
        <line x1="0" y1="${halfH}" x2="${W}" y2="${halfH}" stroke="#00ebff" stroke-width="0.35" stroke-dasharray="2,1.2"/>
        <rect x="${(cx - 28).toFixed(1)}" y="${(halfH - 2.6).toFixed(1)}" width="56" height="2.2" rx="0.4" fill="rgba(10,10,14,0.82)"/>
        <text x="${cx}" y="${(halfH - 1.0).toFixed(1)}" font-family="'Noto Sans JP', IBM Plex Mono, monospace" font-size="1.6" fill="#00ebff" text-anchor="middle">${escXml(typeof tUi === 'function' ? `${tUi('FOLD LINE')} (${W}×${halfH}mm ${tUi('FOLDED')}${useBleed ? ' · ' + tUi('3mm BLEED') : ''})` : `FOLD LINE (${W}×${halfH}mm FOLDED${useBleed ? ' · 3mm BLEED' : ''})`)}</text>
        ${hasHole ? `<path d="${holeTopD}" fill="none" stroke="#facc15" stroke-width="0.28" stroke-dasharray="1,0.8"/><path d="${holeBotD}" fill="none" stroke="#facc15" stroke-width="0.28" stroke-dasharray="1,0.8"/>` : ''}
        ${(() => {
          const cnt = Number(card.hcStapleCount) || 2;
          const xs = cnt === 1 ? [0.5] : cnt === 3 ? [0.18, 0.5, 0.82] : [0.22, 0.78];
          return xs.map((f) => `<line x1="${(W * f - 3).toFixed(1)}" y1="${(H - 4.5).toFixed(1)}" x2="${(W * f + 3).toFixed(1)}" y2="${(H - 4.5).toFixed(1)}" stroke="#34d399" stroke-width="0.45"/><line x1="${(W * f - 3).toFixed(1)}" y1="4.5" x2="${(W * f + 3).toFixed(1)}" y2="4.5" stroke="#34d399" stroke-width="0.45"/>`).join('');
        })()}
      </g>`
    : '';

  const cutContourSvg = includeCutContour && isFlat
    ? `<g id="CutContour">
        <path d="${flatSilD}" fill="none" stroke="#EC008C" stroke-width="0.22"/>
        ${hasHole ? `<path d="${holeTopD}" fill="none" stroke="#EC008C" stroke-width="0.22"/><path d="${holeBotD}" fill="none" stroke="#EC008C" stroke-width="0.22"/>` : ''}
        <line x1="0" y1="${halfH}" x2="${W}" y2="${halfH}" stroke="#00AEEF" stroke-width="0.22" stroke-dasharray="1.8,1.2"/>
      </g>`
    : '';

  const finishOverlays = (ox, oy, ow, oh) => {
    let ov = '';
    if (risoOn) ov += `<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="url(#${idPrefix}hcRisoDots)" pointer-events="none"/>`;
    if (agedOn) ov += `<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" filter="url(#${idPrefix}hcPaperGrainF)" opacity="0.9" pointer-events="none"/>`;
    return ov;
  };

  if (!isFlat) {
    const isBackView = mode === 'folded-back';
    const holePunchPreview = hasHole
      ? `<path d="${holeSingleD}" fill="#EFE7D8" stroke="${cols.gold}" stroke-width="0.25" opacity="0.95"/>`
      : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${halfH}" width="${widthAttr}" height="${heightAttr}">
      <defs>${patDef}${extraDefs}</defs>
      <g${shape !== 'rect' ? ` clip-path="url(#${idPrefix}hcHalfClip)"` : ''}>
        <rect x="0" y="0" width="${W}" height="${halfH}" fill="${isBackView ? bCols.baseBg : cols.baseBg}"/>
        ${card.pattern !== 'none' ? `<rect x="0" y="0" width="${W}" height="${halfH}" fill="url(#${idPrefix}hcPat)" opacity="${op}"/>` : ''}
        <g>${isBackView ? buildBackContent() : buildFrontContent()}</g>
        ${finishOverlays(0, 0, W, halfH)}
      </g>
      ${shape !== 'rect' ? `<path d="${halfSilD}" fill="none" stroke="${cols.gold}" stroke-width="0.35" opacity="0.8"/>` : ''}
      ${holePunchPreview}
    </svg>`;
  }

  const vb = useBleed ? `-3 -3 ${W + 6} ${H + 6}` : `0 0 ${W} ${H}`;
  const clipFlatAttr = !useBleed && shape !== 'rect' ? ` clip-path="url(#${idPrefix}hcFlatClip)"` : '';
  const bgLayer = (showBackLayer || showFrontLayer)
    ? `<rect x="${bgX}" y="${bgY}" width="${bgW}" height="${bgH}" fill="${cols.baseBg}"/>
       ${card.pattern !== 'none' ? `<rect x="${bgX}" y="${bgY}" width="${bgW}" height="${bgH}" fill="url(#${idPrefix}hcPat)" opacity="${op}"/>` : ''}`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${widthAttr}" height="${heightAttr}">
    <defs>${patDef}${extraDefs}</defs>
    <g${clipFlatAttr}>
      ${layers ? '' : bgLayer}
      ${showBackLayer ? `<g id="${idPrefix}hc-back" transform="rotate(180 ${cx} ${halfH / 2})">${(layers || backTheme !== 'match') ? `<rect x="${bgX}" y="0" width="${bgW}" height="${halfH + (useBleed ? 3 : 0)}" fill="${bCols.baseBg}"/>${card.pattern !== 'none' ? `<rect x="${bgX}" y="0" width="${bgW}" height="${halfH + (useBleed ? 3 : 0)}" fill="url(#${idPrefix}hcPat)" opacity="${backTheme === 'white' ? '0.08' : op}"/>` : ''}` : ''}${buildBackContent()}</g>` : ''}
      ${showFrontLayer ? `<g id="${idPrefix}hc-front" transform="translate(0,${halfH})">${layers ? `<rect x="${bgX}" y="0" width="${bgW}" height="${halfH + (useBleed ? 3 : 0)}" fill="${cols.baseBg}"/>${card.pattern !== 'none' ? `<rect x="${bgX}" y="0" width="${bgW}" height="${halfH + (useBleed ? 3 : 0)}" fill="url(#${idPrefix}hcPat)" opacity="${op}"/>` : ''}` : ''}${buildFrontContent()}</g>` : ''}
      ${layers ? '' : finishOverlays(bgX, bgY, bgW, bgH)}
    </g>
    ${cutContourSvg}
    ${useBleed && includeCropMarks ? buildRectCropMarksSVG(0, 0, W, H, halfH) : ''}
    ${guidesSvg}
  </svg>`;
}

function renderOfudaStripSVG(idPrefix, opts) {
  const {
    includeGuides = true,
    includeBleed = false,
    includeCropMarks = false,
    includeCutContour = false,
    widthAttr = '100%',
    heightAttr = '100%',
  } = opts || {};
  const s = stickers[ui.activeIdx] || stickers[0];
  const kFont = findFont(s.kanjiFont || 'Yuji Boku', KANJI_FONTS);
  const patTile = parseFloat((4.5 * card.patScale).toFixed(2));
  const patDef = card.pattern !== 'none' ? buildCutlerPatternDef(`${idPrefix}ofPat`, card.pattern, '#9E7F40', '#9E7F40', patTile, 0.16) : '';
  const useBleed = !!includeBleed;
  const bgX = useBleed ? -3 : 0;
  const bgY = useBleed ? -3 : 0;
  const bgW = useBleed ? 36 : 30;
  const bgH = useBleed ? 116 : 110;

  const chars = Array.from((s.tategakiText || s.kanjiText || '怪獣封印').trim()).slice(0, 8);
  const step = Math.min(11.5, 64 / Math.max(1, chars.length));
  const startY = +(25 + (64 - (chars.length - 1) * step) / 2).toFixed(1);
  let vText = '';
  chars.forEach((ch, i) => {
    vText += `<text x="15" y="${(startY + i * step).toFixed(1)}" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="${Math.min(8.5, step * 0.85).toFixed(1)}" fill="#1D1B18" text-anchor="middle" dominant-baseline="central">${escXml(ch)}</text>`;
  });

  const guidesSvg = includeGuides
    ? `<g id="${idPrefix}of-guides" pointer-events="none">
        ${useBleed ? '<rect x="-2.8" y="-2.8" width="35.6" height="115.6" fill="none" stroke="#ef4444" stroke-width="0.22" stroke-dasharray="1.4,0.9"/>' : ''}
        <rect x="0.2" y="0.2" width="29.6" height="109.6" fill="none" stroke="#00ebff" stroke-width="0.25" stroke-dasharray="1.5,1"/>
      </g>`
    : '';

  const cutContourSvg = includeCutContour
    ? '<g id="CutContour"><rect x="0" y="0" width="30" height="110" fill="none" stroke="#EC008C" stroke-width="0.2"/></g>'
    : '';

  const vb = useBleed ? '-3 -3 36 116' : '0 0 30 110';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${widthAttr}" height="${heightAttr}">
    <defs>${patDef}</defs>
    <rect x="${bgX}" y="${bgY}" width="${bgW}" height="${bgH}" fill="#FAF4E6"/>
    ${card.pattern !== 'none' ? `<rect x="${bgX}" y="${bgY}" width="${bgW}" height="${bgH}" fill="url(#${idPrefix}ofPat)" opacity="0.14"/>` : ''}
    <rect x="2.2" y="2.2" width="25.6" height="105.6" fill="none" stroke="#1D1B18" stroke-width="0.65"/>
    <rect x="3.5" y="3.5" width="23" height="103" fill="none" stroke="#8B2320" stroke-width="0.32"/>
    ${buildCutlerEmblemSVG(card.headEmblem || 'kiku', 15, 13.5, 5.2, '#8B2320', '#1D1B18', '#FAF4E6', s.kanjiText, s.kanjiFont)}
    <line x1="6" y1="21.5" x2="24" y2="21.5" stroke="#1D1B18" stroke-width="0.3"/>
    ${vText}
    <!-- Vermilion Hanko Seal -->
    <g transform="translate(15,96)">
      <rect x="-4.5" y="-4.5" width="9" height="9" rx="0.8" fill="#A9261D"/>
      <rect x="-3.7" y="-3.7" width="7.4" height="7.4" fill="none" stroke="#FAF4E6" stroke-width="0.3"/>
      <text x="0" y="0.3" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="5.2" fill="#FAF4E6" text-anchor="middle" dominant-baseline="central">${escXml(card.rakkanText || s.kanjiText || '首')}</text>
    </g>
    ${cutContourSvg}
    ${useBleed && includeCropMarks ? buildRectCropMarksSVG(0, 0, 30, 110) : ''}
    ${guidesSvg}
  </svg>`;
}
