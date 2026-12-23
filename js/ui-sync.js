'use strict';

// keeps every slider, swatch, series plate, and head library slot synced with state
function populateSelect(id, items, valKey, labelKey) {
  const el = document.getElementById(id);
  if (!el) return;
  const prev = el.value;
  el.innerHTML = items.map((it) => `<option value="${escXml(it[valKey])}">${escXml(it[labelKey])}</option>`).join('');
  if (prev) el.value = prev;
}

function populateFontDropdowns() {
  const allTitle = [...LOCAL_FONTS, ...TITLE_FONTS];
  const allKanji = [...LOCAL_FONTS, ...KANJI_FONTS];
  const allBadge = [...LOCAL_FONTS, ...BADGE_FONTS];
  populateSelect('sTitleFont', allTitle, 'family', 'family');
  populateSelect('sKanjiFont', allKanji, 'family', 'family');
  populateSelect('sBadgeFont', allBadge, 'family', 'family');
  populateSelect('cHeadFont', allTitle, 'family', 'family');
}

let _dragSeriesIdx = null;
// drag plates to reorder your lineup (standard, gid, marbled, chase, secret rare, etc.)
function renderSeriesStrip() {
  const el = document.getElementById('seriesStrip');
  el.innerHTML = stickers
    .map((item, i) => {
      const active = i === ui.activeIdx;
      const cls = active
        ? 'bg-sumi text-washi-sheet font-semibold border-sumi'
        : 'bg-washi-sheet text-sumi-soft hover:border-sumi border-brass-rule';
      return `<button draggable="true" data-sidx="${i}" title="Click to edit · Drag to reorder" class="shrink-0 px-2 py-1 rounded-[2px] border text-[11px] flex items-center gap-1.5 transition cursor-pointer ${cls}">
        <span class="w-2.5 h-2.5 rounded-[1px] border border-sumi/40" style="background:${item.col1}"></span>
        <span class="font-mono text-[10px]">${escXml(item.badgeNum || i + 1)}</span>
        <span>· ${escXml(item.titleText)}</span>
      </button>`;
    })
    .join('');
  el.querySelectorAll('button[data-sidx]').forEach((b) => {
    const idx = parseInt(b.dataset.sidx, 10);
    b.addEventListener('click', () => {
      ui.activeIdx = idx;
      syncAllControls();
      loadActiveFonts().then(renderStage);
    });
    b.addEventListener('dragstart', (e) => {
      _dragSeriesIdx = idx;
      b.classList.add('series-plate-dragging');
      e.dataTransfer.effectAllowed = 'move';
    });
    b.addEventListener('dragend', () => {
      _dragSeriesIdx = null;
      el.querySelectorAll('button[data-sidx]').forEach((n) => n.classList.remove('series-plate-dragging', 'series-plate-over'));
    });
    b.addEventListener('dragover', (e) => {
      if (_dragSeriesIdx === null || _dragSeriesIdx === idx) return;
      e.preventDefault();
      b.classList.add('series-plate-over');
    });
    b.addEventListener('dragleave', () => b.classList.remove('series-plate-over'));
    b.addEventListener('drop', (e) => {
      e.preventDefault();
      b.classList.remove('series-plate-over');
      if (_dragSeriesIdx === null || _dragSeriesIdx === idx) return;
      const [moved] = stickers.splice(_dragSeriesIdx, 1);
      stickers.splice(idx, 0, moved);
      ui.activeIdx = idx;
      _dragSeriesIdx = null;
      commitHistoryNow();
      syncAllControls();
      renderStage();
      toast('Reordered series plates');
    });
  });
}

