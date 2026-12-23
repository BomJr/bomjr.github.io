'use strict';

// app bootstrap, zoom math, and keyboard shortcuts
// no webpack, no 400mb node_modules. just double click index.html like it's 2004.
function syncFitButtonUI() {
  const fitBtn = document.getElementById('btnZoomFit');
  if (!fitBtn) return;
  fitBtn.className = ui.autoFit
    ? 'ml-0.5 px-1.5 py-0.5 rounded-[1px] bg-sumi text-washi-sheet border border-sumi text-[10px] font-mono uppercase font-semibold'
    : 'ml-0.5 px-1.5 py-0.5 rounded-[1px] bg-washi-well hover:bg-brass-wash text-sumi border border-brass-hair text-[10px] font-mono uppercase';
}

function updateZoom(val, keepAutoFit) {
  if (!keepAutoFit) ui.autoFit = false;
  ui.zoom = Math.max(20, Math.min(180, val));
  document.getElementById('zoomLabel').textContent = ui.zoom + '%';
  syncFitButtonUI();
  renderStage();
}

// auto-fit math. uses real clientHeight on mobile so tall cards & ofuda strips fit without clipping
function applyFitZoom() {
  const sc = document.getElementById('stageScroll');
  if (!sc) return renderStage();
  const isMobile = window.innerWidth < 1024;
  const pad = isMobile ? 24 : 48;
  const availW = Math.max(160, sc.clientWidth - pad);
  const availH = Math.max(110, sc.clientHeight - pad);
  let fit = 1;
  if (ui.mode === 'kit') {
    const singleRow = Math.min(availW / 845, availH / 370);
    const twoRow = Math.min(availW / 580, availH / 740);
    fit = Math.max(singleRow, twoRow);
  } else if (ui.mode === 'sticker') {
    if (ui.stickerCompare) {
      fit = Math.min(availW / 720, availH / 420);
    } else if (ui.stickerGrid) {
      const rows = Math.max(1, Math.ceil(stickers.length / 2));
      fit = Math.min(availW / 592, availH / (rows * 308));
    } else {
      fit = Math.min(availW / 460, availH / 460);
    }
  } else if (ui.mode === 'spread') {
    fit = Math.min(availW / 665, availH / 465);
  } else if (ui.mode === 'header-card') {
    fit = Math.min(availW / 500, availH / 420);
  } else if (ui.mode === 'ofuda') {
    fit = Math.min(availW / 240, availH / 640);
  } else {
    fit = Math.min(availW / 372, availH / 508);
  }
  ui.autoFit = true;
  updateZoom(Math.min(100, Math.max(20, Math.floor(fit * 100))), true);
}

function applyStudioTheme() {
  const night = !!ui.darkMode;
  document.documentElement.classList.toggle('theme-sumi-night', night);
  document.body.classList.toggle('theme-sumi-night', night);
  const btn = document.getElementById('btnToggleTheme');
  if (btn) {
    btn.textContent = typeof tUi === 'function' ? tUi(night ? 'Washi' : 'Night') : (night ? 'Washi' : 'Night');
    btn.title = night ? 'Switch to light Washi paper mode' : 'Switch to Sumi Night dark mode';
  }
}

function applySidebarCollapsedUI() {
  const aside = document.getElementById('studioSidebar');
  const btn = document.getElementById('btnToggleSidebar');
  const collapsed = !!ui.sidebarCollapsed;
  if (aside) aside.classList.toggle('is-sidebar-collapsed', collapsed);
  if (btn) btn.textContent = typeof tUi === 'function' ? tUi(collapsed ? '▶ Panel' : '◀ Panel') : (collapsed ? '▶ Panel' : '◀ Panel');
}

