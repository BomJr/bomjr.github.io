'use strict';

// square prism seal svg generator (48mm classic, 52mm big seal, 60mm jumbo)
// fun fact: original lotte bikkuriman prism stickers used a square-grid foil pattern
function buildStickerBackdropSVG(idPrefix, backdrop, col1, holoStyle) {
  if (!backdrop || backdrop === 'checker' || backdrop === 'transparent') return '';
  if (backdrop === 'white') return `<rect id="${idPrefix}backdrop" width="1000" height="1000" fill="#ffffff"/>`;
  if (backdrop === 'black') return `<rect id="${idPrefix}backdrop" width="1000" height="1000" fill="#0d0e11"/>`;
  if (backdrop === 'mat') {
    return `<g id="${idPrefix}backdrop"><rect width="1000" height="1000" fill="#113a31"/><rect width="1000" height="1000" fill="url(#${idPrefix}matGrid)"/></g>`;
  }
  const style = holoStyle || 'prism';
  const hue = hexToHue(col1);

  if (style === 'cosmos') {
    let stars = '';
    let seed = 4201;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < 180; i++) {
      const x = (rand() * 1000).toFixed(1);
      const y = (rand() * 1000).toFixed(1);
      const r = (1.2 + rand() * 3.8).toFixed(1);
      const sh = (hue + Math.round(rand() * 240)) % 360;
      const op = (0.35 + rand() * 0.65).toFixed(2);
      if (i % 9 === 0) {
        const s = (4 + rand() * 8).toFixed(1);
        stars += `<path d="M${x},${(+y - +s).toFixed(1)} L${x},${(+y + +s).toFixed(1)} M${(+x - +s).toFixed(1)},${y} L${(+x + +s).toFixed(1)},${y}" stroke="hsl(${sh},95%,86%)" stroke-width="1.6" opacity="${op}"/>`;
      } else {
        stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="hsl(${sh},92%,78%)" opacity="${op}"/>`;
      }
    }
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="#101223"/>
      <radialGradient id="${idPrefix}cosNeb1" cx="30%" cy="32%" r="55%"><stop offset="0%" stop-color="hsl(${hue},85%,52%)" stop-opacity="0.62"/><stop offset="100%" stop-color="#101223" stop-opacity="0"/></radialGradient>
      <radialGradient id="${idPrefix}cosNeb2" cx="74%" cy="68%" r="52%"><stop offset="0%" stop-color="hsl(${(hue + 140) % 360},85%,52%)" stop-opacity="0.55"/><stop offset="100%" stop-color="#101223" stop-opacity="0"/></radialGradient>
      <rect width="1000" height="1000" fill="url(#${idPrefix}cosNeb1)"/>
      <rect width="1000" height="1000" fill="url(#${idPrefix}cosNeb2)"/>
      <g>${stars}</g>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  if (style === 'radiant') {
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="url(#${idPrefix}rainbowGrad)"/>
      <pattern id="${idPrefix}radHatch" width="22" height="22" patternUnits="userSpaceOnUse">
        <path d="M0,0 L22,22 M22,0 L0,22" stroke="rgba(255,255,255,0.42)" stroke-width="2.2"/>
        <path d="M0,11 L22,11 M11,0 L11,22" stroke="rgba(10,10,14,0.22)" stroke-width="1.2"/>
      </pattern>
      <rect width="1000" height="1000" fill="url(#${idPrefix}radHatch)"/>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  if (style === 'reverse') {
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="url(#${idPrefix}silverFoilGrad)"/>
      <rect width="1000" height="1000" fill="url(#${idPrefix}rainbowGrad)" opacity="0.32"/>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  if (style === 'secret-gold') {
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="url(#${idPrefix}goldFoilGrad)"/>
      <pattern id="${idPrefix}secGoldPat" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect x="0" y="0" width="28" height="28" fill="none" stroke="rgba(255,248,210,0.4)" stroke-width="1.6"/>
        <circle cx="14" cy="14" r="3" fill="rgba(122,82,12,0.32)"/>
      </pattern>
      <rect width="1000" height="1000" fill="url(#${idPrefix}secGoldPat)"/>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  if (style === 'rainbow') {
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="url(#${idPrefix}rainbowGrad)"/>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  if (style === 'gold' || style === 'silver') {
    const gradId = style === 'gold' ? `${idPrefix}goldFoilGrad` : `${idPrefix}silverFoilGrad`;
    let lines = '';
    for (let y = 0; y < 1000; y += 6) {
      const op = (0.04 + ((y * 17) % 9) * 0.012).toFixed(3);
      lines += `<line x1="0" y1="${y}" x2="1000" y2="${y}" stroke="${style === 'gold' ? '#fff7d1' : '#ffffff'}" stroke-width="1.5" opacity="${op}"/>`;
    }
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="url(#${gradId})"/>
      <g>${lines}</g>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  if (style === 'cracked') {
    const cols = 6, rows = 6;
    const cw = 1000 / cols, ch = 1000 / rows;
    const pts = [];
    for (let r = 0; r <= rows; r++) {
      const row = [];
      for (let c = 0; c <= cols; c++) {
        const jitterX = (c === 0 || c === cols) ? 0 : (((r * 73 + c * 137) % 100) - 50) * 0.85;
        const jitterY = (r === 0 || r === rows) ? 0 : (((r * 191 + c * 53) % 100) - 50) * 0.85;
        row.push([+(c * cw + jitterX).toFixed(1), +(r * ch + jitterY).toFixed(1)]);
      }
      pts.push(row);
    }
    let shards = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p00 = pts[r][c], p10 = pts[r][c + 1], p01 = pts[r + 1][c], p11 = pts[r + 1][c + 1];
        const h1 = (hue + ((r * 41 + c * 67) % 120) - 60 + 360) % 360;
        const l1 = 36 + ((r * 7 + c * 11) % 5) * 9;
        const h2 = (hue + ((r * 83 + c * 29) % 120) - 60 + 360) % 360;
        const l2 = 34 + ((r * 5 + c * 13) % 5) * 9;
        shards += `<polygon points="${p00[0]},${p00[1]} ${p10[0]},${p10[1]} ${p11[0]},${p11[1]}" fill="hsl(${h1},82%,${l1}%)" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>`;
        shards += `<polygon points="${p00[0]},${p00[1]} ${p11[0]},${p11[1]} ${p01[0]},${p01[1]}" fill="hsl(${h2},82%,${l2}%)" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>`;
      }
    }
    return `<g id="${idPrefix}backdrop">${shards}<rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/></g>`;
  }

  if (style === 'glitter') {
    let specks = '';
    let seed = 1337;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < 320; i++) {
      const x = (rand() * 1000).toFixed(1);
      const y = (rand() * 1000).toFixed(1);
      const r = (1.8 + rand() * 4.2).toFixed(1);
      const h = (hue + Math.round((rand() - 0.5) * 140) + 360) % 360;
      const l = 55 + Math.round(rand() * 38);
      specks += `<circle cx="${x}" cy="${y}" r="${r}" fill="hsl(${h},90%,${l}%)" opacity="${(0.45 + rand() * 0.55).toFixed(2)}"/>`;
    }
    return `<g id="${idPrefix}backdrop">
      <rect width="1000" height="1000" fill="hsl(${hue},48%,26%)"/>
      <g>${specks}</g>
      <rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/>
    </g>`;
  }

  // Default: Classic Square Prism
  let rects = '';
  const cols = 12;
  const cell = 1000 / cols;
  for (let r = 0; r < cols; r++) {
    for (let c = 0; c < cols; c++) {
      const h = (hue + ((r * 19 + c * 29) % 55) - 25 + 360) % 360;
      const l = 32 + ((r * 3 + c * 5) % 4) * 10;
      rects += `<rect x="${(c * cell).toFixed(1)}" y="${(r * cell).toFixed(1)}" width="${(cell + 0.8).toFixed(1)}" height="${(cell + 0.8).toFixed(1)}" fill="hsl(${h},82%,${l}%)"/>`;
    }
  }
  return `<g id="${idPrefix}backdrop">${rects}<rect width="1000" height="1000" fill="url(#${idPrefix}holoSheen)"/></g>`;
}

// corner motifs get mirrored 4 ways with <use>, keeps the svg tiny and dead symmetrical
function buildStickerCornerSVG(c, outer, b, bw, kl) {
  const cStyle = c.cornerStyle && c.cornerStyle !== 'match' ? c.cornerStyle : c.borderStyle;
  const inlay = c.cornerInlay
    ? `<rect x="${outer}" y="${outer}" width="${b}" height="${b}" fill="${c.cornerInlayCol}" stroke="${c.gold}" stroke-width="${kl}"/>`
    : `<rect x="${outer}" y="${outer}" width="${b}" height="${b}" fill="#0c0d10" stroke="${c.gold}" stroke-width="${kl}"/>`;

  const x0 = outer + b * 0.14;
  const y0 = outer + b * 0.14;
  const s = b * 0.72;
  const sw = Math.max(4, bw * 5.2);

  if (cStyle === 'raimon') {
    return `<g>${inlay}
      <path d="M${x0.toFixed(1)},${(y0+s).toFixed(1)} V${y0.toFixed(1)} H${(x0+s).toFixed(1)} V${(y0+s*0.82).toFixed(1)} H${(x0+s*0.2).toFixed(1)} V${(y0+s*0.2).toFixed(1)} H${(x0+s*0.78).toFixed(1)} V${(y0+s*0.62).toFixed(1)} H${(x0+s*0.4).toFixed(1)} V${(y0+s*0.42).toFixed(1)}" fill="none" stroke="${c.gold}" stroke-width="${sw.toFixed(1)}" stroke-linecap="square"/>
    </g>`;
  }

  if (cStyle === 'kikko') {
    const cx = outer + b / 2, cy = outer + b / 2, r = b * 0.36;
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return `<g>${inlay}
      <polygon points="${pts.join(' ')}" fill="none" stroke="${c.gold}" stroke-width="${sw.toFixed(1)}"/>
      <path d="M${cx},${cy} L${cx},${(cy-r).toFixed(1)} M${cx},${cy} L${(cx+r*0.866).toFixed(1)},${(cy+r*0.5).toFixed(1)} M${cx},${cy} L${(cx-r*0.866).toFixed(1)},${(cy+r*0.5).toFixed(1)}" stroke="${c.gold}" stroke-width="${(sw*0.75).toFixed(1)}"/>
    </g>`;
  }

  if (cStyle === 'asanoha') {
    const cx = outer + b / 2, cy = outer + b / 2, r = b * 0.38;
    return `<g>${inlay}
      <polygon points="${cx},${(cy-r).toFixed(1)} ${(cx+r).toFixed(1)},${cy} ${cx},${(cy+r).toFixed(1)} ${(cx-r).toFixed(1)},${cy}" fill="none" stroke="${c.gold}" stroke-width="${(sw*0.85).toFixed(1)}"/>
      <line x1="${cx}" y1="${(cy-r).toFixed(1)}" x2="${cx}" y2="${(cy+r).toFixed(1)}" stroke="${c.gold}" stroke-width="${(sw*0.65).toFixed(1)}"/>
      <line x1="${(cx-r).toFixed(1)}" y1="${cy}" x2="${(cx+r).toFixed(1)}" y2="${cy}" stroke="${c.gold}" stroke-width="${(sw*0.65).toFixed(1)}"/>
      <line x1="${(cx-r*0.7).toFixed(1)}" y1="${(cy-r*0.7).toFixed(1)}" x2="${(cx+r*0.7).toFixed(1)}" y2="${(cy+r*0.7).toFixed(1)}" stroke="${c.gold}" stroke-width="${(sw*0.55).toFixed(1)}"/>
      <line x1="${(cx+r*0.7).toFixed(1)}" y1="${(cy-r*0.7).toFixed(1)}" x2="${(cx-r*0.7).toFixed(1)}" y2="${(cy+r*0.7).toFixed(1)}" stroke="${c.gold}" stroke-width="${(sw*0.55).toFixed(1)}"/>
    </g>`;
  }

  if (cStyle === 'hanabishi') {
    return `<g>${inlay}${buildCutlerEmblemSVG('hanabishi', outer + b / 2, outer + b / 2, b * 0.4, c.gold, c.accent, '#0c0d10')}</g>`;
  }

  if (cStyle === 'shippo') {
    const cx = outer + b / 2, cy = outer + b / 2, r = b * 0.34;
    return `<g>${inlay}
      <circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="${c.gold}" stroke-width="${(sw*0.85).toFixed(1)}"/>
      <path d="M${(cx-r).toFixed(1)},${cy} Q${cx},${(cy-r*0.5).toFixed(1)} ${(cx+r).toFixed(1)},${cy} Q${cx},${(cy+r*0.5).toFixed(1)} ${(cx-r).toFixed(1)},${cy} Z" fill="none" stroke="${c.gold}" stroke-width="${(sw*0.65).toFixed(1)}"/>
      <path d="M${cx},${(cy-r).toFixed(1)} Q${(cx+r*0.5).toFixed(1)},${cy} ${cx},${(cy+r).toFixed(1)} Q${(cx-r*0.5).toFixed(1)},${cy} ${cx},${(cy-r).toFixed(1)} Z" fill="none" stroke="${c.gold}" stroke-width="${(sw*0.65).toFixed(1)}"/>
    </g>`;
  }

  if (cStyle === 'seigaiha') {
    const x1 = outer + b, y1 = outer + b;
    return `<g>${inlay}
      <path d="M${outer},${(outer+b*0.85).toFixed(1)} A${(b*0.85).toFixed(1)},${(b*0.85).toFixed(1)} 0 0,1 ${(outer+b*0.85).toFixed(1)},${outer}" fill="none" stroke="${c.gold}" stroke-width="${(sw*0.85).toFixed(1)}"/>
      <path d="M${outer},${(outer+b*0.6).toFixed(1)} A${(b*0.6).toFixed(1)},${(b*0.6).toFixed(1)} 0 0,1 ${(outer+b*0.6).toFixed(1)},${outer}" fill="none" stroke="${c.gold}" stroke-width="${(sw*0.75).toFixed(1)}"/>
      <path d="M${outer},${(outer+b*0.35).toFixed(1)} A${(b*0.35).toFixed(1)},${(b*0.35).toFixed(1)} 0 0,1 ${(outer+b*0.35).toFixed(1)},${outer}" fill="none" stroke="${c.gold}" stroke-width="${(sw*0.65).toFixed(1)}"/>
      <circle cx="${(x1-b*0.24).toFixed(1)}" cy="${(y1-b*0.24).toFixed(1)}" r="${(b*0.09).toFixed(1)}" fill="${c.gold}"/>
    </g>`;
  }

  if (cStyle === 'meiji') {
    return `<g>${inlay}
      <path d="M${(outer+b*0.14).toFixed(1)},${(outer+b*0.88).toFixed(1)} C${(outer+b*0.14).toFixed(1)},${(outer+b*0.26).toFixed(1)} ${(outer+b*0.26).toFixed(1)},${(outer+b*0.14).toFixed(1)} ${(outer+b*0.88).toFixed(1)},${(outer+b*0.14).toFixed(1)}" fill="none" stroke="${c.gold}" stroke-width="${sw.toFixed(1)}" stroke-linecap="round"/>
      <path d="M${(outer+b*0.32).toFixed(1)},${(outer+b*0.78).toFixed(1)} Q${(outer+b*0.44).toFixed(1)},${(outer+b*0.34).toFixed(1)} ${(outer+b*0.82).toFixed(1)},${(outer+b*0.44).toFixed(1)}" fill="none" stroke="${c.gold}" stroke-width="${(sw*0.75).toFixed(1)}" stroke-linecap="round"/>
      <circle cx="${(outer+b*0.42).toFixed(1)}" cy="${(outer+b*0.42).toFixed(1)}" r="${(b*0.09).toFixed(1)}" fill="${c.gold}"/>
    </g>`;
  }

  // Sayagata / Tatewaku / Kaku-tsunagi interlocking corner
  return `<g>${inlay}
    <path d="M${(outer+b*0.16).toFixed(1)},${(outer+b*0.5).toFixed(1)} H${(outer+b*0.5).toFixed(1)} V${(outer+b*0.16).toFixed(1)} M${(outer+b*0.5).toFixed(1)},${(outer+b*0.84).toFixed(1)} V${(outer+b*0.5).toFixed(1)} H${(outer+b*0.84).toFixed(1)}" fill="none" stroke="${c.gold}" stroke-width="${sw.toFixed(1)}" stroke-linecap="square"/>
    <rect x="${(outer+b*0.22).toFixed(1)}" y="${(outer+b*0.22).toFixed(1)}" width="${(b*0.16).toFixed(1)}" height="${(b*0.16).toFixed(1)}" fill="${c.gold}"/>
    <rect x="${(outer+b*0.62).toFixed(1)}" y="${(outer+b*0.62).toFixed(1)}" width="${(b*0.16).toFixed(1)}" height="${(b*0.16).toFixed(1)}" fill="${c.gold}"/>
  </g>`;
}

function renderStickerSVG(c, idPrefix, opts) {
  const {
    includeBackdrop = true,
    includeGuides = false,
    includeArt = true,
    includeCutContour = false,
    includeBleed = false,
    includeCropMarks = false,
    widthAttr = '100%',
    heightAttr = '100%',
    layers = null,
  } = opts || {};
  const showArtLayer = includeArt && (!layers || layers.art !== false);
  const showBorderLayer = !layers || layers.border !== false;
  const showCrestBadgeLayer = !layers || layers.crestBadge !== false;
  const showTitleLayer = !layers || layers.title !== false;

  const bw = c.borderW || 1.0;
  const outer = 28;
  const railW = +(28 * bw).toFixed(1);
  const gap = +(11 * bw).toFixed(1);
  const innerW = +(11 * bw).toFixed(1);
  const inOff = +(outer + railW + gap).toFixed(1);
  const b = +(106 * (c.cornerScale || 1.0)).toFixed(1);
  const cut = +Math.max(railW + 2, b - 2).toFixed(1);
  const inCut = +Math.max(0, b - railW - gap - 2).toFixed(1);
  const kl = c.keyline || 3.0;
  const dcShape = c.dieCutShape || 'square';
  const getDieCutGeom = (inset) => {
    const pad = inset || 0;
    const sz = 1000 - pad * 2;
    if (dcShape === 'circle') {
      return `<circle cx="500" cy="500" r="${(500 - pad).toFixed(1)}"/>`;
    }
    if (dcShape === 'octagon') {
      const k = +(290 + pad * 0.414).toFixed(1);
      return `<polygon points="${k},${pad} ${(1000 - k).toFixed(1)},${pad} ${1000 - pad},${k} ${1000 - pad},${(1000 - k).toFixed(1)} ${(1000 - k).toFixed(1)},${1000 - pad} ${k},${1000 - pad} ${pad},${(1000 - k).toFixed(1)} ${pad},${k}"/>`;
    }
    if (dcShape === 'shield') {
      return `<path d="M ${(pad + 40).toFixed(1)},${(pad + 45).toFixed(1)} Q 500,${pad} ${(1000 - pad - 40).toFixed(1)},${(pad + 45).toFixed(1)} L ${1000 - pad},${(pad + 120).toFixed(1)} L ${1000 - pad},540 Q ${1000 - pad},${(825 - pad * 0.4).toFixed(1)} 500,${1000 - pad} Q ${pad},${(825 - pad * 0.4).toFixed(1)} ${pad},540 L ${pad},${(pad + 120).toFixed(1)} Z"/>`;
    }
    return `<rect x="${pad}" y="${pad}" width="${sz}" height="${sz}"${c.dieCutCorners ? ' rx="25" ry="25"' : ''}/>`;
  };

  // Title fill gradient stops
  let gradStops = `<stop offset="0%" stop-color="${c.col1}"/><stop offset="100%" stop-color="${c.col1}"/>`;
  if (c.titleFill === 'gradient') {
    gradStops = `<stop offset="0%" stop-color="${c.col1}"/><stop offset="100%" stop-color="${c.col2}"/>`;
  } else if (c.titleFill === 'chrome') {
    gradStops = `<stop offset="0%" stop-color="#0b3b5e"/><stop offset="28%" stop-color="${c.col1}"/><stop offset="48%" stop-color="#e8fbff"/><stop offset="52%" stop-color="#0d2a42"/><stop offset="76%" stop-color="${c.col2}"/><stop offset="100%" stop-color="#e3f7c8"/>`;
  } else if (c.titleFill === 'gold') {
    gradStops = `<stop offset="0%" stop-color="#fff4b8"/><stop offset="35%" stop-color="#e5b83b"/><stop offset="65%" stop-color="#9e6d12"/><stop offset="100%" stop-color="#f7dc79"/>`;
  } else if (c.titleFill === 'sunset') {
    gradStops = `<stop offset="0%" stop-color="#ffea54"/><stop offset="45%" stop-color="#ff3b6b"/><stop offset="100%" stop-color="#5b127d"/>`;
  }

  // Pattern overlay when Full Pattern Band is selected
  // Size tile to railW and render each rail in local (0,0) rotated space so all 4 sides align & wrap symmetrically
  const railStart = +(outer + cut).toFixed(1);
  const railLen = +(1000 - (outer + cut) * 2).toFixed(1);
  const tile = +(railW / (c.patternDens || 1.0)).toFixed(1);
  const patDef = buildCutlerPatternDef(`${idPrefix}bandPat`, c.borderStyle, c.accent, c.accent, tile, Math.max(1.6, kl * 0.72));
  const railOverlay =
    c.layoutMode === 'band'
      ? `<g fill="url(#${idPrefix}bandPat)" stroke="none">
          <g transform="translate(${railStart},${outer})"><rect x="0" y="0" width="${railLen}" height="${railW}"/></g>
          <g transform="translate(${(1000 - railStart).toFixed(1)},${1000 - outer}) rotate(180)"><rect x="0" y="0" width="${railLen}" height="${railW}"/></g>
          <g transform="translate(${1000 - outer},${railStart}) rotate(90)"><rect x="0" y="0" width="${railLen}" height="${railW}"/></g>
          <g transform="translate(${outer},${(1000 - railStart).toFixed(1)}) rotate(-90)"><rect x="0" y="0" width="${railLen}" height="${railW}"/></g>
        </g>`
      : '';

  // Center fill (follows active die-cut shape)
  let centerFillLayer = '';
  if (c.centerFillMode === 'solid') {
    centerFillLayer = `<g id="${idPrefix}center-fill" fill="${c.centerFillCol}">${getDieCutGeom(inOff)}</g>`;
  } else if (c.centerFillMode === 'wash') {
    centerFillLayer = `<g id="${idPrefix}center-fill" fill="${c.centerFillCol}" opacity="${((c.centerFillOp || 35) / 100).toFixed(2)}">${getDieCutGeom(inOff)}</g>`;
  }

  // Optional Showa radial sunburst or comic speedlines behind creature art
  let starburstLayer = '';
  const burstMode = c.starburstMode || 'none';
  if (burstMode !== 'none') {
    const bCol = c.starburstCol || '#ffffff';
    const bOp = ((c.starburstOp ?? 22) / 100).toFixed(2);
    const bcx = 500, bcy = 560;
    let burstPaths = '';
    if (burstMode === 'rays') {
      const rays = 16;
      const step = (Math.PI * 2) / rays;
      const rOut = 780;
      for (let i = 0; i < rays; i++) {
        const a1 = i * step;
        const a2 = a1 + step * 0.45;
        const x1 = (bcx + Math.cos(a1) * rOut).toFixed(1);
        const y1 = (bcy + Math.sin(a1) * rOut).toFixed(1);
        const x2 = (bcx + Math.cos(a2) * rOut).toFixed(1);
        const y2 = (bcy + Math.sin(a2) * rOut).toFixed(1);
        burstPaths += `<polygon points="${bcx},${bcy} ${x1},${y1} ${x2},${y2}"/>`;
      }
      starburstLayer = `<g id="${idPrefix}showa-starburst" clip-path="url(#${idPrefix}innerArtClip)" fill="${bCol}" opacity="${bOp}">${burstPaths}</g>`;
    } else if (burstMode === 'speedlines') {
      const lines = 48;
      for (let i = 0; i < lines; i++) {
        const ang = (i / lines) * Math.PI * 2;
        const rIn = 230 + ((i * 53) % 110);
        const rOut = 760;
        const sw = (3.5 + ((i * 19) % 7)).toFixed(1);
        const x1 = (bcx + Math.cos(ang) * rIn).toFixed(1);
        const y1 = (bcy + Math.sin(ang) * rIn).toFixed(1);
        const x2 = (bcx + Math.cos(ang) * rOut).toFixed(1);
        const y2 = (bcy + Math.sin(ang) * rOut).toFixed(1);
        burstPaths += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${bCol}" stroke-width="${sw}" stroke-linecap="round"/>`;
      }
      starburstLayer = `<g id="${idPrefix}showa-speedlines" clip-path="url(#${idPrefix}innerArtClip)" opacity="${bOp}">${burstPaths}</g>`;
    }
  }

  // Uploaded creature art (+ optional soft drop shadow, skipped during Spot White mask generation)
  let artLayer = '';
  let artShadowDef = '';
  const artHref = showArtLayer ? getStickerArtUrl(c) : null;
  if (artHref) {
    const sz = +(760 * ((c.artScale || 68) / 100)).toFixed(1);
    const ax = +(500 + (c.artX || 0)).toFixed(1);
    const ay = +(500 + (c.artY || 95)).toFixed(1);
    const sh = !layers ? Math.max(0, Number(c.artShadow) || 0) : 0;
    let shAttr = '';
    if (sh > 0) {
      const blur = +(sh * 0.85).toFixed(1);
      const dy = +(sh * 0.55).toFixed(1);
      artShadowDef = `<filter id="${idPrefix}artShadowF" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="${dy}" stdDeviation="${blur}" flood-color="#000000" flood-opacity="0.58"/></filter>`;
      shAttr = ` filter="url(#${idPrefix}artShadowF)"`;
    }
    artLayer = `<g id="${idPrefix}creature-art" transform="translate(${ax},${ay}) rotate(${c.artRot || 0}) scale(${c.artFlipX ? -1 : 1},1)">
      <image href="${artHref}" x="${(-sz / 2).toFixed(1)}" y="${(-sz / 2).toFixed(1)}" width="${sz}" height="${sz}" preserveAspectRatio="xMidYMid meet"${shAttr}/>
    </g>`;
  }

  // Top-left seal crest
  const crestX = dcShape === 'circle' ? 248 : dcShape === 'octagon' ? 226 : dcShape === 'shield' ? 202 : 186;
  const crestY = dcShape === 'circle' ? 258 : dcShape === 'octagon' ? 224 : dcShape === 'shield' ? 206 : 182;
  const crestR = dcShape === 'circle' ? 60 : dcShape === 'octagon' ? 64 : dcShape === 'shield' ? 66 : 72;
  const badgeX = dcShape === 'circle' ? 768 : dcShape === 'octagon' ? 790 : dcShape === 'shield' ? 814 : 834;
  const badgeY = dcShape === 'circle' ? 256 : dcShape === 'octagon' ? 222 : dcShape === 'shield' ? 204 : 180;
  let crestFrame = '';
  if (c.crestShape === 'double-circle') {
    crestFrame = `<circle cx="${crestX}" cy="${crestY}" r="${crestR}" fill="#0a0a0c" stroke="${c.gold}" stroke-width="11"/><circle cx="${crestX}" cy="${crestY}" r="${crestR - 14}" fill="#ffffff" stroke="#0a0a0c" stroke-width="5"/>`;
  } else if (c.crestShape === 'single-circle') {
    crestFrame = `<circle cx="${crestX}" cy="${crestY}" r="${crestR - 4}" fill="#ffffff" stroke="${c.gold}" stroke-width="10"/>`;
  } else if (c.crestShape === 'octagon') {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i + Math.PI / 8;
      pts.push(`${(crestX + crestR * Math.cos(a)).toFixed(1)},${(crestY + crestR * Math.sin(a)).toFixed(1)}`);
    }
    crestFrame = `<polygon points="${pts.join(' ')}" fill="#ffffff" stroke="#0a0a0c" stroke-width="16"/><polygon points="${pts.join(' ')}" fill="none" stroke="${c.gold}" stroke-width="8"/>`;
  } else if (c.crestShape === 'square') {
    crestFrame = `<rect x="${crestX - 66}" y="${crestY - 66}" width="132" height="132" rx="18" fill="#ffffff" stroke="#0a0a0c" stroke-width="16"/><rect x="${crestX - 66}" y="${crestY - 66}" width="132" height="132" rx="18" fill="none" stroke="${c.gold}" stroke-width="8"/>`;
  } else if (c.crestShape === 'diamond') {
    crestFrame = `<polygon points="${crestX},${crestY - 76} ${crestX + 76},${crestY} ${crestX},${crestY + 76} ${crestX - 76},${crestY}" fill="#ffffff" stroke="#0a0a0c" stroke-width="15"/><polygon points="${crestX},${crestY - 76} ${crestX + 76},${crestY} ${crestX},${crestY + 76} ${crestX - 76},${crestY}" fill="none" stroke="${c.gold}" stroke-width="7"/>`;
  } else if (c.crestShape === 'hanko') {
    crestFrame = `<g filter="url(#${idPrefix}hankoFilter)"><rect x="${crestX - 66}" y="${crestY - 66}" width="132" height="132" rx="10" fill="#A9261D" stroke="#6E1610" stroke-width="6"/><rect x="${crestX - 55}" y="${crestY - 55}" width="110" height="110" rx="5" fill="none" stroke="#FAF3E3" stroke-width="5.5" stroke-dasharray="62,6,48,5"/></g>`;
  } else if (c.crestShape === 'hanko-gourd') {
    crestFrame = `<g filter="url(#${idPrefix}hankoFilter)"><path d="M${crestX},${crestY - 76} C${crestX + 38},${crestY - 76} ${crestX + 46},${crestY - 38} ${crestX + 26},${crestY - 12} C${crestX + 60},${crestY + 4} ${crestX + 64},${crestY + 74} ${crestX},${crestY + 74} C${crestX - 64},${crestY + 74} ${crestX - 60},${crestY + 4} ${crestX - 26},${crestY - 12} C${crestX - 46},${crestY - 38} ${crestX - 38},${crestY - 76} ${crestX},${crestY - 76} Z" fill="#A9261D" stroke="#6E1610" stroke-width="6"/><path d="M${crestX},${crestY - 65} C${crestX + 28},${crestY - 65} ${crestX + 34},${crestY - 36} ${crestX + 18},${crestY - 14} C${crestX + 48},${crestY + 2} ${crestX + 51},${crestY + 62} ${crestX},${crestY + 62} C${crestX - 51},${crestY + 62} ${crestX - 48},${crestY + 2} ${crestX - 18},${crestY - 14} C${crestX - 34},${crestY - 36} ${crestX - 28},${crestY - 65} ${crestX},${crestY - 65} Z" fill="none" stroke="#FAF3E3" stroke-width="4.5"/></g>`;
  }

  const isHanko = c.crestShape === 'hanko' || c.crestShape === 'hanko-gourd';
  const kFont = findFont(c.kanjiFont, KANJI_FONTS);
  let crestInner = '';
  if (c.crestMode === 'kanji') {
    const kText = escXml(c.kanjiText || '首');
    const kSize = (c.kanjiText || '首').length > 1 ? 66 : (isHanko ? 84 : 92);
    const kSw = +(c.kanjiThick || 3.5).toFixed(1);
    if (isHanko) {
      crestInner = `<text x="${crestX}" y="${crestY + (c.crestShape === 'hanko-gourd' ? 14 : 4)}" filter="url(#${idPrefix}hankoFilter)" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="${kSize}" fill="#FAF3E3" stroke="#FAF3E3" stroke-width="${Math.max(1, kSw * 0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central">${kText}</text>`;
    } else {
      crestInner = `<text x="${crestX}" y="${crestY + 3}" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="${kSize}" fill="${c.gold}" stroke="#0a0a0c" stroke-width="${(kSw + 5).toFixed(1)}" paint-order="stroke fill" stroke-linejoin="round" text-anchor="middle" dominant-baseline="central">${kText}</text>`;
    }
  } else if (c.crestMode === 'kamon') {
    crestInner = buildCutlerEmblemSVG(c.kamonType || 'kiku', crestX, crestY, 50, c.gold, c.accent, '#0a0a0c', c.kanjiText, c.kanjiFont);
  } else if (c.crestMode === 'custom' && getStickerCrestUrl(c)) {
    crestInner = `<image href="${getStickerCrestUrl(c)}" x="${crestX - 50}" y="${crestY - 50}" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>`;
  }

  // Arched extruded title: measure exact clearance from crest shape & number badge so strokes never touch
  const tFont = findFont(c.titleFont, TITLE_FONTS);
  const bFont = findFont(c.badgeFont, BADGE_FONTS);
  const minShapeTy = dcShape === 'circle' ? 256 : dcShape === 'octagon' ? 222 : dcShape === 'shield' ? 206 : 0;
  const ty = Math.max(minShapeTy, c.titleY || 188);
  const arch = c.arch || 18;
  const hasCrest = c.crestMode !== 'none';
  const hasBadge = !!(c.badgePrefix || c.badgeNum);

  let crestRightEdge = inOff + 24;
  if (hasCrest) {
    if (c.crestShape === 'diamond') crestRightEdge = crestX + 76 + 12;
    else if (c.crestShape === 'octagon') crestRightEdge = crestX + 72 + 10;
    else if (c.crestShape === 'square' || c.crestShape === 'hanko') crestRightEdge = crestX + 66 + 10;
    else if (c.crestShape === 'hanko-gourd') crestRightEdge = crestX + 62 + 6;
    else crestRightEdge = crestX + 72 + 7; // double-circle / single-circle
  }

  let badgeLeftEdge = 1000 - inOff - 24;
  if (hasBadge) {
    const numW = c.badgeNum && typeof measureSvgTextWidth === 'function'
      ? Math.min(128, measureSvgTextWidth(c.badgeNum, bFont.family, bFont.weight, 62, 0))
      : (c.badgeNum ? Math.min(128, String(c.badgeNum).length * 42) : 0);
    const preW = c.badgePrefix && typeof measureSvgTextWidth === 'function'
      ? measureSvgTextWidth(c.badgePrefix, bFont.family, bFont.weight, 36, 0)
      : (c.badgePrefix ? String(c.badgePrefix).length * 24 : 0);
    const badgeHalfW = Math.max(52, Math.max(numW, preW) / 2 + 14);
    badgeLeftEdge = badgeX - badgeHalfW;
  }

  const leftSafeX = hasCrest ? crestRightEdge + 26 : crestRightEdge;
  const rightSafeX = hasBadge ? badgeLeftEdge - 24 : badgeLeftEdge;
  const archCx = +((leftSafeX + rightSafeX) / 2).toFixed(1);
  const archHalfSpan = +Math.max(120, (rightSafeX - leftSafeX) / 2).toFixed(1);
  const archPathD = `M ${(archCx - archHalfSpan).toFixed(1)},${ty + arch} Q ${archCx},${ty - arch * 2.2} ${(archCx + archHalfSpan).toFixed(1)},${ty + arch}`;

  const rawTitle = c.titleText || 'TOY';
  const titleEsc = escXml(rawTitle);
  const ext = Math.max(0, Math.round(c.extrude || 18));
  const rawOutW = c.outline || 16;
  const rawTrack = c.titleTrack || 6;
  const rawTitleSize = c.titleSize || 136;

  // Auto-fit arched title inside available span using real font metrics + full outer stroke width
  const maxArcW = archHalfSpan * 1.92;
  const measuredW = typeof measureSvgTextWidth === 'function'
    ? measureSvgTextWidth(rawTitle, tFont.family, tFont.weight, rawTitleSize, rawTrack)
    : rawTitle.length * rawTitleSize * 0.72;
  const estTitleW = measuredW + (rawOutW + 8) * 2.2;
  const titleScale = estTitleW > maxArcW && estTitleW > 0 ? maxArcW / estTitleW : 1;
  const effTitleSize = +Math.max(40, rawTitleSize * titleScale).toFixed(1);
  const track = +(rawTrack * Math.min(1, titleScale)).toFixed(1);
  const outW = +Math.max(4, rawOutW * Math.max(0.68, titleScale)).toFixed(1);

  // Optional per-character Showa hand-set baseline jitter & micro-tilt
  let jitterDy = '';
  let jitterRot = '';
  if (c.titleJitter && rawTitle.length > 0) {
    const dys = [];
    const rots = [];
    let prev = 0;
    for (let k = 0; k < rawTitle.length; k++) {
      const code = rawTitle.charCodeAt(k);
      const target = (((code * 31 + k * 17) % 9) - 4) * 1.4; // -5.6 to +5.6 units
      dys.push((target - prev).toFixed(1));
      prev = target;
      rots.push(((((code * 13 + k * 23) % 7) - 3) * 0.85).toFixed(1)); // -2.5 to +2.5 deg
    }
    jitterDy = ` dy="${dys.join(' ')}"`;
    jitterRot = ` rotate="${rots.join(' ')}"`;
  }

  // 3D drop extrusion stack + main dark outline (single wrapper filter for inkBleed)
  let darkStack = '';
  for (let i = ext; i >= 1; i -= 2) {
    const dy = i * 1.15;
    darkStack += `<text transform="translate(0,${dy.toFixed(1)})"${jitterDy}${jitterRot} letter-spacing="${track}" fill="${c.shadow}" stroke="${c.gold}" stroke-width="${(outW + 4).toFixed(1)}" stroke-linejoin="round" paint-order="stroke fill"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;
  }
  darkStack += `<text${jitterDy}${jitterRot} letter-spacing="${track}" fill="none" stroke="${c.shadow}" stroke-width="${(outW + 7).toFixed(1)}" stroke-linejoin="round"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;

  let titleLayers = c.inkBleed
    ? `<g filter="url(#${idPrefix}inkBleedF)">${darkStack}</g>`
    : darkStack;
  // Gold trim + foreground gradient fill (+ optional halftone ami-ten screen)
  titleLayers += `<text${jitterDy}${jitterRot} letter-spacing="${track}" fill="none" stroke="${c.gold}" stroke-width="${outW}" stroke-linejoin="round"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;
  titleLayers += `<text${jitterDy}${jitterRot} letter-spacing="${track}" fill="url(#${idPrefix}titleGrad)"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;
  if (c.titleHalftone) {
    titleLayers += `<text${jitterDy}${jitterRot} letter-spacing="${track}" fill="url(#${idPrefix}amiTenPat)" opacity="0.34"><textPath href="#${idPrefix}archPath" startOffset="50%" text-anchor="middle">${titleEsc}</textPath></text>`;
  }

  // Optional Secondary Arched Subtitle under the main title
  const rawSub = (c.subTitleText || '').trim();
  const subTy = +(ty + effTitleSize * 0.54 + 26).toFixed(1);
  const subArch = +(arch * 0.65).toFixed(1);
  const subArchPathD = `M ${(archCx - archHalfSpan * 0.92).toFixed(1)},${(subTy + subArch).toFixed(1)} Q ${archCx},${(subTy - subArch * 2.0).toFixed(1)} ${(archCx + archHalfSpan * 0.92).toFixed(1)},${(subTy + subArch).toFixed(1)}`;
  let subTitleLayer = '';
  if (rawSub) {
    const subFit = typeof fitSvgTextToWidth === 'function'
      ? fitSvgTextToWidth(rawSub, 34, archHalfSpan * 1.72, 2.5, 18, bFont.family, bFont.weight)
      : { fontSize: 30, tracking: 2.5 };
    const subEsc = escXml(rawSub);
    subTitleLayer = `<g id="${idPrefix}sub-title" font-family="'${bFont.family}', sans-serif" font-weight="${bFont.weight}" font-size="${subFit.fontSize}" letter-spacing="${subFit.tracking}">
      <text fill="none" stroke="#0a0a0c" stroke-width="9" stroke-linejoin="round"><textPath href="#${idPrefix}subArchPath" startOffset="50%" text-anchor="middle">${subEsc}</textPath></text>
      <text fill="${c.gold}"><textPath href="#${idPrefix}subArchPath" startOffset="50%" text-anchor="middle">${subEsc}</textPath></text>
    </g>`;
  }

  // Optional Vertical Japanese Tategaki Cartouche (Daisen / 題箋)
  let tategakiLayer = '';
  const tatSide = c.tategakiSide || 'none';
  const tatChars = Array.from((c.tategakiText || '').trim()).slice(0, 8);
  if (tatSide !== 'none' && tatChars.length) {
    const boxW = 74;
    const charStep = Math.min(58, Math.floor(430 / tatChars.length));
    const fSize = Math.min(48, Math.max(30, charStep - 6));
    const boxH = Math.max(140, tatChars.length * charStep + 34);
    const boxX = tatSide === 'right' ? 814 : 112;
    const boxY = Math.max(264, Math.min(860 - boxH, Math.round(555 - boxH / 2)));
    const cx = boxX + boxW / 2;
    let charsSvg = '';
    tatChars.forEach((ch, idx) => {
      const cy = boxY + 24 + idx * charStep + charStep / 2 - 4;
      charsSvg += `<text x="${cx}" y="${cy.toFixed(1)}" font-family="'${kFont.family}', serif" font-weight="${kFont.weight}" font-size="${fSize}" fill="#1D1B18" text-anchor="middle" dominant-baseline="central">${escXml(ch)}</text>`;
    });
    tategakiLayer = `<g id="${idPrefix}tategaki-daisen">
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="2" fill="#FAF5E8" stroke="#1D1B18" stroke-width="5"/>
      <rect x="${boxX + 7}" y="${boxY + 7}" width="${boxW - 14}" height="${boxH - 14}" fill="none" stroke="${c.gold}" stroke-width="2.6"/>
      ${charsSvg}
    </g>`;
  }

  // Optional Hand-Cut Woodblock Border via rough.js (with pure-SVG fallback if offline)
  let roughBorderOverlay = '';
  if (c.roughBorder) {
    let paths = '';
    try {
      if (typeof rough !== 'undefined' && rough.generator) {
        const gen = rough.generator();
        const optsR = { roughness: 1.8, bowing: 1.4, stroke: c.accent, strokeWidth: Math.max(2.5, kl * 1.15), seed: 1880 };
        const r1 = gen.rectangle(outer, outer, 1000 - outer * 2, 1000 - outer * 2, optsR);
        const r2 = gen.rectangle(inOff, inOff, 1000 - inOff * 2, 1000 - inOff * 2, { ...optsR, roughness: 1.5, seed: 1881 });
        [r1, r2].forEach((drawable) => {
          gen.toPaths(drawable).forEach((p) => {
            paths += `<path d="${p.d}" fill="none" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linecap="round"/>`;
          });
        });
      }
    } catch (e) {}
    if (!paths) {
      paths = `<rect x="${outer}" y="${outer}" width="${1000 - outer * 2}" height="${1000 - outer * 2}" fill="none" stroke="${c.accent}" stroke-width="${(kl * 1.2).toFixed(1)}" stroke-dasharray="38,3,52,2"/>`;
    }
    roughBorderOverlay = `<g id="${idPrefix}rough-woodblock-border">${paths}</g>`;
  }

  const guidesLayer = includeGuides
    ? `<g id="${idPrefix}guides" pointer-events="none"><rect x="38.5" y="38.5" width="923" height="923" fill="none" stroke="#00ebff" stroke-width="2.5" stroke-dasharray="14,8"/><rect x="77" y="77" width="846" height="846" fill="none" stroke="#ff55c3" stroke-width="2" stroke-dasharray="10,6"/></g>`
    : '';

  const stMm = typeof getStickerMm === 'function' ? getStickerMm() : 48;
  const bleedU = includeBleed ? +(1000 * (2 / stMm)).toFixed(2) : 0;
  const vb = includeBleed
    ? `${(-bleedU).toFixed(2)} ${(-bleedU).toFixed(2)} ${(1000 + bleedU * 2).toFixed(2)} ${(1000 + bleedU * 2).toFixed(2)}`
    : '0 0 1000 1000';
  const bleedCropMarks = includeBleed && includeCropMarks
    ? (() => {
        const g = 10, m = Math.max(16, +(bleedU - 6).toFixed(1));
        const lines = `
          <line x1="${-m}" y1="0" x2="${-g}" y2="0"/><line x1="0" y1="${-m}" x2="0" y2="${-g}"/>
          <line x1="${1000 + g}" y1="0" x2="${1000 + m}" y2="0"/><line x1="1000" y1="${-m}" x2="1000" y2="${-g}"/>
          <line x1="${-m}" y1="1000" x2="${-g}" y2="1000"/><line x1="0" y1="${1000 + g}" x2="0" y2="${1000 + m}"/>
          <line x1="${1000 + g}" y1="1000" x2="${1000 + m}" y2="1000"/><line x1="1000" y1="${1000 + g}" x2="1000" y2="${1000 + m}"/>`;
        return `<g id="press-crop-marks" pointer-events="none" stroke-linecap="butt"><g stroke="#ffffff" stroke-width="5" opacity="0.8">${lines}</g><g stroke="#000000" stroke-width="2.2">${lines}</g></g>`;
      })()
    : '';
  const backdropMarkup = includeBackdrop
    ? includeBleed
      ? `<g transform="translate(${(-bleedU).toFixed(2)},${(-bleedU).toFixed(2)}) scale(${((1000 + bleedU * 2) / 1000).toFixed(4)})">${buildStickerBackdropSVG(idPrefix, c.backdrop, c.col1, c.holoStyle)}</g>`
      : buildStickerBackdropSVG(idPrefix, c.backdrop, c.col1, c.holoStyle)
    : '';


  const useClip = !includeBleed && (c.dieCutCorners || dcShape !== 'square');
  const railFill = c.borderFill === 'gold-grad'
    ? `url(#${idPrefix}goldFoilGrad)`
    : c.borderFill === 'silver-grad'
    ? `url(#${idPrefix}silverFoilGrad)`
    : c.borderFill === 'copper-grad'
    ? `url(#${idPrefix}copperFoilGrad)`
    : c.borderFill === 'rainbow-grad'
    ? `url(#${idPrefix}rainbowGrad)`
    : c.gold;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${widthAttr}" height="${heightAttr}">
    <defs>
      <linearGradient id="${idPrefix}titleGrad" x1="0%" y1="0%" x2="0%" y2="100%">${gradStops}</linearGradient>
      <linearGradient id="${idPrefix}holoSheen" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="0.22"/><stop offset="38%" stop-color="#ffeb8c" stop-opacity="0.10"/><stop offset="68%" stop-color="#78fff5" stop-opacity="0.16"/><stop offset="100%" stop-color="#fff" stop-opacity="0.20"/></linearGradient>
      <linearGradient id="${idPrefix}rainbowGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff4d6d"/><stop offset="22%" stop-color="#ffd166"/><stop offset="45%" stop-color="#06d6a0"/><stop offset="68%" stop-color="#118ab2"/><stop offset="88%" stop-color="#9b5de5"/><stop offset="100%" stop-color="#ff4d6d"/></linearGradient>
      <linearGradient id="${idPrefix}goldFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#b8861e"/><stop offset="28%" stop-color="#f3d479"/><stop offset="52%" stop-color="#c9972c"/><stop offset="78%" stop-color="#fae49e"/><stop offset="100%" stop-color="#9c6e14"/></linearGradient>
      <linearGradient id="${idPrefix}silverFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#8b949e"/><stop offset="30%" stop-color="#eef2f6"/><stop offset="54%" stop-color="#9aa3ad"/><stop offset="78%" stop-color="#f5f7fa"/><stop offset="100%" stop-color="#78818b"/></linearGradient>
      <linearGradient id="${idPrefix}copperFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#8a3b1b"/><stop offset="30%" stop-color="#e89a6b"/><stop offset="55%" stop-color="#b3542d"/><stop offset="80%" stop-color="#f2b992"/><stop offset="100%" stop-color="#6e2c12"/></linearGradient>
      <filter id="${idPrefix}hankoFilter" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="3" seed="7" result="noise"/>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="4.2" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <pattern id="${idPrefix}amiTenPat" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <circle cx="7" cy="7" r="2.7" fill="#0a0a0c"/>
      </pattern>
      <filter id="${idPrefix}inkBleedF" x="-4%" y="-4%" width="108%" height="108%">
        <feGaussianBlur stdDeviation="0.9"/>
      </filter>
      ${artShadowDef}
      <clipPath id="${idPrefix}dieCutClip">${getDieCutGeom(0)}</clipPath>
      <clipPath id="${idPrefix}innerArtClip">${getDieCutGeom(inOff)}</clipPath>
      <pattern id="${idPrefix}matGrid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50,0 L0,0 0,50" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/></pattern>
      ${patDef}
      <path id="${idPrefix}archPath" d="${archPathD}" fill="none"/>
      <path id="${idPrefix}subArchPath" d="${subArchPathD}" fill="none"/>
      <g id="${idPrefix}cornerMotif">${buildStickerCornerSVG(c, outer, b, bw, kl)}</g>
    </defs>
    <g${useClip ? ` clip-path="url(#${idPrefix}dieCutClip)"` : ''}>
    ${backdropMarkup}
    ${showBorderLayer ? centerFillLayer : ''}
    ${showBorderLayer ? starburstLayer : ''}
    ${artLayer}
    ${showBorderLayer ? (dcShape === 'square' ? `<g id="${idPrefix}border-frame" fill="${railFill}" stroke="${c.accent}" stroke-width="${kl}" stroke-linejoin="round">
      <rect x="${outer + cut}" y="${outer}" width="${1000 - (outer + cut) * 2}" height="${railW}"/>
      <rect x="${outer + cut}" y="${1000 - outer - railW}" width="${1000 - (outer + cut) * 2}" height="${railW}"/>
      <rect x="${outer}" y="${outer + cut}" width="${railW}" height="${1000 - (outer + cut) * 2}"/>
      <rect x="${1000 - outer - railW}" y="${outer + cut}" width="${railW}" height="${1000 - (outer + cut) * 2}"/>
      ${railOverlay}
      <rect x="${outer + inCut}" y="${inOff}" width="${1000 - (outer + inCut) * 2}" height="${innerW}"/>
      <rect x="${outer + inCut}" y="${1000 - inOff - innerW}" width="${1000 - (outer + inCut) * 2}" height="${innerW}"/>
      <rect x="${inOff}" y="${outer + inCut}" width="${innerW}" height="${1000 - (outer + inCut) * 2}"/>
      <rect x="${1000 - inOff - innerW}" y="${outer + inCut}" width="${innerW}" height="${1000 - (outer + inCut) * 2}"/>
    </g>
    ${roughBorderOverlay}
    <g id="${idPrefix}corner-ornaments">
      <use href="#${idPrefix}cornerMotif"/>
      <use href="#${idPrefix}cornerMotif" transform="translate(1000,0) scale(-1,1)"/>
      <use href="#${idPrefix}cornerMotif" transform="translate(0,1000) scale(1,-1)"/>
      <use href="#${idPrefix}cornerMotif" transform="translate(1000,1000) scale(-1,-1)"/>
    </g>` : `<g id="${idPrefix}border-frame" fill="none" stroke-linejoin="round">
      <g stroke="${c.accent}" stroke-width="${(railW + kl * 2).toFixed(1)}">${getDieCutGeom(outer + railW / 2)}</g>
      <g stroke="${railFill}" stroke-width="${railW.toFixed(1)}">${getDieCutGeom(outer + railW / 2)}</g>
      ${c.layoutMode === 'band' ? `<g stroke="url(#${idPrefix}bandPat)" stroke-width="${railW.toFixed(1)}">${getDieCutGeom(outer + railW / 2)}</g>` : ''}
      <g stroke="${c.accent}" stroke-width="${(innerW + kl * 1.4).toFixed(1)}">${getDieCutGeom(inOff + innerW / 2)}</g>
      <g stroke="${railFill}" stroke-width="${innerW.toFixed(1)}">${getDieCutGeom(inOff + innerW / 2)}</g>
    </g>`) : ''}
    ${showCrestBadgeLayer && c.crestMode !== 'none' ? `<g id="${idPrefix}kanji-crest">${crestFrame}${crestInner}</g>` : ''}
    ${showTitleLayer ? `<g id="${idPrefix}main-title" font-family="'${tFont.family}', sans-serif" font-weight="${tFont.weight}" font-size="${effTitleSize}">${titleLayers}</g>${subTitleLayer}` : ''}
    ${showCrestBadgeLayer ? `<g id="${idPrefix}number-badge" transform="translate(${badgeX},${badgeY})" font-family="'${bFont.family}', sans-serif" font-weight="${bFont.weight}" text-anchor="middle" dominant-baseline="central" stroke-linejoin="round">
      ${c.badgePrefix ? `<text x="0" y="-26" font-size="36" fill="none" stroke="#0a0a0c" stroke-width="11">${escXml(c.badgePrefix)}</text><text x="0" y="-26" font-size="36" fill="#ffffff">${escXml(c.badgePrefix)}</text>` : ''}
      ${c.badgeNum ? (() => {
        const bFit = typeof fitSvgTextToWidth === 'function'
          ? fitSvgTextToWidth(c.badgeNum, 62, 128, 0, 28, bFont.family, bFont.weight)
          : { fontSize: 62, textLengthAttr: '' };
        return `<text x="0" y="24" font-size="${bFit.fontSize}" fill="none" stroke="#0a0a0c" stroke-width="14"${bFit.textLengthAttr}>${escXml(c.badgeNum)}</text><text x="0" y="24" font-size="${bFit.fontSize}" fill="#ffffff"${bFit.textLengthAttr}>${escXml(c.badgeNum)}</text>`;
      })() : ''}
    </g>
    ${tategakiLayer}
    ${c.showPlate && c.plateText ? (() => {
      const pFit = typeof fitSvgTextToWidth === 'function'
        ? fitSvgTextToWidth(c.plateText, 26, 384, 0, 14, bFont.family, bFont.weight)
        : { fontSize: 26, textLengthAttr: '' };
      const py = dcShape === 'shield' ? 790 : dcShape === 'circle' ? 842 : 882;
      const pw = dcShape === 'shield' ? 320 : dcShape === 'circle' ? 360 : 420;
      const px = 500 - pw / 2;
      return `<g id="${idPrefix}bottom-plate"><rect x="${px}" y="${py}" width="${pw}" height="52" rx="10" fill="#0a0a0c" stroke="${c.gold}" stroke-width="6.5"/><text x="500" y="${py + 27}" font-family="'${bFont.family}', sans-serif" font-weight="${bFont.weight}" font-size="${pFit.fontSize}" fill="${c.gold}" text-anchor="middle" dominant-baseline="central"${pFit.textLengthAttr}>${escXml(c.plateText)}</text></g>`;
    })() : ''}` : ''}
    </g>
    ${includeCutContour ? `<g id="CutContour" fill="none" stroke="#EC008C" stroke-width="1.5">${getDieCutGeom(0.5)}</g>` : ''}
    ${bleedCropMarks}
    ${guidesLayer}
  </svg>`;
}

