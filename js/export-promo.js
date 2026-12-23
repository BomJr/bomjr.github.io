'use strict';

// social & promo exports: 1200px mockup, 3s webm foil shimmer clip, and series lineup
// for posting teaser drops on ig before the copper molds even finish electroforming
function traceRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r || 0, Math.min(w, h) / 2));
  ctx.beginPath();
  if (rad <= 0) {
    ctx.rect(x, y, w, h);
    return;
  }
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

async function loadSvgAsImage(svgStr, w, h) {
  const blob = await svgToPngBlob(svgStr, w, h);
  const u = URL.createObjectURL(blob);
  try {
    return await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = u;
    });
  } finally {
    URL.revokeObjectURL(u);
  }
}

function createHoloMicroTextureTile(tex, tileSize) {
  const t = Math.max(12, Math.round(tileSize || 24));
  const c = document.createElement('canvas');
  c.width = t;
  c.height = t;
  const g = c.getContext('2d');
  const s = t / 50;

  // Base subtle sheen matching styles.css .holo-micro-pattern mask
  g.fillStyle = 'rgba(255, 255, 255, 0.28)';
  g.fillRect(0, 0, t, t);
  g.fillStyle = 'rgba(255, 255, 255, 0.88)';
  g.strokeStyle = 'rgba(255, 255, 255, 0.88)';

  if (tex === 'diamond') {
    g.beginPath();
    g.moveTo(25 * s, 5 * s);
    g.lineTo(45 * s, 25 * s);
    g.lineTo(25 * s, 45 * s);
    g.lineTo(5 * s, 25 * s);
    g.closePath();
    g.fill();
  } else if (tex === 'dot') {
    g.beginPath();
    g.arc(25 * s, 25 * s, 18 * s, 0, Math.PI * 2);
    g.fill();
  } else if (tex === 'cross') {
    g.fillRect(20 * s, 5 * s, 10 * s, 40 * s);
    g.fillRect(5 * s, 20 * s, 40 * s, 10 * s);
  } else if (tex === 'ring') {
    g.lineWidth = Math.max(1.5, 8 * s);
    g.beginPath();
    g.arc(25 * s, 25 * s, 18 * s, 0, Math.PI * 2);
    g.stroke();
  } else if (tex === 'triangle') {
    g.beginPath();
    g.moveTo(25 * s, 5 * s);
    g.lineTo(45 * s, 45 * s);
    g.lineTo(5 * s, 45 * s);
    g.closePath();
    g.fill();
  } else if (tex === 'wave') {
    g.lineWidth = Math.max(1.4, 6 * s);
    g.beginPath();
    g.moveTo(0, 25 * s);
    g.quadraticCurveTo(12.5 * s, 5 * s, 25 * s, 25 * s);
    g.quadraticCurveTo(37.5 * s, 45 * s, 50 * s, 25 * s);
    g.stroke();
  } else if (tex === 'noise') {
    g.save();
    g.translate(25 * s, 25 * s);
    g.rotate(Math.PI / 4);
    g.scale(1.2, 1.2);
    g.translate(-25 * s, -25 * s);
    g.lineWidth = Math.max(1.2, 4 * s);
    [15, 25, 35].forEach((x) => {
      g.beginPath();
      g.moveTo(x * s, 0);
      g.lineTo(x * s, 50 * s);
      g.stroke();
    });
    g.restore();
  }
  return c;
}

