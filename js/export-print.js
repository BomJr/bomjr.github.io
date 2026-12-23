'use strict';

// toast helper, png rasterizer, and vector trace wrapper
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  el.classList.remove('translate-y-16', 'opacity-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('translate-y-16', 'opacity-0'), 2800);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function svgToPngBlob(svgStr, width, height) {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        canvas.toBlob((pngBlob) => {
          if (pngBlob) resolve(pngBlob);
          else reject(new Error('Canvas toBlob failed'));
        }, 'image/png');
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function traceImageToSvgDataUrl(dataUrl) {
  return new Promise((resolve) => {
    if (!dataUrl || typeof ImageTracer === 'undefined') return resolve(null);
    try {
      ImageTracer.imageToSVG(
        dataUrl,
        (svgStr) => {
          if (!svgStr) return resolve(null);
          resolve('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr));
        },
        { numberofcolors: 6, ltres: 1, qtres: 1, pathomit: 8, viewbox: true }
      );
    } catch (err) {
      console.warn('ImageTracer failed:', err);
      resolve(null);
    }
  });
}

// sticker, backing card, header card, ofuda, and spot white underbase builders
// choke the white underbase inward by ~0.2mm so white ink never peeks out around the foil
async function makeStickerSvg(idx, idPrefix, opts) {
  const s = stickers[idx];
  const finalOpts = opts && opts.forVectorExport ? { ...opts, includeCutContour: ui.cutContour } : opts;
  let out = renderStickerSVG(s, idPrefix, finalOpts);
  if (ui.outlineText && opts && opts.forVectorExport) out = await convertSvgTextToOutlines(out);
  if (/<text[\s>]/i.test(out)) {
    out = await injectEmbeddedFontsIntoSvg(out, getStickerFontSpecs(s));
  }
  return out;
}

async function makeCardSvg(side, idPrefix, opts) {
  const finalOpts = opts && opts.forVectorExport ? { ...opts, includeCutContour: ui.cutContour } : opts;
  let out = side === 'front' ? renderCardFrontSVG(idPrefix, finalOpts) : renderCardBackSVG(idPrefix, finalOpts);
  if (ui.outlineText && opts && opts.forVectorExport) out = await convertSvgTextToOutlines(out);
  if (/<text[\s>]/i.test(out)) {
    out = await injectEmbeddedFontsIntoSvg(out, getCardFontSpecs());
  }
  return out;
}

async function makeStickerPng(idx, res, includeBleedOpt) {
  const includeBleed = typeof includeBleedOpt === 'boolean' ? includeBleedOpt : !!ui.stickerBleed;
  const mm = getStickerMm();
  const px = includeBleed ? Math.round(res * ((mm + 4) / mm)) : res;
  const svg = await makeStickerSvg(idx, `exps${idx}-`, {
    includeBackdrop: !ui.exportTransparent,
    includeGuides: false,
    includeArt: ui.exportArt,
    includeBleed,
    includeCropMarks: includeBleed && ui.cropMarks,
    widthAttr: `${px}px`,
    heightAttr: `${px}px`,
  });
  return await svgToPngBlob(svg, px, px);
}

async function makeCardPng(side, dpi, includeBleed) {
  const mmW = includeBleed ? 69 : 63;
  const mmH = includeBleed ? 94 : 88;
  const pxW = Math.round((mmW / 25.4) * dpi);
  const pxH = Math.round((mmH / 25.4) * dpi);
  const svg = await makeCardSvg(side, side === 'front' ? 'expcf-' : 'expcb-', {
    includeBleed,
    includeGuides: false,
    includeCropMarks: ui.cropMarks,
    showSleeve: false,
    widthAttr: `${pxW}px`,
    heightAttr: `${pxH}px`,
  });
  return await svgToPngBlob(svg, pxW, pxH);
}

async function makeHeaderCardSvg(idPrefix, opts) {
  const finalOpts = opts && opts.forVectorExport ? { ...opts, includeCutContour: ui.cutContour } : opts;
  let out = renderHeaderCardSVG(idPrefix, finalOpts);
  if (ui.outlineText && opts && opts.forVectorExport) out = await convertSvgTextToOutlines(out);
  if (/<text[\s>]/i.test(out)) {
    out = await injectEmbeddedFontsIntoSvg(out, getCardFontSpecs());
  }
  return out;
}

async function makeOfudaStripSvg(idPrefix, opts) {
  const finalOpts = opts && opts.forVectorExport ? { ...opts, includeCutContour: ui.cutContour } : opts;
  let out = renderOfudaStripSVG(idPrefix, finalOpts);
  if (ui.outlineText && opts && opts.forVectorExport) out = await convertSvgTextToOutlines(out);
  if (/<text[\s>]/i.test(out)) {
    out = await injectEmbeddedFontsIntoSvg(out, getCardFontSpecs());
  }
  return out;
}

async function makeHeaderCardPng(dpi, includeBleed) {
  const dims = getHeaderCardDims();
  const mmW = includeBleed ? dims.w + 6 : dims.w;
  const mmH = includeBleed ? dims.h + 6 : dims.h;
  const pxW = Math.round((mmW / 25.4) * (dpi || 300));
  const pxH = Math.round((mmH / 25.4) * (dpi || 300));
  const svg = await makeHeaderCardSvg('exphcp-', {
    includeGuides: false,
    includeBleed: !!includeBleed,
    includeCropMarks: ui.cropMarks,
    widthAttr: `${pxW}px`,
    heightAttr: `${pxH}px`,
  });
  return await svgToPngBlob(svg, pxW, pxH);
}

async function makeOfudaStripPng(dpi, includeBleed) {
  const mmW = includeBleed ? 36 : 30;
  const mmH = includeBleed ? 116 : 110;
  const pxW = Math.round((mmW / 25.4) * (dpi || 300));
  const pxH = Math.round((mmH / 25.4) * (dpi || 300));
  const svg = await makeOfudaStripSvg('expofp-', {
    includeGuides: false,
    includeBleed: !!includeBleed,
    includeCropMarks: ui.cropMarks,
    widthAttr: `${pxW}px`,
    heightAttr: `${pxH}px`,
  });
  return await svgToPngBlob(svg, pxW, pxH);
}

// 2-pass morphological erosion shrinks the white mask cleanly. unchecked layers stay shiny foil.
async function makeWhiteUnderbaseCanvas(idx, res, chokeMm, layersOpt, includeBleedOpt) {
  const layers = layersOpt || ui.whiteMaskLayers || { art: true, title: true, crestBadge: true, border: true };
  const includeBleed = typeof includeBleedOpt === 'boolean' ? includeBleedOpt : false;
  const stMm = getStickerMm();
  const totalMm = includeBleed ? stMm + 4 : stMm;
  const px = includeBleed ? Math.round(res * (totalMm / stMm)) : res;
  if (!layers.art && !layers.title && !layers.crestBadge && !layers.border) {
    const blank = document.createElement('canvas');
    blank.width = px;
    blank.height = px;
    return blank;
  }
  const svg = await makeStickerSvg(idx, `expwm${idx}-`, {
    includeBackdrop: false,
    includeGuides: false,
    includeArt: ui.exportArt && layers.art !== false,
    includeBleed,
    layers,
    widthAttr: `${px}px`,
    heightAttr: `${px}px`,
  });
  const pngBlob = await svgToPngBlob(svg, px, px);
  const url = URL.createObjectURL(pngBlob);
  try {
    const img = await new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, px, px);
    const imgData = ctx.getImageData(0, 0, px, px);
    const d = imgData.data;
    const n = px * px;
    const mask = new Uint8Array(n);
    for (let i = 0; i < n; i++) mask[i] = d[i * 4 + 3] > 20 ? 1 : 0;

    const r = chokeMm > 0 ? Math.max(1, Math.round((chokeMm / totalMm) * px)) : 0;
    let outMask = mask;
    if (r > 0) {
      // Fast 2-pass separable morphological erosion (O(N), independent of radius)
      const hPass = new Uint8Array(n);
      const tmp = new Int32Array(px);
      for (let y = 0; y < px; y++) {
        const row = y * px;
        let dist = 0;
        for (let x = 0; x < px; x++) {
          dist = mask[row + x] ? dist + 1 : 0;
          tmp[x] = dist;
        }
        dist = 0;
        for (let x = px - 1; x >= 0; x--) {
          dist = mask[row + x] ? dist + 1 : 0;
          hPass[row + x] = Math.min(tmp[x], dist) > r ? 1 : 0;
        }
      }
      outMask = new Uint8Array(n);
      for (let x = 0; x < px; x++) {
        let dist = 0;
        for (let y = 0; y < px; y++) {
          dist = hPass[y * px + x] ? dist + 1 : 0;
          tmp[y] = dist;
        }
        dist = 0;
        for (let y = px - 1; y >= 0; y--) {
          dist = hPass[y * px + x] ? dist + 1 : 0;
          outMask[y * px + x] = Math.min(tmp[y], dist) > r ? 1 : 0;
        }
      }
    }

    for (let i = 0; i < n; i++) {
      const p = i * 4;
      d[p] = 0;
      d[p + 1] = 0;
      d[p + 2] = 0;
      d[p + 3] = outMask[i] ? 255 : 0;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function makeWhiteUnderbasePng(idx, res, chokeMm, includeBleedOpt) {
  const includeBleed = typeof includeBleedOpt === 'boolean' ? includeBleedOpt : !!ui.stickerBleed;
  const canvas = await makeWhiteUnderbaseCanvas(idx, res, chokeMm, null, includeBleed);
  return await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('White mask blob failed'))), 'image/png');
  });
}

