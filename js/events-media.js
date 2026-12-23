'use strict';

// drag-and-drop head uploads, cleanup filter wiring, local font loader, json save/load
// tip: a hair dryer softens vinyl joints, sadly it does not fix low-res jpgs
function loadProjectJsonFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      applyLoadedStudioState(data, { replaceAssets: true });
      commitHistoryNow();
      syncAllControls();
      loadActiveFonts().then(renderStage);
      toast(`Loaded project: ${file.name}`);
    } catch (err) {
      toast('Invalid JSON file');
    }
  };
  reader.readAsText(file);
}

function initMediaEvents() {
  const openMonstersTab = () => {
    ui.sidebarPanel = 'sticker';
    syncModeUI();
    const tabBtn = document.querySelector('.stab-btn[data-stab="colors"]');
    if (tabBtn) tabBtn.click();
  };

  document.getElementById('btnStageAddHead').addEventListener('click', () => document.getElementById('inpArtFile').click());
  document.getElementById('btnStageBulkHeads').addEventListener('click', () => document.getElementById('inpBulkArt').click());
  document.getElementById('btnStageJumpFilters').addEventListener('click', openMonstersTab);

  const reprocessActiveArt = async () => {
    const s = stickers[ui.activeIdx];
    await processHeadArt(s);
    if (s.artLibraryId) {
      const slot = headLibrary.find((h) => h.id === s.artLibraryId);
      if (slot) {
        slot.cleanAssetId = s.artCleanAssetId;
        slot.bgMode = s.artBgMode || 'none';
        slot.bgColor = s.artBgColor || '#ffffff';
        slot.bgTol = s.artBgTol ?? 42;
      }
    }
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
  };

  const loadHeadIntoCard = (file, idx, slotIdx) =>
    new Promise((resolve) => {
      readFileAsDataUrl(file, async (d) => {
        const s = stickers[idx];
        const isJpg = /\.(jpe?g)$/i.test(file.name) || /^image\/jpe?g$/i.test(file.type);
        const libIdx = typeof slotIdx === 'number' ? slotIdx : idx < headLibrary.length ? idx : -1;
        const rawId = registerArtAsset(d);
        const autoMode = isJpg ? 'auto' : 'none';
        s.artLibraryId = libIdx >= 0 ? headLibrary[libIdx].id : null;
        s.artRawAssetId = rawId;
        s.artEditedAssetId = null;
        s.artBgMode = autoMode; // Auto-detect corner BG color for JPG uploads
        s.artDefringe = true;
        s.artRemoveIslands = true;
        s.artAutoTrim = true;
        await processHeadArt(s);
        if (libIdx >= 0) {
          headLibrary[libIdx].rawAssetId = rawId;
          headLibrary[libIdx].editedAssetId = null;
          headLibrary[libIdx].cleanAssetId = s.artCleanAssetId;
          headLibrary[libIdx].bgMode = autoMode;
          headLibrary[libIdx].bgColor = s.artBgColor || '#ffffff';
          headLibrary[libIdx].bgTol = s.artBgTol ?? 42;
        }
        resolve();
      });
    });

  const handleArtFile = async (file) => {
    if (!file) return;
    await loadHeadIntoCard(file, ui.activeIdx);
    openMonstersTab();
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
    toast(
      stickers[ui.activeIdx].artBgMode && stickers[ui.activeIdx].artBgMode !== 'none'
        ? 'Head loaded + background & stray bits auto-cleaned!'
        : 'Head art loaded & auto-trimmed!'
    );
  };

  const handleBulkFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => /^image\//i.test(f.type) || /\.(png|jpe?g|webp)$/i.test(f.name));
    if (!files.length) return;
    toast(`Processing ${files.length} head(s)…`);
    const used = new Set();
    for (const f of files) {
      const n = f.name.toLowerCase();
      let target = -1;
      if (n.includes('top_box') || n.includes('pink')) target = 0;
      else if (n.includes('green')) target = 1;
      else if (n.includes('blue')) target = 2;
      else if (n.includes('purple')) target = 3;
      else if (n.includes('red')) target = 4;
      if (target === -1 || target >= stickers.length || used.has(target)) {
        for (let k = 0; k < stickers.length; k++) {
          if (!used.has(k)) { target = k; break; }
        }
      }
      if (target >= 0 && target < stickers.length) {
        used.add(target);
        await loadHeadIntoCard(f, target, target);
      }
    }
    openMonstersTab();
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
    toast(`Loaded, cleaned & saved ${used.size} head(s) to picker!`);
  };

  document.getElementById('inpArtFile').addEventListener('change', (e) => {
    handleArtFile(e.target.files[0]);
    e.target.value = '';
  });

  document.getElementById('inpSlotArt').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file || pendingSlotUploadIdx === null) return;
    const slotIdx = pendingSlotUploadIdx;
    pendingSlotUploadIdx = null;
    await loadHeadIntoCard(file, ui.activeIdx, slotIdx);
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
    toast(`Loaded ${headLibrary[slotIdx].label} into picker & active card!`);
  });

  // Bulk upload all 5 heads at once, auto-matching by filename keywords
  document.getElementById('inpBulkArt').addEventListener('change', async (e) => {
    await handleBulkFiles(e.target.files);
    e.target.value = '';
  });

  // Stage drag-and-drop (heads or project JSON) + mobile swipe between series cards
  const stageScroll = document.getElementById('stageScroll');
  let swipeStartX = null, swipeStartY = null;
  stageScroll.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || e.target.closest('[data-drag-sticker="1"]')) return;
    swipeStartX = e.touches[0].clientX;
    swipeStartY = e.touches[0].clientY;
  }, { passive: true });
  stageScroll.addEventListener('touchend', (e) => {
    if (swipeStartX === null || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - swipeStartX;
    const dy = e.changedTouches[0].clientY - swipeStartY;
    swipeStartX = null;
    swipeStartY = null;
    if (Math.abs(dx) > 65 && Math.abs(dy) < 45 && stickers.length > 1) {
      ui.activeIdx = (ui.activeIdx + (dx < 0 ? 1 : -1) + stickers.length) % stickers.length;
      syncAllControls();
      loadActiveFonts().then(renderStage);
    }
  }, { passive: true });
  stageScroll.addEventListener('dragover', (e) => {
    e.preventDefault();
    stageScroll.classList.add('ring-2', 'ring-inset', 'ring-oxblood');
  });
  stageScroll.addEventListener('dragleave', () => {
    stageScroll.classList.remove('ring-2', 'ring-inset', 'ring-oxblood');
  });
  stageScroll.addEventListener('drop', (e) => {
    e.preventDefault();
    stageScroll.classList.remove('ring-2', 'ring-inset', 'ring-oxblood');
    const files = e.dataTransfer && e.dataTransfer.files;
    if (!files || !files.length) return;
    const jsonFile = Array.from(files).find((f) => /\.json$/i.test(f.name) || f.type === 'application/json');
    if (jsonFile) {
      loadProjectJsonFile(jsonFile);
      return;
    }
    if (files.length === 1) handleArtFile(files[0]);
    else handleBulkFiles(files);
  });

  const dropZone = document.getElementById('artDropZone');
  dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('border-oxblood'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('border-oxblood'));
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('border-oxblood');
    if (e.dataTransfer.files[0]) handleArtFile(e.dataTransfer.files[0]);
  });

  document.getElementById('btnClearArt').addEventListener('click', () => {
    const s = stickers[ui.activeIdx];
    s.artLibraryId = null;
    s.artRawAssetId = null;
    s.artEditedAssetId = null;
    s.artCleanAssetId = null;
    commitHistoryNow();
    syncAllControls();
    renderStage();
    persistStudioState();
  });

  // Head art filter controls
  document.getElementById('sArtBgMode').addEventListener('change', (e) => {
    stickers[ui.activeIdx].artBgMode = e.target.value;
    reprocessActiveArt();
  });
  document.getElementById('sArtBgColor').addEventListener('input', (e) => {
    stickers[ui.activeIdx].artBgColor = e.target.value;
  });
  document.getElementById('sArtBgColor').addEventListener('change', reprocessActiveArt);
  document.getElementById('sArtBgTol').addEventListener('input', (e) => {
    stickers[ui.activeIdx].artBgTol = parseInt(e.target.value, 10);
    document.getElementById('vArtBgTol').textContent = e.target.value;
  });
  document.getElementById('sArtBgTol').addEventListener('change', reprocessActiveArt);
  document.getElementById('sArtDefringe').addEventListener('change', (e) => {
    stickers[ui.activeIdx].artDefringe = e.target.checked;
    reprocessActiveArt();
  });
  document.getElementById('sArtRemoveIslands').addEventListener('change', (e) => {
    stickers[ui.activeIdx].artRemoveIslands = e.target.checked;
    reprocessActiveArt();
  });
  document.getElementById('sArtAutoTrim').addEventListener('change', (e) => {
    stickers[ui.activeIdx].artAutoTrim = e.target.checked;
    reprocessActiveArt();
  });
  document.getElementById('sArtVib').addEventListener('input', (e) => {
    stickers[ui.activeIdx].artVibrance = parseInt(e.target.value, 10);
    document.getElementById('vArtVib').textContent = e.target.value + '%';
  });
  document.getElementById('sArtVib').addEventListener('change', reprocessActiveArt);
  document.getElementById('sArtCon').addEventListener('input', (e) => {
    stickers[ui.activeIdx].artContrast = parseInt(e.target.value, 10);
    document.getElementById('vArtCon').textContent = e.target.value + '%';
  });
  document.getElementById('sArtCon').addEventListener('change', reprocessActiveArt);
  document.getElementById('sArtOutW').addEventListener('input', (e) => {
    stickers[ui.activeIdx].artOutlineW = parseInt(e.target.value, 10);
    document.getElementById('vArtOutW').textContent = e.target.value + 'px';
  });
  document.getElementById('sArtOutW').addEventListener('change', reprocessActiveArt);
  document.getElementById('sArtOutCol').addEventListener('input', (e) => {
    stickers[ui.activeIdx].artOutlineCol = e.target.value;
  });
  document.getElementById('sArtOutCol').addEventListener('change', reprocessActiveArt);
  const vinylSel = document.getElementById('sArtVinylFilter');
  if (vinylSel) {
    vinylSel.addEventListener('change', (e) => {
      stickers[ui.activeIdx].artVinylFilter = e.target.value;
      reprocessActiveArt();
    });
  }
  const hueRng = document.getElementById('sArtHue');
  if (hueRng) {
    hueRng.addEventListener('input', (e) => {
      stickers[ui.activeIdx].artHue = parseInt(e.target.value, 10) || 0;
      const lbl = document.getElementById('vArtHue');
      if (lbl) lbl.textContent = e.target.value + '°';
    });
    hueRng.addEventListener('change', reprocessActiveArt);
  }
  const tempRng = document.getElementById('sArtTemp');
  if (tempRng) {
    tempRng.addEventListener('input', (e) => {
      stickers[ui.activeIdx].artTemp = parseInt(e.target.value, 10) || 0;
      const lbl = document.getElementById('vArtTemp');
      if (lbl) lbl.textContent = (parseInt(e.target.value, 10) > 0 ? '+' : '') + e.target.value;
    });
    tempRng.addEventListener('change', reprocessActiveArt);
  }
  const smOutChk = document.getElementById('sArtOutlineSmooth');
  if (smOutChk) {
    smOutChk.addEventListener('change', (e) => {
      stickers[ui.activeIdx].artOutlineSmooth = e.target.checked;
      reprocessActiveArt();
    });
  }
  const autoWhiteBtn = document.getElementById('btnAutoWhiteOutline');
  if (autoWhiteBtn) {
    autoWhiteBtn.addEventListener('click', () => {
      const s = stickers[ui.activeIdx];
      s.artOutlineCol = '#ffffff';
      s.artOutlineW = 12;
      s.artOutlineSmooth = true;
      reprocessActiveArt();
      toast('Applied 12px smooth white die-cut outline');
    });
  }
  const rstGradeBtn = document.getElementById('btnResetArtGrade');
  if (rstGradeBtn) {
    rstGradeBtn.addEventListener('click', () => {
      const s = stickers[ui.activeIdx];
      s.artHue = 0;
      s.artTemp = 0;
      s.artVibrance = 100;
      s.artContrast = 100;
      s.artVinylFilter = 'none';
      reprocessActiveArt();
      toast('Reset head color grading & vinyl filter');
    });
  }

  document.getElementById('btnDownloadCleanHead').addEventListener('click', () => {
    const s = stickers[ui.activeIdx];
    const artUrl = getStickerArtUrl(s);
    if (!artUrl) return toast('Upload a head first');
    fetch(artUrl)
      .then((r) => r.blob())
      .then((blob) => {
        downloadBlob(blob, `${s.titleText}_${s.badgeNum}_clean_head.png`);
        toast('Downloaded cleaned transparent head PNG');
      });
  });

  initArtEditorModal();

  document.getElementById('btnAddHeadSlot').addEventListener('click', () => {
    const num = String(headLibrary.length + 1).padStart(2, '0');
    const swatches = ['#E01B24', '#15A34A', '#0099CC', '#E31888', '#FF2A55', '#D97706', '#7C3AED', '#0D9488'];
    headLibrary.push({
      id: `head_${Date.now().toString(36)}_${headLibrary.length + 1}`,
      label: `${num} Head`,
      swatch: swatches[headLibrary.length % swatches.length],
      rawAssetId: null,
      editedAssetId: null,
      cleanAssetId: null,
      bgMode: 'none',
      bgColor: '#ffffff',
      bgTol: 42,
    });
    renderHeadLibraryGrid();
    persistStudioState();
    toast(`Added slot "${num} Head"`);
  });

  document.getElementById('btnSampleHeadColors').addEventListener('click', async () => {
    const s = stickers[ui.activeIdx];
    const artUrl = getStickerArtUrl(s);
    if (!artUrl) return toast('Upload a monster head first');
    const pal = await samplePaletteFromHead(artUrl);
    if (!pal) return toast('Could not find distinct colors in head');
    s.col1 = pal.col1;
    s.col2 = pal.col2;
    s.accent = pal.accent;
    commitHistoryNow();
    syncAllControls();
    renderStage();
    toast(`Sampled palette: ${pal.col1} / ${pal.col2}`);
  });

  document.getElementById('btnFlipHeadX').addEventListener('click', () => {
    const s = stickers[ui.activeIdx];
    s.artFlipX = !s.artFlipX;
    commitHistoryNow();
    syncAllControls();
    renderStage();
  });

  document.getElementById('btnResetHeadPos').addEventListener('click', () => {
    const s = stickers[ui.activeIdx];
    s.artScale = 68;
    s.artX = 0;
    s.artY = 95;
    s.artRot = 0;
    s.artFlipX = false;
    commitHistoryNow();
    syncAllControls();
    renderStage();
    toast('Reset head placement to default');
  });

  bindSticker('sArtScale', 'artScale', parseFloat, 'vArtScale', (v) => v + '%');
  bindSticker('sArtX', 'artX', parseFloat, 'vArtX');
  bindSticker('sArtY', 'artY', parseFloat, 'vArtY');
  bindSticker('sArtRot', 'artRot', parseFloat, 'vArtRot', (v) => v + '°');
  bindSticker('sArtShadow', 'artShadow', parseInt, 'vArtShadow', (v) => v + 'px');

  // Local font uploader (stores base64 dataUrl so exported PNG/SVGs embed local fonts cleanly)
  document.getElementById('inpLocalFont').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const family = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9 _-]/g, '').trim() || 'CustomFont';
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      const format = ext === 'woff2' ? 'woff2' : ext === 'woff' ? 'woff' : ext === 'otf' ? 'opentype' : 'truetype';
      const mime = ext === 'woff2' ? 'font/woff2' : ext === 'woff' ? 'font/woff' : ext === 'otf' ? 'font/otf' : 'font/ttf';
      const dataUrl = `data:${mime};base64,${arrayBufferToBase64(buf)}`;
      const face = new FontFace(family, buf);
      await face.load();
      document.fonts.add(face);
      LOCAL_FONTS.unshift({ family, weight: 400, url: null, dataUrl, format });
      populateFontDropdowns();
      stickers[ui.activeIdx].titleFont = family;
      syncAllControls();
      renderStage();
      commitHistoryNow();
      toast(`Loaded & embedded local font: ${family}`);
    } catch (err) {
      console.error(err);
      toast('Failed to load local font file');
    }
  });

  // Save / Load Complete JSON (deduplicated artAssets + headLibrary + stickers + card + stylePresets)
  document.getElementById('btnSaveJson').addEventListener('click', () => {
    const payload = JSON.stringify(buildSerializedStudioPayload(), null, 2);
    const slug = (card.brandLeft || 'sofubi').toLowerCase().replace(/[^a-z0-9]+/g, '_');
    downloadBlob(new Blob([payload], { type: 'application/json' }), `${slug}_studio_project.json`);
    toast('Saved complete project JSON (with heads)');
  });
  document.getElementById('inpLoadJson').addEventListener('change', (e) => {
    loadProjectJsonFile(e.target.files[0]);
    e.target.value = '';
  });
}
