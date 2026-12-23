'use strict';

// xml escaping, hue math, and cutler 1880 geometric pattern/emblem svg builders
// sayagata, asanoha, seigaiha, kikko - centuries of japanese pattern work in pure math
function escXml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function hexToHue(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '#E01B24');
  if (!m) return 352;
  const r = parseInt(m[1], 16) / 255;
  const g = parseInt(m[2], 16) / 255;
  const b = parseInt(m[3], 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 210;
  const d = max - min;
  let h =
    max === r
      ? (g - b) / d + (g < b ? 6 : 0)
      : max === g
      ? (b - r) / d + 2
      : (r - g) / d + 4;
  return Math.round(h * 60);
}

// classic japanese diaper patterns redrawn as clean tiling svg defs. zero raster fuzz.
function buildCutlerPatternDef(id, style, strokeCol, fillCol, tile, sw) {
  const t = Number(tile) || 24;
  const w = Number(sw) || 1.2;
  const h = t / 2;
  const q = t / 4;

  if (style === 'raimon') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}" stroke-linecap="square">
        <path d="M${(t*0.1).toFixed(2)},${(t*0.9).toFixed(2)} V${(t*0.1).toFixed(2)} H${(t*0.9).toFixed(2)} V${(t*0.74).toFixed(2)} H${(t*0.28).toFixed(2)} V${(t*0.28).toFixed(2)} H${(t*0.72).toFixed(2)} V${(t*0.56).toFixed(2)} H${(t*0.44).toFixed(2)} V${(t*0.44).toFixed(2)}"/>
      </g>
    </pattern>`;
  }

  if (style === 'sayagata' || style === 'blotted47') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}" stroke-linecap="square">
        <path d="M0,${q.toFixed(2)} H${q.toFixed(2)} V0 M${h.toFixed(2)},0 V${h.toFixed(2)} H${t} M${(t*0.75).toFixed(2)},${h.toFixed(2)} V${t} M0,${(t*0.75).toFixed(2)} H${h.toFixed(2)} V${(t*0.25).toFixed(2)} H${(t*0.75).toFixed(2)} V${q.toFixed(2)}"/>
        <path d="M${q.toFixed(2)},${h.toFixed(2)} V${t} M${q.toFixed(2)},${(t*0.75).toFixed(2)} H${(t*0.75).toFixed(2)}"/>
      </g>
    </pattern>`;
  }

  if (style === 'kikko') {
    const rw = t;
    const rh = +(t * 0.866).toFixed(2);
    return `<pattern id="${id}" width="${rw}" height="${rh}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <polygon points="${(rw*0.25).toFixed(2)},0 ${(rw*0.75).toFixed(2)},0 ${rw},${(rh*0.5).toFixed(2)} ${(rw*0.75).toFixed(2)},${rh} ${(rw*0.25).toFixed(2)},${rh} 0,${(rh*0.5).toFixed(2)}"/>
        <path d="M${(rw*0.5).toFixed(2)},${(rh*0.5).toFixed(2)} L${(rw*0.25).toFixed(2)},0 M${(rw*0.5).toFixed(2)},${(rh*0.5).toFixed(2)} L${rw},${(rh*0.5).toFixed(2)} M${(rw*0.5).toFixed(2)},${(rh*0.5).toFixed(2)} L${(rw*0.25).toFixed(2)},${rh}"/>
      </g>
    </pattern>`;
  }

  if (style === 'kagome') {
    const rh = +(t * 0.866).toFixed(2);
    return `<pattern id="${id}" width="${t}" height="${rh}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <line x1="0" y1="${(rh*0.5).toFixed(2)}" x2="${t}" y2="${(rh*0.5).toFixed(2)}"/>
        <line x1="0" y1="0" x2="${t}" y2="${rh}"/>
        <line x1="${t}" y1="0" x2="0" y2="${rh}"/>
        <line x1="${h.toFixed(2)}" y1="0" x2="0" y2="${(rh*0.5).toFixed(2)}"/>
        <line x1="${h.toFixed(2)}" y1="0" x2="${t}" y2="${(rh*0.5).toFixed(2)}"/>
        <line x1="0" y1="${(rh*0.5).toFixed(2)}" x2="${h.toFixed(2)}" y2="${rh}"/>
        <line x1="${t}" y1="${(rh*0.5).toFixed(2)}" x2="${h.toFixed(2)}" y2="${rh}"/>
      </g>
    </pattern>`;
  }

  if (style === 'asanoha') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <polygon points="${h.toFixed(2)},0 ${t},${h.toFixed(2)} ${h.toFixed(2)},${t} 0,${h.toFixed(2)}"/>
        <line x1="${h.toFixed(2)}" y1="0" x2="${h.toFixed(2)}" y2="${t}"/>
        <line x1="0" y1="${h.toFixed(2)}" x2="${t}" y2="${h.toFixed(2)}"/>
        <line x1="0" y1="0" x2="${t}" y2="${t}"/>
        <line x1="${t}" y1="0" x2="0" y2="${t}"/>
        <line x1="${h.toFixed(2)}" y1="${h.toFixed(2)}" x2="${q.toFixed(2)}" y2="${q.toFixed(2)}"/>
        <line x1="${h.toFixed(2)}" y1="${h.toFixed(2)}" x2="${(t*0.75).toFixed(2)}" y2="${q.toFixed(2)}"/>
        <line x1="${h.toFixed(2)}" y1="${h.toFixed(2)}" x2="${q.toFixed(2)}" y2="${(t*0.75).toFixed(2)}"/>
        <line x1="${h.toFixed(2)}" y1="${h.toFixed(2)}" x2="${(t*0.75).toFixed(2)}" y2="${(t*0.75).toFixed(2)}"/>
      </g>
    </pattern>`;
  }

  if (style === 'shippo') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <circle cx="${h.toFixed(2)}" cy="${h.toFixed(2)}" r="${h.toFixed(2)}"/>
        <circle cx="0" cy="0" r="${h.toFixed(2)}"/>
        <circle cx="${t}" cy="0" r="${h.toFixed(2)}"/>
        <circle cx="0" cy="${t}" r="${h.toFixed(2)}"/>
        <circle cx="${t}" cy="${t}" r="${h.toFixed(2)}"/>
      </g>
    </pattern>`;
  }

  if (style === 'tatewaku') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <path d="M${(t*0.25).toFixed(2)},0 Q${(t*0.05).toFixed(2)},${h.toFixed(2)} ${(t*0.25).toFixed(2)},${t}"/>
        <path d="M${(t*0.75).toFixed(2)},0 Q${(t*0.95).toFixed(2)},${h.toFixed(2)} ${(t*0.75).toFixed(2)},${t}"/>
        <path d="M${(t*0.35).toFixed(2)},0 Q${(t*0.18).toFixed(2)},${h.toFixed(2)} ${(t*0.35).toFixed(2)},${t}" opacity="0.65"/>
        <path d="M${(t*0.65).toFixed(2)},0 Q${(t*0.82).toFixed(2)},${h.toFixed(2)} ${(t*0.65).toFixed(2)},${t}" opacity="0.65"/>
        <circle cx="${h.toFixed(2)}" cy="${h.toFixed(2)}" r="${(t*0.08).toFixed(2)}" fill="${fillCol}" stroke="none"/>
      </g>
    </pattern>`;
  }

  if (style === 'hanabishi') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <polygon points="${h.toFixed(2)},${(t*0.08).toFixed(2)} ${(t*0.92).toFixed(2)},${h.toFixed(2)} ${h.toFixed(2)},${(t*0.92).toFixed(2)} ${(t*0.08).toFixed(2)},${h.toFixed(2)}"/>
        <polygon points="${h.toFixed(2)},${(t*0.26).toFixed(2)} ${(t*0.74).toFixed(2)},${h.toFixed(2)} ${h.toFixed(2)},${(t*0.74).toFixed(2)} ${(t*0.26).toFixed(2)},${h.toFixed(2)}"/>
        <circle cx="${h.toFixed(2)}" cy="${h.toFixed(2)}" r="${(t*0.09).toFixed(2)}" fill="${fillCol}" stroke="none"/>
      </g>
    </pattern>`;
  }

  if (style === 'kakutsunagi') {
    return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}" stroke-linecap="square">
        <path d="M${(t*0.35).toFixed(2)},0 V${(t*0.35).toFixed(2)} H0 M${(t*0.65).toFixed(2)},0 V${(t*0.35).toFixed(2)} H${t} M0,${(t*0.65).toFixed(2)} H${(t*0.35).toFixed(2)} V${t} M${t},${(t*0.65).toFixed(2)} H${(t*0.65).toFixed(2)} V${t}"/>
        <rect x="${(t*0.42).toFixed(2)}" y="${(t*0.42).toFixed(2)}" width="${(t*0.16).toFixed(2)}" height="${(t*0.16).toFixed(2)}" fill="${fillCol}" stroke="none"/>
      </g>
    </pattern>`;
  }

  if (style === 'seigaiha') {
    const rh = h;
    return `<pattern id="${id}" width="${t}" height="${rh}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <path d="M0,${rh} A${h},${h} 0 0,1 ${t},${rh}"/>
        <path d="M${(t*0.16).toFixed(2)},${rh} A${(t*0.34).toFixed(2)},${(t*0.34).toFixed(2)} 0 0,1 ${(t*0.84).toFixed(2)},${rh}"/>
        <path d="M${(t*0.32).toFixed(2)},${rh} A${(t*0.18).toFixed(2)},${(t*0.18).toFixed(2)} 0 0,1 ${(t*0.68).toFixed(2)},${rh}"/>
        <path d="M${(-h).toFixed(2)},${(rh*0.5).toFixed(2)} A${h},${h} 0 0,1 ${h.toFixed(2)},${(rh*0.5).toFixed(2)}"/>
        <path d="M${h.toFixed(2)},${(rh*0.5).toFixed(2)} A${h},${h} 0 0,1 ${(t*1.5).toFixed(2)},${(rh*0.5).toFixed(2)}"/>
      </g>
    </pattern>`;
  }

  if (style === 'yoroke') {
    return `<pattern id="${id}" width="${t}" height="${(t*0.6).toFixed(2)}" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="${strokeCol}" stroke-width="${w}">
        <path d="M0,${(t*0.15).toFixed(2)} Q${q.toFixed(2)},0 ${h.toFixed(2)},${(t*0.15).toFixed(2)} T${t},${(t*0.15).toFixed(2)}"/>
        <path d="M0,${(t*0.45).toFixed(2)} Q${q.toFixed(2)},${(t*0.3).toFixed(2)} ${h.toFixed(2)},${(t*0.45).toFixed(2)} T${t},${(t*0.45).toFixed(2)}"/>
      </g>
    </pattern>`;
  }

  // Meiji cloud/scroll fallback
  return `<pattern id="${id}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
    <g fill="none" stroke="${strokeCol}" stroke-width="${w}" stroke-linecap="round">
      <path d="M0,${h.toFixed(2)} C${q.toFixed(2)},${(t*0.15).toFixed(2)} ${(t*0.75).toFixed(2)},${(t*0.85).toFixed(2)} ${t},${h.toFixed(2)}"/>
      <circle cx="${h.toFixed(2)}" cy="${h.toFixed(2)}" r="${(t*0.14).toFixed(2)}"/>
    </g>
  </pattern>`;
}

function buildCutlerEmblemSVG(type, cx, cy, r, gold, accent, bg, kanjiText, kanjiFont) {
  if (!type || type === 'none') return '';
  const sw = +(r * 0.1).toFixed(2);

  if (type === 'monster-egg') {
    const activeArt = getStickerArtUrl(stickers[ui.activeIdx]);
    if (!activeArt) return '';
    const sz = +(r * 2.2).toFixed(2);
    return `<g transform="translate(${cx},${cy})"><image href="${activeArt}" x="${(-sz / 2).toFixed(2)}" y="${(-sz / 2).toFixed(2)}" width="${sz}" height="${sz}" preserveAspectRatio="xMidYMid meet"/></g>`;
  }

  if (type === 'kanji') {
    const kf = findFont(kanjiFont || 'Yuji Boku', KANJI_FONTS);
    return `<g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="${r.toFixed(2)}" fill="${bg}" stroke="${gold}" stroke-width="${(r*0.14).toFixed(2)}"/>
      <circle cx="0" cy="0" r="${(r*0.82).toFixed(2)}" fill="none" stroke="${accent}" stroke-width="${(r*0.06).toFixed(2)}"/>
      <text x="0" y="${(r*0.04).toFixed(2)}" font-family="'${kf.family}', serif" font-weight="${kf.weight}" font-size="${(r*1.12).toFixed(2)}" fill="${gold}" text-anchor="middle" dominant-baseline="central">${escXml(kanjiText || '首')}</text>
    </g>`;
  }

  if (type === 'kiku') {
    let petals = '';
    for (let i = 0; i < 16; i++) {
      const ang = i * 22.5;
      petals += `<ellipse cx="0" cy="${(-r * 0.56).toFixed(2)}" rx="${(r * 0.16).toFixed(2)}" ry="${(r * 0.42).toFixed(2)}" fill="${gold}" stroke="${bg}" stroke-width="${(r * 0.045).toFixed(2)}" transform="rotate(${ang})"/>`;
    }
    return `<g transform="translate(${cx},${cy})">${petals}<circle cx="0" cy="0" r="${(r * 0.24).toFixed(2)}" fill="${accent}" stroke="${gold}" stroke-width="${(r * 0.06).toFixed(2)}"/></g>`;
  }

  if (type === 'kiri') {
    return `<g transform="translate(${cx},${cy})" fill="${gold}" stroke="${bg}" stroke-width="${(r*0.04).toFixed(2)}">
      <ellipse cx="0" cy="${(r*0.35).toFixed(2)}" rx="${(r*0.34).toFixed(2)}" ry="${(r*0.44).toFixed(2)}"/>
      <ellipse cx="${(-r*0.44).toFixed(2)}" cy="${(r*0.18).toFixed(2)}" rx="${(r*0.38).toFixed(2)}" ry="${(r*0.28).toFixed(2)}" transform="rotate(-24 ${(-r*0.44).toFixed(2)} ${(r*0.18).toFixed(2)})"/>
      <ellipse cx="${(r*0.44).toFixed(2)}" cy="${(r*0.18).toFixed(2)}" rx="${(r*0.38).toFixed(2)}" ry="${(r*0.28).toFixed(2)}" transform="rotate(24 ${(r*0.44).toFixed(2)} ${(r*0.18).toFixed(2)})"/>
      <circle cx="0" cy="${(-r*0.25).toFixed(2)}" r="${(r*0.13).toFixed(2)}"/>
      <circle cx="0" cy="${(-r*0.52).toFixed(2)}" r="${(r*0.12).toFixed(2)}"/>
      <circle cx="0" cy="${(-r*0.76).toFixed(2)}" r="${(r*0.10).toFixed(2)}"/>
      <circle cx="${(-r*0.42).toFixed(2)}" cy="${(-r*0.32).toFixed(2)}" r="${(r*0.11).toFixed(2)}"/>
      <circle cx="${(-r*0.42).toFixed(2)}" cy="${(-r*0.55).toFixed(2)}" r="${(r*0.09).toFixed(2)}"/>
      <circle cx="${(r*0.42).toFixed(2)}" cy="${(-r*0.32).toFixed(2)}" r="${(r*0.11).toFixed(2)}"/>
      <circle cx="${(r*0.42).toFixed(2)}" cy="${(-r*0.55).toFixed(2)}" r="${(r*0.09).toFixed(2)}"/>
    </g>`;
  }

  if (type === 'crane-sun') {
    return `<g transform="translate(${cx},${cy})">
      <circle cx="0" cy="0" r="${(r*0.92).toFixed(2)}" fill="${accent}" stroke="${gold}" stroke-width="${sw}"/>
      <path d="M${(-r*0.86).toFixed(2)},${(r*0.05).toFixed(2)} Q${(-r*0.35).toFixed(2)},${(-r*0.55).toFixed(2)} 0,${(-r*0.15).toFixed(2)} Q${(r*0.35).toFixed(2)},${(-r*0.55).toFixed(2)} ${(r*0.86).toFixed(2)},${(r*0.05).toFixed(2)} Q${(r*0.35).toFixed(2)},${(r*0.22).toFixed(2)} 0,${(r*0.12).toFixed(2)} Q${(-r*0.35).toFixed(2)},${(r*0.22).toFixed(2)} ${(-r*0.86).toFixed(2)},${(r*0.05).toFixed(2)} Z" fill="${gold}"/>
      <path d="M0,${(r*0.08).toFixed(2)} C${(-r*0.16).toFixed(2)},${(r*0.52).toFixed(2)} ${(r*0.18).toFixed(2)},${(r*0.58).toFixed(2)} ${(r*0.22).toFixed(2)},${(r*0.25).toFixed(2)} L${(r*0.46).toFixed(2)},${(r*0.38).toFixed(2)}" fill="none" stroke="${bg}" stroke-width="${(r*0.09).toFixed(2)}" stroke-linecap="round"/>
      <path d="M${(-r*0.18).toFixed(2)},${(-r*0.24).toFixed(2)} L0,${(-r*0.58).toFixed(2)} L${(r*0.18).toFixed(2)},${(-r*0.24).toFixed(2)} Z" fill="${bg}"/>
    </g>`;
  }

  if (type === 'fan-crane') {
    return `<g transform="translate(${cx},${cy})">
      <path d="M0,${(r*0.42).toFixed(2)} L${(-r*0.9).toFixed(2)},${(-r*0.15).toFixed(2)} A${(r*0.95).toFixed(2)},${(r*0.95).toFixed(2)} 0 0,1 ${(r*0.9).toFixed(2)},${(-r*0.15).toFixed(2)} Z" fill="${gold}" stroke="${bg}" stroke-width="${(r*0.06).toFixed(2)}"/>
      <line x1="0" y1="${(r*0.36).toFixed(2)}" x2="${(-r*0.48).toFixed(2)}" y2="${(-r*0.58).toFixed(2)}" stroke="${bg}" stroke-width="${(r*0.05).toFixed(2)}"/>
      <line x1="0" y1="${(r*0.36).toFixed(2)}" x2="0" y2="${(-r*0.78).toFixed(2)}" stroke="${bg}" stroke-width="${(r*0.05).toFixed(2)}"/>
      <line x1="0" y1="${(r*0.36).toFixed(2)}" x2="${(r*0.48).toFixed(2)}" y2="${(-r*0.58).toFixed(2)}" stroke="${bg}" stroke-width="${(r*0.05).toFixed(2)}"/>
      <path d="M0,${(r*0.32).toFixed(2)} C${(-r*0.12).toFixed(2)},${(r*0.72).toFixed(2)} ${(r*0.25).toFixed(2)},${(r*0.76).toFixed(2)} ${(r*0.32).toFixed(2)},${(r*0.45).toFixed(2)} L${(r*0.62).toFixed(2)},${(r*0.56).toFixed(2)}" fill="none" stroke="${gold}" stroke-width="${(r*0.12).toFixed(2)}" stroke-linecap="round"/>
    </g>`;
  }

  if (type === 'bat') {
    return `<g transform="translate(${cx},${cy})" fill="${gold}" stroke="${bg}" stroke-width="${(r*0.04).toFixed(2)}">
      <path d="M0,${(-r*0.35).toFixed(2)} L${(-r*0.18).toFixed(2)},${(-r*0.55).toFixed(2)} L${(-r*0.26).toFixed(2)},${(-r*0.22).toFixed(2)} C${(-r*0.55).toFixed(2)},${(-r*0.55).toFixed(2)} ${(-r*0.95).toFixed(2)},${(-r*0.22).toFixed(2)} ${(-r*0.92).toFixed(2)},${(r*0.18).toFixed(2)} Q${(-r*0.62).toFixed(2)},${(r*0.02).toFixed(2)} ${(-r*0.42).toFixed(2)},${(r*0.34).toFixed(2)} Q${(-r*0.22).toFixed(2)},${(r*0.14).toFixed(2)} 0,${(r*0.48).toFixed(2)} Q${(r*0.22).toFixed(2)},${(r*0.14).toFixed(2)} ${(r*0.42).toFixed(2)},${(r*0.34).toFixed(2)} Q${(r*0.62).toFixed(2)},${(r*0.02).toFixed(2)} ${(r*0.92).toFixed(2)},${(r*0.18).toFixed(2)} C${(r*0.95).toFixed(2)},${(-r*0.22).toFixed(2)} ${(r*0.55).toFixed(2)},${(-r*0.55).toFixed(2)} ${(r*0.26).toFixed(2)},${(-r*0.22).toFixed(2)} L${(r*0.18).toFixed(2)},${(-r*0.55).toFixed(2)} Z"/>
    </g>`;
  }

  if (type === 'tomoe') {
    let arms = '';
    for (let i = 0; i < 3; i++) {
      arms += `<g transform="rotate(${i * 120})"><circle cx="0" cy="${(-r*0.42).toFixed(2)}" r="${(r*0.24).toFixed(2)}" fill="${gold}"/><path d="M0,${(-r*0.66).toFixed(2)} A${(r*0.66).toFixed(2)},${(r*0.66).toFixed(2)} 0 0,1 ${(r*0.58).toFixed(2)},${(r*0.26).toFixed(2)} Q${(r*0.25).toFixed(2)},${(-r*0.08).toFixed(2)} ${(r*0.12).toFixed(2)},${(-r*0.35).toFixed(2)} Z" fill="${gold}"/></g>`;
    }
    return `<g transform="translate(${cx},${cy})"><circle cx="0" cy="0" r="${(r*0.94).toFixed(2)}" fill="none" stroke="${gold}" stroke-width="${sw}"/>${arms}</g>`;
  }

  if (type === 'hanabishi') {
    return `<g transform="translate(${cx},${cy})">
      <polygon points="0,${(-r*0.92).toFixed(2)} ${(r*0.92).toFixed(2)},0 0,${(r*0.92).toFixed(2)} ${(-r*0.92).toFixed(2)},0" fill="none" stroke="${gold}" stroke-width="${(r*0.12).toFixed(2)}"/>
      <polygon points="0,${(-r*0.55).toFixed(2)} ${(r*0.26).toFixed(2)},${(-r*0.26).toFixed(2)} ${(r*0.55).toFixed(2)},0 ${(r*0.26).toFixed(2)},${(r*0.26).toFixed(2)} 0,${(r*0.55).toFixed(2)} ${(-r*0.26).toFixed(2)},${(r*0.26).toFixed(2)} ${(-r*0.55).toFixed(2)},0 ${(-r*0.26).toFixed(2)},${(-r*0.26).toFixed(2)}" fill="${gold}"/>
      <circle cx="0" cy="0" r="${(r*0.16).toFixed(2)}" fill="${accent}"/>
    </g>`;
  }

  if (type === 'sakura') {
    let pts = '';
    for (let i = 0; i < 5; i++) {
      pts += `<path d="M0,0 C${(-r*0.28).toFixed(2)},${(-r*0.35).toFixed(2)} ${(-r*0.32).toFixed(2)},${(-r*0.85).toFixed(2)} ${(-r*0.08).toFixed(2)},${(-r*0.92).toFixed(2)} L0,${(-r*0.72).toFixed(2)} L${(r*0.08).toFixed(2)},${(-r*0.92).toFixed(2)} C${(r*0.32).toFixed(2)},${(-r*0.85).toFixed(2)} ${(r*0.28).toFixed(2)},${(-r*0.35).toFixed(2)} 0,0 Z" fill="${gold}" stroke="${bg}" stroke-width="${(r*0.04).toFixed(2)}" transform="rotate(${i * 72})"/>`;
    }
    return `<g transform="translate(${cx},${cy})">${pts}<circle cx="0" cy="0" r="${(r*0.16).toFixed(2)}" fill="${accent}"/></g>`;
  }

  if (type === 'uroko') {
    const tri = (tx, ty, s) => `<polygon points="${tx},${(ty-s).toFixed(2)} ${(tx+s*0.95).toFixed(2)},${(ty+s*0.7).toFixed(2)} ${(tx-s*0.95).toFixed(2)},${(ty+s*0.7).toFixed(2)}" fill="${gold}" stroke="${bg}" stroke-width="${(r*0.04).toFixed(2)}"/>`;
    return `<g transform="translate(${cx},${cy})">${tri(0, -r * 0.42, r * 0.42)}${tri(-r * 0.44, r * 0.34, r * 0.42)}${tri(r * 0.44, r * 0.34, r * 0.42)}</g>`;
  }

  return '';
}

