'use strict';

// converts svg text (including arched textpaths) into raw vector outlines via opentype.js
// lazy-loads wawoff2 for cjk fonts so printers never email back asking for missing fonts
const _opentypeFontCache = new Map();
let _wawoff2Promise = null;

function isWoff2Buffer(buf) {
  if (!buf || buf.byteLength < 4) return false;
  const b = new Uint8Array(buf, 0, 4);
  return b[0] === 0x77 && b[1] === 0x4f && b[2] === 0x46 && b[3] === 0x32; // 'wOF2'
}

function loadScriptTag(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(s);
  });
}

function ensureWawoff2Loaded() {
  if (window.Module && typeof window.Module.decompress === 'function') {
    return Promise.resolve(window.Module);
  }
  if (_wawoff2Promise) return _wawoff2Promise;

  _wawoff2Promise = new Promise(async (resolve) => {
    let settled = false;
    const finish = (mod) => {
      if (settled) return;
      settled = true;
      resolve(mod || null);
    };
    const timer = setTimeout(() => finish(null), 12000);

    const prevMod = window.Module || {};
    const prevInit = prevMod.onRuntimeInitialized;
    window.Module = {
      ...prevMod,
      onRuntimeInitialized() {
        if (typeof prevInit === 'function') prevInit();
        clearTimeout(timer);
        finish(window.Module);
      },
    };

    const urls = [
      'https://cdn.jsdelivr.net/npm/wawoff2@2.0.1/build/decompress_binding.js',
      'https://unpkg.com/wawoff2@2.0.1/build/decompress_binding.js',
    ];
    for (const url of urls) {
      try {
        await loadScriptTag(url);
        if (window.Module && typeof window.Module.decompress === 'function') {
          clearTimeout(timer);
          return finish(window.Module);
        }
        return; // Wait for onRuntimeInitialized callback
      } catch (e) {
        // Try fallback CDN
      }
    }
    clearTimeout(timer);
    finish(null);
  });
  return _wawoff2Promise;
}

async function parseOpentypeBuffer(arrayBuf) {
  if (!arrayBuf || typeof opentype === 'undefined') return null;
  let buf = arrayBuf;
  if (isWoff2Buffer(buf)) {
    const mod = await ensureWawoff2Loaded();
    if (!mod || typeof mod.decompress !== 'function') return null;
    const out = mod.decompress(new Uint8Array(buf));
    if (!out || !out.length) return null;
    buf = out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
  }
  return opentype.parse(buf);
}

