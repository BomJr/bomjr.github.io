'use strict';

// pure-js layered photoshop (.psd) encoder with packbits rle & dpi metadata
// zero cdn dependencies so printers get real layered psds even if you're offline on a flight to tokyo

function packBitsEncodeRow(src, offset, len) {
  const out = [];
  let i = 0;
  while (i < len) {
    // Check for run of 3+ identical bytes
    let run = 1;
    while (i + run < len && run < 128 && src[offset + i + run] === src[offset + i]) {
      run++;
    }
    if (run >= 3) {
      out.push((257 - run) & 0xff, src[offset + i]);
      i += run;
    } else {
      const litStart = i;
      let litLen = 0;
      while (i < len && litLen < 128) {
        let nextRun = 1;
        while (i + nextRun < len && nextRun < 3 && src[offset + i + nextRun] === src[offset + i]) {
          nextRun++;
        }
        if (nextRun >= 3 && litLen > 0) break;
        i++;
        litLen++;
      }
      out.push((litLen - 1) & 0xff);
      for (let k = 0; k < litLen; k++) out.push(src[offset + litStart + k]);
    }
  }
  return out;
}

function encodePlaneRle(plane, w, h) {
  const rowCounts = new Uint16Array(h);
  const chunks = [];
  let totalBytes = 0;
  for (let y = 0; y < h; y++) {
    const encoded = packBitsEncodeRow(plane, y * w, w);
    rowCounts[y] = encoded.length;
    chunks.push(encoded);
    totalBytes += encoded.length;
  }
  // 2 bytes compression flag (1 = RLE) + 2*h row byte counts + RLE data
  const buf = new Uint8Array(2 + h * 2 + totalBytes);
  const dv = new DataView(buf.buffer);
  dv.setUint16(0, 1, false);
  for (let y = 0; y < h; y++) dv.setUint16(2 + y * 2, rowCounts[y], false);
  let pos = 2 + h * 2;
  for (let y = 0; y < h; y++) {
    buf.set(chunks[y], pos);
    pos += chunks[y].length;
  }
  return buf;
}

