'use strict';

// sticker controls, series strip actions, presets, and foil preview toggles
// 48mm is sacred. ask anyone who grew up trading bikkuriman seals in the 80s.
function initStickerEvents() {
  // one-click themes for when you have 5 unpainted test pulls and zero color ideas
  // Full-Kit Theme Presets (Sticker + Backing Card coordinated)
  if (typeof FULL_KIT_PRESETS !== 'undefined') {
    populateSelect('sKitThemeSelect', FULL_KIT_PRESETS, 'id', 'name');
  }
  const btnKitTheme = document.getElementById('btnApplyKitTheme');
  if (btnKitTheme) {
    btnKitTheme.addEventListener('click', () => {
      const id = document.getElementById('sKitThemeSelect').value;
      const theme = FULL_KIT_PRESETS.find((t) => t.id === id);
      if (!theme) return;
      Object.assign(stickers[ui.activeIdx], theme.sticker);
      Object.assign(card, theme.card);
      commitHistoryNow();
      syncAllControls();
      loadActiveFonts().then(renderStage);
      toast(`Applied Full-Kit Theme: ${theme.name}`);
    });
  }

  // Kanji quick-pick chips
  const chipWrap = document.getElementById('kanjiChips');
  chipWrap.innerHTML = KANJI_CHIPS.map(
    (ch) => `<button type="button" data-kchip="${ch}" class="py-1 rounded-[2px] bg-washi-well hover:bg-oxblood-wash border border-brass-rule font-serif text-xs font-bold text-oxblood transition">${ch}</button>`
  ).join('');
  chipWrap.querySelectorAll('button[data-kchip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stickers[ui.activeIdx].kanjiText = btn.dataset.kchip;
      document.getElementById('sKanjiText').value = btn.dataset.kchip;
      loadActiveFonts().then(renderStage);
      commitHistoryNow();
    });
  });

  // Dentōshoku Traditional Japanese Pigment Swatches
  const dentoWrap = document.getElementById('dentoshokuSwatches');
  if (dentoWrap && typeof DENTOSHOKU_SWATCHES !== 'undefined') {
    dentoWrap.innerHTML = DENTOSHOKU_SWATCHES.map(
      (sw, idx) => `<button type="button" data-dento="${idx}" title="${sw.name} (${sw.col1})" class="py-1 rounded-[2px] border border-sumi/40 font-serif text-[11px] font-bold text-washi-sheet shadow-[1px_1px_0_rgba(29,27,24,0.2)] transition hover:scale-105" style="background:${sw.col1}">${sw.jp}</button>`
    ).join('');
    dentoWrap.querySelectorAll('button[data-dento]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sw = DENTOSHOKU_SWATCHES[parseInt(btn.dataset.dento, 10)];
        if (!sw) return;
        const s = stickers[ui.activeIdx];
        s.col1 = sw.col1;
        s.col2 = sw.col2;
        s.accent = sw.accent;
        s.gold = sw.gold;
        commitHistoryNow();
        syncAllControls();
        renderStage();
        toast(`Applied Dentōshoku pigment: ${sw.name} (${sw.jp})`);
      });
    });
  }

  // Kasane-no-Irome colorway dropdown & native EyeDropper
  if (typeof KASANE_SETS !== 'undefined') {
    populateSelect('sKasaneSelect', KASANE_SETS, 'id', 'name');
  }
  document.getElementById('btnApplyKasane').addEventListener('click', () => {
    const id = document.getElementById('sKasaneSelect').value;
    const set = KASANE_SETS.find((k) => k.id === id);
    if (!set) return;
    stickers.forEach((st, i) => {
      const p = set.plates[i % set.plates.length];
      st.col1 = p.col1;
      st.col2 = p.col2;
      st.accent = p.accent;
      st.gold = p.gold;
    });
    commitHistoryNow();
    syncAllControls();
    renderStage();
    toast(`Applied Kasane harmony: ${set.name}`);
  });
  document.getElementById('btnScreenEyeDropper').addEventListener('click', async () => {
    if (typeof window.EyeDropper === 'undefined') {
      return toast('Screen EyeDropper requires Chrome or Edge');
    }
    try {
      const ed = new window.EyeDropper();
      const res = await ed.open();
      if (res && res.sRGBHex) {
        stickers[ui.activeIdx].col1 = res.sRGBHex;
        commitHistoryNow();
        syncAllControls();
        renderStage();
        toast(`Sampled ${res.sRGBHex} into Primary color`);
      }
    } catch (e) {}
  });

  // Batch Text / CSV Series Plate Importer
  const batchModal = document.getElementById('batchImportModal');
  document.getElementById('btnBatchImport').addEventListener('click', () => {
    batchModal.classList.remove('hidden');
  });
  document.getElementById('btnCloseBatchModal').addEventListener('click', () => {
    batchModal.classList.add('hidden');
  });
  document.getElementById('btnRunBatchImport').addEventListener('click', () => {
    const raw = (document.getElementById('txtBatchCsv').value || '').trim();
    if (!raw) return toast('Paste at least one line first');
    const replace = document.getElementById('chkBatchReplace').checked;
    const template = { ...stickers[ui.activeIdx] };
    const created = [];
    raw.split(/\r?\n/).forEach((line) => {
      const clean = line.trim();
      if (!clean) return;
      const parts = clean.split(/[,|\t]+/).map((p) => p.trim()).filter(Boolean);
      let num = '', title = '', col = '';
      if (parts.length === 1) {
        num = String((replace ? 0 : stickers.length) + created.length + 1).padStart(2, '0');
        title = parts[0];
      } else {
        num = parts[0];
        title = parts[1];
        col = parts[2] && /^#[0-9a-f]{6}$/i.test(parts[2]) ? parts[2] : '';
      }
      const next = makeSticker({
        ...template,
        badgeNum: num.slice(0, 6),
        titleText: title.slice(0, 20),
        name: `No. ${num} ${title}`.trim(),
        artLibraryId: null,
        artRawAssetId: null,
        artEditedAssetId: null,
        artCleanAssetId: null,
      });
      if (col) next.col1 = col;
      created.push(next);
    });
    if (!created.length) return toast('No valid rows found');
    if (replace) stickers = created;
    else stickers.push(...created);
    ui.activeIdx = replace ? 0 : stickers.length - created.length;
    batchModal.classList.add('hidden');
    commitHistoryNow();
    syncAllControls();
    loadActiveFonts().then(renderStage);
    toast(`Imported ${created.length} plate(s)`);
  });

  // Series card management
  document.getElementById('btnRenumberCards').addEventListener('click', () => {
    stickers.forEach((st, i) => {
      st.badgeNum = String(i + 1).padStart(2, '0');
    });
    commitHistoryNow();
    syncAllControls();
    renderStage();
    toast(`Renumbered ${stickers.length} plates (01–${String(stickers.length).padStart(2, '0')})`);
  });
  document.getElementById('btnSyncAllCards').addEventListener('click', () => {
    const src = stickers[ui.activeIdx];
    const syncKeys = [...STYLE_PRESET_KEYS, ...SYNC_CARD_EXTRA_KEYS];
    stickers.forEach((st, idx) => {
      if (idx === ui.activeIdx) return;
      syncKeys.forEach((k) => { st[k] = src[k]; });
    });
    commitHistoryNow();
    syncAllControls();
    loadActiveFonts().then(renderStage);
    toast(`Synced border, typography & layout to all ${stickers.length} cards`);
  });
  document.getElementById('btnAddCard').addEventListener('click', () => {
    const nextNum = String(stickers.length + 1).padStart(2, '0');
    stickers.push(makeSticker({ name: `No. ${nextNum}`, badgeNum: nextNum, titleText: stickers[ui.activeIdx].titleText, plateText: card.brandLeft }));
    ui.activeIdx = stickers.length - 1;
    commitHistoryNow();
    syncAllControls();
    loadActiveFonts().then(() => (ui.autoFit ? applyFitZoom() : renderStage()));
    toast(`Added card No. ${nextNum}`);
  });
  document.getElementById('btnDupCard').addEventListener('click', () => {
    const copy = { ...stickers[ui.activeIdx] };
    const nextNum = String(stickers.length + 1).padStart(2, '0');
    copy.badgeNum = nextNum;
    copy.name = `${copy.titleText} ${nextNum}`;
    stickers.push(copy);
    ui.activeIdx = stickers.length - 1;
    commitHistoryNow();
    syncAllControls();
    if (ui.autoFit) applyFitZoom();
    else renderStage();
    toast(`Duplicated as No. ${nextNum}`);
  });
  document.getElementById('btnDelCard').addEventListener('click', () => {
    if (stickers.length <= 1) return toast('Keep at least 1 card in series');
    stickers.splice(ui.activeIdx, 1);
    ui.activeIdx = Math.max(0, ui.activeIdx - 1);
    commitHistoryNow();
    syncAllControls();
    if (ui.autoFit) applyFitZoom();
    else renderStage();
    toast('Removed card from series');
  });

  // Foil Stock, Micro-Texture, 3D Tilt & Auto-Shimmer controls
  document.getElementById('sHoloStyle').addEventListener('change', (e) => {
    stickers[ui.activeIdx].holoStyle = e.target.value;
    commitHistoryNow();
    renderStage();
  });
  document.getElementById('sHoloTexture').addEventListener('change', (e) => {
    stickers[ui.activeIdx].holoTexture = e.target.value;
    commitHistoryNow();
    renderStage();
  });
  document.getElementById('btnHolo3d').addEventListener('click', () => {
    ui.holo3dTilt = !ui.holo3dTilt;
    syncAllControls();
    renderStage();
  });
  document.getElementById('btnAutoShimmer').addEventListener('click', () => {
    ui.autoShimmer = !ui.autoShimmer;
    syncAllControls();
    if (ui.autoShimmer) startAutoShimmerLoop();
  });

  // Sticker Preview Backdrop bar
  document.querySelectorAll('.bg-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      stickers[ui.activeIdx].backdrop = btn.dataset.bg;
      syncAllControls();
      renderStage();
      commitHistoryNow();
    });
  });

  // Named Style Presets
  document.getElementById('btnSaveStylePreset').addEventListener('click', () => {
    const inp = document.getElementById('sStylePresetName');
    const name = (inp.value || '').trim();
    if (!name) return toast('Enter a preset name first');
    const src = stickers[ui.activeIdx];
    const data = {};
    STYLE_PRESET_KEYS.forEach((k) => { data[k] = src[k]; });
    const existing = stylePresets.findIndex((p) => p.name.toLowerCase() === name.toLowerCase());
    if (existing >= 0) stylePresets[existing] = { name, data };
    else stylePresets.push({ name, data });
    inp.value = '';
    saveStylePresetsToLocal();
    renderStylePresetSelect();
    document.getElementById('sStylePresetSelect').value = String(existing >= 0 ? existing : stylePresets.length - 1);
    scheduleAutosave();
    toast(`Saved style preset "${name}"`);
  });

  const applySelectedStylePreset = (applyAll) => {
    const sel = document.getElementById('sStylePresetSelect');
    const idx = parseInt(sel.value, 10);
    if (isNaN(idx) || !stylePresets[idx]) return toast('Select a saved preset first');
    const preset = stylePresets[idx];
    const targets = applyAll ? stickers : [stickers[ui.activeIdx]];
    targets.forEach((st) => {
      STYLE_PRESET_KEYS.forEach((k) => { if (k in preset.data) st[k] = preset.data[k]; });
    });
    commitHistoryNow();
    syncAllControls();
    loadActiveFonts().then(renderStage);
    toast(applyAll ? `Applied "${preset.name}" to all ${stickers.length} cards` : `Applied "${preset.name}" to active card`);
  };
  document.getElementById('btnApplyStylePreset').addEventListener('click', () => applySelectedStylePreset(false));
  document.getElementById('btnApplyStylePresetAll').addEventListener('click', () => applySelectedStylePreset(true));
  document.getElementById('btnDelStylePreset').addEventListener('click', () => {
    const sel = document.getElementById('sStylePresetSelect');
    const idx = parseInt(sel.value, 10);
    if (isNaN(idx) || !stylePresets[idx]) return toast('No preset selected');
    const removed = stylePresets.splice(idx, 1)[0];
    saveStylePresetsToLocal();
    renderStylePresetSelect();
    scheduleAutosave();
    toast(`Deleted preset "${removed.name}"`);
  });

  // Sticker Controls Bindings
  bindSticker('sBorderStyle', 'borderStyle');
  bindSticker('sDieCutShape', 'dieCutShape');
  bindSticker('sBorderFill', 'borderFill');
  bindSticker('sCornerStyle', 'cornerStyle');
  bindSticker('sSubTitleText', 'subTitleText');
  const sbModeEl = document.getElementById('sStarburstMode');
  if (sbModeEl) {
    sbModeEl.addEventListener('change', (e) => {
      stickers[ui.activeIdx].starburstMode = e.target.value;
      syncAllControls();
      renderStage();
      commitHistoryNow();
    });
  }
  bindSticker('sStarburstCol', 'starburstCol');
  bindSticker('sStarburstOp', 'starburstOp', parseInt, 'vStarburstOp', (v) => v + '%');
  document.getElementById('btnLayoutRails').addEventListener('click', () => {
    stickers[ui.activeIdx].layoutMode = 'rails';
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  document.getElementById('btnLayoutBand').addEventListener('click', () => {
    stickers[ui.activeIdx].layoutMode = 'band';
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  bindSticker('sBorderW', 'borderW', parseFloat, 'vBorderW', (v) => v.toFixed(2) + '×');
  bindSticker('sCornerScale', 'cornerScale', parseFloat, 'vCornerScale', (v) => v.toFixed(2) + '×');
  bindSticker('sPatternDens', 'patternDens', parseFloat, 'vPatternDens', (v) => v.toFixed(2) + '×');
  bindSticker('sKeyline', 'keyline', parseFloat, 'vKeyline', (v) => v.toFixed(1));
  bindSticker('sCornerInlay', 'cornerInlay');
  bindSticker('sCornerInlayCol', 'cornerInlayCol');
  bindSticker('sRoughBorder', 'roughBorder');

  bindSticker('sTitleText', 'titleText');
  bindSticker('sTitleFont', 'titleFont', null, null, null, true);
  bindSticker('sArch', 'arch', parseFloat, 'vArch');
  bindSticker('sTitleSize', 'titleSize', parseFloat, 'vTitleSize');
  bindSticker('sTitleTrack', 'titleTrack', parseFloat, 'vTitleTrack');
  bindSticker('sTitleY', 'titleY', parseFloat, 'vTitleY');
  bindSticker('sExtrude', 'extrude', parseFloat, 'vExtrude');
  bindSticker('sOutline', 'outline', parseFloat, 'vOutline');
  bindSticker('sTitleHalftone', 'titleHalftone');
  bindSticker('sTitleJitter', 'titleJitter');
  bindSticker('sInkBleed', 'inkBleed');
  bindSticker('sDieCutCorners', 'dieCutCorners');

  document.getElementById('sCrestMode').addEventListener('change', (e) => {
    stickers[ui.activeIdx].crestMode = e.target.value;
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  bindSticker('sKanjiText', 'kanjiText', null, null, null, true);
  bindSticker('sKanjiFont', 'kanjiFont', null, null, null, true);
  bindSticker('sKanjiThick', 'kanjiThick', parseFloat, 'vKanjiThick', (v) => v.toFixed(1));
  bindSticker('sKamonType', 'kamonType');
  document.getElementById('inpCrestCustom').addEventListener('change', (e) => {
    readFileAsDataUrl(e.target.files[0], (d) => {
      stickers[ui.activeIdx].crestCustomAssetId = registerArtAsset(d);
      stickers[ui.activeIdx].crestMode = 'custom';
      commitHistoryNow();
      syncAllControls();
      renderStage();
      toast('Uploaded custom seal crest');
    });
    e.target.value = '';
  });
  document.getElementById('btnTraceCrestSvg').addEventListener('click', async () => {
    const s = stickers[ui.activeIdx];
    const crestUrl = getStickerCrestUrl(s);
    if (!crestUrl) return toast('Upload a custom crest PNG first');
    toast('Tracing crest into vector SVG paths…');
    const traced = await traceImageToSvgDataUrl(crestUrl);
    if (!traced) return toast('Vector trace unavailable (check internet)');
    s.crestCustomAssetId = registerArtAsset(traced);
    commitHistoryNow();
    renderStage();
    toast('Converted custom crest to vector SVG!');
  });
  document.getElementById('btnClearCrestCustom').addEventListener('click', () => {
    stickers[ui.activeIdx].crestCustomAssetId = null;
    commitHistoryNow();
    renderStage();
  });
  bindSticker('sCrestShape', 'crestShape');

  bindSticker('sBadgePrefix', 'badgePrefix');
  bindSticker('sBadgeNum', 'badgeNum');
  bindSticker('sBadgeFont', 'badgeFont', null, null, null, true);
  bindSticker('sShowPlate', 'showPlate');
  bindSticker('sPlateText', 'plateText');
  bindSticker('sTategakiSide', 'tategakiSide');
  bindSticker('sTategakiText', 'tategakiText', null, null, null, true);

  bindSticker('sTitleFill', 'titleFill');
  bindSticker('sCol1', 'col1');
  bindSticker('sCol2', 'col2');
  bindSticker('sGold', 'gold');
  bindSticker('sAccent', 'accent');
  bindSticker('sShadow', 'shadow');

  document.getElementById('sCenterFillMode').addEventListener('change', (e) => {
    stickers[ui.activeIdx].centerFillMode = e.target.value;
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  bindSticker('sCenterFillCol', 'centerFillCol');
  bindSticker('sCenterFillOp', 'centerFillOp', parseInt, 'vCenterFillOp', (v) => v + '%');
  document.getElementById('sGuides').addEventListener('change', (e) => {
    ui.stickerGuides = e.target.checked;
    renderStage();
  });
}