async function loadOpentypeFont(familyName, sampleText) {
  if (typeof opentype === 'undefined') return null;
  const cleanFam = (familyName || '').replace(/^['"]|['"]$/g, '').split(',')[0].trim();
  if (!cleanFam) return null;

  const fontObj = findFont(cleanFam);
  const uniq = Array.from(new Set((sampleText || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789').split(''))).sort().join('');
  const isLocal = !!(fontObj && fontObj.dataUrl);
  const cacheKey = isLocal ? `local:${cleanFam}` : `${cleanFam}|${uniq}`;
  if (_opentypeFontCache.has(cacheKey)) return _opentypeFontCache.get(cacheKey);

  try {
    let parsed = null;
    if (isLocal) {
      const resp = await fetch(fontObj.dataUrl);
      if (resp.ok) parsed = await parseOpentypeBuffer(await resp.arrayBuffer());
    } else if (fontObj && fontObj.url) {
      // Request subsetted font for the exact characters on this plate (ensures CJK & Latin glyphs are in one file)
      let cssResp = await fetch(`https://fonts.googleapis.com/css2?family=${fontObj.url}&text=${encodeURIComponent(uniq)}&display=swap`);
      if (!cssResp.ok) {
        cssResp = await fetch(`https://fonts.googleapis.com/css2?family=${fontObj.url}&display=swap`);
      }
      if (cssResp.ok) {
        const cssTxt = await cssResp.text();
        const m = cssTxt.match(/url\((https:\/\/[^)]+\.(?:ttf|otf|woff))\)/i) || cssTxt.match(/url\((https:\/\/[^)]+)\)/i);
        if (m && m[1]) {
          const fResp = await fetch(m[1]);
          if (fResp.ok) parsed = await parseOpentypeBuffer(await fResp.arrayBuffer());
        }
      }
      // Fallback for Latin fonts if WOFF2 decompression is unavailable: Fontsource WOFF1
      if (!parsed && /^[\x20-\x7E]+$/.test(uniq)) {
        const slug = cleanFam.toLowerCase().replace(/\s+/g, '-');
        const wt = fontObj.weight || 400;
        const fsResp = await fetch(`https://cdn.jsdelivr.net/npm/@fontsource/${slug}/files/${slug}-latin-${wt}-normal.woff`);
        if (fsResp.ok) parsed = await parseOpentypeBuffer(await fsResp.arrayBuffer());
      }
    }
    _opentypeFontCache.set(cacheKey, parsed || null);
    return parsed || null;
  } catch (err) {
    console.warn('opentype.js font load skipped for', cleanFam, err);
    _opentypeFontCache.set(cacheKey, null);
    return null;
  }
}

function getInheritedSvgAttr(el, attr) {
  let cur = el;
  while (cur && cur.nodeType === 1) {
    const val = cur.getAttribute(attr);
    if (val !== null && val !== '') return val;
    if (cur.tagName && cur.tagName.toLowerCase() === 'svg') break;
    cur = cur.parentElement;
  }
  return null;
}

// quadratic bezier sampling for arched sticker titles. high school trig finally paid off.
function parseQuadBezierPath(dStr) {
  const m = /M\s*([-\d.]+)[,\s]+([-\d.]+)\s*Q\s*([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)[,\s]+([-\d.]+)/i.exec(dStr || '');
  if (!m) return null;
  const p0 = { x: parseFloat(m[1]), y: parseFloat(m[2]) };
  const p1 = { x: parseFloat(m[3]), y: parseFloat(m[4]) };
  const p2 = { x: parseFloat(m[5]), y: parseFloat(m[6]) };

  const evalPt = (t) => {
    const mt = 1 - t;
    return {
      x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
      y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
    };
  };
  const evalTan = (t) => ({
    x: 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x),
    y: 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y),
  });

  const N = 200;
  const cumLen = new Float64Array(N + 1);
  let prev = p0;
  for (let i = 1; i <= N; i++) {
    const cur = evalPt(i / N);
    cumLen[i] = cumLen[i - 1] + Math.hypot(cur.x - prev.x, cur.y - prev.y);
    prev = cur;
  }
  const totalLen = cumLen[N];

  const sampleAt = (s) => {
    if (s <= 0) {
      const tan = evalTan(0);
      const mag = Math.hypot(tan.x, tan.y) || 1;
      return { x: p0.x + (tan.x / mag) * s, y: p0.y + (tan.y / mag) * s, angle: Math.atan2(tan.y, tan.x) };
    }
    if (s >= totalLen) {
      const tan = evalTan(1);
      const mag = Math.hypot(tan.x, tan.y) || 1;
      const ex = s - totalLen;
      return { x: p2.x + (tan.x / mag) * ex, y: p2.y + (tan.y / mag) * ex, angle: Math.atan2(tan.y, tan.x) };
    }
    let lo = 0, hi = N;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (cumLen[mid] <= s) lo = mid;
      else hi = mid;
    }
    const segLen = cumLen[hi] - cumLen[lo] || 1;
    const t = (lo + (s - cumLen[lo]) / segLen) / N;
    const pt = evalPt(t);
    const tan = evalTan(t);
    return { x: pt.x, y: pt.y, angle: Math.atan2(tan.y, tan.x) };
  };

  return { totalLen, sampleAt };
}

function buildCurvedGlyphsPathData(font, rawText, fSize, track, curve, startOffsetStr, anchor, dyList, rotList) {
  const glyphs = font.stringToGlyphs(rawText);
  if (!glyphs.length) return '';
  const scale = fSize / font.unitsPerEm;

  const widths = [];
  const steps = [];
  let totalW = 0;
  for (let i = 0; i < glyphs.length; i++) {
    const adv = (glyphs[i].advanceWidth || 0) * scale;
    const kern = i < glyphs.length - 1 ? font.getKerningValue(glyphs[i], glyphs[i + 1]) * scale : 0;
    const step = adv + kern + (i < glyphs.length - 1 ? track : 0);
    widths.push(adv);
    steps.push(step);
    totalW += step;
  }

  let offsetS = 0;
  const offTrim = (startOffsetStr || '0').trim();
  if (offTrim.endsWith('%')) offsetS = (parseFloat(offTrim) / 100) * curve.totalLen;
  else offsetS = parseFloat(offTrim) || 0;

  let curS = offsetS;
  if (anchor === 'middle') curS -= totalW / 2;
  else if (anchor === 'end') curS -= totalW;

  const fmt = (n) => +n.toFixed(2);
  let out = '';
  let cumDy = 0;

  for (let i = 0; i < glyphs.length; i++) {
    if (i < dyList.length) cumDy += dyList[i];
    const extraRotDeg = i < rotList.length ? rotList[i] : 0;

    const midS = curS + widths[i] / 2;
    const sample = curve.sampleAt(midS);
    const ang = sample.angle + (extraRotDeg * Math.PI) / 180;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);

    const gPath = glyphs[i].getPath(-widths[i] / 2, cumDy, fSize);
    const tx = (x, y) => fmt(sample.x + x * cosA - y * sinA);
    const ty = (x, y) => fmt(sample.y + x * sinA + y * cosA);

    for (const cmd of gPath.commands) {
      if (cmd.type === 'M') {
        out += `M${tx(cmd.x, cmd.y)} ${ty(cmd.x, cmd.y)}`;
      } else if (cmd.type === 'L') {
        out += `L${tx(cmd.x, cmd.y)} ${ty(cmd.x, cmd.y)}`;
      } else if (cmd.type === 'Q') {
        out += `Q${tx(cmd.x1, cmd.y1)} ${ty(cmd.x1, cmd.y1)} ${tx(cmd.x, cmd.y)} ${ty(cmd.x, cmd.y)}`;
      } else if (cmd.type === 'C') {
        out += `C${tx(cmd.x1, cmd.y1)} ${ty(cmd.x1, cmd.y1)} ${tx(cmd.x2, cmd.y2)} ${ty(cmd.x2, cmd.y2)} ${tx(cmd.x, cmd.y)} ${ty(cmd.x, cmd.y)}`;
      } else if (cmd.type === 'Z') {
        out += 'Z';
      }
    }
    curS += steps[i];
  }
  return out;
}

