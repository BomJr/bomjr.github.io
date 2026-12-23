'use strict';

// export buttons + safe task lock so double clicking doesn't spawn two 3000px zips
// nothing hurts like waiting on a zip export only to realize you forgot to turn bleed on
let _exportBusy = false;

async function runExportTask(btn, busyLabel, fn) {
  if (_exportBusy) {
    toast('An export is already running — please wait…');
    return;
  }
  _exportBusy = true;
  const origHtml = btn ? btn.innerHTML : null;
  if (btn) {
    btn.disabled = true;
    btn.classList.add('opacity-60', 'pointer-events-none');
    if (busyLabel) btn.textContent = busyLabel;
  }
  try {
    await fn();
  } catch (err) {
    console.error('Export task failed:', err);
    toast(`Export failed: ${(err && err.message) || 'unexpected error'}`);
  } finally {
    _exportBusy = false;
    if (btn) {
      btn.disabled = false;
      btn.classList.remove('opacity-60', 'pointer-events-none');
      if (origHtml !== null) btn.innerHTML = origHtml;
    }
  }
}

function bindExportClick(id, busyLabel, fn) {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.addEventListener('click', () => runExportTask(btn, busyLabel, fn));
}

const PRINT_SHOP_PRESETS = {
  stickerapp: { name: 'StickerApp', stickerRes: '2048', stickerBleed: true, cardDpi: '300', cardBleed: true, cutContour: false, outlineText: false, cropMarks: false, transparent: true },
  stickermule: { name: 'Sticker Mule', stickerRes: '3000', stickerBleed: true, cardDpi: '300', cardBleed: true, cutContour: true, outlineText: true, cropMarks: false, transparent: true },
  printpac: { name: 'Printpac JP', stickerRes: '3000', stickerBleed: true, cardDpi: '600', cardBleed: true, cutContour: false, outlineText: true, cropMarks: true, transparent: true },
  graphicjp: { name: 'Graphic.jp', stickerRes: '3000', stickerBleed: true, cardDpi: '600', cardBleed: true, cutContour: true, outlineText: true, cropMarks: true, transparent: true },
  mpc: { name: 'MakePlayingCards', stickerRes: '2048', stickerBleed: false, cardDpi: '600', cardBleed: true, cutContour: false, outlineText: false, cropMarks: false, transparent: true },
};

function applyPrintShopPreset(key) {
  const p = PRINT_SHOP_PRESETS[key];
  if (!p) return;
  const resEl = document.getElementById('selStickerRes');
  if (resEl) resEl.value = p.stickerRes;
  const dpiEl = document.getElementById('selCardDpi');
  if (dpiEl) dpiEl.value = p.cardDpi;
  const cbEl = document.getElementById('chkCardBleed');
  if (cbEl) cbEl.checked = p.cardBleed;
  ui.stickerBleed = p.stickerBleed;
  ui.packBleed = p.cardBleed;
  ui.cutContour = p.cutContour;
  ui.outlineText = p.outlineText;
  ui.cropMarks = p.cropMarks;
  ui.exportTransparent = p.transparent;
  syncAllControls();
  renderStage();
  toast(`Applied ${p.name} print specs`);
}