async function makeWhiteUnderbaseSvg(idx, res, chokeMm, layersOpt, includeBleedOpt) {
  const mm = getStickerMm();
  const includeBleed = typeof includeBleedOpt === 'boolean' ? includeBleedOpt : !!ui.stickerBleed;
  const outMm = includeBleed ? mm + 4 : mm;
  const layers = layersOpt || ui.whiteMaskLayers;
  const summary = getWhiteMaskSummary(layers);
  const canvas = await makeWhiteUnderbaseCanvas(idx, res, chokeMm, layers, includeBleed);
  const pngData = canvas.toDataURL('image/png');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${outMm} ${outMm}" width="${outMm}mm" height="${outMm}mm">
    <g id="SpotWhite_Underbase" data-choke-mm="${chokeMm}" data-seal-mm="${mm}" data-bleed-mm="${includeBleed ? 2 : 0}" data-layers="${summary.solidKeys.join(',') || 'none'}">
      <image href="${pngData}" x="0" y="0" width="${outMm}" height="${outMm}" preserveAspectRatio="none"/>
    </g>
  </svg>`;
}

// 1:1 scissor proof sheets (a4 / letter) and pdf-lib press sheets
// always print one test sheet at 100% scale and hold an actual vinyl bag next to it
async function buildHomeProofSheetPages(paperKey) {
  const isLetter = paperKey === 'letter';
  const pageW = isLetter ? 215.9 : 210;
  const pageH = isLetter ? 279.4 : 297;
  const cx = pageW / 2;
  const mm = getStickerMm();
  const cols = 3;
  const sGap = mm >= 60 ? 6 : mm >= 52 ? 8 : 10;
  const rowPitch = mm + sGap + 5;
  const rowW = cols * mm + (cols - 1) * sGap;
  const startX = +(cx - rowW / 2).toFixed(2);

  const cutRect = (x, y, w, h) => {
    const m = 3.2;
    return `<g stroke="#1d1b18" stroke-width="0.18" fill="none">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" stroke-dasharray="1.2,1.2" opacity="0.35"/>
      <path d="M${x - m},${y} H${x - 0.8} M${x},${y - m} V${y - 0.8} M${x + w + 0.8},${y} H${x + w + m} M${x + w},${y - m} V${y - 0.8} M${x - m},${y + h} H${x - 0.8} M${x},${y + h + 0.8} V${y + h + m} M${x + w + 0.8},${y + h} H${x + w + m} M${x + w},${y + h + 0.8} V${y + h + m}"/>
    </g>`;
  };

  const scaleBar = `
    <line x1="${pageW - 66}" y1="${pageH - 12}" x2="${pageW - 16}" y2="${pageH - 12}" stroke="#1d1b18" stroke-width="0.35"/>
    <line x1="${pageW - 66}" y1="${pageH - 13.5}" x2="${pageW - 66}" y2="${pageH - 10.5}" stroke="#1d1b18" stroke-width="0.35"/>
    <line x1="${pageW - 16}" y1="${pageH - 13.5}" x2="${pageW - 16}" y2="${pageH - 10.5}" stroke="#1d1b18" stroke-width="0.35"/>
    <text x="${pageW - 41}" y="${pageH - 7.5}" font-family="Montserrat, sans-serif" font-size="2.2" fill="#1d1b18" text-anchor="middle">50 mm SCALE CHECK BAR</text>`;

  // Paginate stickers across Page 1 (below backing cards) and Continuation Pages (Page 2+)
  const p1StartY = 120;
  const p1AvailH = pageH - 18 - p1StartY;
  const p1Rows = Math.max(1, Math.floor((p1AvailH - mm - 4) / rowPitch) + 1);
  const p1Cap = p1Rows * cols;

  const contStartY = 22;
  const contAvailH = pageH - 18 - contStartY;
  const contRows = Math.max(1, Math.floor((contAvailH - mm - 4) / rowPitch) + 1);
  const contCap = contRows * cols;

  const chunks = [];
  chunks.push(stickers.slice(0, p1Cap));
  for (let off = p1Cap; off < stickers.length; off += contCap) {
    chunks.push(stickers.slice(off, off + contCap));
  }
  const totalPages = chunks.length;

  const frontInner = renderCardFrontSVG('pfcf-', { includeBleed: false, includeGuides: false, showSleeve: false, widthAttr: '63', heightAttr: '88' });
  const backInner = renderCardBackSVG('pfcb-', { includeBleed: false, includeGuides: false, widthAttr: '63', heightAttr: '88' });
  const cardGap = 12;
  const fx = +(cx - 63 - cardGap / 2).toFixed(2);
  const bx = +(cx + cardGap / 2).toFixed(2);
  const cy = 20;

  const pages = [];
  let globalIdx = 0;

  for (let pIdx = 0; pIdx < totalPages; pIdx++) {
    const batch = chunks[pIdx];
    const isFirst = pIdx === 0;
    const baseY = isFirst ? p1StartY : contStartY;
    let stickersMarkup = '';
    const pageSpecs = isFirst ? [...getCardFontSpecs()] : [];

    batch.forEach((st, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const sx = +(startX + col * (mm + sGap)).toFixed(2);
      const sy = +(baseY + row * rowPitch).toFixed(2);
      const stInner = renderStickerSVG(st, `pfp${pIdx}st${i}-`, {
        includeBackdrop: !ui.exportTransparent,
        includeGuides: false,
        includeArt: ui.exportArt,
        widthAttr: String(mm),
        heightAttr: String(mm),
      });
      stickersMarkup += `
        <g transform="translate(${sx},${sy})">${stInner}</g>
        ${cutRect(sx, sy, mm, mm)}
        <text x="${(sx + mm / 2).toFixed(2)}" y="${(sy + mm + 3.5).toFixed(2)}" font-family="Montserrat, sans-serif" font-size="2.2" fill="#61594d" text-anchor="middle">${escXml(st.badgePrefix || '')}${escXml(st.badgeNum || globalIdx + 1)} · ${escXml(st.titleText)} (${mm}×${mm}mm)</text>`;
      pageSpecs.push(...getStickerFontSpecs(st));
      globalIdx++;
    });

    const pageTag = totalPages > 1 ? ` · PAGE ${pIdx + 1}/${totalPages}` : '';
    const titleLine = `${card.brandLeft || 'SOFUBI STUDIO'} · 1:1 PROOF SHEET (${isLetter ? 'US LETTER' : 'A4'} · ${mm}mm SEALS${pageTag})`;
    const cardsMarkup = isFirst
      ? `<g transform="translate(${fx},${cy})">${frontInner}</g>${cutRect(fx, cy, 63, 88)}
         <text x="${(fx + 31.5).toFixed(2)}" y="${cy + 92}" font-family="Montserrat, sans-serif" font-size="2.3" fill="#61594d" text-anchor="middle">CARD FRONT (63×88mm TRIM)</text>
         <g transform="translate(${bx},${cy})">${backInner}</g>${cutRect(bx, cy, 63, 88)}
         <text x="${(bx + 31.5).toFixed(2)}" y="${cy + 92}" font-family="Montserrat, sans-serif" font-size="2.3" fill="#61594d" text-anchor="middle">CARD BACK (63×88mm TRIM)</text>`
      : '';

    const rawSheet = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pageW} ${pageH}" width="${pageW}mm" height="${pageH}mm">
      <defs></defs>
      <rect x="0" y="0" width="${pageW}" height="${pageH}" fill="#ffffff"/>
      <text x="${cx}" y="11" font-family="Montserrat, sans-serif" font-weight="700" font-size="3.0" fill="#1d1b18" text-anchor="middle" letter-spacing="0.22">${escXml(titleLine)}</text>
      <line x1="16" y1="14" x2="${pageW - 16}" y2="14" stroke="#9e7f40" stroke-width="0.25"/>
      ${cardsMarkup}
      ${stickersMarkup}
      ${scaleBar}
    </svg>`;

    pages.push(await injectEmbeddedFontsIntoSvg(rawSheet, pageSpecs));
  }

  return pages;
}