function getTightAlphaBounds(rgba, w, h) {
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      if (rgba[(row + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return { top: 0, left: 0, bottom: 0, right: 0 };
  return { top: minY, left: minX, bottom: maxY + 1, right: maxX + 1 };
}

function extractLayerChannelsRle(rgba, fullW, bounds) {
  const lw = bounds.right - bounds.left;
  const lh = bounds.bottom - bounds.top;
  if (lw <= 0 || lh <= 0) {
    // Empty layer: 2-byte compression header (0 = raw, 0 bytes payload) per channel
    const empty = new Uint8Array([0, 0]);
    return [
      { id: -1, data: empty },
      { id: 0, data: empty },
      { id: 1, data: empty },
      { id: 2, data: empty },
    ];
  }
  const n = lw * lh;
  const chA = new Uint8Array(n);
  const chR = new Uint8Array(n);
  const chG = new Uint8Array(n);
  const chB = new Uint8Array(n);
  for (let y = 0; y < lh; y++) {
    const srcRow = (bounds.top + y) * fullW + bounds.left;
    const dstRow = y * lw;
    for (let x = 0; x < lw; x++) {
      const sp = (srcRow + x) * 4;
      const dp = dstRow + x;
      chR[dp] = rgba[sp];
      chG[dp] = rgba[sp + 1];
      chB[dp] = rgba[sp + 2];
      chA[dp] = rgba[sp + 3];
    }
  }
  return [
    { id: -1, data: encodePlaneRle(chA, lw, lh) },
    { id: 0, data: encodePlaneRle(chR, lw, lh) },
    { id: 1, data: encodePlaneRle(chG, lw, lh) },
    { id: 2, data: encodePlaneRle(chB, lw, lh) },
  ];
}

function encodeCompositeRgbaRle(rgba, w, h) {
  const n = w * h;
  const planes = [new Uint8Array(n), new Uint8Array(n), new Uint8Array(n), new Uint8Array(n)];
  for (let i = 0; i < n; i++) {
    const p = i * 4;
    planes[0][i] = rgba[p];
    planes[1][i] = rgba[p + 1];
    planes[2][i] = rgba[p + 2];
    planes[3][i] = rgba[p + 3];
  }
  const allCounts = new Uint16Array(h * 4);
  const allRows = [];
  let totalData = 0;
  for (let c = 0; c < 4; c++) {
    const pl = planes[c];
    for (let y = 0; y < h; y++) {
      const enc = packBitsEncodeRow(pl, y * w, w);
      allCounts[c * h + y] = enc.length;
      allRows.push(enc);
      totalData += enc.length;
    }
  }
  const out = new Uint8Array(2 + h * 4 * 2 + totalData);
  const dv = new DataView(out.buffer);
  dv.setUint16(0, 1, false); // RLE PackBits
  for (let i = 0; i < h * 4; i++) dv.setUint16(2 + i * 2, allCounts[i], false);
  let pos = 2 + h * 4 * 2;
  for (let i = 0; i < allRows.length; i++) {
    out.set(allRows[i], pos);
    pos += allRows[i].length;
  }
  return out;
}

function buildResolutionResourceBlock(dpi) {
  // Image Resource 0x03ED (1005) — ResolutionInfo (16 bytes payload)
  const buf = new Uint8Array(28);
  const dv = new DataView(buf.buffer);
  // '8BIM'
  buf.set([0x38, 0x42, 0x49, 0x4d], 0);
  dv.setUint16(4, 0x03ed, false);
  // Empty Pascal name padded to even (2 bytes)
  dv.setUint16(6, 0, false);
  // Data length = 16
  dv.setUint32(8, 16, false);
  const fixedDpi = Math.round((dpi || 300) * 65536);
  dv.setUint32(12, fixedDpi, false); // hRes (16.16 fixed)
  dv.setUint16(16, 1, false);        // hResUnit (1 = pixels/inch)
  dv.setUint16(18, 2, false);        // widthUnit (2 = cm)
  dv.setUint32(20, fixedDpi, false); // vRes (16.16 fixed)
  dv.setUint16(24, 1, false);        // vResUnit (1 = pixels/inch)
  dv.setUint16(26, 2, false);        // heightUnit (2 = cm)
  return buf;
}

function encodeLayeredPsdBlob(width, height, dpi, layerSpecs) {
  // layerSpecs: [{ name, canvas, hidden }] ordered bottom-to-top
  const prepared = [];
  const compCanvas = document.createElement('canvas');
  compCanvas.width = width;
  compCanvas.height = height;
  const compCtx = compCanvas.getContext('2d', { willReadFrequently: true });

  for (const spec of layerSpecs) {
    if (!spec || !spec.canvas) continue;
    const lctx = spec.canvas.getContext('2d', { willReadFrequently: true });
    const rgba = lctx.getImageData(0, 0, width, height).data;
    if (!spec.hidden) compCtx.drawImage(spec.canvas, 0, 0, width, height);
    const bounds = getTightAlphaBounds(rgba, width, height);
    const channels = extractLayerChannelsRle(rgba, width, bounds);
    const safeName = String(spec.name || 'Layer').replace(/[^\x20-\x7e]/g, '_').slice(0, 120);
    prepared.push({ name: safeName, hidden: !!spec.hidden, bounds, channels });
  }

  // Build Layer Records + Channel Data
  const recordParts = [];
  const dataParts = [];
  let recordsLen = 0;
  let dataLen = 0;

  for (const lay of prepared) {
    const nameBytes = Array.from(lay.name).map((ch) => ch.charCodeAt(0) & 0x7f);
    const rawNameLen = 1 + nameBytes.length;
    const paddedNameLen = (rawNameLen + 3) & ~3;
    const extraLen = 4 + 4 + paddedNameLen;
    const recSize = 16 + 2 + lay.channels.length * 6 + 4 + 4 + 1 + 1 + 1 + 1 + 4 + extraLen;
    const rec = new Uint8Array(recSize);
    const dv = new DataView(rec.buffer);
    let p = 0;
    dv.setInt32(p, lay.bounds.top, false); p += 4;
    dv.setInt32(p, lay.bounds.left, false); p += 4;
    dv.setInt32(p, lay.bounds.bottom, false); p += 4;
    dv.setInt32(p, lay.bounds.right, false); p += 4;
    dv.setUint16(p, lay.channels.length, false); p += 2;
    for (const ch of lay.channels) {
      dv.setInt16(p, ch.id, false); p += 2;
      dv.setUint32(p, ch.data.length, false); p += 4;
      dataParts.push(ch.data);
      dataLen += ch.data.length;
    }
    rec.set([0x38, 0x42, 0x49, 0x4d], p); p += 4; // '8BIM'
    rec.set([0x6e, 0x6f, 0x72, 0x6d], p); p += 4; // 'norm'
    rec[p++] = 255;                               // opacity
    rec[p++] = 0;                                 // clipping
    rec[p++] = lay.hidden ? 0x02 : 0x00;          // flags (bit 1 = hidden)
    rec[p++] = 0;                                 // filler
    dv.setUint32(p, extraLen, false); p += 4;
    dv.setUint32(p, 0, false); p += 4;            // layer mask data = 0
    dv.setUint32(p, 0, false); p += 4;            // blending ranges = 0
    rec[p++] = nameBytes.length;
    for (let k = 0; k < nameBytes.length; k++) rec[p++] = nameBytes[k];
    recordParts.push(rec);
    recordsLen += rec.length;
  }

  // Layer Info section (must be even length)
  const rawLayerInfoLen = 2 + recordsLen + dataLen;
  const padLayerInfo = rawLayerInfoLen & 1;
  const layerInfoLen = rawLayerInfoLen + padLayerInfo;
  // Layer & Mask Info section = 4 (layerInfoLen) + layerInfoLen + 4 (globalMaskLen=0)
  const layerMaskSecLen = 4 + layerInfoLen + 4;

  const resBlock = buildResolutionResourceBlock(dpi);
  const compRgba = compCtx.getImageData(0, 0, width, height).data;
  const compEncoded = encodeCompositeRgbaRle(compRgba, width, height);

  // Assemble final binary PSD
  const header = new Uint8Array(26);
  const hdv = new DataView(header.buffer);
  header.set([0x38, 0x42, 0x50, 0x53], 0); // '8BPS'
  hdv.setUint16(4, 1, false);              // version 1
  hdv.setUint16(12, 4, false);             // 4 channels (RGBA)
  hdv.setUint32(14, height, false);
  hdv.setUint32(18, width, false);
  hdv.setUint16(22, 8, false);             // 8-bit depth
  hdv.setUint16(24, 3, false);             // RGB mode

  const u32 = (v) => {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, v, false);
    return b;
  };
  const i16 = (v) => {
    const b = new Uint8Array(2);
    new DataView(b.buffer).setInt16(0, v, false);
    return b;
  };

  const chunks = [
    header,
    u32(0),                       // Color Mode Data length = 0
    u32(resBlock.length),         // Image Resources length
    resBlock,
    u32(layerMaskSecLen),         // Layer & Mask Info length
    u32(layerInfoLen),            // Layer Info length
    i16(-prepared.length),        // Negative count => composite has transparency
    ...recordParts,
    ...dataParts,
  ];
  if (padLayerInfo) chunks.push(new Uint8Array(1));
  chunks.push(u32(0));            // Global layer mask info length = 0
  chunks.push(compEncoded);       // Merged composite RGBA image

  return new Blob(chunks, { type: 'image/vnd.adobe.photoshop' });
}

async function svgStringToCanvas(svgStr, w, h) {
  const pngBlob = await svgToPngBlob(svgStr, w, h);
  const url = URL.createObjectURL(pngBlob);
  try {
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = url;
    });
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function makeStickerPsdBlob(idx, res) {
  const s = stickers[idx];
  const mm = getStickerMm();
  const includeBleed = !!ui.stickerBleed;
  const totalMm = includeBleed ? mm + 4 : mm;
  const px = includeBleed ? Math.round(res * (totalMm / mm)) : res;
  const dpi = Math.round((px / totalMm) * 25.4);
  const baseOpts = {
    includeGuides: false,
    includeBleed,
    widthAttr: `${px}px`,
    heightAttr: `${px}px`,
  };

  const layerSpecs = [];

  // 1. Optional preview backdrop (if transparency is off)
  if (!ui.exportTransparent && s.backdrop && s.backdrop !== 'transparent') {
    const bgSvg = await makeStickerSvg(idx, `psdbg${idx}-`, {
      ...baseOpts,
      includeBackdrop: true,
      includeArt: false,
      layers: { art: false, border: false, crestBadge: false, title: false },
    });
    layerSpecs.push({ name: 'Backdrop', canvas: await svgStringToCanvas(bgSvg, px, px), hidden: false });
  }

  // 2. Creature Art layer
  if (ui.exportArt && hasStickerArt(s)) {
    const artSvg = await makeStickerSvg(idx, `psdart${idx}-`, {
      ...baseOpts,
      includeBackdrop: false,
      includeArt: true,
      layers: { art: true, border: false, crestBadge: false, title: false },
    });
    layerSpecs.push({ name: 'Creature_Art', canvas: await svgStringToCanvas(artSvg, px, px), hidden: false });
  }

  // 3. Border & Frame layer
  const borderSvg = await makeStickerSvg(idx, `psdbord${idx}-`, {
    ...baseOpts,
    includeBackdrop: false,
    includeArt: false,
    layers: { art: false, border: true, crestBadge: false, title: false },
  });
  layerSpecs.push({ name: 'Border_and_Frame', canvas: await svgStringToCanvas(borderSvg, px, px), hidden: false });

  // 4. Title, Crest & Badges layer
  const titleSvg = await makeStickerSvg(idx, `psdtit${idx}-`, {
    ...baseOpts,
    includeBackdrop: false,
    includeArt: false,
    layers: { art: false, border: false, crestBadge: true, title: true },
  });
  layerSpecs.push({ name: 'Title_Crest_Badges', canvas: await svgStringToCanvas(titleSvg, px, px), hidden: false });

  // 5. Registered Spot White Underbase layer (hidden by default so composite preview stays clean)
  const wmCanvas = await makeWhiteUnderbaseCanvas(idx, res, ui.chokeMm, null, includeBleed);
  layerSpecs.push({ name: `SpotWhite_${ui.chokeMm.toFixed(2)}mm_Choke`, canvas: wmCanvas, hidden: true });

  // 6. CutContour & Crop Marks guide layer
  const cutSvg = renderStickerSVG(s, `psdcut${idx}-`, {
    ...baseOpts,
    includeBackdrop: false,
    includeArt: false,
    includeCutContour: true,
    includeCropMarks: includeBleed && ui.cropMarks,
    layers: { art: false, border: false, crestBadge: false, title: false },
  });
  layerSpecs.push({ name: 'CutContour_Guide', canvas: await svgStringToCanvas(cutSvg, px, px), hidden: false });

  return encodeLayeredPsdBlob(px, px, dpi, layerSpecs);
}

async function makeCardPsdBlob(side, dpi, includeBleed) {
  const mmW = includeBleed ? 69 : 63;
  const mmH = includeBleed ? 94 : 88;
  const pxW = Math.round((mmW / 25.4) * (dpi || 300));
  const pxH = Math.round((mmH / 25.4) * (dpi || 300));

  const artSvg = await makeCardSvg(side, side === 'front' ? 'psdcf-' : 'psdcb-', {
    includeBleed,
    includeGuides: false,
    includeCropMarks: false,
    includeCutContour: false,
    showSleeve: false,
    widthAttr: `${pxW}px`,
    heightAttr: `${pxH}px`,
  });
  const artCanvas = await svgStringToCanvas(artSvg, pxW, pxH);

  // Separate CutContour + Crop Marks overlay layer
  const vb = includeBleed ? '0 0 69 94' : '3 3 63 88';
  const marksSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${pxW}px" height="${pxH}px">
    <g id="CutContour"><rect x="3" y="3" width="63" height="88" rx="${Math.max(0, Math.min(6, Number(card.cornerRadius ?? 2.5)))}" ry="${Math.max(0, Math.min(6, Number(card.cornerRadius ?? 2.5)))}" fill="none" stroke="#EC008C" stroke-width="0.22"/></g>
    ${includeBleed && ui.cropMarks ? buildCardCropMarksSVG() : ''}
  </svg>`;
  const marksCanvas = await svgStringToCanvas(marksSvg, pxW, pxH);

  return encodeLayeredPsdBlob(pxW, pxH, dpi || 300, [
    { name: side === 'front' ? 'Card_Front_Art' : 'Card_Back_Art', canvas: artCanvas, hidden: false },
    { name: 'CutContour_Guide', canvas: marksCanvas, hidden: false },
  ]);
}


async function makeHeaderCardPsdBlob(dpi, includeBleed) {
  const dims = getHeaderCardDims();
  const mmW = includeBleed ? dims.w + 6 : dims.w;
  const mmH = includeBleed ? dims.h + 6 : dims.h;
  const pxW = Math.round((mmW / 25.4) * (dpi || 300));
  const pxH = Math.round((mmH / 25.4) * (dpi || 300));

  const baseOpts = {
    includeGuides: false,
    includeBleed: !!includeBleed,
    includeCropMarks: false,
    includeCutContour: false,
    widthAttr: `${pxW}px`,
    heightAttr: `${pxH}px`,
  };

  const backSvg = await makeHeaderCardSvg('psdhcb-', { ...baseOpts, layers: { back: true, front: false, guides: false } });
  const frontSvg = await makeHeaderCardSvg('psdhcf-', { ...baseOpts, layers: { back: false, front: true, guides: false } });
  const guideSvg = renderHeaderCardSVG('psdhcg-', {
    ...baseOpts,
    includeCutContour: true,
    includeCropMarks: !!includeBleed && ui.cropMarks,
    layers: { back: false, front: false, guides: false },
  });

  return encodeLayeredPsdBlob(pxW, pxH, dpi || 300, [
    { name: 'Header_Back_Rotated180', canvas: await svgStringToCanvas(backSvg, pxW, pxH), hidden: false },
    { name: 'Header_Front', canvas: await svgStringToCanvas(frontSvg, pxW, pxH), hidden: false },
    { name: 'CutContour_Fold_Holes', canvas: await svgStringToCanvas(guideSvg, pxW, pxH), hidden: false },
  ]);
}