function renderHeadLibraryGrid() {
  const statsEl = document.getElementById('headAssetStats');
  if (statsEl && typeof getArtAssetsStats === 'function') {
    statsEl.textContent = getArtAssetsStats().label;
  }
  const el = document.getElementById('headLibraryGrid');
  if (!el) return;
  const activeSticker = stickers[ui.activeIdx];
  el.innerHTML = headLibrary
    .map((slot, i) => {
      const thumb = getSlotThumbUrl(slot);
      const isSelected = activeSticker && activeSticker.artLibraryId === slot.id && hasStickerArt(activeSticker);
      const ring = isSelected ? 'border-2 border-oxblood' : 'border border-brass-rule hover:border-sumi';
      const delBtn = headLibrary.length > 1
        ? `<button type="button" data-hdel="${i}" title="Remove ${escXml(slot.label)} slot" class="opacity-0 group-hover:opacity-100 absolute -top-1 -left-1 w-4 h-4 rounded-[1px] bg-oxblood border border-washi-sheet text-[9px] text-washi-sheet flex items-center justify-center transition">×</button>`
        : '';
      if (thumb) {
        return `<div class="relative group">
          <button type="button" data-hslot="${i}" title="Click to put ${escXml(slot.label)} on this card" class="w-full aspect-square rounded-[2px] ${ring} stage-checker overflow-hidden p-0.5 flex items-center justify-center transition">
            <img src="${thumb}" alt="${escXml(slot.label)}" class="w-full h-full object-contain" />
          </button>
          ${delBtn}
          <button type="button" data-hreplace="${i}" title="Replace image in ${escXml(slot.label)} slot" class="opacity-0 group-hover:opacity-100 absolute -top-1 -right-1 w-4 h-4 rounded-[1px] bg-sumi border border-brass text-[9px] text-washi-sheet flex items-center justify-center transition">↻</button>
          <button type="button" data-hrename="${i}" title="Click to rename slot" class="block w-full font-mono text-[9px] text-center truncate mt-0.5 hover:underline ${isSelected ? 'text-oxblood font-semibold' : 'text-sumi-muted'}">${escXml(slot.label)}</button>
        </div>`;
      }
      return `<div class="relative group">
        <button type="button" data-hslot="${i}" title="Click to load ${escXml(slot.label)} head" class="w-full aspect-square rounded-[2px] border border-dashed border-brass-dark hover:border-oxblood bg-washi-sheet flex flex-col items-center justify-center gap-0.5 transition">
          <span class="w-2.5 h-2.5 rounded-[1px] border border-sumi/30" style="background:${slot.swatch}"></span>
          <span class="font-mono text-[9px] font-semibold text-sumi">${escXml(typeof tUi === 'function' ? tUi('+Add') : '+Add')}</span>
        </button>
        ${delBtn}
        <button type="button" data-hrename="${i}" title="Click to rename slot" class="block w-full font-mono text-[9px] text-center truncate mt-0.5 hover:underline text-sumi-faint">${escXml(slot.label)}</button>
      </div>`;
    })
    .join('');

  el.querySelectorAll('button[data-hslot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.hslot, 10);
      const slot = headLibrary[idx];
      if (slot && getSlotThumbUrl(slot)) {
        assignLibraryHeadToCard(idx);
      } else {
        pendingSlotUploadIdx = idx;
        document.getElementById('inpSlotArt').click();
      }
    });
  });

  el.querySelectorAll('button[data-hreplace]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      pendingSlotUploadIdx = parseInt(btn.dataset.hreplace, 10);
      document.getElementById('inpSlotArt').click();
    });
  });

  el.querySelectorAll('button[data-hdel]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (headLibrary.length <= 1) return toast('Keep at least 1 head slot');
      const idx = parseInt(btn.dataset.hdel, 10);
      const removed = headLibrary.splice(idx, 1)[0];
      commitHistoryNow();
      renderHeadLibraryGrid();
      persistStudioState();
      toast(`Removed "${removed.label}" slot`);
    });
  });

  el.querySelectorAll('button[data-hrename]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.hrename, 10);
      const slot = headLibrary[idx];
      if (!slot) return;
      const next = prompt('Rename head slot:', slot.label);
      if (next && next.trim()) {
        slot.label = next.trim().slice(0, 20);
        renderHeadLibraryGrid();
        persistStudioState();
      }
    });
  });
}

async function assignLibraryHeadToCard(slotIdx) {
  const slot = headLibrary[slotIdx];
  if (!slot || !getSlotThumbUrl(slot)) return;
  const s = stickers[ui.activeIdx];
  s.artLibraryId = slot.id;
  s.artRawAssetId = slot.rawAssetId || slot.cleanAssetId || null;
  s.artEditedAssetId = slot.editedAssetId || null;
  s.artBgMode = slot.bgMode || 'none';
  s.artBgColor = slot.bgColor || '#ffffff';
  s.artBgTol = typeof slot.bgTol === 'number' ? slot.bgTol : 42;
  s.artRemoveIslands = true;
  s.artAutoTrim = true;
  await processHeadArt(s);
  commitHistoryNow();
  syncAllControls();
  renderStage();
  persistStudioState();
  toast(`Applied ${slot.label} head to ${s.titleText} ${s.badgeNum}`);
}

function renderCreditsEditor() {
  const el = document.getElementById('creditsList');
  el.innerHTML = card.credits
    .map(
      (row, i) => `
    <div class="flex items-center gap-1">
      <input data-cfield="label" data-cidx="${i}" type="text" value="${escXml(row.label)}" class="w-[38%] bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1 font-mono text-[11px] font-semibold text-oxblood" />
      <input data-cfield="value" data-cidx="${i}" type="text" value="${escXml(row.value)}" class="flex-1 min-w-0 bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1 text-[11px] text-sumi" />
      <button type="button" data-cmove="${i}:-1" ${i === 0 ? 'disabled' : ''} class="ink-btn px-1 py-1 text-[9.5px] font-mono text-sumi disabled:opacity-30" title="Move row up">↑</button>
      <button type="button" data-cmove="${i}:1" ${i === card.credits.length - 1 ? 'disabled' : ''} class="ink-btn px-1 py-1 text-[9.5px] font-mono text-sumi disabled:opacity-30" title="Move row down">↓</button>
      <button type="button" data-cdel="${i}" class="ink-btn px-1.5 py-1 text-oxblood hover:bg-oxblood-wash text-[10px] font-bold" title="Delete row">×</button>
    </div>`
    )
    .join('');
  el.querySelectorAll('input[data-cfield]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const i = parseInt(inp.dataset.cidx, 10);
      card.credits[i][inp.dataset.cfield] = inp.value;
      if (typeof userEditedFields !== 'undefined') userEditedFields.add('credits');
      renderStage();
      scheduleHistoryCommit();
    });
  });
  el.querySelectorAll('button[data-cmove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [idxStr, dirStr] = btn.dataset.cmove.split(':');
      const idx = parseInt(idxStr, 10);
      const next = idx + parseInt(dirStr, 10);
      if (next < 0 || next >= card.credits.length) return;
      const tmp = card.credits[idx];
      card.credits[idx] = card.credits[next];
      card.credits[next] = tmp;
      renderCreditsEditor();
      renderStage();
      commitHistoryNow();
    });
  });
  el.querySelectorAll('button[data-cdel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      card.credits.splice(parseInt(btn.dataset.cdel, 10), 1);
      renderCreditsEditor();
      renderStage();
      commitHistoryNow();
    });
  });
}