async function renderProjectsModalList() {
  const listEl = document.getElementById('projectsList');
  const statusEl = document.getElementById('lblActiveProjectStatus');
  if (!listEl) return;
  const projects = await listSavedProjects();
  const activeMeta = activeProjectId ? projects.find((p) => p.id === activeProjectId) : null;
  if (statusEl) {
    statusEl.textContent = activeMeta
      ? `Active: ${activeMeta.name} (${activeMeta.plateCount} plates)`
      : (typeof tUi === 'function' ? tUi('Active: Unsaved Draft (autosaved locally)') : 'Active: Unsaved Draft (autosaved locally)');
  }
  if (!projects.length) {
    const msg = typeof tUi === 'function' ? tUi('No named projects saved yet. Type a name above and click Save As to keep multiple toy lines in IndexedDB.') : 'No named projects saved yet. Type a name above and click Save As to keep multiple toy lines in IndexedDB.';
    listEl.innerHTML = `<div class="p-4 text-center text-sumi-muted border border-dashed border-brass-rule rounded-[2px]">${escXml(msg)}</div>`;
    return;
  }
  const fmtDate = (ts) => {
    try { return new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  };
  listEl.innerHTML = projects.map((p) => {
    const isAct = p.id === activeProjectId;
    return `<div class="p-2.5 rounded-[2px] border ${isAct ? 'border-oxblood bg-oxblood-wash/40' : 'border-brass-rule bg-washi-sheet'} flex items-center justify-between gap-2">
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5">
          <span class="font-semibold text-sumi truncate">${escXml(p.name)}</span>
          ${isAct ? `<span class="font-mono text-[9px] font-bold uppercase px-1 py-0.5 rounded-[1px] bg-oxblood text-washi-sheet shrink-0">${escXml(typeof tUi === 'function' ? tUi('Active') : 'Active')}</span>` : ''}
        </div>
        <div class="font-mono text-[9.5px] text-sumi-muted truncate">${escXml(p.studioName || '')} · ${p.plateCount || 0} plates · ${escXml(fmtDate(p.updatedAt))}</div>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        ${isAct ? '' : `<button type="button" data-pact="load" data-pid="${escXml(p.id)}" class="ink-btn-sumi px-2 py-1 text-[10px] font-semibold">${escXml(typeof tUi === 'function' ? tUi('Load') : 'Load')}</button>`}
        <button type="button" data-pact="rename" data-pid="${escXml(p.id)}" class="ink-btn px-1.5 py-1 text-[10px]" title="Rename">${escXml(typeof tUi === 'function' ? tUi('Ren') : 'Ren')}</button>
        <button type="button" data-pact="dup" data-pid="${escXml(p.id)}" class="ink-btn px-1.5 py-1 text-[10px]" title="Duplicate">${escXml(typeof tUi === 'function' ? tUi('Dup') : 'Dup')}</button>
        <button type="button" data-pact="del" data-pid="${escXml(p.id)}" class="ink-btn px-1.5 py-1 text-[10px] text-oxblood" title="Delete">${escXml(typeof tUi === 'function' ? tUi('Del') : 'Del')}</button>
      </div>
    </div>`;
  }).join('');
}

function syncModeUI() {
  document.querySelectorAll('.mode-btn').forEach((b) => {
    const on = b.dataset.mode === ui.mode;
    b.className = on
      ? 'mode-btn px-2.5 py-1 rounded-[2px] text-[11px] font-semibold tracking-wide transition bg-sumi text-washi-sheet border border-sumi'
      : 'mode-btn px-2.5 py-1 rounded-[2px] text-[11px] font-medium transition bg-washi-sheet text-sumi-soft hover:border-sumi border border-brass-rule';
  });
  const isStickerMode = ui.mode === 'sticker';
  const showBackdropBar = ui.mode === 'sticker' || ui.mode === 'kit';
  document.getElementById('stickerViewToggle').classList.toggle('hidden', !isStickerMode);
  document.getElementById('stickerViewToggle').classList.toggle('flex', isStickerMode);
  document.getElementById('stickerBackdropBar').classList.toggle('hidden', !showBackdropBar);
  document.getElementById('stickerBackdropBar').classList.toggle('flex', showBackdropBar);

  const editCard = ui.sidebarPanel === 'card';
  document.getElementById('btnSideSticker').className = !editCard
    ? 'py-1.5 px-2 rounded-[2px] text-[11px] font-semibold transition bg-sumi text-washi-sheet border border-sumi'
    : 'py-1.5 px-2 rounded-[2px] text-[11px] font-medium transition bg-washi-sheet text-sumi-soft hover:border-sumi border border-brass-rule';
  document.getElementById('btnSideCard').className = editCard
    ? 'py-1.5 px-2 rounded-[2px] text-[11px] font-semibold transition bg-sumi text-washi-sheet border border-sumi'
    : 'py-1.5 px-2 rounded-[2px] text-[11px] font-medium transition bg-washi-sheet text-sumi-soft hover:border-sumi border border-brass-rule';
  document.getElementById('cardTabsNav').classList.toggle('hidden', !editCard);
  document.getElementById('cardTabsNav').classList.toggle('grid', editCard);
  document.getElementById('cardPanes').classList.toggle('hidden', !editCard);
  document.getElementById('stickerTabsNav').classList.toggle('hidden', editCard);
  document.getElementById('stickerTabsNav').classList.toggle('grid', !editCard);
  document.getElementById('stickerPanes').classList.toggle('hidden', editCard);
}

// wake everything up. like pulling a fresh unpainted blank straight out of the copper mold.
function init() {
  // Mount modular sidebar panes & modals synchronously before binding controls
  if (typeof mountStudioTemplates === 'function') mountStudioTemplates();

  // Populate Font & Cutler Emblem dropdowns
  populateFontDropdowns();
  populateSelect('cHeadEmblem', CUTLER_EMBLEMS, 'id', 'label');
  populateSelect('cEggEmblem', CUTLER_EMBLEMS, 'id', 'label');
  populateSelect('cBackEmblem', CUTLER_EMBLEMS, 'id', 'label');
  populateSelect('sKamonType', CUTLER_EMBLEMS.filter((e) => e.id !== 'kanji' && e.id !== 'none' && e.id !== 'custom-egg'), 'id', 'label');

  // Proofing Desk Surface (Washi / Yakisugi / Hinoki), Millimeter Rulers & CMYK Proof
  document.getElementById('selDeskSurface').addEventListener('change', (e) => {
    ui.deskSurface = e.target.value;
    syncAllControls();
  });
  document.getElementById('btnToggleRulers').addEventListener('click', () => {
    ui.showRulers = !ui.showRulers;
    syncAllControls();
    if (ui.showRulers) syncStageRulerScale(ui.zoom / 100);
  });
  document.getElementById('btnCmykProof').addEventListener('click', () => {
    ui.cmykProof = !ui.cmykProof;
    if (!ui.cmykProof && !ui.matteProof) ui.proofSplit = false;
    syncAllControls();
    renderStage();
  });
  const splitBtn = document.getElementById('btnProofSplit');
  if (splitBtn) {
    splitBtn.addEventListener('click', () => {
      ui.proofSplit = !ui.proofSplit;
      syncAllControls();
      renderStage();
    });
  }
  const roundBtn = document.getElementById('btnCardRound');
  if (roundBtn) {
    roundBtn.addEventListener('click', () => {
      ui.cardRoundedCorners = !ui.cardRoundedCorners;
      syncAllControls();
      renderStage();
    });
  }
  const resetPlateBtn = document.getElementById('btnResetPlate');
  if (resetPlateBtn) {
    resetPlateBtn.addEventListener('click', () => {
      if (!window.confirm('Reset this sticker plate style to defaults? (Your head art stays intact)')) return;
      resetActiveSticker();
    });
  }

  // Roll random sofubi store + toy names, Shuffle Style & Undo/Redo controls
  document.getElementById('btnRollNames').addEventListener('click', () => {
    applySofubiIdentity(generateSofubiIdentity(), false);
  });
  document.getElementById('btnShuffleStyle').addEventListener('click', () => {
    const s = stickers[ui.activeIdx];
    const borders = ['raimon', 'kikko', 'sayagata', 'asanoha', 'shippo', 'tatewaku', 'hanabishi', 'kakutsunagi', 'meiji', 'seigaiha'];
    const crests = ['double-circle', 'octagon', 'hanko', 'hanko-gourd', 'diamond'];
    const sw = pickRand(DENTOSHOKU_SWATCHES);
    s.borderStyle = pickRand(borders);
    s.layoutMode = Math.random() > 0.5 ? 'band' : 'rails';
    s.titleFont = pickRand(TITLE_FONTS).family;
    s.kanjiFont = pickRand(KANJI_FONTS).family;
    s.crestShape = pickRand(crests);
    s.col1 = sw.col1;
    s.col2 = sw.col2;
    s.accent = sw.accent;
    s.gold = sw.gold;
    commitHistoryNow();
    syncAllControls();
    loadActiveFonts().then(renderStage);
    toast(`Shuffled: ${s.borderStyle} · ${sw.name} (${sw.jp})`);
  });
  document.getElementById('btnMainUndo').addEventListener('click', performUndo);
  document.getElementById('btnMainRedo').addEventListener('click', performRedo);
  const langSel = document.getElementById('selStudioLang');
  if (langSel && typeof setStudioLanguage === 'function') {
    langSel.value = studioLang;
    langSel.addEventListener('change', (e) => setStudioLanguage(e.target.value));
  }
  const resetBtn = document.getElementById('btnResetStudio');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (!window.confirm('Start a fresh studio project? Unsaved heads and edits will be cleared. Named projects remain saved.')) return;
      resetStudioProject();
    });
  }

  // Sumi Night dark mode toggle & collapsible inspector sidebar
  applyStudioTheme();
  const themeBtn = document.getElementById('btnToggleTheme');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      ui.darkMode = !ui.darkMode;
      try { localStorage.setItem('haku_press_theme_v1', ui.darkMode ? 'night' : 'washi'); } catch (e) {}
      applyStudioTheme();
    });
  }
  const sideToggleBtn = document.getElementById('btnToggleSidebar');
  if (sideToggleBtn) {
    sideToggleBtn.addEventListener('click', () => {
      ui.sidebarCollapsed = !ui.sidebarCollapsed;
      applySidebarCollapsedUI();
      requestAnimationFrame(() => (ui.autoFit ? applyFitZoom() : syncStageRulerScale(ui.zoom / 100)));
    });
  }

  // Multi-Project Switcher Modal (IndexedDB)
  const projModal = document.getElementById('projectsModal');
  const openProjBtn = document.getElementById('btnProjects');
  const closeProjBtn = document.getElementById('btnCloseProjects');
  const saveProjBtn = document.getElementById('btnSaveProjectAs');
  const newBlankProjBtn = document.getElementById('btnCreateBlankProject');
  const projListEl = document.getElementById('projectsList');

  if (openProjBtn && projModal) {
    openProjBtn.addEventListener('click', async () => {
      const inp = document.getElementById('inpNewProjectName');
      if (inp && !inp.value.trim()) inp.value = card.brandLeft || '';
      await renderProjectsModalList();
      projModal.classList.remove('hidden');
    });
  }
  if (closeProjBtn && projModal) {
    closeProjBtn.addEventListener('click', () => projModal.classList.add('hidden'));
  }
  if (saveProjBtn) {
    saveProjBtn.addEventListener('click', async () => {
      const inp = document.getElementById('inpNewProjectName');
      const name = (inp && inp.value.trim()) || card.brandLeft || 'Untitled Toy Line';
      try {
        const meta = await saveCurrentAsNewProject(name);
        if (inp) inp.value = '';
        await renderProjectsModalList();
        toast(`Saved project: ${meta.name}`);
      } catch (err) {
        toast('Could not save project to IndexedDB');
      }
    });
  }
  if (newBlankProjBtn) {
    newBlankProjBtn.addEventListener('click', async () => {
      if (!window.confirm('Start a new blank project? Save the current draft first if you want to keep it separately.')) return;
      await resetStudioProject();
      await renderProjectsModalList();
    });
  }
  if (projListEl) {
    projListEl.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-pact]');
      if (!btn) return;
      const act = btn.dataset.pact;
      const pid = btn.dataset.pid;
      if (act === 'load') {
        const ok = await loadSavedProjectById(pid);
        if (ok) {
          await renderProjectsModalList();
          if (projModal) projModal.classList.add('hidden');
          toast('Loaded saved project');
        } else {
          toast('Could not load saved project');
        }
      } else if (act === 'rename') {
        const nextName = window.prompt('Rename project:');
        if (nextName && nextName.trim()) {
          await renameSavedProject(pid, nextName.trim());
          await renderProjectsModalList();
          toast('Renamed project');
        }
      } else if (act === 'dup') {
        const copy = await duplicateSavedProject(pid);
        if (copy) {
          await renderProjectsModalList();
          toast(`Duplicated as ${copy.name}`);
        }
      } else if (act === 'del') {
        if (!window.confirm('Delete this saved project from local browser storage?')) return;
        await deleteSavedProject(pid);
        await renderProjectsModalList();
        toast('Deleted saved project');
      }
    });
  }

  // Modal backdrop click-to-close & unified Escape dismissal across all 4 modals
  const MODAL_IDS = ['shortcutsModal', 'preflightModal', 'batchImportModal', 'artEditorModal', 'projectsModal'];
  const isAnyModalOpen = () => MODAL_IDS.some((id) => {
    const el = document.getElementById(id);
    return el && !el.classList.contains('hidden');
  });
  const closeAllModals = () => {
    MODAL_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
    const edCursor = document.getElementById('edBrushCursor');
    if (edCursor) edCursor.style.display = 'none';
  };
  MODAL_IDS.forEach((id) => {
    const modalEl = document.getElementById(id);
    if (!modalEl) return;
    let startedOnBackdrop = false;
    modalEl.addEventListener('pointerdown', (e) => {
      startedOnBackdrop = e.target === modalEl;
    });
    modalEl.addEventListener('click', (e) => {
      if (startedOnBackdrop && e.target === modalEl) {
        modalEl.classList.add('hidden');
        if (id === 'artEditorModal') {
          const edCursor = document.getElementById('edBrushCursor');
          if (edCursor) edCursor.style.display = 'none';
        }
      }
      startedOnBackdrop = false;
    });
  });

  // Global keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isAnyModalOpen()) {
      e.preventDefault();
      closeAllModals();
      return;
    }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === '?') {
      e.preventDefault();
      document.getElementById('shortcutsModal').classList.toggle('hidden');
      return;
    }
    if (isAnyModalOpen()) return;
    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key >= '1' && e.key <= '9') {
      const idx = parseInt(e.key, 10) - 1;
      if (idx < stickers.length && idx !== ui.activeIdx) {
        ui.activeIdx = idx;
        syncAllControls();
        loadActiveFonts().then(renderStage);
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      performUndo();
    } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
      e.preventDefault();
      performRedo();
    } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      const s = stickers[ui.activeIdx];
      if (!hasStickerArt(s)) return;
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      if (e.key === 'ArrowLeft') s.artX = Math.max(-300, (s.artX || 0) - step);
      if (e.key === 'ArrowRight') s.artX = Math.min(300, (s.artX || 0) + step);
      if (e.key === 'ArrowUp') s.artY = Math.max(-300, (s.artY || 0) - step);
      if (e.key === 'ArrowDown') s.artY = Math.min(300, (s.artY || 0) + step);
      syncAllControls();
      renderStage();
      scheduleHistoryCommit();
    } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === 'g') {
        e.preventDefault();
        if (ui.mode === 'sticker') ui.stickerGuides = !ui.stickerGuides;
        else card.showGuides = !card.showGuides;
        syncAllControls();
        renderStage();
      } else if (k === 'f') {
        e.preventDefault();
        applyFitZoom();
      } else if (k === '0') {
        e.preventDefault();
        const actualBtn = document.getElementById('btnZoomActual');
        if (actualBtn) actualBtn.click();
      } else if (e.key === '\\') {
        e.preventDefault();
        ui.sidebarCollapsed = !ui.sidebarCollapsed;
        applySidebarCollapsedUI();
        requestAnimationFrame(() => (ui.autoFit ? applyFitZoom() : syncStageRulerScale(ui.zoom / 100)));
      } else if (k === 'b' && (ui.mode === 'sticker' || ui.mode === 'kit')) {
        e.preventDefault();
        const cycle = ['transparent', 'white', 'black', 'holo', 'mat'];
        const cur = stickers[ui.activeIdx].backdrop || 'transparent';
        stickers[ui.activeIdx].backdrop = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
        commitHistoryNow();
        syncAllControls();
        renderStage();
      }
    }
  });

  // Mode switcher & sidebar target buttons
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.mode = btn.dataset.mode;
      if (ui.mode === 'sticker') ui.sidebarPanel = 'sticker';
      else if (ui.mode !== 'kit') ui.sidebarPanel = 'card';
      syncModeUI();
      if (ui.mode === 'header-card') {
        const hdrTab = document.querySelector('.ctab-btn[data-ctab="header"]');
        if (hdrTab) hdrTab.click();
      }
      applyFitZoom();
    });
  });
  document.getElementById('btnSideSticker').addEventListener('click', () => {
    ui.sidebarPanel = 'sticker';
    syncModeUI();
  });
  document.getElementById('btnSideCard').addEventListener('click', () => {
    ui.sidebarPanel = 'card';
    syncModeUI();
  });

  // Sidebar tab switchers (Card & Sticker)
  document.querySelectorAll('.ctab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.ctab;
      document.querySelectorAll('.ctab-btn').forEach((b) => {
        const on = b.dataset.ctab === target;
        b.className = on
          ? 'ctab-btn py-2 border-b-2 border-oxblood text-oxblood bg-washi-sheet'
          : 'ctab-btn py-2 border-b-2 border-transparent text-sumi-muted hover:text-sumi';
      });
      document.querySelectorAll('.ctab-pane').forEach((p) => p.classList.toggle('hidden', p.id !== `ctab-${target}`));
    });
  });

  document.querySelectorAll('.stab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.stab;
      document.querySelectorAll('.stab-btn').forEach((b) => {
        const on = b.dataset.stab === target;
        b.className = on
          ? 'stab-btn py-2 border-b-2 border-oxblood text-oxblood bg-washi-sheet'
          : 'stab-btn py-2 border-b-2 border-transparent text-sumi-muted hover:text-sumi';
      });
      document.querySelectorAll('.stab-pane').forEach((p) => p.classList.toggle('hidden', p.id !== `stab-${target}`));
    });
  });

  // Sticker Single / Compare 2 / All Grid toggle
  const setStickerViewMode = (view) => {
    ui.stickerGrid = view === 'grid';
    ui.stickerCompare = view === 'compare';
    const onCls = 'px-2 py-0.5 rounded-[1px] bg-sumi text-washi-sheet font-semibold';
    const offCls = 'px-2 py-0.5 rounded-[1px] text-sumi-muted hover:text-sumi';
    document.getElementById('btnStickerSingle').className = view === 'single' ? onCls : offCls;
    document.getElementById('btnStickerCompare').className = view === 'compare' ? onCls : offCls;
    document.getElementById('btnStickerGrid').className = view === 'grid' ? onCls : offCls;
    applyFitZoom();
  };
  document.getElementById('btnStickerSingle').addEventListener('click', () => setStickerViewMode('single'));
  document.getElementById('btnStickerCompare').addEventListener('click', () => setStickerViewMode('compare'));
  document.getElementById('btnStickerGrid').addEventListener('click', () => setStickerViewMode('grid'));

  // Shortcuts modal buttons
  document.getElementById('btnShowShortcuts').addEventListener('click', () => {
    document.getElementById('shortcutsModal').classList.remove('hidden');
  });
  document.getElementById('btnCloseShortcuts').addEventListener('click', () => {
    document.getElementById('shortcutsModal').classList.add('hidden');
  });

  // Zoom controls (including 1:1 Actual Physical Print Size @ 96 CSS DPI)
  document.getElementById('btnZoomOut').addEventListener('click', () => updateZoom(ui.zoom - 10, false));
  document.getElementById('btnZoomIn').addEventListener('click', () => updateZoom(ui.zoom + 10, false));
  document.getElementById('btnZoomFit').addEventListener('click', applyFitZoom);
  document.getElementById('btnZoomActual').addEventListener('click', () => {
    // 1 mm = 3.7795 CSS px at 96 DPI
    const pxPerMm96 = 3.7795;
    const stPx = getStickerMm() * pxPerMm96;
    const hcPx = (!ui.headerFolded && ui.packBleed ? 106 : 100) * pxPerMm96;
    const ofPx = (ui.packBleed ? 36 : 30) * pxPerMm96;
    let pct = 68;
    if (ui.mode === 'sticker' && !ui.stickerGrid && !ui.stickerCompare) pct = Math.round((stPx / 440) * 100);
    else if (ui.mode === 'kit') pct = Math.round((stPx / 288) * 100);
    else if (ui.mode === 'card-front' || ui.mode === 'card-back') pct = Math.round((261 / 350) * 100);
    else if (ui.mode === 'spread') pct = Math.round((261 / 305) * 100);
    else if (ui.mode === 'header-card') pct = Math.round((hcPx / 460) * 100);
    else if (ui.mode === 'ofuda') pct = Math.round((ofPx / 165) * 100);
    updateZoom(pct, false);
    toast(`1:1 Physical Print Scale (${pct}% at 96 DPI)`);
  });

  // Ctrl / Cmd + Mouse Wheel zooms & Grab-and-Pull Panning on the main proofing desk
  const stageScrollEl = document.getElementById('stageScroll');
  if (stageScrollEl) {
    stageScrollEl.addEventListener(
      'wheel',
      (e) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        const step = e.deltaY < 0 ? 10 : -10;
        updateZoom(ui.zoom + step, false);
      },
      { passive: false }
    );

    let stagePanning = false;
    let stagePanStart = null;

    window.addEventListener('keydown', (e) => {
      if (e.code !== 'Space' || e.repeat || isAnyModalOpen()) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
      e.preventDefault();
      ui.stageSpaceDown = true;
      stageScrollEl.classList.add('stage-pan-ready');
    });
    const clearStageSpace = () => {
      ui.stageSpaceDown = false;
      stageScrollEl.classList.remove('stage-pan-ready');
    };
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') clearStageSpace();
    });
    window.addEventListener('blur', clearStageSpace);

    stageScrollEl.addEventListener('pointerdown', (e) => {
      const isMiddle = e.button === 1;
      const isSpacePan = !!ui.stageSpaceDown && e.button === 0;
      const onInteractive = !!e.target.closest('.specimen-mount, button, select, input, a, .proof-split-line, #hc3dFlipper');
      const isEmptyDeskPan = e.button === 0 && !onInteractive;
      if (!isMiddle && !isSpacePan && !isEmptyDeskPan) return;
      e.preventDefault();
      stagePanning = true;
      stagePanStart = {
        x: e.clientX,
        y: e.clientY,
        sl: stageScrollEl.scrollLeft,
        st: stageScrollEl.scrollTop,
      };
      stageScrollEl.classList.add('stage-is-panning');
      stageScrollEl.setPointerCapture(e.pointerId);
    });
    stageScrollEl.addEventListener('pointermove', (e) => {
      if (!stagePanning || !stagePanStart) return;
      stageScrollEl.scrollLeft = stagePanStart.sl - (e.clientX - stagePanStart.x);
      stageScrollEl.scrollTop = stagePanStart.st - (e.clientY - stagePanStart.y);
    });
    const stopStagePan = () => {
      if (!stagePanning) return;
      stagePanning = false;
      stagePanStart = null;
      stageScrollEl.classList.remove('stage-is-panning');
    };
    stageScrollEl.addEventListener('pointerup', stopStagePan);
    stageScrollEl.addEventListener('pointercancel', stopStagePan);
  }

  let resizeRaf = null;
  window.addEventListener('resize', () => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = null;
      if (ui.autoFit) applyFitZoom();
      else syncStageRulerScale(ui.zoom / 100);
    });
  });

  // Double-click any range slider to snap back to its default value
  document.querySelectorAll('input[type="range"]').forEach((rng) => {
    rng.dataset.defaultVal = rng.defaultValue || rng.value;
    if (!rng.title) rng.title = 'Double-click to reset to default';
    rng.addEventListener('dblclick', () => {
      const def = rng.dataset.defaultVal;
      if (def === undefined) return;
      rng.value = def;
      rng.dispatchEvent(new Event('input', { bubbles: true }));
      rng.dispatchEvent(new Event('change', { bubbles: true }));
      toast('Reset slider to default');
    });
  });

  // Wire domain event modules
  initCardEvents();
  initStickerEvents();
  initMediaEvents();
  initExportEvents();

  // Initial render & font warm-up (restore baked standalone state or IndexedDB autosave)
  const applySavedState = (saved) => {
    if (!applyLoadedStudioState(saved)) return false;
    // Upgrade legacy placeholder names while preserving uploaded heads
    if (card.brandLeft === 'BAD PULL TOYS' && stickers.every((st) => st.titleText === 'KUBI')) {
      applySofubiIdentity(INITIAL_IDENTITY, true);
    }
    return true;
  };

  if (EMBEDDED_STATE) {
    applySavedState(EMBEDDED_STATE);
  }

  syncModeUI();
  syncAllControls();
  lastHistorySnapshot = captureStudioSnapshot();
  syncHistoryButtons();
  applyFitZoom();
  requestAnimationFrame(() => {
    if (ui.autoFit) applyFitZoom();
  });
  loadActiveFonts().then(() => (ui.autoFit ? applyFitZoom() : renderStage()));

  if (!EMBEDDED_STATE) {
    loadPersistedStudioState().then((saved) => {
      if (applySavedState(saved)) {
        lastHistorySnapshot = captureStudioSnapshot();
        syncHistoryButtons();
        syncAllControls();
        loadActiveFonts().then(() => (ui.autoFit ? applyFitZoom() : renderStage()));
        toast('Restored your saved studio session!');
      }
    });
  }
}

window.addEventListener('load', init);