async function buildHomeProofSheetSvg(paperKey) {
  const pages = await buildHomeProofSheetPages(paperKey);
  return pages[0];
}

async function printHomeProofSheet(paperKey) {
  const isLetter = paperKey === 'letter';
  const pageSize = isLetter ? 'letter portrait' : 'A4 portrait';
  const wMm = isLetter ? '215.9mm' : '210mm';
  const hMm = isLetter ? '279.4mm' : '297mm';
  toast(`Preparing 1:1 ${isLetter ? 'US Letter' : 'A4'} print sheet…`);
  const pages = await buildHomeProofSheetPages(paperKey);
  const win = window.open('', '_blank', 'width=900,height=1050');
  if (!win) return toast('Pop-up blocked — allow pop-ups or use Download SVG');
  const pagesHtml = pages.map((svg) => `<div class="proof-page">${svg}</div>`).join('\n');
  win.document.open();
  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>1:1 Proof Sheet (${isLetter ? 'US Letter' : 'A4'} · ${pages.length} page${pages.length > 1 ? 's' : ''})</title>
  <style>
    @page { size: ${pageSize}; margin: 0; }
    html, body { margin: 0; padding: 0; background: #fff; }
    .proof-page { page-break-after: always; break-after: page; }
    .proof-page:last-child { page-break-after: auto; break-after: auto; }
    svg { display: block; width: ${wMm}; height: ${hMm}; }
    @media screen {
      body { background: #e6ddd0; display: flex; flex-direction: column; align-items: center; padding: 16px; gap: 14px; font-family: system-ui, sans-serif; }
      .bar { font-size: 12px; color: #1d1b18; background: #faf6ee; border: 1px solid #9e7f40; padding: 6px 12px; }
      svg { box-shadow: 0 4px 16px rgba(0,0,0,0.18); background: #fff; }
    }
    @media print { .bar { display: none; } }
  </style>
</head>
<body>
  <div class="bar">In your print dialog, set Scale to <strong>100% / Actual Size</strong> and Margins to <strong>None</strong>. Verify with the 50 mm bar. (${pages.length} page${pages.length > 1 ? 's' : ''})</div>
  ${pagesHtml}
  <script>window.addEventListener('load', () => setTimeout(() => window.print(), 250));<\/script>
</body>
</html>`);
  win.document.close();
}

async function makeCardPrintPdfBlob(dpi, includeBleed) {
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable (check internet connection)');
    return null;
  }
  const mmToPt = (mm) => (mm * 72) / 25.4;
  const mmW = includeBleed ? 69 : 63;
  const mmH = includeBleed ? 94 : 88;
  const ptW = mmToPt(mmW);
  const ptH = mmToPt(mmH);

  const frontBlob = await makeCardPng('front', dpi, includeBleed);
  const backBlob = await makeCardPng('back', dpi, includeBleed);
  const frontBytes = new Uint8Array(await frontBlob.arrayBuffer());
  const backBytes = new Uint8Array(await backBlob.arrayBuffer());

  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(`${card.brandLeft || 'Sofubi Studio'} — 63×88mm Backing Card`);
  pdfDoc.setCreator('Prism Seal & Backing Card Studio');

  const fImg = await pdfDoc.embedPng(frontBytes);
  const p1 = pdfDoc.addPage([ptW, ptH]);
  p1.drawImage(fImg, { x: 0, y: 0, width: ptW, height: ptH });

  const bImg = await pdfDoc.embedPng(backBytes);
  const p2 = pdfDoc.addPage([ptW, ptH]);
  p2.drawImage(bImg, { x: 0, y: 0, width: ptW, height: ptH });

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

async function makeHomeProofPdfBlob(paperKey) {
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable (check internet connection)');
    return null;
  }
  const isLetter = paperKey === 'letter';
  const mmW = isLetter ? 215.9 : 210;
  const mmH = isLetter ? 279.4 : 297;
  const mmToPt = (mm) => (mm * 72) / 25.4;
  const ptW = mmToPt(mmW);
  const ptH = mmToPt(mmH);

  const pxW = Math.round((mmW / 25.4) * 300);
  const pxH = Math.round((mmH / 25.4) * 300);
  const pages = await buildHomeProofSheetPages(paperKey);

  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(`${card.brandLeft || 'Sofubi Studio'} — 1:1 Proof Sheet (${isLetter ? 'US Letter' : 'A4'})`);
  pdfDoc.setCreator('Prism Seal & Backing Card Studio');

  for (const svgStr of pages) {
    const pngBlob = await svgToPngBlob(svgStr, pxW, pxH);
    const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
    const pageImg = await pdfDoc.embedPng(pngBytes);
    const page = pdfDoc.addPage([ptW, ptH]);
    page.drawImage(pageImg, { x: 0, y: 0, width: ptW, height: ptH });
  }

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

const GANG_PAPER_SIZES = {
  a4: { w: 210, h: 297, label: 'A4' },
  a3: { w: 297, h: 420, label: 'A3' },
  letter: { w: 215.9, h: 279.4, label: 'US Letter' },
};

function getGangPaperSpec(paperKeyOpt) {
  const k = paperKeyOpt || ui.gangPaper || 'a4';
  return GANG_PAPER_SIZES[k] || GANG_PAPER_SIZES.a4;
}

async function makeGangRunCardsPdfBlob(dpi, paperKeyOpt) {
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable');
    return null;
  }
  const paper = getGangPaperSpec(paperKeyOpt);
  const mmToPt = (mm) => (mm * 72) / 25.4;
  const pageW = mmToPt(paper.w), pageH = mmToPt(paper.h);
  const cardW = mmToPt(63), cardH = mmToPt(88);
  const cols = Math.max(1, Math.floor((paper.w - 12) / 63));
  const rows = Math.max(1, Math.floor((paper.h - 12) / 88));
  const startX = (pageW - cols * cardW) / 2;
  const startY = (pageH - rows * cardH) / 2;

  const frontBlob = await makeCardPng('front', dpi, false);
  const backBlob = await makeCardPng('back', dpi, false);
  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(`${card.brandLeft || 'Sofubi Studio'} — Gang-Run ${paper.label} (${cols * rows} Backing Cards)`);

  const fImg = await pdfDoc.embedPng(new Uint8Array(await frontBlob.arrayBuffer()));
  const bImg = await pdfDoc.embedPng(new Uint8Array(await backBlob.arrayBuffer()));

  const drawGridPage = (img) => {
    const page = pdfDoc.addPage([pageW, pageH]);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        page.drawImage(img, {
          x: startX + c * cardW,
          y: startY + r * cardH,
          width: cardW,
          height: cardH,
        });
      }
    }
    const m = mmToPt(4);
    for (let c = 0; c <= cols; c++) {
      const x = startX + c * cardW;
      page.drawLine({ start: { x, y: startY - m }, end: { x, y: startY - 2 }, thickness: 0.4 });
      page.drawLine({ start: { x, y: startY + rows * cardH + 2 }, end: { x, y: startY + rows * cardH + m }, thickness: 0.4 });
    }
    for (let r = 0; r <= rows; r++) {
      const y = startY + r * cardH;
      page.drawLine({ start: { x: startX - m, y }, end: { x: startX - 2, y }, thickness: 0.4 });
      page.drawLine({ start: { x: startX + cols * cardW + 2, y }, end: { x: startX + cols * cardW + m, y }, thickness: 0.4 });
    }
  };

  drawGridPage(fImg);
  drawGridPage(bImg);
  return new Blob([await pdfDoc.save()], { type: 'application/pdf' });
}

async function makeGangRunStickersPdfBlob(res, includeWhitePageOpt, paperKeyOpt) {
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable');
    return null;
  }
  const mm = getStickerMm();
  const includeBleed = !!ui.stickerBleed;
  const includeWhitePage = typeof includeWhitePageOpt === 'boolean' ? includeWhitePageOpt : ui.gangStickerWhitePage !== false;
  const bleedMm = includeBleed ? 2 : 0;
  const drawMm = mm + bleedMm * 2;
  const paper = getGangPaperSpec(paperKeyOpt);
  const mmToPt = (v) => (v * 72) / 25.4;
  const pageW = mmToPt(paper.w), pageH = mmToPt(paper.h);
  const trimSz = mmToPt(mm);
  const drawSz = mmToPt(drawMm);
  const bleedPt = mmToPt(bleedMm);
  const gapMm = drawMm >= 62 ? 4 : 6;
  const gap = mmToPt(gapMm);
  const cols = Math.max(1, Math.floor((paper.w - 16 + gapMm) / (drawMm + gapMm)));
  const rows = Math.max(1, Math.floor((paper.h - 16 + gapMm) / (drawMm + gapMm)));
  const gridW = cols * drawSz + (cols - 1) * gap;
  const gridH = rows * drawSz + (rows - 1) * gap;
  const startX = (pageW - gridW) / 2;
  const startY = (pageH - gridH) / 2;

  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(`${card.brandLeft || 'Sofubi Studio'} — Gang-Run ${paper.label} (${cols * rows} × ${mm}mm Stickers${includeWhitePage ? ' + Spot White' : ''})`);
  const tileRes = Math.min(1024, res || 1024);

  const colorImgs = [];
  for (let i = 0; i < stickers.length; i++) {
    const pngBlob = await makeStickerPng(i, tileRes, includeBleed);
    colorImgs.push(await pdfDoc.embedPng(new Uint8Array(await pngBlob.arrayBuffer())));
  }

  const drawSheet = (imgList) => {
    const page = pdfDoc.addPage([pageW, pageH]);
    const m = mmToPt(2.4);
    for (let i = 0; i < cols * rows; i++) {
      const c = i % cols;
      const r = rows - 1 - Math.floor(i / cols);
      const x = startX + c * (drawSz + gap);
      const y = startY + r * (drawSz + gap);
      page.drawImage(imgList[i % imgList.length], { x, y, width: drawSz, height: drawSz });
      // Corner trim marks always align to the exact physical trim box (inset by bleedPt)
      const tx = x + bleedPt;
      const ty = y + bleedPt;
      [[tx, ty, -1, -1], [tx + trimSz, ty, 1, -1], [tx, ty + trimSz, -1, 1], [tx + trimSz, ty + trimSz, 1, 1]].forEach(([cx, cy, dx, dy]) => {
        const off = bleedPt + 1;
        page.drawLine({ start: { x: cx + dx * off, y: cy }, end: { x: cx + dx * (off + m), y: cy }, thickness: 0.35 });
        page.drawLine({ start: { x: cx, y: cy + dy * off }, end: { x: cx, y: cy + dy * (off + m) }, thickness: 0.35 });
      });
    }
    // 4-corner sheet registration crosshairs for CMYK <-> Spot White alignment
    const regOff = mmToPt(8);
    const regR = mmToPt(2.2);
    [[regOff, regOff], [pageW - regOff, regOff], [regOff, pageH - regOff], [pageW - regOff, pageH - regOff]].forEach(([rx, ry]) => {
      page.drawCircle({ x: rx, y: ry, size: regR * 0.65, borderWidth: 0.4 });
      page.drawLine({ start: { x: rx - regR, y: ry }, end: { x: rx + regR, y: ry }, thickness: 0.35 });
      page.drawLine({ start: { x: rx, y: ry - regR }, end: { x: rx, y: ry + regR }, thickness: 0.35 });
    });
  };

  drawSheet(colorImgs);

  if (includeWhitePage) {
    const whiteImgs = [];
    for (let i = 0; i < stickers.length; i++) {
      const wmBlob = await makeWhiteUnderbasePng(i, tileRes, ui.chokeMm, includeBleed);
      whiteImgs.push(await pdfDoc.embedPng(new Uint8Array(await wmBlob.arrayBuffer())));
    }
    drawSheet(whiteImgs);
  }

  return new Blob([await pdfDoc.save()], { type: 'application/pdf' });
}

async function makeSinglePagePdfFromSvg(svgStr, mmW, mmH, dpi, title) {
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable');
    return null;
  }
  const mmToPt = (mm) => (mm * 72) / 25.4;
  const ptW = mmToPt(mmW), ptH = mmToPt(mmH);
  const pxW = Math.round((mmW / 25.4) * (dpi || 300));
  const pxH = Math.round((mmH / 25.4) * (dpi || 300));
  const pngBlob = await svgToPngBlob(svgStr, pxW, pxH);
  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(title || 'Print Sheet');
  const img = await pdfDoc.embedPng(new Uint8Array(await pngBlob.arrayBuffer()));
  const page = pdfDoc.addPage([ptW, ptH]);
  page.drawImage(img, { x: 0, y: 0, width: ptW, height: ptH });
  return new Blob([await pdfDoc.save()], { type: 'application/pdf' });
}


async function makeGangRunHeaderCardsPdfBlob(dpi, includeBleed, paperKeyOpt) {
  if (typeof PDFLib === 'undefined') {
    toast('pdf-lib library unavailable');
    return null;
  }
  const dims = getHeaderCardDims();
  const bleedMm = includeBleed ? 3 : 0;
  const drawW = dims.w + bleedMm * 2;
  const drawH = dims.h + bleedMm * 2;
  const mmToPt = (v) => (v * 72) / 25.4;
  const gapMm = 6;
  const marginMm = 10;

  const fitCount = (pw, ph) => {
    const cols = Math.max(1, Math.floor((pw - marginMm * 2 + gapMm) / (drawW + gapMm)));
    const rows = Math.max(1, Math.floor((ph - marginMm * 2 + gapMm) / (drawH + gapMm)));
    return { pw, ph, cols, rows, total: cols * rows };
  };
  const paper = getGangPaperSpec(paperKeyOpt);
  const port = fitCount(paper.w, paper.h);
  const land = fitCount(paper.h, paper.w);
  const best = land.total > port.total ? land : port;

  const pageW = mmToPt(best.pw), pageH = mmToPt(best.ph);
  const cardW = mmToPt(drawW), cardH = mmToPt(drawH);
  const trimW = mmToPt(dims.w), trimH = mmToPt(dims.h);
  const bleedPt = mmToPt(bleedMm);
  const gapPt = mmToPt(gapMm);
  const gridW = best.cols * cardW + (best.cols - 1) * gapPt;
  const gridH = best.rows * cardH + (best.rows - 1) * gapPt;
  const startX = (pageW - gridW) / 2;
  const startY = (pageH - gridH) / 2;

  const pdfDoc = await PDFLib.PDFDocument.create();
  pdfDoc.setTitle(`${card.brandLeft || 'Sofubi Studio'} — Gang-Run ${paper.label} (${best.total} × ${dims.w}×${dims.h}mm Header Cards)`);
  const page = pdfDoc.addPage([pageW, pageH]);

  const pxW = Math.round((drawW / 25.4) * (dpi || 300));
  const pxH = Math.round((drawH / 25.4) * (dpi || 300));
  const svg = await makeHeaderCardSvg('ganghc-', {
    includeGuides: false,
    includeBleed: !!includeBleed,
    includeCropMarks: false,
    widthAttr: `${pxW}px`,
    heightAttr: `${pxH}px`,
  });
  const pngBlob = await svgToPngBlob(svg, pxW, pxH);
  const img = await pdfDoc.embedPng(new Uint8Array(await pngBlob.arrayBuffer()));

  const m = mmToPt(2.5);
  for (let r = 0; r < best.rows; r++) {
    for (let c = 0; c < best.cols; c++) {
      const x = startX + c * (cardW + gapPt);
      const y = startY + (best.rows - 1 - r) * (cardH + gapPt);
      page.drawImage(img, { x, y, width: cardW, height: cardH });
      const tx = x + bleedPt, ty = y + bleedPt;
      const off = bleedPt + 1;
      [[tx, ty, -1, -1], [tx + trimW, ty, 1, -1], [tx, ty + trimH, -1, 1], [tx + trimW, ty + trimH, 1, 1]].forEach(([cx, cy, dx, dy]) => {
        page.drawLine({ start: { x: cx + dx * off, y: cy }, end: { x: cx + dx * (off + m), y: cy }, thickness: 0.35 });
        page.drawLine({ start: { x: cx, y: cy + dy * off }, end: { x: cx, y: cy + dy * (off + m) }, thickness: 0.35 });
      });
      const foldY = ty + trimH / 2;
      page.drawLine({ start: { x: tx - off - m, y: foldY }, end: { x: tx - off, y: foldY }, thickness: 0.4, dashArray: [2, 1.5] });
      page.drawLine({ start: { x: tx + trimW + off, y: foldY }, end: { x: tx + trimW + off + m, y: foldY }, thickness: 0.4, dashArray: [2, 1.5] });
    }
  }
  return new Blob([await pdfDoc.save()], { type: 'application/pdf' });
}