async function loadActiveFonts() {
  const s = stickers[ui.activeIdx];
  await Promise.all([
    ensureFontLoaded(findFont(s.titleFont, TITLE_FONTS), s.titleText),
    ensureFontLoaded(findFont(s.kanjiFont, KANJI_FONTS), `${s.kanjiText || ''}${s.tategakiText || ''}${card.rakkanText || ''}`),
    ensureFontLoaded(findFont(s.badgeFont, BADGE_FONTS), `${s.badgePrefix}${s.badgeNum}${s.plateText}`),
    ensureFontLoaded(findFont(card.headFont, TITLE_FONTS), `${card.brandLeft}${card.brandRight}`),
    ensureFontLoaded(findFont('Montserrat', BADGE_FONTS), 'TOYSTUDIO01'),
  ]);
}

function renderStylePresetSelect() {
  const sel = document.getElementById('sStylePresetSelect');
  if (!sel) return;
  const prev = sel.value;
  if (!stylePresets.length) {
    const noLbl = typeof tUi === 'function' ? tUi('No saved presets yet') : 'No saved presets yet';
    sel.innerHTML = `<option value="">${escXml(noLbl)}</option>`;
    return;
  }
  sel.innerHTML = stylePresets.map((p, i) => `<option value="${i}">${escXml(p.name)}</option>`).join('');
  if (prev !== '' && Number(prev) < stylePresets.length) sel.value = prev;
}