function initExportEvents() {
  const bPs1 = document.getElementById('btnApplyPrintShop1');
  if (bPs1) bPs1.addEventListener('click', () => applyPrintShopPreset(document.getElementById('selPrintShopPreset1')?.value));
  const bPs2 = document.getElementById('btnApplyPrintShop2');
  if (bPs2) bPs2.addEventListener('click', () => applyPrintShopPreset(document.getElementById('selPrintShopPreset2')?.value));
  const syncGangPaper = (val) => {
    ui.gangPaper = val || 'a4';
    const s1 = document.getElementById('selGangPaperSticker');
    const s2 = document.getElementById('selGangPaperCard');
    if (s1) s1.value = ui.gangPaper;
    if (s2) s2.value = ui.gangPaper;
  };
  const gp1 = document.getElementById('selGangPaperSticker');
  const gp2 = document.getElementById('selGangPaperCard');
  if (gp1) gp1.addEventListener('change', (e) => syncGangPaper(e.target.value));
  if (gp2) gp2.addEventListener('change', (e) => syncGangPaper(e.target.value));
  const closeDeskMenus = () => {
    document.querySelectorAll('details.desk-menu[open]').forEach((d) => { d.open = false; });
  };

  // Export option toggles
  const selMmEl = document.getElementById('selStickerMm');
  if (selMmEl) {
    selMmEl.addEventListener('change', (e) => {
      ui.stickerMm = parseInt(e.target.value, 10) || 48;
      syncAllControls();
      renderStage();
      scheduleAutosave();
      toast(`Sticker seal size set to ${ui.stickerMm}×${ui.stickerMm}mm`);
    });
  }
  const packBleedEl = document.getElementById('chkPackBleed');
  if (packBleedEl) {
    packBleedEl.addEventListener('change', (e) => {
      ui.packBleed = e.target.checked;
      renderStage();
      scheduleAutosave();
    });
  }
  const stBleedEl = document.getElementById('chkStickerBleed');
  if (stBleedEl) {
    stBleedEl.addEventListener('change', (e) => {
      ui.stickerBleed = e.target.checked;
      renderStage();
      scheduleAutosave();
    });
  }
  const gswEl = document.getElementById('chkGangStickerWhite');
  if (gswEl) {
    gswEl.addEventListener('change', (e) => {
      ui.gangStickerWhitePage = e.target.checked;
      scheduleAutosave();
    });
  }

  document.getElementById('chkExportTransparent').addEventListener('change', (e) => {
    ui.exportTransparent = e.target.checked;
  });
  document.getElementById('chkExportArt').addEventListener('change', (e) => {
    ui.exportArt = e.target.checked;
  });

  const syncEmbedToggle = (checked) => {
    ui.embedFonts = checked;
    const a = document.getElementById('chkEmbedFontsSticker');
    const b = document.getElementById('chkEmbedFontsCard');
    if (a) a.checked = checked;
    if (b) b.checked = checked;
  };
  document.getElementById('chkEmbedFontsSticker').addEventListener('change', (e) => syncEmbedToggle(e.target.checked));
  document.getElementById('chkEmbedFontsCard').addEventListener('change', (e) => syncEmbedToggle(e.target.checked));

  const syncOutlineToggle = (checked) => {
    ui.outlineText = checked;
    const a = document.getElementById('chkOutlineTextSticker');
    const b = document.getElementById('chkOutlineTextCard');
    if (a) a.checked = checked;
    if (b) b.checked = checked;
  };
  document.getElementById('chkOutlineTextSticker').addEventListener('change', (e) => syncOutlineToggle(e.target.checked));
  document.getElementById('chkOutlineTextCard').addEventListener('change', (e) => syncOutlineToggle(e.target.checked));

  const syncCutContourToggle = (checked) => {
    ui.cutContour = checked;
    const a = document.getElementById('chkCutContourSticker');
    const b = document.getElementById('chkCutContourCard');
    if (a) a.checked = checked;
    if (b) b.checked = checked;
  };
  document.getElementById('chkCutContourSticker').addEventListener('change', (e) => syncCutContourToggle(e.target.checked));
  document.getElementById('chkCutContourCard').addEventListener('change', (e) => syncCutContourToggle(e.target.checked));

  document.getElementById('chkCardCropMarks').addEventListener('change', (e) => {
    ui.cropMarks = e.target.checked;
    renderStage();
  });
  document.getElementById('chkPreviewWhiteMask').addEventListener('change', (e) => {
    ui.previewWhiteMask = e.target.checked;
    renderStage();
  });
  document.getElementById('sChokeMm').addEventListener('input', (e) => {
    ui.chokeMm = parseFloat(e.target.value);
    document.getElementById('vChokeMm').textContent = ui.chokeMm.toFixed(2) + 'mm';
    scheduleAutosave();
    if (ui.previewWhiteMask) renderStage();
  });

  const bindWhiteMaskLayer = (id, key) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', (e) => {
      ui.whiteMaskLayers[key] = e.target.checked;
      scheduleAutosave();
      if (ui.previewWhiteMask) renderStage();
    });
  };
  bindWhiteMaskLayer('chkWmArt', 'art');
  bindWhiteMaskLayer('chkWmTitle', 'title');
  bindWhiteMaskLayer('chkWmCrestBadge', 'crestBadge');
  bindWhiteMaskLayer('chkWmBorder', 'border');

  const applyWhiteMaskPreset = (layers, label) => {
    ui.whiteMaskLayers = { ...layers };
    syncAllControls();
    scheduleAutosave();
    if (ui.previewWhiteMask) renderStage();
    toast(`Spot White preset: ${label}`);
  };
  document.getElementById('btnWmAll').addEventListener('click', () => {
    applyWhiteMaskPreset({ art: true, title: true, crestBadge: true, border: true }, 'All Solid Underbase');
  });
  document.getElementById('btnWmFoilFrame').addEventListener('click', () => {
    applyWhiteMaskPreset({ art: true, title: true, crestBadge: true, border: false }, 'Metallic Foil Frame');
  });
  document.getElementById('btnWmArtOnly').addEventListener('click', () => {
    applyWhiteMaskPreset({ art: true, title: false, crestBadge: false, border: false }, 'Opaque Art + Foil Graphics');
  });

  const syncKitPerCard = (checked) => {
    ui.kitPerCardBacking = checked;
    const a = document.getElementById('chkKitPerCard1');
    const b = document.getElementById('chkKitPerCard2');
    if (a) a.checked = checked;
    if (b) b.checked = checked;
  };
  document.getElementById('chkKitPerCard1').addEventListener('change', (e) => syncKitPerCard(e.target.checked));
  document.getElementById('chkKitPerCard2').addEventListener('change', (e) => syncKitPerCard(e.target.checked));

  // Head asset & standalone HTML exports
  bindExportClick('btnExportHeadsZip', 'Zipping…', exportCleanedHeadsZip);
  bindExportClick('btnStageHeadsZip', 'Zipping…', async () => { closeDeskMenus(); await exportCleanedHeadsZip(); });
  document.getElementById('btnDownloadSelfContainedHtml').addEventListener('click', downloadStandaloneHtmlWithHeads);
  document.getElementById('btnStageBakeHtml').addEventListener('click', () => { closeDeskMenus(); downloadStandaloneHtmlWithHeads(); });

  // Copy active plate PNG directly to clipboard
  bindExportClick('btnCopyPng', 'Copying…', async () => {
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
      return toast('Clipboard image copy requires HTTPS or localhost');
    }
    try {
      toast('Rendering PNG to clipboard…');
      let blob = null;
      if (ui.mode === 'sticker') {
        blob = await makeStickerPng(ui.activeIdx, 1024);
      } else if (ui.mode === 'header-card') {
        blob = await makeHeaderCardPng(300, false);
      } else if (ui.mode === 'ofuda') {
        blob = await makeOfudaStripPng(300, false);
      } else {
        const side = ui.mode === 'card-back' ? 'back' : 'front';
        blob = await makeCardPng(side, 300, false);
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      toast('Copied PNG to clipboard!');
    } catch (err) {
      console.warn('Clipboard copy failed:', err);
      toast('Clipboard blocked — use Quick Export PNG');
    }
  });

  // Quick Export PNG
  bindExportClick('btnQuickExport', 'Exporting…', async () => {
    if (ui.mode === 'sticker') {
      const res = parseInt(document.getElementById('selStickerRes').value, 10) || 2048;
      const s = stickers[ui.activeIdx];
      toast('Embedding fonts & rendering PNG…');
      downloadBlob(await makeStickerPng(ui.activeIdx, res), `${s.titleText}_${s.badgeNum}_${res}px.png`);
      toast('Exported Sticker PNG');
    } else if (ui.mode === 'header-card') {
      const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
      const bleed = !!ui.packBleed;
      const tag = bleed ? 'bleed_106x86mm' : '100x80mm';
      toast(`Rendering ${tag} Header Card PNG (300 DPI)…`);
      downloadBlob(await makeHeaderCardPng(300, bleed), `${slug}_HeaderCard_${tag}_300dpi.png`);
      toast('Exported Header Card PNG');
    } else if (ui.mode === 'ofuda') {
      const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
      const bleed = !!ui.packBleed;
      const tag = bleed ? 'bleed_36x116mm' : '30x110mm';
      toast(`Rendering ${tag} Ofuda Strip PNG (300 DPI)…`);
      downloadBlob(await makeOfudaStripPng(300, bleed), `${slug}_OfudaStrip_${tag}_300dpi.png`);
      toast('Exported Ofuda Strip PNG');
    } else {
      const dpi = parseInt(document.getElementById('selCardDpi').value, 10) || 600;
      const bleed = document.getElementById('chkCardBleed').checked;
      const side = ui.mode === 'card-back' ? 'back' : 'front';
      const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
      toast('Embedding fonts & rendering Card PNG…');
      downloadBlob(await makeCardPng(side, dpi, bleed), `${slug}_Card_${side}_${dpi}dpi.png`);
      toast(`Exported Card ${side} PNG`);
    }
  });

  // Sticker exports
  bindExportClick('btnExpStickerPng', 'Rendering PNG…', async () => {
    const res = parseInt(document.getElementById('selStickerRes').value, 10) || 2048;
    const s = stickers[ui.activeIdx];
    toast('Embedding fonts & rendering PNG…');
    downloadBlob(await makeStickerPng(ui.activeIdx, res), `${s.titleText}_${s.badgeNum}_${res}px.png`);
    toast(`Downloaded ${res}px PNG`);
  });

  bindExportClick('btnExpPromoMockup', 'Rendering…', async () => {
    const s = stickers[ui.activeIdx];
    toast('Rendering 1200×1200 Promo Mockup PNG…');
    const blob = await exportPromoMockupPng(ui.activeIdx);
    downloadBlob(blob, `${s.titleText}_${s.badgeNum}_PromoMockup_${s.holoStyle || 'prism'}.png`);
    toast('Downloaded Promo Mockup PNG');
  });

  bindExportClick('btnExpStickerSvg', 'Building SVG…', async () => {
    const s = stickers[ui.activeIdx];
    const mm = getStickerMm();
    const bleed = !!ui.stickerBleed;
    const outMm = bleed ? mm + 4 : mm;
    const tag = bleed ? `bleed_${outMm}mm` : `${mm}mm`;
    toast('Building layered SVG…');
    const svg = await makeStickerSvg(ui.activeIdx, 'expssvg-', {
      includeBackdrop: !ui.exportTransparent,
      includeGuides: false,
      includeArt: ui.exportArt,
      includeBleed: bleed,
      includeCropMarks: bleed && ui.cropMarks,
      widthAttr: `${outMm}mm`,
      heightAttr: `${outMm}mm`,
      forVectorExport: true,
    });
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${s.titleText}_${s.badgeNum}_${tag}.svg`);
    toast(`Downloaded ${tag} SVG`);
  });

  bindExportClick('btnExpStickerPsd', 'Building PSD…', async () => {
    const res = parseInt(document.getElementById('selStickerRes').value, 10) || 2048;
    const s = stickers[ui.activeIdx];
    const mm = getStickerMm();
    const bleed = !!ui.stickerBleed;
    const tag = bleed ? `bleed_${mm + 4}mm` : `${mm}mm`;
    toast('Building layered Photoshop (.PSD) with Spot White & CutContour…');
    const blob = await makeStickerPsdBlob(ui.activeIdx, res);
    downloadBlob(blob, `${s.titleText}_${s.badgeNum}_${tag}_Layered.psd`);
    toast('Downloaded Layered Sticker PSD');
  });

  bindExportClick('btnExpWhiteMaskPng', 'Generating…', async () => {
    const res = parseInt(document.getElementById('selStickerRes').value, 10) || 2048;
    const s = stickers[ui.activeIdx];
    toast(`Generating Spot White mask (${ui.chokeMm.toFixed(2)}mm choke)…`);
    const blob = await makeWhiteUnderbasePng(ui.activeIdx, res, ui.chokeMm);
    downloadBlob(blob, `${s.titleText}_${s.badgeNum}_SpotWhite_${ui.chokeMm.toFixed(2)}mm.png`);
    toast('Downloaded White Underbase Mask PNG');
  });

  bindExportClick('btnExpWhiteMaskSvg', 'Generating…', async () => {
    const res = parseInt(document.getElementById('selStickerRes').value, 10) || 2048;
    const s = stickers[ui.activeIdx];
    const mm = getStickerMm();
    toast(`Generating Spot White SVG (${ui.chokeMm.toFixed(2)}mm choke)…`);
    const svg = await makeWhiteUnderbaseSvg(ui.activeIdx, res, ui.chokeMm);
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${s.titleText}_${s.badgeNum}_SpotWhite_${mm}mm.svg`);
    toast('Downloaded White Underbase Mask SVG');
  });

  bindExportClick('btnExpAllStickersZip', 'Building ZIP…', async () => {
    if (typeof JSZip === 'undefined') return toast('JSZip unavailable');
    const res = parseInt(document.getElementById('selStickerRes').value, 10) || 2048;
    toast('Building Stickers ZIP…');
    const zip = new JSZip();
    for (let i = 0; i < stickers.length; i++) {
      const s = stickers[i];
      const base = `${s.titleText}_${s.badgeNum}`;
      const mm = getStickerMm();
      const bleed = !!ui.stickerBleed;
      const outMm = bleed ? mm + 4 : mm;
      const tag = bleed ? `bleed_${outMm}mm` : `${mm}mm`;
      zip.file(`${base}_${tag}_${res}px.png`, await makeStickerPng(i, res, bleed));
      zip.file(
        `${base}_${tag}.svg`,
        await makeStickerSvg(i, `zs${i}-`, {
          includeBackdrop: !ui.exportTransparent,
          includeGuides: false,
          includeArt: ui.exportArt,
          includeBleed: bleed,
          includeCropMarks: bleed && ui.cropMarks,
          widthAttr: `${outMm}mm`,
          heightAttr: `${outMm}mm`,
          forVectorExport: true,
        })
      );
      zip.file(`white_underbase/${base}_SpotWhite_${ui.chokeMm.toFixed(2)}mm.png`, await makeWhiteUnderbasePng(i, res, ui.chokeMm));
    }
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    downloadBlob(await zip.generateAsync({ type: 'blob' }), `${slug}_Stickers_${res}px.zip`);
    toast('Downloaded Stickers ZIP');
  });

  // Backing Card exports
  bindExportClick('btnExpFrontPng', 'Rendering…', async () => {
    const dpi = parseInt(document.getElementById('selCardDpi').value, 10) || 600;
    const bleed = document.getElementById('chkCardBleed').checked;
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    toast('Embedding fonts & rendering Front PNG…');
    downloadBlob(await makeCardPng('front', dpi, bleed), `${slug}_Card_Front_${dpi}dpi.png`);
    toast('Downloaded Card Front PNG');
  });

  bindExportClick('btnExpBackPng', 'Rendering…', async () => {
    const dpi = parseInt(document.getElementById('selCardDpi').value, 10) || 600;
    const bleed = document.getElementById('chkCardBleed').checked;
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    toast('Embedding fonts & rendering Back PNG…');
    downloadBlob(await makeCardPng('back', dpi, bleed), `${slug}_Card_Back_${dpi}dpi.png`);
    toast('Downloaded Card Back PNG');
  });

  bindExportClick('btnExpFrontSvg', 'Building…', async () => {
    const bleed = document.getElementById('chkCardBleed').checked;
    const mmW = bleed ? '69mm' : '63mm';
    const mmH = bleed ? '94mm' : '88mm';
    const tag = bleed ? 'bleed_69x94mm' : 'trim_63x88mm';
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    const svg = await makeCardSvg('front', 'expcfsvg-', {
      includeBleed: bleed,
      includeGuides: false,
      includeCropMarks: ui.cropMarks,
      showSleeve: false,
      widthAttr: mmW,
      heightAttr: mmH,
      forVectorExport: true,
    });
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${slug}_Card_Front_${tag}.svg`);
    toast('Downloaded Card Front SVG');
  });

  bindExportClick('btnExpBackSvg', 'Building…', async () => {
    const bleed = document.getElementById('chkCardBleed').checked;
    const mmW = bleed ? '69mm' : '63mm';
    const mmH = bleed ? '94mm' : '88mm';
    const tag = bleed ? 'bleed_69x94mm' : 'trim_63x88mm';
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    const svg = await makeCardSvg('back', 'expcbsvg-', {
      includeBleed: bleed,
      includeGuides: false,
      includeCropMarks: ui.cropMarks,
      widthAttr: mmW,
      heightAttr: mmH,
      forVectorExport: true,
    });
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${slug}_Card_Back_${tag}.svg`);
    toast('Downloaded Card Back SVG');
  });

  bindExportClick('btnExpFrontPsd', 'Building…', async () => {
    const dpi = parseInt(document.getElementById('selCardDpi').value, 10) || 300;
    const bleed = document.getElementById('chkCardBleed').checked;
    const tag = bleed ? 'bleed_69x94mm' : 'trim_63x88mm';
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    toast(`Building Card Front PSD (${dpi} DPI)…`);
    const blob = await makeCardPsdBlob('front', dpi, bleed);
    downloadBlob(blob, `${slug}_Card_Front_${dpi}dpi_${tag}.psd`);
    toast('Downloaded Card Front PSD');
  });

  bindExportClick('btnExpBackPsd', 'Building…', async () => {
    const dpi = parseInt(document.getElementById('selCardDpi').value, 10) || 300;
    const bleed = document.getElementById('chkCardBleed').checked;
    const tag = bleed ? 'bleed_69x94mm' : 'trim_63x88mm';
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    toast(`Building Card Back PSD (${dpi} DPI)…`);
    const blob = await makeCardPsdBlob('back', dpi, bleed);
    downloadBlob(blob, `${slug}_Card_Back_${dpi}dpi_${tag}.psd`);
    toast('Downloaded Card Back PSD');
  });

  // 1:1 Home Proof Sheets & PDFs
  const handleProofSheetExport = async () => {
    const paperKey = (document.getElementById('selProofPaper') && document.getElementById('selProofPaper').value) || 'a4';
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    toast(`Building 1:1 ${paperKey.toUpperCase()} Proof Sheet…`);
    const pages = await buildHomeProofSheetPages(paperKey);
    if (pages.length === 1) {
      downloadBlob(new Blob([pages[0]], { type: 'image/svg+xml;charset=utf-8' }), `${slug}_ProofSheet_1to1_${paperKey.toUpperCase()}.svg`);
      toast('Downloaded 1:1 Proof Sheet (Print at 100% scale)');
    } else {
      pages.forEach((svg, idx) => {
        downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${slug}_ProofSheet_1to1_${paperKey.toUpperCase()}_p${idx + 1}.svg`);
      });
      toast(`Downloaded ${pages.length} Proof Sheet SVGs (Print at 100% scale)`);
    }
  };
  const handleProofSheetPrint = async () => {
    const paperKey = (document.getElementById('selProofPaper') && document.getElementById('selProofPaper').value) || 'a4';
    await printHomeProofSheet(paperKey);
  };
  bindExportClick('btnExpProofSheetCard', 'Building…', handleProofSheetExport);
  bindExportClick('btnExpProofSheetSticker', 'Building…', handleProofSheetExport);
  bindExportClick('btnPrintProofSheetCard', 'Preparing…', handleProofSheetPrint);
  bindExportClick('btnPrintProofSheetSticker', 'Preparing…', handleProofSheetPrint);

  bindExportClick('btnExpCardPdf', 'Building PDF…', async () => {
    const dpi = parseInt(document.getElementById('selCardDpi').value, 10) || 600;
    const bleed = document.getElementById('chkCardBleed').checked;
    const tag = bleed ? 'bleed_69x94mm' : 'trim_63x88mm';
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    toast(`Building 2-Page ${dpi} DPI Print PDF…`);
    const blob = await makeCardPrintPdfBlob(dpi, bleed);
    if (blob) {
      downloadBlob(blob, `${slug}_Card_FrontBack_${dpi}dpi_${tag}.pdf`);
      toast('Downloaded 2-Page Backing Card PDF');
    }
  });

  const handleProofPdfExport = async () => {
    const paperKey = (document.getElementById('selProofPaper') && document.getElementById('selProofPaper').value) || 'a4';
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    toast(`Building exact 1:1 ${paperKey.toUpperCase()} Proof PDF…`);
    const blob = await makeHomeProofPdfBlob(paperKey);
    if (blob) {
      downloadBlob(blob, `${slug}_ProofSheet_1to1_${paperKey.toUpperCase()}.pdf`);
      toast('Downloaded 1:1 Proof Sheet PDF');
    }
  };
  bindExportClick('btnExpProofPdfCard', 'Building…', handleProofPdfExport);
  bindExportClick('btnExpProofPdfSticker', 'Building…', handleProofPdfExport);

  bindExportClick('btnExpGangCardsPdf', 'Building PDF…', async () => {
    const dpi = parseInt(document.getElementById('selCardDpi').value, 10) || 300;
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    toast('Building A4 Gang-Run PDF (9 Backing Cards)…');
    const blob = await makeGangRunCardsPdfBlob(Math.min(300, dpi));
    if (blob) {
      downloadBlob(blob, `${slug}_GangRun_A4_9Cards.pdf`);
      toast('Downloaded A4 Gang-Run Cards PDF');
    }
  });

  bindExportClick('btnExpGangStickersPdf', 'Building PDF…', async () => {
    const res = parseInt(document.getElementById('selStickerRes').value, 10) || 1024;
    const mm = getStickerMm();
    const withWhite = ui.gangStickerWhitePage !== false;
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    toast(`Building ${withWhite ? '2-Page ' : ''}A4 Gang-Run PDF (12 × ${mm}mm Stickers)…`);
    const blob = await makeGangRunStickersPdfBlob(res, withWhite);
    if (blob) {
      const suffix = withWhite ? '_Color+SpotWhite' : '';
      downloadBlob(blob, `${slug}_GangRun_A4_12x${mm}mm${suffix}.pdf`);
      toast(`Downloaded ${withWhite ? '2-Page ' : ''}A4 Gang-Run (${mm}mm) PDF`);
    }
  });

  // Promo Video & Series Lineup
  bindExportClick('btnExpPromoVideo', 'Recording 3s…', async () => {
    const s = stickers[ui.activeIdx];
    const withTilt = document.getElementById('chkVideoTilt').checked;
    toast('Recording 3s foil shimmer clip…');
    const blob = await exportPromoVideoWebm(ui.activeIdx, withTilt);
    if (blob) {
      downloadBlob(blob, `${s.titleText}_${s.badgeNum}_Shimmer_${s.holoStyle || 'prism'}.webm`);
      toast('Downloaded 3s Shimmer Clip (.WebM)');
    }
  });

  bindExportClick('btnExpPromoGif', 'Encoding GIF…', async () => {
    const s = stickers[ui.activeIdx];
    const withTilt = document.getElementById('chkVideoTilt').checked;
    toast('Encoding looping shimmer GIF (24 frames)…');
    const blob = await exportPromoGif(ui.activeIdx, withTilt);
    if (blob) {
      downloadBlob(blob, `${s.titleText}_${s.badgeNum}_Shimmer_${s.holoStyle || 'prism'}.gif`);
      toast('Downloaded Looping Shimmer GIF');
    }
  });

  bindExportClick('btnExpSeriesLineup', 'Rendering…', async () => {
    const aspect = document.getElementById('selLineupAspect').value || '4:5';
    const incCard = document.getElementById('chkLineupCard').checked;
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    toast(`Rendering ${aspect} Full Series Lineup PNG…`);
    const blob = await exportSeriesLineupPng(aspect, incCard);
    downloadBlob(blob, `${slug}_Series_Lineup_${aspect.replace(':', 'x')}.png`);
    toast('Downloaded Full Series Lineup PNG');
  });

  // Pre-flight & Release Kit
  bindExportClick('btnPreflightCheck1', 'Checking…', runPreflightPrintCheck);
  bindExportClick('btnPreflightCheck2', 'Checking…', runPreflightPrintCheck);
  document.getElementById('btnClosePreflight').addEventListener('click', () => {
    document.getElementById('preflightModal').classList.add('hidden');
  });
  bindExportClick('btnPreflightProceed', 'Building Kit…', async () => {
    document.getElementById('preflightModal').classList.add('hidden');
    await exportCompleteReleaseKit();
  });

  // Header Card & Ofuda Strip exports (dynamic preset sizing + Gang-Run A4 + Layered PSD)
  const doExportHeaderPng = async () => {
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    const d = getHeaderCardDims();
    const bleed = !!ui.packBleed;
    const w = bleed ? d.w + 6 : d.w, h = bleed ? d.h + 6 : d.h;
    const tag = bleed ? `bleed_${w}x${h}mm` : `${d.w}x${d.h}mm`;
    toast(`Rendering ${tag} Header Card PNG (300 DPI)…`);
    downloadBlob(await makeHeaderCardPng(300, bleed), `${slug}_HeaderCard_${tag}_300dpi.png`);
    toast('Downloaded Header Card PNG');
  };
  const doExportHeaderSvg = async () => {
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    const d = getHeaderCardDims();
    const bleed = !!ui.packBleed;
    const w = bleed ? d.w + 6 : d.w, h = bleed ? d.h + 6 : d.h;
    const tag = bleed ? `bleed_${w}x${h}mm` : `${d.w}x${d.h}mm`;
    toast('Building Header Card SVG…');
    const svg = await makeHeaderCardSvg('exphcs-', {
      includeGuides: false,
      includeBleed: bleed,
      includeCropMarks: ui.cropMarks,
      widthAttr: `${w}mm`,
      heightAttr: `${h}mm`,
      forVectorExport: true,
    });
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${slug}_HeaderCard_${tag}.svg`);
    toast('Downloaded Header Card SVG');
  };
  const doExportHeaderPdf = async () => {
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    const d = getHeaderCardDims();
    const bleed = !!ui.packBleed;
    const w = bleed ? d.w + 6 : d.w, h = bleed ? d.h + 6 : d.h;
    const tag = bleed ? `bleed_${w}x${h}mm` : `${d.w}x${d.h}mm`;
    toast(`Building ${tag} Header Card PDF…`);
    const pxW = Math.round((w / 25.4) * 300), pxH = Math.round((h / 25.4) * 300);
    const svg = await makeHeaderCardSvg('exphcpdf-', {
      includeGuides: false,
      includeBleed: bleed,
      includeCropMarks: ui.cropMarks,
      widthAttr: `${pxW}px`,
      heightAttr: `${pxH}px`,
    });
    const blob = await makeSinglePagePdfFromSvg(svg, w, h, 300, `${slug} Header Card`);
    if (blob) {
      downloadBlob(blob, `${slug}_HeaderCard_${tag}_300dpi.pdf`);
      toast('Downloaded Header Card PDF');
    }
  };
  const doExportHeaderPsd = async () => {
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    const d = getHeaderCardDims();
    const bleed = !!ui.packBleed;
    const w = bleed ? d.w + 6 : d.w, h = bleed ? d.h + 6 : d.h;
    const tag = bleed ? `bleed_${w}x${h}mm` : `${d.w}x${d.h}mm`;
    toast(`Building Layered Header Card PSD (${tag} · 300 DPI)…`);
    const blob = await makeHeaderCardPsdBlob(300, bleed);
    downloadBlob(blob, `${slug}_HeaderCard_${tag}_Layered.psd`);
    toast('Downloaded Layered Header Card PSD');
  };
  const doExportGangHeaderPdf = async () => {
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    const d = getHeaderCardDims();
    const bleed = !!ui.packBleed;
    toast(`Building A4 Gang-Run PDF (${d.w}×${d.h}mm Header Cards)…`);
    const paperKey = ui.gangPaper || 'a4';
    const blob = await makeGangRunHeaderCardsPdfBlob(300, bleed, paperKey);
    if (blob) {
      downloadBlob(blob, `${slug}_GangRun_${paperKey.toUpperCase()}_HeaderCards_${d.w}x${d.h}mm.pdf`);
      toast('Downloaded Header Cards A4 Gang-Run PDF');
    }
  };

  bindExportClick('btnExpHeaderPng', 'Rendering…', doExportHeaderPng);
  bindExportClick('btnExpHeaderPng2', 'Rendering…', doExportHeaderPng);
  bindExportClick('btnExpHeaderSvg', 'Building…', doExportHeaderSvg);
  bindExportClick('btnExpHeaderSvg2', 'Building…', doExportHeaderSvg);
  bindExportClick('btnExpHeaderPdf', 'Building…', doExportHeaderPdf);
  bindExportClick('btnExpHeaderPdf2', 'Building…', doExportHeaderPdf);
  bindExportClick('btnExpHeaderPsd', 'Building…', doExportHeaderPsd);
  bindExportClick('btnExpHeaderPsd2', 'Building…', doExportHeaderPsd);
  bindExportClick('btnExpGangHeaderPdf', 'Building…', doExportGangHeaderPdf);
  bindExportClick('btnExpGangHeaderPdf2', 'Building…', doExportGangHeaderPdf);

  bindExportClick('btnExpBatchColorwaysZip', 'Building ZIP…', async () => {
    const raw = (document.getElementById('hcBatchColorways')?.value || '').trim();
    const tags = raw.split(/[,\n]+/).map((t) => t.trim()).filter(Boolean);
    if (!tags.length) return toast('Enter at least one colorway tag');
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    const d = getHeaderCardDims();
    const bleed = !!ui.packBleed;
    const w = bleed ? d.w + 6 : d.w, h = bleed ? d.h + 6 : d.h;
    const sizeTag = bleed ? `bleed_${w}x${h}mm` : `${d.w}x${d.h}mm`;
    const zip = new JSZip();
    const origColorway = card.hcColorway;
    try {
      toast(`Building ${tags.length} colorway header cards (${sizeTag})…`);
      for (let i = 0; i < tags.length; i++) {
        card.hcColorway = tags[i];
        const safeTag = tags[i].replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || `run_${i + 1}`;
        const svg = await makeHeaderCardSvg(`bhc${i}-`, {
          includeGuides: false,
          includeBleed: bleed,
          includeCropMarks: ui.cropMarks,
          widthAttr: `${w}mm`,
          heightAttr: `${h}mm`,
          forVectorExport: true,
        });
        zip.file(`svg/${slug}_Header_${safeTag}_${sizeTag}.svg`, svg);
        zip.file(`png_300dpi/${slug}_Header_${safeTag}_${sizeTag}_300dpi.png`, await makeHeaderCardPng(300, bleed));
      }
    } finally {
      card.hcColorway = origColorway;
    }
    downloadBlob(await zip.generateAsync({ type: 'blob' }), `${slug}_HeaderCards_Colorways_${sizeTag}.zip`);
    toast(`Downloaded ${tags.length} colorway headers (.ZIP)`);
  });

  bindExportClick('btnExpOfudaPng', 'Rendering…', async () => {
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    const bleed = !!ui.packBleed;
    const tag = bleed ? 'bleed_36x116mm' : '30x110mm';
    toast(`Rendering ${tag} Ofuda Strip PNG (300 DPI)…`);
    downloadBlob(await makeOfudaStripPng(300, bleed), `${slug}_OfudaStrip_${tag}_300dpi.png`);
    toast('Downloaded Ofuda Strip PNG');
  });
  bindExportClick('btnExpOfudaPdf', 'Building…', async () => {
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    const bleed = !!ui.packBleed;
    const w = bleed ? 36 : 30, h = bleed ? 116 : 110;
    const tag = bleed ? 'bleed_36x116mm' : '30x110mm';
    toast(`Building ${tag} Ofuda Strip PDF…`);
    const pxW = Math.round((w / 25.4) * 300), pxH = Math.round((h / 25.4) * 300);
    const svg = await makeOfudaStripSvg('expofpdf-', {
      includeGuides: false,
      includeBleed: bleed,
      includeCropMarks: ui.cropMarks,
      widthAttr: `${pxW}px`,
      heightAttr: `${pxH}px`,
    });
    const blob = await makeSinglePagePdfFromSvg(svg, w, h, 300, `${slug} Ofuda Strip`);
    if (blob) {
      downloadBlob(blob, `${slug}_OfudaStrip_${tag}_300dpi.pdf`);
      toast('Downloaded Ofuda Strip PDF');
    }
  });
  bindExportClick('btnExpOfudaSvg', 'Building…', async () => {
    const slug = (card.brandLeft || 'SOFUBI').replace(/[^a-zA-Z0-9]+/g, '_');
    const bleed = !!ui.packBleed;
    const w = bleed ? 36 : 30, h = bleed ? 116 : 110;
    const tag = bleed ? 'bleed_36x116mm' : '30x110mm';
    toast('Building Ofuda Strip SVG…');
    const svg = await makeOfudaStripSvg('expofs-', {
      includeGuides: false,
      includeBleed: bleed,
      includeCropMarks: ui.cropMarks,
      widthAttr: `${w}mm`,
      heightAttr: `${h}mm`,
      forVectorExport: true,
    });
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${slug}_OfudaStrip_${tag}.svg`);
    toast('Downloaded Ofuda Strip SVG');
  });

  bindExportClick('btnExpReleaseKit1', 'Building Kit…', exportCompleteReleaseKit);
  bindExportClick('btnExpReleaseKit2', 'Building Kit…', exportCompleteReleaseKit);
}