async function convertSvgTextToOutlines(svgStr) {
  if (!ui.outlineText || typeof opentype === 'undefined' || typeof DOMParser === 'undefined') {
    return svgStr;
  }
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgStr, 'image/svg+xml');
    const svgEl = doc.documentElement;
    if (!svgEl || svgEl.querySelector('parsererror')) return svgStr;

    const textEls = Array.from(svgEl.querySelectorAll('text'));
    if (!textEls.length) return svgStr;

    // Pre-collect all characters per font family so each Google Font is fetched once
    const charsByFamily = new Map();
    for (const tEl of textEls) {
      const rawText = (tEl.textContent || '').trim();
      if (!rawText) continue;
      const fam = getInheritedSvgAttr(tEl, 'font-family') || '';
      const cleanFam = fam.replace(/^['"]|['"]$/g, '').split(',')[0].trim();
      if (!cleanFam) continue;
      charsByFamily.set(cleanFam, (charsByFamily.get(cleanFam) || '') + rawText);
    }

    const fontMap = new Map();
    for (const [cleanFam, chars] of charsByFamily.entries()) {
      const f = await loadOpentypeFont(cleanFam, chars);
      if (f) fontMap.set(cleanFam, f);
    }

    const curveCache = new Map();
    const copyAttrs = ['fill', 'stroke', 'stroke-width', 'stroke-linejoin', 'paint-order', 'opacity', 'transform', 'filter'];

    for (const tEl of textEls) {
      const rawText = (tEl.textContent || '').trim();
      if (!rawText) continue;

      const fam = getInheritedSvgAttr(tEl, 'font-family') || '';
      const cleanFam = fam.replace(/^['"]|['"]$/g, '').split(',')[0].trim();
      const fSize = parseFloat(getInheritedSvgAttr(tEl, 'font-size') || '16');
      if (!cleanFam || !fSize || isNaN(fSize)) continue;

      const font = fontMap.get(cleanFam);
      if (!font) continue;

      const track = parseFloat(getInheritedSvgAttr(tEl, 'letter-spacing') || '0') || 0;
      const tpEl = tEl.querySelector('textPath');
      let dStr = '';
      let extraTransform = '';

      if (tpEl) {
        const href = tpEl.getAttribute('href') || tpEl.getAttribute('xlink:href') || '';
        const refId = href.replace(/^#/, '');
        if (!refId) continue;
        let curve = curveCache.get(refId);
        if (curve === undefined) {
          const refPath = doc.getElementById(refId);
          curve = refPath ? parseQuadBezierPath(refPath.getAttribute('d')) : null;
          curveCache.set(refId, curve);
        }
        if (!curve) continue;
        const tpAnchor = tpEl.getAttribute('text-anchor') || getInheritedSvgAttr(tEl, 'text-anchor') || 'start';
        const startOffset = tpEl.getAttribute('startOffset') || '0';
        const dyList = (tEl.getAttribute('dy') || '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
        const rotList = (tEl.getAttribute('rotate') || '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
        dStr = buildCurvedGlyphsPathData(font, rawText, fSize, track, curve, startOffset, tpAnchor, dyList, rotList);
      } else {
        const anchor = getInheritedSvgAttr(tEl, 'text-anchor') || 'start';
        const baseline = getInheritedSvgAttr(tEl, 'dominant-baseline') || 'alphabetic';
        const origX = parseFloat(tEl.getAttribute('x') || '0') || 0;
        let x = origX;
        let y = parseFloat(tEl.getAttribute('y') || '0') || 0;

        const otOpts = track ? { letterSpacing: track / fSize } : {};
        const advW = font.getAdvanceWidth(rawText, fSize, otOpts);
        if (anchor === 'middle') x -= advW / 2;
        else if (anchor === 'end') x -= advW;

        const targetLen = parseFloat(tEl.getAttribute('textLength') || '0') || 0;
        if (targetLen > 0 && advW > targetLen) {
          const sx = +(targetLen / advW).toFixed(4);
          extraTransform = `translate(${origX.toFixed(2)},0) scale(${sx},1) translate(${(-origX).toFixed(2)},0)`;
        }

        if (baseline === 'central' || baseline === 'middle') {
          const asc = (font.ascender / font.unitsPerEm) * fSize;
          const desc = (font.descender / font.unitsPerEm) * fSize;
          y += (asc + desc) * 0.36;
        }

        const pathObj = font.getPath(rawText, x, y, fSize, otOpts);
        dStr = pathObj.toPathData(3);
      }

      if (!dStr) continue;
      const pEl = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
      pEl.setAttribute('d', dStr);
      copyAttrs.forEach((attr) => {
        const v = tEl.getAttribute(attr);
        if (v !== null) pEl.setAttribute(attr, v);
      });
      if (extraTransform) {
        const prevTx = pEl.getAttribute('transform') || '';
        pEl.setAttribute('transform', prevTx ? `${prevTx} ${extraTransform}` : extraTransform);
      }
      tEl.parentNode.replaceChild(pEl, tEl);
    }

    return new XMLSerializer().serializeToString(svgEl);
  } catch (err) {
    console.warn('Text outline conversion fell back to standard SVG:', err);
    return svgStr;
  }
}