function syncAllControls() {
  const s = stickers[ui.activeIdx];
  renderSeriesStrip();
  renderHeadLibraryGrid();
  renderStylePresetSelect();

  // Card controls
  document.getElementById('cPalettePreset').value = card.palettePreset;
  document.getElementById('cBaseBg').value = card.baseBg;
  document.getElementById('cGold').value = card.gold;
  document.getElementById('cAccent').value = card.accent;
  document.getElementById('cPatInk').value = card.patInk;
  document.getElementById('cTextCol').value = card.textCol;
  document.getElementById('cPattern').value = card.pattern;
  document.getElementById('cPatOp').value = card.patOp;
  document.getElementById('vCPatOp').textContent = card.patOp + '%';
  document.getElementById('cPatScale').value = card.patScale;
  document.getElementById('vCPatScale').textContent = card.patScale.toFixed(1) + '×';
  document.getElementById('cPatMarginOnly').checked = card.patMarginOnly;
  document.getElementById('cFrameStyle').value = card.frameStyle;
  document.getElementById('cOverlay').value = card.overlay;
  document.getElementById('cOvOp').value = card.ovOp;
  document.getElementById('vCOvOp').textContent = card.ovOp + '%';
  const crVal = Number(card.cornerRadius ?? 2.5);
  const crEl = document.getElementById('cCornerRadius');
  if (crEl) crEl.value = crVal;
  const vCrEl = document.getElementById('vCCornerRadius');
  if (vCrEl) vCrEl.textContent = crVal.toFixed(1) + 'mm';
  const boxGTex = document.getElementById('boxGroundTexOp');
  if (boxGTex) boxGTex.classList.toggle('hidden', !card.groundTexAssetId);
  const gTexOp = document.getElementById('cGroundTexOp');
  if (gTexOp) gTexOp.value = card.groundTexOp ?? 28;
  const vGTexOp = document.getElementById('vCGroundTexOp');
  if (vGTexOp) vGTexOp.textContent = `${card.groundTexOp ?? 28}%`;
  document.getElementById('cGuides').checked = card.showGuides;
  const gStEl = document.getElementById('cGroundStyle');
  if (gStEl) gStEl.value = card.groundStyle || 'solid';
  const ghEl = document.getElementById('cGroundHalftone');
  if (ghEl) ghEl.checked = !!card.groundHalftone;
  const wgEl = document.getElementById('cWashiGrain');
  if (wgEl) wgEl.checked = !!card.washiGrain;
  const woEl = document.getElementById('cWoodblockOffset');
  if (woEl) woEl.checked = !!card.woodblockOffset;

  document.getElementById('cHeaderMode').value = card.headerMode;
  document.getElementById('boxCHeadText').classList.toggle('hidden', card.headerMode === 'logos');
  document.getElementById('boxCHeadLogos').classList.toggle('hidden', card.headerMode !== 'logos');
  document.getElementById('boxCCollab').classList.toggle('hidden', card.headerMode !== 'collab');
  document.getElementById('boxCHeadEmblem').classList.toggle('hidden', card.headerMode !== 'brand');
  document.getElementById('cBrandLeft').value = card.brandLeft;
  document.getElementById('cBrandRight').value = card.brandRight;
  document.getElementById('cCollabXCol').value = card.collabXCol;
  document.getElementById('cHeadEmblem').value = card.headEmblem;
  document.getElementById('cHeadFont').value = card.headFont;
  document.getElementById('cHeadSize').value = card.headSize;
  document.getElementById('vCHeadSize').textContent = card.headSize.toFixed(2) + '×';
  document.getElementById('cLogoLScale').value = card.logoLeftScale;
  document.getElementById('vLogoL').textContent = card.logoLeftScale.toFixed(2) + '×';
  document.getElementById('cLogoRScale').value = card.logoRightScale;
  document.getElementById('vLogoR').textContent = card.logoRightScale.toFixed(2) + '×';

  document.getElementById('cPreviewSleeve').checked = card.previewSleeve;
  document.getElementById('cSleeveHolo').checked = card.sleeveHolo;
  document.getElementById('cEggEmblem').value = card.eggEmblem;
  const boxCEgg = document.getElementById('boxCustomEgg');
  if (boxCEgg) boxCEgg.classList.toggle('hidden', card.eggEmblem !== 'custom-egg');
  document.getElementById('cEggCaption').value = card.eggCaption;
  document.getElementById('cEggOp').value = card.eggOp;
  document.getElementById('vCEggOp').textContent = card.eggOp + '%';

  document.getElementById('cMirrorHeader').checked = card.mirrorHeader;
  document.getElementById('boxCustomBackHead').classList.toggle('hidden', card.mirrorHeader);
  document.getElementById('cBackEmblem').value = card.backEmblem;
  document.getElementById('cBackTitle').value = card.backTitle;
  document.getElementById('cCredSize').value = card.credSize;
  document.getElementById('vCCredSize').textContent = card.credSize.toFixed(1) + 'mm';
  document.getElementById('cCredTrack').value = card.credTrack;
  document.getElementById('vCCredTrack').textContent = card.credTrack.toFixed(2) + 'mm';
  document.getElementById('cShowQr').checked = card.showQr;
  document.getElementById('cQrUrl').value = card.qrUrl;
  document.getElementById('cQrCaption').value = card.qrCaption;
  document.getElementById('cQrSize').value = card.qrSize;
  document.getElementById('vCQrSize').textContent = card.qrSize + 'mm';
  document.getElementById('cQrPad').value = card.qrPad;
  document.getElementById('vCQrPad').textContent = card.qrPad.toFixed(1) + 'mm';
  document.getElementById('cQrEcc').value = card.qrEcc;
  const qrStyleEl = document.getElementById('cQrStyle');
  if (qrStyleEl) qrStyleEl.value = card.qrStyle || (card.qrRounded ? 'rounded' : 'classic');
  const qrCenterEl = document.getElementById('cQrCenterIcon');
  if (qrCenterEl) qrCenterEl.value = card.qrCenterIcon || 'kaiju';
  document.getElementById('cQrWhiteBox').checked = card.qrWhiteBox;
  const matteEl = document.getElementById('cMatteProof');
  if (matteEl) matteEl.checked = ui.matteProof;
  const qFgEl = document.getElementById('cQrFgCol');
  if (qFgEl) qFgEl.value = card.qrFgCol || '#0c0d10';
  const qBgEl = document.getElementById('cQrBgCol');
  if (qBgEl) qBgEl.value = card.qrBgCol || '#ffffff';
  const infoMode = card.backInfoMode || 'lore';
  const imEl = document.getElementById('cBackInfoMode');
  if (imEl) imEl.value = infoMode;
  const loreEl = document.getElementById('cBackLore');
  if (loreEl) {
    loreEl.value = card.backLore || '';
    loreEl.classList.toggle('hidden', infoMode === 'stats');
  }
  const statsBox = document.getElementById('boxCardStats');
  if (statsBox) statsBox.classList.toggle('hidden', infoMode !== 'stats');
  const setS = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  setS('cStatHeight', card.statHeight || '45m');
  setS('cStatWeight', card.statWeight || '22,000t');
  setS('cStatOrigin', card.statOrigin || 'TOKYO BAY');
  setS('cStatPower', card.statPower ?? 85);
  setS('cStatDefense', card.statDefense ?? 70);
  setS('cStatSpeed', card.statSpeed ?? 60);
  const vPwr = document.getElementById('vCStatPwr'); if (vPwr) vPwr.textContent = card.statPower ?? 85;
  const vDef = document.getElementById('vCStatDef'); if (vDef) vDef.textContent = card.statDefense ?? 70;
  const vSpd = document.getElementById('vCStatSpd'); if (vSpd) vSpd.textContent = card.statSpeed ?? 60;
  const edBoxEl = document.getElementById('cShowEditionBox');
  if (edBoxEl) edBoxEl.checked = !!card.showEditionBox;
  const edTotEl = document.getElementById('cEditionTotal');
  if (edTotEl) edTotEl.value = card.editionTotal || '50';
  const rkEl = document.getElementById('cShowRakkan');
  if (rkEl) rkEl.checked = !!card.showRakkan;
  const rkTxt = document.getElementById('cRakkanText');
  if (rkTxt) rkTxt.value = card.rakkanText || '首';
  const kenEl = document.getElementById('cShowKenStamp');
  if (kenEl) kenEl.checked = !!card.showKenStamp;
  const bcEl = document.getElementById('cShowBarcode');
  if (bcEl) bcEl.checked = !!card.showBarcode;
  const bcFmt = document.getElementById('cBarcodeFormat');
  if (bcFmt) bcFmt.value = card.barcodeFormat || 'CODE128';
  const bcVal = document.getElementById('cBarcodeVal');
  if (bcVal) bcVal.value = card.barcodeVal || '4589000100014';
  const bcPr = document.getElementById('cBarcodePrice');
  if (bcPr) bcPr.value = card.barcodePrice || '';
  document.getElementById('cFooterText').value = card.footerText;
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
  setVal('hcSize', card.hcSize || '100x80');
  const boxHcCust = document.getElementById('boxHcCustomSize');
  if (boxHcCust) boxHcCust.classList.toggle('hidden', card.hcSize !== 'custom');
  setVal('hcCustomW', card.hcCustomW || 120);
  setVal('hcCustomH', card.hcCustomH || 90);
  setVal('hcBackTheme', card.hcBackTheme || 'match');
  setVal('hcBagFinish', card.hcBagFinish || 'clear');
  setVal('hcStapleCount', String(card.hcStapleCount || 2));
  setVal('hcFrontLayout', card.hcFrontLayout || 'left-art');
  setVal('hcBackLayout', card.hcBackLayout || 'caution');
  setVal('hcHoleType', card.hcHoleType || 'none');
  setVal('hcShape', card.hcShape || 'rect');
  setVal('hcTitleWarp', card.hcTitleWarp || 'none');
  const hcRisoEl = document.getElementById('hcRisoMode');
  if (hcRisoEl) hcRisoEl.checked = !!card.hcRisoMode;
  const hcAgedEl = document.getElementById('hcAgedCard');
  if (hcAgedEl) hcAgedEl.checked = !!card.hcAgedCard;
  setVal('hcStampMode', card.hcStampMode || 'none');
  setVal('hcStampTop', card.hcStampTop || 'LIMITED EDITION');
  setVal('hcStampBottom', card.hcStampBottom || 'SOFT VINYL TOY');
  setVal('hcStampCenter', card.hcStampCenter || '限定');
  const boxStamp = document.getElementById('boxHcStampFields');
  if (boxStamp) boxStamp.classList.toggle('hidden', (card.hcStampMode || 'none') === 'none');
  setVal('hcColorway', card.hcColorway || '');
  setVal('hcMaterial', card.hcMaterial || '');
  setVal('hcCopyright', card.hcCopyright || '');
  setVal('hcAgeNote', card.hcAgeNote || '');
  setVal('hcCautionBody', card.hcCautionBody || '');
  const hcQrEl = document.getElementById('hcShowBackQr');
  if (hcQrEl) hcQrEl.checked = !!card.hcShowBackQr;
  const boxCaution = document.getElementById('boxHcCautionFields');
  if (boxCaution) boxCaution.classList.toggle('hidden', (card.hcBackLayout || 'caution') !== 'caution' && card.hcBackLayout !== 'retail');
  const hView = ui.headerView || (ui.headerFolded ? 'folded-front' : 'flat');
  const onHcCls = 'py-1 px-1 rounded-[1px] text-[9.5px] font-semibold bg-sumi text-washi-sheet transition';
  const offHcCls = 'py-1 px-1 rounded-[1px] text-[9.5px] font-medium text-sumi-muted hover:text-sumi transition';
  const bFlat = document.getElementById('btnHcViewFlat');
  const bFront = document.getElementById('btnHcViewFront');
  const bBack = document.getElementById('btnHcViewBack');
  const b3d = document.getElementById('btnHcView3d');
  if (bFlat) bFlat.className = hView === 'flat' ? onHcCls : offHcCls;
  if (bFront) bFront.className = hView === 'folded-front' ? onHcCls : offHcCls;
  if (bBack) bBack.className = hView === 'folded-back' ? onHcCls : offHcCls;
  if (b3d) b3d.className = hView === 'flip-3d' ? onHcCls : 'py-1 px-1 rounded-[1px] text-[9.5px] font-semibold text-oxblood hover:text-sumi transition';
  renderCreditsEditor();

  // Sticker controls
  document.getElementById('sBorderStyle').value = s.borderStyle;
  const dcShapeEl = document.getElementById('sDieCutShape');
  if (dcShapeEl) dcShapeEl.value = s.dieCutShape || 'square';
  const bfEl = document.getElementById('sBorderFill');
  if (bfEl) bfEl.value = s.borderFill || 'solid';
  const csEl = document.getElementById('sCornerStyle');
  if (csEl) csEl.value = s.cornerStyle || 'match';
  const subEl = document.getElementById('sSubTitleText');
  if (subEl) subEl.value = s.subTitleText || '';
  const starburstEl = document.getElementById('sStarburstMode');
  if (starburstEl) starburstEl.value = s.starburstMode || 'none';
  const boxSb = document.getElementById('boxStarburstOpts');
  if (boxSb) boxSb.classList.toggle('hidden', (s.starburstMode || 'none') === 'none');
  const sbCol = document.getElementById('sStarburstCol');
  if (sbCol) sbCol.value = s.starburstCol || '#ffffff';
  const sbOp = document.getElementById('sStarburstOp');
  if (sbOp) sbOp.value = s.starburstOp ?? 22;
  const vSbOp = document.getElementById('vStarburstOp');
  if (vSbOp) vSbOp.textContent = `${s.starburstOp ?? 22}%`;
  document.getElementById('btnLayoutRails').className =
    s.layoutMode === 'rails'
      ? 'py-1 px-2 rounded-[1px] text-[11px] font-semibold bg-sumi text-washi-sheet transition'
      : 'py-1 px-2 rounded-[1px] text-[11px] font-medium text-sumi-muted hover:text-sumi transition';
  document.getElementById('btnLayoutBand').className =
    s.layoutMode === 'band'
      ? 'py-1 px-2 rounded-[1px] text-[11px] font-semibold bg-sumi text-washi-sheet transition'
      : 'py-1 px-2 rounded-[1px] text-[11px] font-medium text-sumi-muted hover:text-sumi transition';
  document.getElementById('sBorderW').value = s.borderW;
  document.getElementById('vBorderW').textContent = s.borderW.toFixed(2) + '×';
  document.getElementById('sCornerScale').value = s.cornerScale;
  document.getElementById('vCornerScale').textContent = s.cornerScale.toFixed(2) + '×';
  document.getElementById('sPatternDens').value = s.patternDens;
  document.getElementById('vPatternDens').textContent = s.patternDens.toFixed(2) + '×';
  document.getElementById('sKeyline').value = s.keyline;
  document.getElementById('vKeyline').textContent = s.keyline.toFixed(1);
  document.getElementById('sCornerInlay').checked = s.cornerInlay;
  document.getElementById('sCornerInlayCol').value = s.cornerInlayCol;
  const rbEl = document.getElementById('sRoughBorder');
  if (rbEl) rbEl.checked = !!s.roughBorder;

  document.getElementById('sTitleText').value = s.titleText;
  document.getElementById('sTitleFont').value = s.titleFont;
  document.getElementById('sArch').value = s.arch;
  document.getElementById('vArch').textContent = s.arch;
  document.getElementById('sTitleSize').value = s.titleSize;
  document.getElementById('vTitleSize').textContent = s.titleSize;
  document.getElementById('sTitleTrack').value = s.titleTrack;
  document.getElementById('vTitleTrack').textContent = s.titleTrack;
  document.getElementById('sTitleY').value = s.titleY;
  document.getElementById('vTitleY').textContent = s.titleY;
  document.getElementById('sExtrude').value = s.extrude;
  document.getElementById('vExtrude').textContent = s.extrude;
  document.getElementById('sOutline').value = s.outline;
  document.getElementById('vOutline').textContent = s.outline;
  const thEl = document.getElementById('sTitleHalftone');
  if (thEl) thEl.checked = !!s.titleHalftone;
  const tjEl = document.getElementById('sTitleJitter');
  if (tjEl) tjEl.checked = !!s.titleJitter;
  const ibEl = document.getElementById('sInkBleed');
  if (ibEl) ibEl.checked = !!s.inkBleed;
  const dcEl = document.getElementById('sDieCutCorners');
  if (dcEl) dcEl.checked = !!s.dieCutCorners;

  document.getElementById('sCrestMode').value = s.crestMode;
  document.getElementById('boxKanji').classList.toggle('hidden', s.crestMode !== 'kanji');
  document.getElementById('boxKamon').classList.toggle('hidden', s.crestMode !== 'kamon');
  const boxCCrest = document.getElementById('boxCustomCrest');
  if (boxCCrest) boxCCrest.classList.toggle('hidden', s.crestMode !== 'custom');
  document.getElementById('sKanjiText').value = s.kanjiText;
  document.getElementById('sKanjiFont').value = s.kanjiFont;
  document.getElementById('sKanjiThick').value = s.kanjiThick;
  document.getElementById('vKanjiThick').textContent = s.kanjiThick.toFixed(1);
  document.getElementById('sKamonType').value = s.kamonType;
  document.getElementById('sCrestShape').value = s.crestShape;

  document.getElementById('sBadgePrefix').value = s.badgePrefix;
  document.getElementById('sBadgeNum').value = s.badgeNum;
  document.getElementById('sBadgeFont').value = s.badgeFont;
  document.getElementById('sShowPlate').checked = s.showPlate;
  document.getElementById('sPlateText').value = s.plateText;
  const tatSideEl = document.getElementById('sTategakiSide');
  if (tatSideEl) tatSideEl.value = s.tategakiSide || 'none';
  const tatTxtEl = document.getElementById('sTategakiText');
  if (tatTxtEl) tatTxtEl.value = s.tategakiText || '';
  const tatCnt = document.getElementById('vTategakiCount');
  if (tatCnt) tatCnt.textContent = `(${Array.from((s.tategakiText || '').trim()).length}/8)`;

  document.getElementById('sTitleFill').value = s.titleFill;
  document.getElementById('sCol1').value = s.col1;
  document.getElementById('sCol2').value = s.col2;
  document.getElementById('sGold').value = s.gold;
  document.getElementById('sAccent').value = s.accent;
  document.getElementById('sShadow').value = s.shadow;

  const hasArt = hasStickerArt(s);
  document.getElementById('btnClearArt').classList.toggle('hidden', !hasArt);
  document.getElementById('artControls').classList.toggle('hidden', !hasArt);
  const bgMode = s.artBgMode || 'none';
  document.getElementById('sArtBgMode').value = bgMode;
  document.getElementById('sArtBgColor').value = s.artBgColor || '#ffffff';
  document.getElementById('sArtBgColor').classList.toggle('hidden', bgMode !== 'custom');
  document.getElementById('boxBgOpts').classList.toggle('hidden', bgMode === 'none');
  document.getElementById('sArtBgTol').value = s.artBgTol ?? 42;
  document.getElementById('vArtBgTol').textContent = s.artBgTol ?? 42;
  document.getElementById('sArtDefringe').checked = s.artDefringe !== false;
  document.getElementById('sArtRemoveIslands').checked = s.artRemoveIslands !== false;
  document.getElementById('sArtAutoTrim').checked = s.artAutoTrim !== false;
  document.getElementById('sArtVib').value = s.artVibrance ?? 100;
  document.getElementById('vArtVib').textContent = (s.artVibrance ?? 100) + '%';
  document.getElementById('sArtCon').value = s.artContrast ?? 100;
  document.getElementById('vArtCon').textContent = (s.artContrast ?? 100) + '%';
  document.getElementById('sArtOutW').value = s.artOutlineW ?? 0;
  document.getElementById('vArtOutW').textContent = (s.artOutlineW ?? 0) + 'px';
  document.getElementById('sArtOutCol').value = s.artOutlineCol || '#ffffff';
  const vinylEl = document.getElementById('sArtVinylFilter');
  if (vinylEl) vinylEl.value = s.artVinylFilter || 'none';
  const hueVal = Number(s.artHue) || 0;
  const hueEl = document.getElementById('sArtHue');
  const vHueEl = document.getElementById('vArtHue');
  if (hueEl) hueEl.value = hueVal;
  if (vHueEl) vHueEl.textContent = hueVal + '°';
  const tempVal = Number(s.artTemp) || 0;
  const tempEl = document.getElementById('sArtTemp');
  const vTempEl = document.getElementById('vArtTemp');
  if (tempEl) tempEl.value = tempVal;
  if (vTempEl) vTempEl.textContent = (tempVal > 0 ? '+' : '') + tempVal;
  const smOutEl = document.getElementById('sArtOutlineSmooth');
  if (smOutEl) smOutEl.checked = s.artOutlineSmooth !== false;
  const shEl = document.getElementById('sArtShadow');
  const vShEl = document.getElementById('vArtShadow');
  if (shEl) shEl.value = s.artShadow ?? 0;
  if (vShEl) vShEl.textContent = (s.artShadow ?? 0) + 'px';
  document.getElementById('sArtScale').value = s.artScale;
  document.getElementById('vArtScale').textContent = s.artScale + '%';
  document.getElementById('sArtX').value = s.artX;
  document.getElementById('vArtX').textContent = s.artX;
  document.getElementById('sArtY').value = s.artY;
  document.getElementById('vArtY').textContent = s.artY;
  document.getElementById('sArtRot').value = s.artRot;
  document.getElementById('vArtRot').textContent = s.artRot + '°';

  document.getElementById('sCenterFillMode').value = s.centerFillMode || 'none';
  document.getElementById('boxCenterFillOpts').classList.toggle('hidden', (s.centerFillMode || 'none') === 'none');
  document.getElementById('boxCenterFillOp').classList.toggle('hidden', s.centerFillMode !== 'wash');
  document.getElementById('sCenterFillCol').value = s.centerFillCol || '#111114';
  document.getElementById('sCenterFillOp').value = s.centerFillOp ?? 35;
  document.getElementById('vCenterFillOp').textContent = (s.centerFillOp ?? 35) + '%';
  document.getElementById('sGuides').checked = ui.stickerGuides;
  document.getElementById('chkExportTransparent').checked = ui.exportTransparent;
  document.getElementById('chkExportArt').checked = ui.exportArt;
  const embS = document.getElementById('chkEmbedFontsSticker');
  const embC = document.getElementById('chkEmbedFontsCard');
  if (embS) embS.checked = ui.embedFonts;
  if (embC) embC.checked = ui.embedFonts;
  const outS = document.getElementById('chkOutlineTextSticker');
  const outC = document.getElementById('chkOutlineTextCard');
  if (outS) outS.checked = ui.outlineText;
  if (outC) outC.checked = ui.outlineText;
  const ccS = document.getElementById('chkCutContourSticker');
  const ccC = document.getElementById('chkCutContourCard');
  if (ccS) ccS.checked = ui.cutContour;
  if (ccC) ccC.checked = ui.cutContour;
  const cropEl = document.getElementById('chkCardCropMarks');
  if (cropEl) cropEl.checked = ui.cropMarks;
  const chokeEl = document.getElementById('sChokeMm');
  const vChoke = document.getElementById('vChokeMm');
  if (chokeEl) chokeEl.value = ui.chokeMm;
  if (vChoke) vChoke.textContent = ui.chokeMm.toFixed(2) + 'mm';
  const pwEl = document.getElementById('chkPreviewWhiteMask');
  if (pwEl) pwEl.checked = ui.previewWhiteMask;
  const wm = ui.whiteMaskLayers || { art: true, title: true, crestBadge: true, border: true };
  const wmArt = document.getElementById('chkWmArt');
  const wmTitle = document.getElementById('chkWmTitle');
  const wmCB = document.getElementById('chkWmCrestBadge');
  const wmBord = document.getElementById('chkWmBorder');
  if (wmArt) wmArt.checked = wm.art !== false;
  if (wmTitle) wmTitle.checked = wm.title !== false;
  if (wmCB) wmCB.checked = wm.crestBadge !== false;
  if (wmBord) wmBord.checked = wm.border !== false;
  const kp1 = document.getElementById('chkKitPerCard1');
  const kp2 = document.getElementById('chkKitPerCard2');
  if (kp1) kp1.checked = ui.kitPerCardBacking;
  if (kp2) kp2.checked = ui.kitPerCardBacking;
  const flipBtn = document.getElementById('btnFlipHeadX');
  if (flipBtn) {
    flipBtn.className = s.artFlipX
      ? 'px-1.5 py-0.5 rounded-[2px] text-[9.5px] font-mono font-semibold bg-sumi text-washi-sheet border border-sumi'
      : 'ink-btn px-1.5 py-0.5 text-[9.5px] font-mono font-semibold text-sumi';
  }

  // Sync Foil stock sub-selector, Micro-Texture, 3D Tilt & Auto-Shimmer button
  const holoSel = document.getElementById('sHoloStyle');
  const holoTex = document.getElementById('sHoloTexture');
  const holo3dBtn = document.getElementById('btnHolo3d');
  const shimBtn = document.getElementById('btnAutoShimmer');
  const isFoil = (s.backdrop || 'transparent') === 'holo';
  if (holoSel) {
    holoSel.value = s.holoStyle || 'prism';
    holoSel.classList.toggle('hidden', !isFoil);
  }
  if (holoTex) {
    holoTex.value = s.holoTexture || 'diamond';
    holoTex.classList.toggle('hidden', !isFoil);
  }
  if (holo3dBtn) {
    holo3dBtn.className = (ui.holo3dTilt
      ? 'px-2 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold transition bg-sumi text-washi-sheet border border-sumi'
      : 'px-2 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold transition bg-washi-sheet text-sumi-soft hover:border-sumi border border-brass-rule') +
      (!isFoil ? ' hidden' : '');
  }
  if (shimBtn) {
    shimBtn.classList.toggle('hidden', !isFoil && !(ui.mode === 'kit' && card.previewSleeve && card.sleeveHolo));
    shimBtn.className = (ui.autoShimmer
      ? 'px-2 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold transition bg-oxblood text-washi-sheet border border-oxblood'
      : 'px-2 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold transition bg-washi-sheet text-sumi-soft hover:border-sumi border border-brass-rule') +
      (!isFoil && !(ui.mode === 'kit' && card.previewSleeve && card.sleeveHolo) ? ' hidden' : '');
  }

  // Sync always-visible Sticker Preview Backdrop buttons
  document.querySelectorAll('.bg-pill').forEach((b) => {
    const active = b.dataset.bg === (s.backdrop || 'transparent');
    b.className = active
      ? 'bg-pill px-2 py-0.5 rounded-[2px] text-[10.5px] font-semibold transition bg-sumi text-washi-sheet border border-sumi'
      : 'bg-pill px-2 py-0.5 rounded-[2px] text-[10.5px] font-medium transition bg-washi-sheet text-sumi-soft hover:border-sumi border border-brass-rule';
  });

  const loadedCount = stickers.filter((item) => hasStickerArt(item)).length;
  const headStatus = document.getElementById('stageHeadStatus');
  if (headStatus) {
    headStatus.textContent = typeof tStageCount === 'function' ? tStageCount(loadedCount, stickers.length) : `${loadedCount} / ${stickers.length} heads`;
  }
  const deskSel = document.getElementById('selDeskSurface');
  if (deskSel) deskSel.value = ui.deskSurface || 'washi';
  const mainDesk = document.querySelector('main.workbench-desk');
  if (mainDesk) {
    mainDesk.classList.toggle('desk-yakisugi', ui.deskSurface === 'yakisugi');
    mainDesk.classList.toggle('desk-hinoki', ui.deskSurface === 'hinoki');
  }
  const rTop = document.getElementById('stageRulerTop');
  const rLeft = document.getElementById('stageRulerLeft');
  if (rTop) rTop.classList.toggle('hidden', !ui.showRulers);
  if (rLeft) rLeft.classList.toggle('hidden', !ui.showRulers);
  const pbEl = document.getElementById('chkPackBleed');
  if (pbEl) pbEl.checked = !!ui.packBleed;
  const sbEl = document.getElementById('chkStickerBleed');
  if (sbEl) sbEl.checked = !!ui.stickerBleed;
  const gswEl = document.getElementById('chkGangStickerWhite');
  if (gswEl) gswEl.checked = ui.gangStickerWhitePage !== false;
  const mm = getStickerMm();
  const selMm = document.getElementById('selStickerMm');
  if (selMm) selMm.value = String(mm);
  if (typeof applyStudioLanguage === 'function') applyStudioLanguage();
  const cmykBtn = document.getElementById('btnCmykProof');
  if (cmykBtn) {
    cmykBtn.className = ui.cmykProof
      ? 'px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold bg-oxblood text-washi-sheet border border-oxblood'
      : 'px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold bg-washi-sheet text-sumi-soft border border-brass-rule';
  }
  const splitBtn = document.getElementById('btnProofSplit');
  if (splitBtn) {
    const canSplit = !!(ui.cmykProof || ui.matteProof);
    splitBtn.classList.toggle('hidden', !canSplit);
    if (canSplit) {
      splitBtn.className = ui.proofSplit
        ? 'px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold bg-sumi text-washi-sheet border border-sumi'
        : 'px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold bg-washi-sheet text-sumi-soft border border-brass-rule';
    }
  }
  const roundBtn = document.getElementById('btnCardRound');
  if (roundBtn) {
    roundBtn.className = ui.cardRoundedCorners
      ? 'px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold bg-sumi text-washi-sheet border border-sumi'
      : 'px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold bg-washi-sheet text-sumi-soft border border-brass-rule';
  }
  const rBtn = document.getElementById('btnToggleRulers');
  if (rBtn) {
    rBtn.className = ui.showRulers
      ? 'px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold bg-sumi text-washi-sheet border border-sumi'
      : 'px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold bg-washi-sheet text-sumi-soft border border-brass-rule';
  }
  if (typeof applyStudioTheme === 'function') applyStudioTheme();
  if (typeof applySidebarCollapsedUI === 'function') applySidebarCollapsedUI();
}