async function buildPromoFoilCanvas(stickerObj, size, idPrefix) {
  const foilSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="${size}px" height="${size}px">
    <defs>
      <linearGradient id="${idPrefix}holoSheen" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="0.22"/><stop offset="38%" stop-color="#ffeb8c" stop-opacity="0.10"/><stop offset="68%" stop-color="#78fff5" stop-opacity="0.16"/><stop offset="100%" stop-color="#fff" stop-opacity="0.20"/></linearGradient>
      <linearGradient id="${idPrefix}rainbowGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff4d6d"/><stop offset="22%" stop-color="#ffd166"/><stop offset="45%" stop-color="#06d6a0"/><stop offset="68%" stop-color="#118ab2"/><stop offset="88%" stop-color="#9b5de5"/><stop offset="100%" stop-color="#ff4d6d"/></linearGradient>
      <linearGradient id="${idPrefix}goldFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#b8861e"/><stop offset="28%" stop-color="#f3d479"/><stop offset="52%" stop-color="#c9972c"/><stop offset="78%" stop-color="#fae49e"/><stop offset="100%" stop-color="#9c6e14"/></linearGradient>
      <linearGradient id="${idPrefix}silverFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#8b949e"/><stop offset="30%" stop-color="#eef2f6"/><stop offset="54%" stop-color="#9aa3ad"/><stop offset="78%" stop-color="#f5f7fa"/><stop offset="100%" stop-color="#78818b"/></linearGradient>
    </defs>
    ${buildStickerBackdropSVG(idPrefix, 'holo', stickerObj.col1, stickerObj.holoStyle)}
  </svg>`;

  const baseImg = await loadSvgAsImage(foilSvg, size, size);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(baseImg, 0, 0, size, size);

  // Subtle dual rainbow refraction accents matching live stage optical stack
  ctx.save();
  ctx.globalCompositeOperation = stickerObj.holoStyle === 'radiant' ? 'hard-light' : 'color-dodge';
  ctx.globalAlpha = 0.36;
  const g1 = ctx.createRadialGradient(size * 0.28, size * 0.72, size * 0.04, size * 0.28, size * 0.72, size * 0.78);
  g1.addColorStop(0.06, 'rgba(255,255,255,0)');
  g1.addColorStop(0.24, 'hsla(5, 100%, 72%, 0.65)');
  g1.addColorStop(0.42, 'hsla(150, 95%, 55%, 0.65)');
  g1.addColorStop(0.60, 'hsla(215, 95%, 65%, 0.65)');
  g1.addColorStop(0.80, 'rgba(255,255,255,0)');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, size, size);

  const g2 = ctx.createRadialGradient(size * 0.72, size * 0.28, size * 0.04, size * 0.72, size * 0.28, size * 0.78);
  g2.addColorStop(0.06, 'rgba(255,255,255,0)');
  g2.addColorStop(0.22, 'hsla(320, 95%, 72%, 0.55)');
  g2.addColorStop(0.40, 'hsla(48, 100%, 62%, 0.55)');
  g2.addColorStop(0.58, 'hsla(190, 95%, 60%, 0.55)');
  g2.addColorStop(0.78, 'rgba(255,255,255,0)');
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  // Composite active holoTexture micro-pattern over foil
  const tex = stickerObj.holoTexture || 'diamond';
  if (tex !== 'none') {
    const tile = createHoloMicroTextureTile(tex, Math.max(14, Math.round(size * 0.036)));
    const pat = ctx.createPattern(tile, 'repeat');
    if (pat) {
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, size, size);
      ctx.restore();
    }
  }

  return canvas;
}

async function loadPromoStickerLayers(stickerObj, size, idPrefix) {
  const effBackdrop = stickerObj.backdrop === 'transparent' ? 'holo' : stickerObj.backdrop;
  const isHolo = effBackdrop === 'holo';
  const mockSticker = { ...stickerObj, backdrop: effBackdrop };
  const rawArt = renderStickerSVG(mockSticker, idPrefix, {
    includeBackdrop: !isHolo,
    includeGuides: false,
    includeArt: true,
    widthAttr: `${size}px`,
    heightAttr: `${size}px`,
  });
  const embedded = await injectEmbeddedFontsIntoSvg(rawArt, getStickerFontSpecs(stickerObj));
  const [foilCanvas, artImg] = await Promise.all([
    isHolo ? buildPromoFoilCanvas(mockSticker, size, `${idPrefix}foil-`) : Promise.resolve(null),
    loadSvgAsImage(embedded, size, size),
  ]);
  return { foilCanvas, artImg, isHolo, dieCut: !!stickerObj.dieCutCorners };
}

async function exportPromoMockupPng(idx) {
  const s = stickers[idx];
  const { foilCanvas, artImg, isHolo, dieCut } = await loadPromoStickerLayers(s, 1000, `promo${idx}-`);

  const out = document.createElement('canvas');
  out.width = 1200;
  out.height = 1200;
  const ctx = out.getContext('2d');
  const bgGrad = ctx.createRadialGradient(600, 520, 120, 600, 600, 820);
  bgGrad.addColorStop(0, '#F5EFE3');
  bgGrad.addColorStop(1, '#DCD1BE');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1200, 1200);

  const cornerR = dieCut ? 25 : 0;

  ctx.save();
  ctx.shadowColor = 'rgba(29, 27, 24, 0.34)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#ffffff';
  traceRoundedRectPath(ctx, 100, 100, 1000, 1000, cornerR);
  ctx.fill();
  ctx.restore();

  ctx.save();
  traceRoundedRectPath(ctx, 100, 100, 1000, 1000, cornerR);
  ctx.clip();
  if (foilCanvas) ctx.drawImage(foilCanvas, 100, 100, 1000, 1000);
  ctx.drawImage(artImg, 100, 100, 1000, 1000);

  // Subtle diagonal laminate gloss over the sticker
  if (isHolo) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const glare = ctx.createLinearGradient(100, 100, 1100, 1100);
    glare.addColorStop(0, 'rgba(255,255,255,0)');
    glare.addColorStop(0.42, 'rgba(255,255,255,0)');
    glare.addColorStop(0.48, 'rgba(255,255,255,0.22)');
    glare.addColorStop(0.54, 'rgba(255,255,255,0)');
    glare.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glare;
    ctx.fillRect(100, 100, 1000, 1000);
    ctx.restore();
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 3;
  traceRoundedRectPath(ctx, 101.5, 101.5, 997, 997, Math.max(0, cornerR - 1.5));
  ctx.stroke();

  return await new Promise((resolve, reject) => {
    out.toBlob((b) => (b ? resolve(b) : reject(new Error('Promo mockup failed'))), 'image/png');
  });
}

function drawPromoShimmerFrame(ctx, W, H, p, layers, withTilt) {
  const { foilCanvas, artImg, isHolo, dieCut } = layers;
  const angle = p * Math.PI * 2;
  const cardSz = Math.round(W * 0.75);
  const half = cardSz / 2;
  const scaleF = W / 720;
  const cornerR = dieCut ? 13.5 * scaleF : 0;

  const bgGrad = ctx.createRadialGradient(W / 2, H * 0.44, 60 * scaleF, W / 2, H / 2, 520 * scaleF);
  bgGrad.addColorStop(0, '#F5EFE3');
  bgGrad.addColorStop(1, '#DCD1BE');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(W / 2, H / 2);
  if (withTilt) {
    const sx = 1 - 0.045 * Math.abs(Math.sin(angle));
    const skewY = 0.032 * Math.sin(angle);
    ctx.transform(sx, skewY, 0, 1, 0, 0);
  }

  ctx.save();
  ctx.shadowColor = 'rgba(29, 27, 24, 0.34)';
  ctx.shadowBlur = 28 * scaleF;
  ctx.shadowOffsetX = withTilt ? -10 * scaleF * Math.sin(angle) : 0;
  ctx.shadowOffsetY = 14 * scaleF;
  ctx.fillStyle = '#ffffff';
  traceRoundedRectPath(ctx, -half, -half, cardSz, cardSz, cornerR);
  ctx.fill();
  ctx.restore();

  ctx.save();
  traceRoundedRectPath(ctx, -half, -half, cardSz, cardSz, cornerR);
  ctx.clip();

  // Foil + micro-texture underlayer + animated rainbow refraction sweep UNDER printed ink
  if (foilCanvas) {
    ctx.drawImage(foilCanvas, -half, -half, cardSz, cardSz);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const sweep = -cardSz + p * cardSz * 2;
    const foilSheen = ctx.createLinearGradient(sweep - 190 * scaleF, -half, sweep + 190 * scaleF, half);
    foilSheen.addColorStop(0, 'rgba(255,255,255,0)');
    foilSheen.addColorStop(0.28, 'rgba(255,110,165,0.34)');
    foilSheen.addColorStop(0.46, 'rgba(255,235,140,0.44)');
    foilSheen.addColorStop(0.62, 'rgba(110,255,235,0.42)');
    foilSheen.addColorStop(0.78, 'rgba(155,120,255,0.32)');
    foilSheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = foilSheen;
    ctx.fillRect(-half, -half, cardSz, cardSz);
    ctx.restore();
  }

  // Crisp printed ink artwork layer on top
  ctx.drawImage(artImg, -half, -half, cardSz, cardSz);

  // Subtle glossy laminate glare gliding OVER the ink
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const glarePos = -cardSz + p * cardSz * 2;
  const glare = ctx.createLinearGradient(glarePos - 140 * scaleF, -half, glarePos + 140 * scaleF, half);
  glare.addColorStop(0, 'rgba(255,255,255,0)');
  glare.addColorStop(0.45, 'rgba(255,255,255,0)');
  glare.addColorStop(0.5, isHolo ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.45)');
  glare.addColorStop(0.56, 'rgba(255,255,255,0)');
  glare.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glare;
  ctx.fillRect(-half, -half, cardSz, cardSz);
  ctx.restore();

  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = Math.max(1, 2 * scaleF);
  traceRoundedRectPath(ctx, -half + 1, -half + 1, cardSz - 2, cardSz - 2, Math.max(0, cornerR - 1));
  ctx.stroke();
  ctx.restore();
}

// records a 3s shimmer loop. tip: wiggle the foil in real life too, it's mandatory for sofubi.
async function exportPromoVideoWebm(idx, withTilt) {
  if (typeof MediaRecorder === 'undefined') {
    toast('WebM video recording is not supported in this browser');
    return null;
  }
  const s = stickers[idx];
  const layers = await loadPromoStickerLayers(s, 600, `vid${idx}-`);
  const W = 720, H = 720;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 4500000 });
  const chunks = [];
  recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
  const done = new Promise((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
  });

  recorder.start();
  const totalMs = 3000;
  const t0 = performance.now();

  await new Promise((resolve) => {
    const drawFrame = (now) => {
      const elapsed = now - t0;
      const p = Math.min(1, elapsed / totalMs);
      drawPromoShimmerFrame(ctx, W, H, p, layers, withTilt);
      if (elapsed < totalMs) {
        requestAnimationFrame(drawFrame);
      } else {
        recorder.stop();
        resolve();
      }
    };
    requestAnimationFrame(drawFrame);
  });

  return await done;
}

// Pure-JS GIF89a encoder (median-cut 256-color global palette + 15-bit LUT + LZW + NETSCAPE2.0 loop)
// Works completely offline for iPhone, Reddit, Discord & LINE teasers.
function medianCutPalette(rgbaSamples, maxColors) {
  const n = rgbaSamples.length / 3;
  if (n === 0) return [[0, 0, 0], [255, 255, 255]];
  const pixels = new Array(n);
  for (let i = 0; i < n; i++) {
    pixels[i] = [rgbaSamples[i * 3], rgbaSamples[i * 3 + 1], rgbaSamples[i * 3 + 2]];
  }
  let boxes = [pixels];
  while (boxes.length < maxColors) {
    let bestIdx = -1;
    let bestRange = 0;
    let bestChan = 0;
    for (let i = 0; i < boxes.length; i++) {
      const bx = boxes[i];
      if (bx.length < 2) continue;
      let rMin = 255, rMax = 0, gMin = 255, gMax = 0, bMin = 255, bMax = 0;
      for (let j = 0; j < bx.length; j++) {
        const px = bx[j];
        if (px[0] < rMin) rMin = px[0];
        if (px[0] > rMax) rMax = px[0];
        if (px[1] < gMin) gMin = px[1];
        if (px[1] > gMax) gMax = px[1];
        if (px[2] < bMin) bMin = px[2];
        if (px[2] > bMax) bMax = px[2];
      }
      const rR = rMax - rMin, gR = gMax - gMin, bR = bMax - bMin;
      const mx = Math.max(rR, gR, bR);
      if (mx > bestRange) {
        bestRange = mx;
        bestIdx = i;
        bestChan = mx === rR ? 0 : mx === gR ? 1 : 2;
      }
    }
    if (bestIdx === -1 || bestRange === 0) break;
    const target = boxes[bestIdx];
    target.sort((a, b) => a[bestChan] - b[bestChan]);
    const mid = target.length >> 1;
    boxes.splice(bestIdx, 1, target.slice(0, mid), target.slice(mid));
  }
  const palette = boxes.map((bx) => {
    let sr = 0, sg = 0, sb = 0;
    for (let i = 0; i < bx.length; i++) {
      sr += bx[i][0];
      sg += bx[i][1];
      sb += bx[i][2];
    }
    const len = Math.max(1, bx.length);
    return [Math.round(sr / len), Math.round(sg / len), Math.round(sb / len)];
  });
  while (palette.length < 256) palette.push([0, 0, 0]);
  return palette;
}

function lzwEncodeGifIndices(indices, minCodeSize) {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const maxDictSize = 4096;
  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  // Dictionary stored as flat Int32Array keyed by (prefix << 8) | suffix via open hash table
  const hashSize = 8192;
  const hashKeys = new Int32Array(hashSize);
  const hashVals = new Int32Array(hashSize);
  const resetDict = () => {
    hashKeys.fill(-1);
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };
  resetDict();

  const outBytes = [];
  let bitBuf = 0;
  let bitCnt = 0;
  const writeBits = (val, width) => {
    bitBuf |= val << bitCnt;
    bitCnt += width;
    while (bitCnt >= 8) {
      outBytes.push(bitBuf & 0xff);
      bitBuf >>>= 8;
      bitCnt -= 8;
    }
  };

  writeBits(clearCode, codeSize);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const ch = indices[i];
    const key = (prefix << 8) | ch;
    let slot = ((key * 2654435761) >>> 19) & (hashSize - 1);
    let found = -1;
    while (hashKeys[slot] !== -1) {
      if (hashKeys[slot] === key) {
        found = hashVals[slot];
        break;
      }
      slot = (slot + 1) & (hashSize - 1);
    }
    if (found !== -1) {
      prefix = found;
    } else {
      writeBits(prefix, codeSize);
      if (nextCode < maxDictSize) {
        if (nextCode === (1 << codeSize) && codeSize < 12) codeSize++;
        hashKeys[slot] = key;
        hashVals[slot] = nextCode++;
      } else {
        writeBits(clearCode, codeSize);
        resetDict();
      }
      prefix = ch;
    }
  }
  writeBits(prefix, codeSize);
  writeBits(eoiCode, codeSize);
  if (bitCnt > 0) outBytes.push(bitBuf & 0xff);

  // Pack into GIF sub-blocks (max 255 bytes each)
  const blocks = [];
  for (let pos = 0; pos < outBytes.length; pos += 255) {
    const len = Math.min(255, outBytes.length - pos);
    blocks.push(len);
    for (let k = 0; k < len; k++) blocks.push(outBytes[pos + k]);
  }
  blocks.push(0); // block terminator
  return blocks;
}

function buildGif89aFromRgbaFrames(frames, width, height, delayCs) {
  // 1. Sample pixels across up to 4 frames to build a steady 256-color global palette
  const sampleStep = Math.max(1, Math.floor((width * height) / 4000));
  const sampleIdxs = frames.length <= 4
    ? frames.map((_, i) => i)
    : [0, Math.floor(frames.length * 0.25), Math.floor(frames.length * 0.5), Math.floor(frames.length * 0.75)];
  const samples = [];
  for (const fi of sampleIdxs) {
    const d = frames[fi];
    for (let p = 0; p < width * height; p += sampleStep) {
      samples.push(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]);
    }
  }
  const palette = medianCutPalette(samples, 256);

  // 2. Fast 15-bit RGB -> palette index lookup cache
  const lut = new Int16Array(32768);
  lut.fill(-1);
  const nearestColor = (r, g, b) => {
    const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const cached = lut[k];
    if (cached !== -1) return cached;
    let best = 0;
    let bestDist = 1e9;
    for (let i = 0; i < 256; i++) {
      const pr = palette[i][0], pg = palette[i][1], pb = palette[i][2];
      const dr = r - pr, dg = g - pg, db = b - pb;
      const dist = dr * dr + dg * dg + db * db;
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
        if (dist === 0) break;
      }
    }
    lut[k] = best;
    return best;
  };

  // 3. Assemble GIF89a binary bytes
  const u16le = (v) => [v & 0xff, (v >> 8) & 0xff];
  const chunks = [];
  // Header + Logical Screen Descriptor (Global Color Table, 8-bit color, 256 colors)
  chunks.push(new Uint8Array([
    0x47, 0x49, 0x46, 0x38, 0x39, 0x61, // 'GIF89a'
    ...u16le(width),
    ...u16le(height),
    0xf7, // GCT flag=1, color res=7, sort=0, size=7 (2^(7+1)=256)
    0x00, // background color index
    0x00, // pixel aspect ratio
  ]));
  // Global Color Table (256 * 3 bytes)
  const gct = new Uint8Array(768);
  for (let i = 0; i < 256; i++) {
    gct[i * 3] = palette[i][0];
    gct[i * 3 + 1] = palette[i][1];
    gct[i * 3 + 2] = palette[i][2];
  }
  chunks.push(gct);
  // NETSCAPE2.0 Application Extension (loop infinitely)
  chunks.push(new Uint8Array([
    0x21, 0xff, 0x0b,
    0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
    0x03, 0x01, 0x00, 0x00, 0x00,
  ]));

  const pixelCount = width * height;
  const indices = new Uint8Array(pixelCount);
  for (let fi = 0; fi < frames.length; fi++) {
    const d = frames[fi];
    for (let p = 0; p < pixelCount; p++) {
      indices[p] = nearestColor(d[p * 4], d[p * 4 + 1], d[p * 4 + 2]);
    }
    const gce = new Uint8Array([
      0x21, 0xf9, 0x04,
      0x04, // dispose: do not dispose
      ...u16le(delayCs),
      0x00, // transparent index (unused)
      0x00,
    ]);
    const imgDesc = new Uint8Array([
      0x2c,
      0x00, 0x00, 0x00, 0x00,
      ...u16le(width),
      ...u16le(height),
      0x00, // no local color table
      0x08, // LZW minimum code size = 8
    ]);
    const lzwBlocks = lzwEncodeGifIndices(indices, 8);
    chunks.push(gce, imgDesc, new Uint8Array(lzwBlocks));
  }
  chunks.push(new Uint8Array([0x3b])); // GIF trailer
  return new Blob(chunks, { type: 'image/gif' });
}

async function exportPromoGif(idx, withTilt) {
  const s = stickers[idx];
  const layers = await loadPromoStickerLayers(s, 420, `gif${idx}-`);
  const W = 400, H = 400;
  const frameCount = 24;
  const delayCs = 8; // 80ms/frame (~1.92s seamless loop)
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const frames = [];
  for (let i = 0; i < frameCount; i++) {
    const p = i / frameCount;
    drawPromoShimmerFrame(ctx, W, H, p, layers, withTilt);
    frames.push(new Uint8ClampedArray(ctx.getImageData(0, 0, W, H).data));
    if (i % 6 === 5) await new Promise((r) => setTimeout(r, 0));
  }
  return buildGif89aFromRgbaFrames(frames, W, H, delayCs);
}

async function exportSeriesLineupPng(aspect, includeCard) {
  const isWide = aspect === '16:9';
  const W = isWide ? 1920 : 1080;
  const H = isWide ? 1080 : 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const bgGrad = ctx.createRadialGradient(W / 2, H * 0.42, 120, W / 2, H / 2, Math.max(W, H) * 0.72);
  bgGrad.addColorStop(0, '#F5EFE3');
  bgGrad.addColorStop(1, '#D8CCB5');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#9E7F40';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = '#C7B89C';
  ctx.lineWidth = 1;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.fillStyle = '#1D1B18';
  ctx.textAlign = 'center';
  ctx.font = '700 34px Georgia, serif';
  const titleText = `${card.brandLeft || 'SOFUBI STUDIO'}  ·  ${(stickers[0] && stickers[0].titleText) || 'SERIES'} LINEUP`;
  ctx.fillText(titleText.toUpperCase(), W / 2, 92);
  ctx.fillStyle = '#8B2320';
  ctx.font = '600 16px monospace';
  ctx.fillText(`${stickers.length} PRISM SEALS (${getStickerMm()}×${getStickerMm()}MM)${includeCard ? '  +  63×88MM BACKING CARD' : ''}`, W / 2, 122);

  const drawShadowedCard = (img, x, y, w, h) => {
    ctx.save();
    ctx.shadowColor = 'rgba(29, 27, 24, 0.30)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.drawImage(img, x, y, w, h);
  };

  const drawShadowedSticker = (layer, x, y, sz) => {
    const r = layer.dieCut ? sz * 0.025 : 0;
    ctx.save();
    ctx.shadowColor = 'rgba(29, 27, 24, 0.30)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#ffffff';
    traceRoundedRectPath(ctx, x, y, sz, sz, r);
    ctx.fill();
    ctx.restore();

    ctx.save();
    traceRoundedRectPath(ctx, x, y, sz, sz, r);
    ctx.clip();
    if (layer.foilCanvas) ctx.drawImage(layer.foilCanvas, x, y, sz, sz);
    ctx.drawImage(layer.artImg, x, y, sz, sz);
    ctx.restore();
  };

  const stickerLayers = [];
  for (let i = 0; i < stickers.length; i++) {
    stickerLayers.push(await loadPromoStickerLayers(stickers[i], 600, `ln${i}-`));
  }

  let frontImg = null, backImg = null;
  if (includeCard) {
    const fSvg = await makeCardSvg('front', 'lnf-', { includeBleed: false, includeGuides: false, showSleeve: true, widthAttr: '420px', heightAttr: '586px' });
    const bSvg = await makeCardSvg('back', 'lnb-', { includeBleed: false, includeGuides: false, widthAttr: '420px', heightAttr: '586px' });
    frontImg = await loadSvgAsImage(fSvg, 420, 586);
    backImg = await loadSvgAsImage(bSvg, 420, 586);
  }

  if (isWide) {
    const leftReserve = includeCard ? 620 : 60;
    if (includeCard && frontImg && backImg) {
      const cw = 250, ch = Math.round(cw * (88 / 63));
      const cy = Math.round((H + 100 - ch) / 2);
      drawShadowedCard(frontImg, 75, cy, cw, ch);
      drawShadowedCard(backImg, 75 + cw + 28, cy, cw, ch);
    }
    const areaX = leftReserve, areaW = W - leftReserve - 70, areaY = 165, areaH = H - 230;
    const n = stickerLayers.length;
    const cols = n <= 3 ? n : n <= 6 ? 3 : 4;
    const rows = Math.ceil(n / cols);
    const gap = 28;
    const sz = Math.min(Math.floor((areaW - (cols - 1) * gap) / cols), Math.floor((areaH - (rows - 1) * gap) / rows), 360);
    const gridW = cols * sz + (cols - 1) * gap;
    const gridH = rows * sz + (rows - 1) * gap;
    const startX = areaX + Math.floor((areaW - gridW) / 2);
    const startY = areaY + Math.floor((areaH - gridH) / 2);
    stickerLayers.forEach((layer, i) => {
      drawShadowedSticker(layer, startX + (i % cols) * (sz + gap), startY + Math.floor(i / cols) * (sz + gap), sz);
    });
  } else {
    const cardH = includeCard ? 360 : 0;
    const areaX = 72, areaW = W - 144, areaY = 160, areaH = H - 220 - (includeCard ? cardH + 36 : 0);
    const n = stickerLayers.length;
    const cols = n <= 2 ? n : n <= 4 ? 2 : 3;
    const rows = Math.ceil(n / cols);
    const gap = 26;
    const sz = Math.min(Math.floor((areaW - (cols - 1) * gap) / cols), Math.floor((areaH - (rows - 1) * gap) / rows), 320);
    const gridW = cols * sz + (cols - 1) * gap;
    const gridH = rows * sz + (rows - 1) * gap;
    const startX = areaX + Math.floor((areaW - gridW) / 2);
    const startY = areaY + Math.floor((areaH - gridH) / 2);
    stickerLayers.forEach((layer, i) => {
      drawShadowedSticker(layer, startX + (i % cols) * (sz + gap), startY + Math.floor(i / cols) * (sz + gap), sz);
    });
    if (includeCard && frontImg && backImg) {
      const ch = cardH, cw = Math.round(ch * (63 / 88));
      const cy = H - 68 - ch;
      const cx = Math.round((W - (cw * 2 + 34)) / 2);
      drawShadowedCard(frontImg, cx, cy, cw, ch);
      drawShadowedCard(backImg, cx + cw + 34, cy, cw, ch);
    }
  }

  return await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Lineup PNG failed'))), 'image/png');
  });
}
