'use strict';

// live proofing desk renderer, drag-to-place head art, holo shimmer, and mm rulers
// yes, staring at fake holographic shimmer for 20 minutes counts as design work
function bindInteractiveStageFeatures(mount) {
  const s = stickers[ui.activeIdx];

  // 1. Interactive 3D Holo Foil Refraction, Spotlight & Shimmer on pointer move
  mount.querySelectorAll('[data-holo-interactive="1"]').forEach((box) => {
    const resetShimmer = () => {
      if (!ui.autoShimmer) {
        box.style.setProperty('--holo-px', '0');
        box.style.setProperty('--holo-py', '0');
      }
      const grad = box.querySelector('linearGradient[id$="holoSheen"]');
      if (!grad) return;
      grad.setAttribute('x1', '0%');
      grad.setAttribute('y1', '0%');
      grad.setAttribute('x2', '100%');
      grad.setAttribute('y2', '100%');
    };
    box.addEventListener('pointermove', (e) => {
      const rect = box.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      box.style.setProperty('--holo-px', (nx * 2 - 1).toFixed(3));
      box.style.setProperty('--holo-py', (ny * 2 - 1).toFixed(3));
      const grad = box.querySelector('linearGradient[id$="holoSheen"]');
      if (!grad) return;
      grad.setAttribute('x1', `${Math.round((1 - nx) * 40)}%`);
      grad.setAttribute('y1', `${Math.round((1 - ny) * 40)}%`);
      grad.setAttribute('x2', `${Math.round(60 + nx * 40)}%`);
      grad.setAttribute('y2', `${Math.round(60 + ny * 40)}%`);
      const stops = grad.querySelectorAll('stop');
      if (stops.length >= 4) {
        const mid1 = Math.max(15, Math.min(60, Math.round(nx * 55 + 12)));
        const mid2 = Math.max(mid1 + 12, Math.min(88, Math.round(ny * 45 + 42)));
        stops[1].setAttribute('offset', `${mid1}%`);
        stops[1].setAttribute('stop-opacity', (0.14 + nx * 0.22).toFixed(2));
        stops[2].setAttribute('offset', `${mid2}%`);
        stops[2].setAttribute('stop-opacity', (0.16 + ny * 0.22).toFixed(2));
      }
    });
    box.addEventListener('pointerleave', resetShimmer);
  });

  // 1B. Interactive Before/After CMYK & Matte Proof Split Divider
  mount.querySelectorAll('[data-proof-split="1"]').forEach((wrap) => {
    const line = wrap.querySelector('.proof-split-line');
    const right = wrap.querySelector('.proof-split-right');
    if (!line || !right) return;
    let draggingSplit = false;
    const updateSplit = (clientX) => {
      const rect = wrap.getBoundingClientRect();
      const pct = Math.max(5, Math.min(95, ((clientX - rect.left) / Math.max(1, rect.width)) * 100));
      ui.proofSplitPct = Math.round(pct);
      line.style.left = `${pct.toFixed(1)}%`;
      right.style.clipPath = `inset(0 0 0 ${pct.toFixed(1)}%)`;
    };
    line.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      draggingSplit = true;
      line.setPointerCapture(e.pointerId);
    });
    line.addEventListener('pointermove', (e) => {
      if (!draggingSplit) return;
      updateSplit(e.clientX);
    });
    const endSplit = () => { draggingSplit = false; };
    line.addEventListener('pointerup', endSplit);
    line.addEventListener('pointercancel', endSplit);
  });

  // 2. Direct Drag to Position & Shift+Wheel to Scale Monster Head
  mount.querySelectorAll('[data-drag-sticker="1"]').forEach((box) => {
    if (!hasStickerArt(s)) return;
    box.classList.add('cursor-grab');
    let dragging = false;
    let startX = 0, startY = 0, origX = 0, origY = 0;

    box.addEventListener('pointerdown', (e) => {
      if (ui.stageSpaceDown || e.button === 1 || e.target.closest('button')) return;
      e.preventDefault();
      box.setPointerCapture(e.pointerId);
      dragging = true;
      box.classList.remove('cursor-grab');
      box.classList.add('cursor-grabbing', 'is-dragging-art');
      startX = e.clientX;
      startY = e.clientY;
      origX = s.artX || 0;
      origY = s.artY || 0;
    });

    const setSnapGuides = (snapX, snapY, curX, curY, showPill) => {
      let vLine = box.querySelector('.stage-snap-v');
      let hLine = box.querySelector('.stage-snap-h');
      let pill = box.querySelector('.stage-snap-pill');
      if (snapX) {
        if (!vLine) {
          vLine = document.createElement('div');
          vLine.className = 'stage-snap-v pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1.5px] z-30';
          vLine.style.background = '#EC008C';
          vLine.style.boxShadow = '0 0 4px rgba(255, 255, 255, 0.72)';
          box.appendChild(vLine);
        }
      } else if (vLine) {
        vLine.remove();
      }
      if (snapY) {
        if (!hLine) {
          hLine = document.createElement('div');
          hLine.className = 'stage-snap-h pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1.5px] z-30';
          hLine.style.background = '#EC008C';
          hLine.style.boxShadow = '0 0 4px rgba(255, 255, 255, 0.72)';
          box.appendChild(hLine);
        }
      } else if (hLine) {
        hLine.remove();
      }
      if (showPill) {
        if (!pill) {
          pill = document.createElement('div');
          pill.className = 'stage-snap-pill pointer-events-none';
          box.appendChild(pill);
        }
        const tag = snapX && snapY
          ? (typeof tUi === 'function' ? tUi('CENTER X=0 · Y=0') : 'CENTER X=0 · Y=0')
          : snapX
          ? `${typeof tUi === 'function' ? tUi('CENTER X=0') : 'CENTER X=0'} · Y=${curY}`
          : snapY
          ? `X=${curX} · ${typeof tUi === 'function' ? tUi('CENTER Y=0') : 'CENTER Y=0'}`
          : `X=${curX} · Y=${curY}`;
        pill.textContent = tag;
        pill.classList.toggle('is-snapped', !!(snapX || snapY));
      } else if (pill) {
        pill.remove();
      }
    };

    box.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const rect = box.getBoundingClientRect();
      const factor = 1000 / Math.max(1, rect.width);
      let nx = Math.max(-300, Math.min(300, Math.round(origX + (e.clientX - startX) * factor)));
      let ny = Math.max(-300, Math.min(300, Math.round(origY + (e.clientY - startY) * factor)));
      let snappedX = false;
      let snappedY = false;
      if (!e.altKey) {
        if (Math.abs(nx) <= 12) { nx = 0; snappedX = true; }
        if (Math.abs(ny) <= 12) { ny = 0; snappedY = true; }
      }
      setSnapGuides(snappedX, snappedY, nx, ny, true);
      s.artX = nx;
      s.artY = ny;
      const artG = box.querySelector('g[id$="creature-art"]');
      if (artG) {
        artG.setAttribute('transform', `translate(${(500 + nx).toFixed(1)},${(500 + ny).toFixed(1)}) rotate(${s.artRot || 0}) scale(${s.artFlipX ? -1 : 1},1)`);
      }
      const elX = document.getElementById('sArtX');
      const elY = document.getElementById('sArtY');
      if (elX) elX.value = nx;
      if (elY) elY.value = ny;
      const vX = document.getElementById('vArtX');
      const vY = document.getElementById('vArtY');
      if (vX) vX.textContent = nx;
      if (vY) vY.textContent = ny;
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      setSnapGuides(false, false, 0, 0, false);
      box.classList.remove('cursor-grabbing', 'is-dragging-art');
      box.classList.add('cursor-grab');
      commitHistoryNow();
      renderStage();
    };
    box.addEventListener('pointerup', endDrag);
    box.addEventListener('pointercancel', endDrag);

    box.addEventListener(
      'wheel',
      (e) => {
        if (!e.shiftKey) return;
        e.preventDefault();
        const delta = e.deltaY < 0 ? 2 : -2;
        s.artScale = Math.max(20, Math.min(125, Math.round((s.artScale || 68) + delta)));
        const elS = document.getElementById('sArtScale');
        const vS = document.getElementById('vArtScale');
        if (elS) elS.value = s.artScale;
        if (vS) vS.textContent = s.artScale + '%';
        renderStage();
        scheduleHistoryCommit();
      },
      { passive: false }
    );
  });
}