function bindSticker(id, prop, parseFn, valId, fmtFn, needsFontReload) {
  const el = document.getElementById(id);
  if (!el) return;
  const ev = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input';
  el.addEventListener(ev, () => {
    const raw = el.type === 'checkbox' ? el.checked : el.value;
    const val = parseFn ? parseFn(raw) : raw;
    stickers[ui.activeIdx][prop] = val;
    if (typeof userEditedFields !== 'undefined') userEditedFields.add(prop);
    if (valId) document.getElementById(valId).textContent = fmtFn ? fmtFn(val) : val;
    if (prop === 'titleText' || prop === 'badgeNum' || prop === 'col1') {
      renderSeriesStrip();
    }
    if (prop === 'tategakiText') {
      const tatCnt = document.getElementById('vTategakiCount');
      if (tatCnt) tatCnt.textContent = `(${Array.from(String(val || '').trim()).length}/8)`;
    }
    if (needsFontReload) loadActiveFonts().then(renderStage);
    else renderStage();
    if (ev === 'change') commitHistoryNow();
    else scheduleHistoryCommit();
  });
}

function bindCard(id, prop, parseFn, valId, fmtFn, needsFontReload) {
  const el = document.getElementById(id);
  if (!el) return;
  const ev = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input';
  el.addEventListener(ev, () => {
    const raw = el.type === 'checkbox' ? el.checked : el.value;
    const val = parseFn ? parseFn(raw) : raw;
    card[prop] = val;
    if (typeof userEditedFields !== 'undefined') userEditedFields.add(prop);
    if (valId) document.getElementById(valId).textContent = fmtFn ? fmtFn(val) : val;

    if (needsFontReload) loadActiveFonts().then(renderStage);
    else renderStage();
    if (ev === 'change') commitHistoryNow();
    else scheduleHistoryCommit();
  });
}

function readFileAsDataUrl(file, cb) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => cb(reader.result);
  reader.readAsDataURL(file);
}