let _whiteMaskPreviewToken = 0;
async function applyWhiteMaskPreviewOverlay(mount) {
  mount.querySelectorAll('.white-mask-preview-img').forEach((n) => n.remove());
  if (!ui.previewWhiteMask) return;
  const targets = mount.querySelectorAll('[data-drag-sticker="1"]');
  if (!targets.length || typeof makeWhiteUnderbaseCanvas !== 'function') return;
  const token = ++_whiteMaskPreviewToken;
  try {
    const canvas = await makeWhiteUnderbaseCanvas(ui.activeIdx, 512, ui.chokeMm, null, !!ui.stickerBleed);
    if (token !== _whiteMaskPreviewToken) return;
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = 'rgba(230, 0, 160, 0.52)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/png');
    targets.forEach((box) => {
      const img = document.createElement('img');
      img.src = dataUrl;
      img.alt = 'Spot White Choke Preview';
      img.className = 'white-mask-preview-img absolute inset-0 z-20 w-full h-full pointer-events-none';
      box.appendChild(img);
    });
  } catch (err) {
    console.warn('White mask preview skipped:', err);
  }
}

let _shimmerRaf = null;
// gentle sine wave shimmer so the foil breathes like you're tilting it under a nakano broadway display case
function startAutoShimmerLoop() {
  if (_shimmerRaf) return;
  const tick = (t) => {
    const mount = document.getElementById('previewMount');
    if (!ui.autoShimmer) {
      _shimmerRaf = null;
      if (mount) {
        mount.querySelectorAll('[data-holo-interactive="1"]').forEach((box) => {
          box.classList.remove('is-shimmering');
          box.style.setProperty('--holo-px', '0');
          box.style.setProperty('--holo-py', '0');
        });
      }
      return;
    }
    const phase = (t % 3600) / 3600;
    const nx = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2);
    const ny = 0.5 + 0.5 * Math.cos(phase * Math.PI * 2);
    if (mount) {
      mount.querySelectorAll('[data-holo-interactive="1"]').forEach((box) => {
        box.classList.add('is-shimmering');
        box.style.setProperty('--holo-px', (nx * 2 - 1).toFixed(3));
        box.style.setProperty('--holo-py', (ny * 2 - 1).toFixed(3));
      });
      mount.querySelectorAll('[data-holo-interactive="1"] linearGradient[id$="holoSheen"]').forEach((grad) => {
        grad.setAttribute('x1', `${Math.round((1 - nx) * 40)}%`);
        grad.setAttribute('y1', `${Math.round((1 - ny) * 40)}%`);
        grad.setAttribute('x2', `${Math.round(60 + nx * 40)}%`);
        grad.setAttribute('y2', `${Math.round(60 + ny * 40)}%`);
        const stops = grad.querySelectorAll('stop');
        if (stops.length >= 4) {
          const mid1 = Math.max(15, Math.min(60, Math.round(nx * 55 + 12)));
          const mid2 = Math.max(mid1 + 12, Math.min(88, Math.round(ny * 45 + 42)));
          stops[1].setAttribute('offset', `${mid1}%`);
          stops[1].setAttribute('stop-opacity', (0.14 + nx * 0.24).toFixed(2));
          stops[2].setAttribute('offset', `${mid2}%`);
          stops[2].setAttribute('stop-opacity', (0.16 + ny * 0.24).toFixed(2));
        }
      });
    }
    _shimmerRaf = requestAnimationFrame(tick);
  };
  _shimmerRaf = requestAnimationFrame(tick);
}

let _stageRenderRaf = null;
function renderStage() {
  if (_stageRenderRaf) return;
  _stageRenderRaf = requestAnimationFrame(() => {
    _stageRenderRaf = null;
    renderStageNow();
  });
}

function buildHoloUnderHtml(stickerObj, idPrefix) {
  const tex = stickerObj.holoTexture || 'diamond';
  const texLayer = tex !== 'none' ? `<div class="holo-micro-pattern holo-tex-${escXml(tex)}"></div>` : '';
  const foilSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="100%" height="100%" class="absolute inset-0">
    <defs>
      <linearGradient id="${idPrefix}holoSheen" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="0.22"/><stop offset="38%" stop-color="#ffeb8c" stop-opacity="0.10"/><stop offset="68%" stop-color="#78fff5" stop-opacity="0.16"/><stop offset="100%" stop-color="#fff" stop-opacity="0.20"/></linearGradient>
      <linearGradient id="${idPrefix}rainbowGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff4d6d"/><stop offset="22%" stop-color="#ffd166"/><stop offset="45%" stop-color="#06d6a0"/><stop offset="68%" stop-color="#118ab2"/><stop offset="88%" stop-color="#9b5de5"/><stop offset="100%" stop-color="#ff4d6d"/></linearGradient>
      <linearGradient id="${idPrefix}goldFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#b8861e"/><stop offset="28%" stop-color="#f3d479"/><stop offset="52%" stop-color="#c9972c"/><stop offset="78%" stop-color="#fae49e"/><stop offset="100%" stop-color="#9c6e14"/></linearGradient>
      <linearGradient id="${idPrefix}silverFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#8b949e"/><stop offset="30%" stop-color="#eef2f6"/><stop offset="54%" stop-color="#9aa3ad"/><stop offset="78%" stop-color="#f5f7fa"/><stop offset="100%" stop-color="#78818b"/></linearGradient>
    </defs>
    ${buildStickerBackdropSVG(idPrefix, 'holo', stickerObj.col1, stickerObj.holoStyle)}
  </svg>`;
  return `<div class="holo-fx-under" aria-hidden="true">
    ${foilSvg}
    <div class="holo-refraction holo-refraction-1"></div>
    <div class="holo-refraction holo-refraction-2"></div>
    ${texLayer}
  </div>`;
}

function buildHoloOverHtml() {
  return `<div class="holo-fx-over" aria-hidden="true">
    <div class="holo-spotlight"></div>
    <div class="holo-glare"></div>
  </div>`;
}

let _lastRulerKey = '';
function renderStageRulerLabels(pxPerMm) {
  const sc = document.getElementById('stageScroll');
  const rTop = document.getElementById('stageRulerTop');
  const rLeft = document.getElementById('stageRulerLeft');
  if (!sc || !rTop || !rLeft) return;
  if (!ui.showRulers) return;

  const w = Math.max(sc.clientWidth, sc.scrollWidth);
  const h = Math.max(sc.clientHeight, sc.scrollHeight);
  const key = `${pxPerMm.toFixed(2)}|${w}|${h}`;
  if (key === _lastRulerKey) return;
  _lastRulerKey = key;

  const stepMm = pxPerMm * 10 >= 28 ? 10 : pxPerMm * 20 >= 28 ? 20 : 50;
  const maxXMm = Math.ceil(Math.max(0, w - 18) / pxPerMm);
  const maxYMm = Math.ceil(Math.max(0, h - 18) / pxPerMm);

  let topHtml = '<span class="ruler-origin">mm</span>';
  for (let mm = 0; mm <= maxXMm; mm += stepMm) {
    const leftPx = (18 + mm * pxPerMm).toFixed(1);
    topHtml += `<span class="ruler-lbl-top" style="left:${leftPx}px">${mm}</span>`;
  }
  rTop.style.minWidth = `${w}px`;
  rTop.innerHTML = topHtml;

  let leftHtml = '';
  for (let mm = 0; mm <= maxYMm; mm += stepMm) {
    const topPx = (mm * pxPerMm + 2).toFixed(1);
    leftHtml += `<span class="ruler-lbl-left" style="top:${topPx}px">${mm}</span>`;
  }
  rLeft.style.height = `${Math.max(0, h - 18)}px`;
  rLeft.innerHTML = leftHtml;
}

function getStagePxPerMm(scale) {
  const stMm = getStickerMm();
  if (ui.mode === 'kit') return (288 * scale) / stMm;
  if (ui.mode === 'sticker') {
    if (ui.stickerCompare) return (330 * scale) / stMm;
    if (ui.stickerGrid) return Math.max(100, (580 * scale - 16) / 2) / stMm;
    return (440 * scale) / stMm;
  }
  if (ui.mode === 'card-front' || ui.mode === 'card-back') return (350 * scale) / 69;
  if (ui.mode === 'spread') return (305 * scale) / 69;
  if (ui.mode === 'header-card') {
    const d = getHeaderCardDims();
    const flat = (ui.headerView || 'flat') === 'flat';
    return (460 * scale) / (flat && ui.packBleed ? d.w + 6 : d.w);
  }
  if (ui.mode === 'ofuda') return (165 * scale) / (ui.packBleed ? 36 : 30);
  return (440 * scale) / stMm;
}

function syncStageRulerScale(scale) {
  const sc = document.getElementById('stageScroll');
  if (!sc) return;
  const pxPerMm = getStagePxPerMm(scale);
  sc.style.setProperty('--px-per-mm', `${pxPerMm.toFixed(3)}px`);
  sc.style.setProperty('--mm-minor', `${pxPerMm.toFixed(3)}px`);
  sc.style.setProperty('--mm-mid', `${(pxPerMm * 5).toFixed(3)}px`);
  sc.style.setProperty('--mm-major', `${(pxPerMm * 10).toFixed(3)}px`);
  renderStageRulerLabels(pxPerMm);
  requestAnimationFrame(() => renderStageRulerLabels(getStagePxPerMm(ui.zoom / 100)));
}

function syncCardBackOverlapWarningUI() {
  const warnEl = document.getElementById('cardBackOverlapWarn');
  if (warnEl && typeof getCardBackOverlapWarning === 'function') {
    const warning = getCardBackOverlapWarning();
    warnEl.textContent = warning;
    warnEl.classList.toggle('hidden', !warning);
  }
  const qEl = document.getElementById('qrContrastWarn');
  if (qEl && typeof getQrContrastWarning === 'function') {
    const qMsg = getQrContrastWarning();
    qEl.textContent = qMsg;
    qEl.classList.toggle('hidden', !qMsg);
  }
}

function getStickerBackdropClass(backdrop) {
  if (backdrop === 'transparent') return 'stage-checker';
  if (backdrop === 'mat') return 'cutting-mat';
  if (backdrop === 'white') return 'bg-white';
  return 'bg-black';
}

function buildStickerStageCardHtml(stickerObj, idPrefix, opts) {
  const { sizeStyle = '', draggable = false, includeGuides = false, overlayHtml = '', cmykCls = '' } = opts || {};
  const isHolo = stickerObj.backdrop === 'holo';
  const holoAttr = isHolo ? 'data-holo-interactive="1"' : '';
  const dragAttr = draggable ? 'data-drag-sticker="1"' : '';
  const touchCls = draggable ? 'touch-none' : '';
  const holoCardCls = isHolo
    ? `holo-3d-card holo-style-${escXml(stickerObj.holoStyle || 'prism')}${ui.holo3dTilt ? ' holo-tilt-on' : ''}${ui.autoShimmer ? ' is-shimmering' : ''}`
    : '';
  const bgCls = getStickerBackdropClass(stickerObj.backdrop);
  const svg = renderStickerSVG(stickerObj, idPrefix, { includeBackdrop: !isHolo, includeGuides, includeArt: true, includeBleed: !!ui.stickerBleed });
  const underHtml = isHolo ? buildHoloUnderHtml(stickerObj, `${idPrefix}foil-`) : '';
  const overHtml = isHolo ? buildHoloOverHtml() : '';
  const dcShape = stickerObj.dieCutShape || 'square';
  const cssClip = !ui.stickerBleed
    ? dcShape === 'circle'
      ? 'clip-path:circle(50% at 50% 50%);'
      : dcShape === 'octagon'
      ? 'clip-path:polygon(29% 0%, 71% 0%, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0% 71%, 0% 29%);'
      : dcShape === 'shield'
      ? 'clip-path:polygon(4% 4.5%, 50% 0%, 96% 4.5%, 100% 12%, 100% 54%, 92% 72%, 75% 88%, 50% 100%, 25% 88%, 8% 72%, 0% 54%, 0% 12%);'
      : stickerObj.dieCutCorners
      ? 'border-radius:2.5%;'
      : ''
    : '';
  const borderCls = !ui.stickerBleed && dcShape !== 'square' ? '' : 'border border-brass-hair';
  const combinedStyle = `${sizeStyle}${cssClip}`;
  const styleAttr = combinedStyle ? `style="${combinedStyle}"` : '';
  let bleedHtml = '';
  if (ui.stickerBleed) {
    const mm = getStickerMm();
    const insetPct = ((2 / (mm + 4)) * 100).toFixed(2);
    bleedHtml = `<div class="pointer-events-none absolute inset-0 z-[25]" aria-hidden="true">
      <div class="absolute inset-0 border border-dashed border-[#ef4444]"></div>
      <div class="absolute border border-[#00ebff]" style="inset:${insetPct}%"></div>
      <span class="absolute top-0.5 right-1 px-1 rounded-[1px] bg-sumi/80 text-[#00ebff] font-mono text-[8px] leading-tight">2mm BLEED</span>
    </div>`;
  }
  return `<div ${dragAttr} ${holoAttr} ${styleAttr} class="relative aspect-square overflow-hidden ${borderCls} ${touchCls} ${bgCls} ${holoCardCls}">${underHtml}<div class="holo-svg-layer ${cmykCls}">${svg}</div>${overHtml}${bleedHtml}${overlayHtml}</div>`;
}

function renderStageNow() {
  const mount = document.getElementById('previewMount');
  const info = document.getElementById('stageInfo');
  const sub = document.getElementById('stageSubInfo');
  const s = stickers[ui.activeIdx];
  const scale = ui.zoom / 100;
  const maxW = scale <= 1 ? 'max-width:calc(100vw - 2.5rem);' : '';
  const px = (base) => `width:${Math.round(base * scale)}px;${maxW}`;
  const isCard3d = card.previewSleeve && ui.holo3dTilt;
  const cardFrontCls = isCard3d ? `holo-3d-card holo-tilt-on${ui.autoShimmer ? ' is-shimmering' : ''}` : '';
  const cardOverHtml = card.previewSleeve ? buildHoloOverHtml() : '';
  const sleeveHoloAttr = card.previewSleeve && card.sleeveHolo ? 'data-holo-interactive="1"' : '';
  const splitOn = !!(ui.proofSplit && (ui.cmykProof || ui.matteProof));
  const cmykCls = !splitOn && ui.cmykProof ? 'cmyk-soft-proof' : '';
  const matteCls = !splitOn ? [ui.matteProof ? 'matte-proof-sim' : '', cmykCls].filter(Boolean).join(' ') : '';
  const proofFilterCls = [ui.matteProof ? 'matte-proof-sim' : '', ui.cmykProof ? 'cmyk-soft-proof' : ''].filter(Boolean).join(' ');
  const cardCornerRadiusPx = ui.cardRoundedCorners ? Math.round(Math.max(0, Math.min(6, Number(card.cornerRadius ?? 2.5))) * 4.2) : 0;
  const cardCornerStyle = cardCornerRadiusPx > 0 ? `border-radius:${cardCornerRadiusPx}px;` : '';
  const cardCornerCls = '';
  const pocketNoteHtml = getStickerMm() > 48
    ? `<span class="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 z-20 px-1.5 py-0.5 rounded-[2px] bg-sumi/85 text-[#facc15] font-mono text-[8.5px] whitespace-nowrap">${typeof tStageInfoText === 'function' ? tStageInfoText('pocketNote', { mm: getStickerMm() }) : `50×50mm Pocket · Seal is ${getStickerMm()}mm`}</span>`
    : '';
  const wrapProofSplit = (innerHtml) => {
    if (!splitOn) return innerHtml;
    const pct = Math.max(5, Math.min(95, ui.proofSplitPct || 50));
    return `<div class="relative w-full h-full" data-proof-split="1">
      <div class="w-full h-full">${innerHtml}</div>
      <div class="proof-split-right absolute inset-0 ${proofFilterCls} pointer-events-none" style="clip-path:inset(0 0 0 ${pct}%)">${innerHtml}</div>
      <div class="proof-split-line absolute top-0 bottom-0 z-30 w-[2px] bg-oxblood cursor-ew-resize" style="left:${pct}%">
        <span class="absolute top-1.5 right-1.5 px-1 rounded-[1px] bg-sumi/85 text-washi-sheet font-mono text-[8px] pointer-events-none">RGB</span>
        <span class="absolute top-1.5 left-1.5 px-1 rounded-[1px] bg-oxblood/90 text-washi-sheet font-mono text-[8px] pointer-events-none">${escXml(typeof tUi === 'function' ? tUi('PROOF') : 'PROOF')}</span>
      </div>
    </div>`;
  };

  syncStageRulerScale(scale);
  syncCardBackOverlapWarningUI();

  mount.style.transform = '';
  sub.textContent = `${s.badgePrefix || ''} ${s.badgeNum || ''} · ${s.titleText || ''}`;

  const emptyArtOverlay = !hasStickerArt(s)
    ? `<button type="button" class="btn-drop-head-prompt absolute bottom-[16%] left-1/2 -translate-x-1/2 max-w-[90%] truncate px-2 sm:px-3 py-1 sm:py-1.5 rounded-[2px] bg-washi-sheet/95 hover:bg-oxblood text-sumi hover:text-washi-sheet border border-dashed border-oxblood text-[10px] sm:text-[11px] font-semibold shadow-[2px_2px_0_rgba(29,27,24,0.25)] transition">
         ${escXml(typeof tUi === 'function' ? tUi('+ Click or Drop Monster Head') : '+ Click or Drop Monster Head')}
       </button>`
    : '';

  const stMm = getStickerMm();
  const _bgLocMap = { transparent: 'Transparent (Clear)', white: 'White', black: 'Black', holo: 'Foil', mat: 'Mat' };
  const _locBg = (b) => (typeof tUi === 'function' ? tUi(_bgLocMap[b] || b) : (_bgLocMap[b] || b));
  const _ts = (k, v, fb) => (typeof tStageInfoText === 'function' ? tStageInfoText(k, v) : fb);

  if (ui.mode === 'kit') {
    const bgLabel = _locBg(s.backdrop || 'transparent');
    info.textContent = _ts('kit', { mm: stMm, bg: bgLabel }, `Full Release Kit · ${stMm}×${stMm} Sticker (${bgLabel}) + 63×88 Backing Card Front & Back`);
    const stickerBox = buildStickerStageCardHtml(s, 'kitst-', { sizeStyle: px(288), draggable: true, includeGuides: ui.stickerGuides, overlayHtml: emptyArtOverlay, cmykCls });
    const fSvg = renderCardFrontSVG('kitcf-', { includeBleed: true, includeGuides: card.showGuides, includeCropMarks: ui.cropMarks, showSleeve: card.previewSleeve });
    const bSvg = renderCardBackSVG('kitcb-', { includeBleed: true, includeGuides: card.showGuides, includeCropMarks: ui.cropMarks });
    mount.innerHTML = `
      <div class="flex flex-col items-center gap-1.5 shrink-0">
        <span class="font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-sumi">${escXml(_ts('plate1', { mm: stMm }, `Plate I · ${stMm}×${stMm}mm Sticker`))} <span class="font-mono text-oxblood">(${escXml(s.badgeNum)})</span></span>
        <div class="specimen-mount holo-3d-scene">${stickerBox}</div>
      </div>
      <div class="flex flex-col items-center gap-1.5 shrink-0">
        <span class="font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-sumi">${escXml(_ts('plate2', {}, 'Plate II · 63×88mm Card Front'))}</span>
        <div class="specimen-mount holo-3d-scene"><div ${sleeveHoloAttr} style="${px(236)}${cardCornerStyle}" class="relative aspect-[69/94] overflow-hidden border border-brass-hair ${cardCornerCls} ${matteCls} ${cardFrontCls}">${wrapProofSplit(fSvg)}${cardOverHtml}${pocketNoteHtml}</div></div>
      </div>
      <div class="flex flex-col items-center gap-1.5 shrink-0">
        <span class="font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-sumi">${escXml(_ts('plate3', {}, 'Plate III · 63×88mm Card Back'))}</span>
        <div class="specimen-mount"><div style="${px(236)}${cardCornerStyle}" class="relative aspect-[69/94] overflow-hidden border border-brass-hair ${cardCornerCls} ${matteCls}">${wrapProofSplit(bSvg)}</div></div>
      </div>`;
    mount.querySelectorAll('.btn-drop-head-prompt').forEach((btn) => {
      btn.addEventListener('click', () => document.getElementById('inpArtFile').click());
    });
    bindInteractiveStageFeatures(mount);
    applyWhiteMaskPreviewOverlay(mount);
    return;
  }

  if (ui.mode === 'sticker') {
    if (ui.stickerCompare) {
      if (stickers.length < 2) {
        ui.compareIdx = 0;
      } else if (ui.compareIdx >= stickers.length || ui.compareIdx === ui.activeIdx) {
        ui.compareIdx = (ui.activeIdx + 1) % stickers.length;
      }
      const other = stickers[ui.compareIdx] || s;
      const boxA = buildStickerStageCardHtml(s, 'cmpA-', { sizeStyle: px(330), draggable: true, includeGuides: ui.stickerGuides, overlayHtml: emptyArtOverlay, cmykCls });
      const boxB = buildStickerStageCardHtml(other, 'cmpB-', { sizeStyle: px(330), draggable: false, includeGuides: ui.stickerGuides, cmykCls });
      const optsHtml = stickers
        .map((it, idx) => `<option value="${idx}"${idx === ui.compareIdx ? ' selected' : ''}>${escXml(it.badgeNum || idx + 1)} · ${escXml(it.titleText)}</option>`)
        .join('');
      info.textContent = _ts('compare', { a: s.badgeNum, b: other.badgeNum }, `Compare Mode · ${s.badgeNum} vs ${other.badgeNum}`);
      mount.innerHTML = `
        <div class="flex flex-col items-center gap-1.5 shrink-0">
          <span class="font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-oxblood">${escXml(typeof tUi === 'function' ? tUi('Active') : 'Active')} · ${escXml(s.badgeNum)} ${escXml(s.titleText)}</span>
          <div class="specimen-mount holo-3d-scene">${boxA}</div>
        </div>
        <div class="flex flex-col items-center gap-1.5 shrink-0">
          <div class="flex items-center gap-1.5">
            <span class="font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-sumi">${escXml(typeof tUi === 'function' ? tUi('Compare:') : 'Compare:')}</span>
            <select id="selComparePlate" class="bg-washi-sheet border border-brass-rule rounded-[2px] px-1.5 py-0.5 font-mono text-[10.5px] text-sumi">${optsHtml}</select>
          </div>
          <div class="specimen-mount holo-3d-scene">${boxB}</div>
        </div>`;
      const selCmp = document.getElementById('selComparePlate');
      if (selCmp) {
        selCmp.addEventListener('change', (e) => {
          ui.compareIdx = parseInt(e.target.value, 10) || 0;
          renderStage();
        });
      }
      mount.querySelectorAll('.btn-drop-head-prompt').forEach((btn) => {
        btn.addEventListener('click', () => document.getElementById('inpArtFile').click());
      });
      bindInteractiveStageFeatures(mount);
      applyWhiteMaskPreviewOverlay(mount);
      return;
    }
    if (ui.stickerGrid) {
      info.textContent = _ts('grid', { mm: stMm }, `${stMm}×${stMm}mm Sticker Series Sheet — Click any plate to edit`);
      let html = `<div style="${px(580)}" class="grid grid-cols-2 gap-4">`;
      stickers.forEach((item, idx) => {
        const frame = idx === ui.activeIdx ? 'border-2 border-oxblood shadow-[3px_3px_0_rgba(139,35,32,0.28)]' : 'border border-brass shadow-[2px_2px_0_rgba(29,27,24,0.12)]';
        const tileBox = buildStickerStageCardHtml(item, `g${idx}-`, { draggable: false, includeGuides: false, cmykCls });
        html += `<button data-gidx="${idx}" class="p-1 bg-washi-sheet rounded-[2px] ${frame} holo-3d-scene transition hover:border-sumi">${tileBox}</button>`;
      });
      html += '</div>';
      mount.innerHTML = html;
      mount.querySelectorAll('button[data-gidx]').forEach((b) => {
        b.addEventListener('click', () => {
          ui.activeIdx = parseInt(b.dataset.gidx, 10);
          syncAllControls();
          loadActiveFonts().then(renderStage);
        });
      });
      bindInteractiveStageFeatures(mount);
    } else {
      const bgLabel = _locBg(s.backdrop || 'transparent');
      info.textContent = _ts('sticker', { mm: stMm, bg: bgLabel }, `${stMm}×${stMm}mm Japanese Prism Sticker · ${bgLabel}`);
      const stickerBox = buildStickerStageCardHtml(s, 'st-', { sizeStyle: px(440), draggable: true, includeGuides: ui.stickerGuides, overlayHtml: emptyArtOverlay, cmykCls });
      mount.innerHTML = `<div class="specimen-mount holo-3d-scene shrink-0">${stickerBox}</div>`;
      mount.querySelectorAll('.btn-drop-head-prompt').forEach((btn) => {
        btn.addEventListener('click', () => document.getElementById('inpArtFile').click());
      });
      bindInteractiveStageFeatures(mount);
      applyWhiteMaskPreviewOverlay(mount);
    }
    return;
  }

  if (ui.mode === 'card-front') {
    info.textContent = _ts('cardFront', {}, '63×88mm Trading Card Backing — FRONT (with 3mm Press Bleed)');
    const svg = renderCardFrontSVG('cf-', { includeBleed: true, includeGuides: card.showGuides, includeCropMarks: ui.cropMarks, showSleeve: card.previewSleeve });
    mount.innerHTML = `<div class="specimen-mount holo-3d-scene shrink-0"><div ${sleeveHoloAttr} style="${px(350)}${cardCornerStyle}" class="relative aspect-[69/94] overflow-hidden border border-brass-hair ${cardCornerCls} ${matteCls} ${cardFrontCls}">${wrapProofSplit(svg)}${cardOverHtml}${pocketNoteHtml}</div></div>`;
    bindInteractiveStageFeatures(mount);
    return;
  }

  if (ui.mode === 'card-back') {
    info.textContent = _ts('cardBack', {}, '63×88mm Trading Card Backing — BACK (Vector QR + Credits)');
    const svg = renderCardBackSVG('cb-', { includeBleed: true, includeGuides: card.showGuides, includeCropMarks: ui.cropMarks });
    mount.innerHTML = `<div class="specimen-mount shrink-0"><div style="${px(350)}${cardCornerStyle}" class="relative aspect-[69/94] overflow-hidden border border-brass-hair ${cardCornerCls} ${matteCls}">${wrapProofSplit(svg)}</div></div>`;
    bindInteractiveStageFeatures(mount);
    return;
  }

  if (ui.mode === 'header-card') {
    const d = getHeaderCardDims();
    const halfH = d.h / 2;
    const hView = ui.headerView || (ui.headerFolded ? 'folded-front' : 'flat');

    if (hView === 'flip-3d') {
      info.textContent = _ts('hc3d', { w: d.w, halfH }, `${d.w}×${halfH}mm Interactive 3D Bagged Header Card`);
      const frontSvg = renderHeaderCardSVG('hc3df-', { includeGuides: false, viewMode: 'folded-front' });
      const backSvg = renderHeaderCardSVG('hc3db-', { includeGuides: false, viewMode: 'folded-back' });
      const artHref = (typeof getCardHeaderArtUrl === 'function' && getCardHeaderArtUrl()) || getStickerArtUrl(s);
      const bagFinish = card.hcBagFinish || 'clear';
      const bagFinishCls = bagFinish === 'frosted' ? 'hc-poly-bag-frosted' : bagFinish === 'tinted' ? 'hc-poly-bag-tinted' : '';
      const bagArtHtml = artHref
        ? `<img src="${artHref}" alt="Bagged Toy" class="w-[62%] h-[68%] object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.22)] ${bagFinish === 'frosted' ? 'opacity-75' : 'opacity-90'} select-none pointer-events-none"/>`
        : `<span class="font-serif text-xs uppercase tracking-[0.18em] text-sumi/35 select-none">${escXml(typeof tUi === 'function' ? tUi('Sofubi Poly Bag') : 'Sofubi Poly Bag')}</span>`;
      const stCount = Number(card.hcStapleCount) || 2;
      const stPositions = stCount === 1 ? ['45.5%'] : stCount === 3 ? ['13.5%', '45.5%', '77.5%'] : ['17.5%', '73.5%'];
      const staplesFrontHtml = stPositions.map((lp) => `<span class="hc-staple-front" style="left:${lp}"></span>`).join('');
      const staplesBackHtml = stPositions.map((lp) => `<span class="hc-staple-back" style="left:${lp}"></span>`).join('');
      const bagH = Math.round(230 * scale);
      const flippedCls = ui.headerFlipped3d ? ' is-flipped' : '';
      mount.innerHTML = `<div class="flex flex-col items-center gap-2 shrink-0">
        <div class="flex items-center gap-2">
          <span class="font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-sumi">${escXml(_ts('hc3dLbl', { w: d.w, halfH }, `3D Bagged Header · ${d.w}×${halfH}mm`))}</span>
          <button id="btnFlip3dHeader" type="button" class="ink-btn-oxblood px-2 py-0.5 text-[10px] font-mono font-semibold">${escXml(typeof tUi === 'function' ? tUi('↻ Flip Front / Back') : '↻ Flip Front / Back')}</button>
        </div>
        <div class="hc-3d-scene flex flex-col items-center">
          <div id="hc3dFlipper" class="hc-3d-flipper${flippedCls}" style="${px(380)}">
            <div class="hc-3d-face">
              <div style="aspect-ratio:${d.w}/${halfH};" class="relative overflow-hidden drop-shadow-[0_6px_12px_rgba(29,27,24,0.28)] ${matteCls}">
                ${frontSvg}
                ${staplesFrontHtml}
              </div>
              <div class="hc-poly-bag ${bagFinishCls} mx-[3%] flex items-center justify-center" style="height:${bagH}px;">${bagArtHtml}</div>
            </div>
            <div class="hc-3d-face hc-3d-face-back">
              <div style="aspect-ratio:${d.w}/${halfH};" class="relative overflow-hidden drop-shadow-[0_6px_12px_rgba(29,27,24,0.28)] ${matteCls}">
                ${backSvg}
                ${staplesBackHtml}
              </div>
              <div class="hc-poly-bag ${bagFinishCls} mx-[3%] flex items-center justify-center" style="height:${bagH}px;">${bagArtHtml}</div>
            </div>
          </div>
        </div>
      </div>`;
      const doFlip = () => {
        ui.headerFlipped3d = !ui.headerFlipped3d;
        const fl = document.getElementById('hc3dFlipper');
        if (fl) fl.classList.toggle('is-flipped', ui.headerFlipped3d);
      };
      const flipEl = document.getElementById('hc3dFlipper');
      const flipBtn = document.getElementById('btnFlip3dHeader');
      if (flipEl) flipEl.addEventListener('click', doFlip);
      if (flipBtn) flipBtn.addEventListener('click', doFlip);
      return;
    }

    const isFlat = hView === 'flat';
    const useBleed = isFlat && !!ui.packBleed;
    const outW = useBleed ? d.w + 6 : d.w;
    const outH = isFlat ? (useBleed ? d.h + 6 : d.h) : halfH;
    info.textContent = hView === 'folded-front'
      ? _ts('hcFront', { w: d.w, halfH }, `${d.w}×${halfH}mm Folded Sofubi Header Card — Front Preview`)
      : hView === 'folded-back'
      ? _ts('hcBack', { w: d.w, halfH }, `${d.w}×${halfH}mm Folded Sofubi Header Card — Back Preview (Upright)`)
      : _ts('hcFlat', { outW, outH, bleed: useBleed }, `${outW}×${outH}mm Sofubi Header Card`);
    const hcSvg = renderHeaderCardSVG('hc-', {
      includeGuides: card.showGuides && isFlat,
      viewMode: hView,
      includeBleed: useBleed,
      includeCropMarks: ui.cropMarks,
    });
    const labelTxt = hView === 'folded-front'
      ? _ts('hcFront', { w: d.w, halfH }, `Sofubi Header Card · ${d.w}×${halfH}mm Folded Front`)
      : hView === 'folded-back'
      ? _ts('hcBack', { w: d.w, halfH }, `Sofubi Header Card · ${d.w}×${halfH}mm Folded Back (Upright)`)
      : _ts('hcFlat', { outW, outH, bleed: useBleed }, `Sofubi Header Card · ${outW}×${outH}mm`);
    const borderCls = (card.hcShape || 'rect') === 'rect' || useBleed ? 'border border-brass-hair' : '';
    mount.innerHTML = `<div class="flex flex-col items-center gap-1.5 shrink-0">
      <span class="font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-sumi">${labelTxt}</span>
      <div class="specimen-mount"><div style="${px(460)}aspect-ratio:${outW}/${outH};" class="relative overflow-hidden ${borderCls} ${matteCls}">${wrapProofSplit(hcSvg)}</div></div>
    </div>`;
    bindInteractiveStageFeatures(mount);
    return;
  }

  if (ui.mode === 'ofuda') {
    const useBleed = !!ui.packBleed;
    info.textContent = _ts('ofudaInfo', { bleed: useBleed }, useBleed ? '36×116mm Ofuda Sealing Strip (30×110mm Trim + 3mm Bleed)' : '30×110mm Vertical Paper Ofuda Sealing Strip');
    const ofSvg = renderOfudaStripSVG('of-', { includeGuides: card.showGuides, includeBleed: useBleed, includeCropMarks: ui.cropMarks });
    const aspectCls = useBleed ? 'aspect-[36/116]' : 'aspect-[30/110]';
    const labelTxt = _ts('ofuda', { bleed: useBleed }, useBleed ? 'Ofuda Sealing Strip · 36×116mm (3mm Bleed)' : 'Ofuda Sealing Strip · 30×110mm');
    mount.innerHTML = `<div class="flex flex-col items-center gap-1.5 shrink-0">
      <span class="font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-sumi">${labelTxt}</span>
      <div class="specimen-mount"><div style="${px(165)}" class="${aspectCls} overflow-hidden border border-brass-hair ${matteCls}">${ofSvg}</div></div>
    </div>`;
    return;
  }

  // Front & Back Spread
  info.textContent = _ts('spread', {}, '63×88mm Trading Card Backing — FRONT & BACK SPREAD (3mm Bleed)');
  const fSvg = renderCardFrontSVG('spf-', { includeBleed: true, includeGuides: card.showGuides, includeCropMarks: ui.cropMarks, showSleeve: card.previewSleeve });
  const bSvg = renderCardBackSVG('spb-', { includeBleed: true, includeGuides: card.showGuides, includeCropMarks: ui.cropMarks });
  mount.innerHTML = `
    <div class="flex flex-col items-center gap-1.5 shrink-0">
      <span class="font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-sumi">${escXml(_ts('recto', {}, 'Recto · Front (50×50mm Pocket)'))}</span>
      <div class="specimen-mount holo-3d-scene"><div ${sleeveHoloAttr} style="${px(305)}${cardCornerStyle}" class="relative aspect-[69/94] overflow-hidden border border-brass-hair ${cardCornerCls} ${matteCls} ${cardFrontCls}">${wrapProofSplit(fSvg)}${cardOverHtml}${pocketNoteHtml}</div></div>
    </div>
    <div class="flex flex-col items-center gap-1.5 shrink-0">
      <span class="font-serif text-[11px] font-bold uppercase tracking-[0.12em] text-sumi">${escXml(_ts('verso', {}, 'Verso · Back (Credits + Vector QR)'))}</span>
      <div class="specimen-mount"><div style="${px(305)}${cardCornerStyle}" class="relative aspect-[69/94] overflow-hidden border border-brass-hair ${cardCornerCls} ${matteCls}">${wrapProofSplit(bSvg)}</div></div>
    </div>`;
  bindInteractiveStageFeatures(mount);
}
