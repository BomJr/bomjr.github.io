'use strict';

// backing card sidebar events
// remember: never staple crooked on a header card or collectors will lose their minds
function initCardEvents() {
  document.getElementById('cPalettePreset').addEventListener('change', (e) => {
    const v = e.target.value;
    card.palettePreset = v;
    if (CARD_PALETTES[v]) Object.assign(card, CARD_PALETTES[v]);
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });

  const bindCardColor = (id, prop) => {
    document.getElementById(id).addEventListener('input', (e) => {
      if (card.palettePreset === 'sync') {
        card.palettePreset = 'makie';
        document.getElementById('cPalettePreset').value = 'makie';
      }
      card[prop] = e.target.value;
      renderStage();
      scheduleHistoryCommit();
    });
  };
  bindCardColor('cBaseBg', 'baseBg');
  bindCardColor('cGold', 'gold');
  bindCardColor('cAccent', 'accent');
  bindCardColor('cPatInk', 'patInk');
  bindCardColor('cTextCol', 'textCol');

  bindCard('cPattern', 'pattern');
  bindCard('cPatOp', 'patOp', parseInt, 'vCPatOp', (v) => v + '%');
  bindCard('cPatScale', 'patScale', parseFloat, 'vCPatScale', (v) => v.toFixed(1) + '×');
  bindCard('cPatMarginOnly', 'patMarginOnly');
  bindCard('cFrameStyle', 'frameStyle');
  bindCard('cOverlay', 'overlay');
  bindCard('cOvOp', 'ovOp', parseInt, 'vCOvOp', (v) => v + '%');
  bindCard('cCornerRadius', 'cornerRadius', parseFloat, 'vCCornerRadius', (v) => v.toFixed(1) + 'mm');
  const inpGTex = document.getElementById('inpGroundTex');
  if (inpGTex) {
    inpGTex.addEventListener('change', (e) => {
      readFileAsDataUrl(e.target.files[0], (d) => {
        card.groundTexAssetId = registerArtAsset(d);
        commitHistoryNow();
        syncAllControls();
        renderStage();
        toast('Uploaded custom ground texture');
      });
      e.target.value = '';
    });
  }
  const clrGTex = document.getElementById('btnClearGroundTex');
  if (clrGTex) {
    clrGTex.addEventListener('click', () => {
      card.groundTexAssetId = null;
      commitHistoryNow();
      syncAllControls();
      renderStage();
      toast('Cleared custom ground texture');
    });
  }
  bindCard('cGroundTexOp', 'groundTexOp', parseInt, 'vCGroundTexOp', (v) => v + '%');
  bindCard('cGroundStyle', 'groundStyle');
  bindCard('cGroundHalftone', 'groundHalftone');
  bindCard('cWashiGrain', 'washiGrain');
  bindCard('cWoodblockOffset', 'woodblockOffset');
  bindCard('cGuides', 'showGuides');
  document.getElementById('cMatteProof').addEventListener('change', (e) => {
    ui.matteProof = e.target.checked;
    if (!ui.cmykProof && !ui.matteProof) ui.proofSplit = false;
    syncAllControls();
    renderStage();
  });

  document.getElementById('cHeaderMode').addEventListener('change', (e) => {
    card.headerMode = e.target.value;
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  bindCard('cBrandLeft', 'brandLeft');
  bindCard('cBrandRight', 'brandRight');
  bindCard('cCollabXCol', 'collabXCol');
  bindCard('cHeadEmblem', 'headEmblem');
  bindCard('cHeadFont', 'headFont', null, null, null, true);
  bindCard('cHeadSize', 'headSize', parseFloat, 'vCHeadSize', (v) => v.toFixed(2) + '×');

  document.getElementById('inpLogoLeft').addEventListener('change', (e) => {
    readFileAsDataUrl(e.target.files[0], (d) => {
      card.logoLeftAssetId = registerArtAsset(d);
      commitHistoryNow();
      renderStage();
      toast('Uploaded Left Logo');
    });
  });
  document.getElementById('btnClearLogoLeft').addEventListener('click', () => {
    card.logoLeftAssetId = null;
    commitHistoryNow();
    renderStage();
  });
  bindCard('cLogoLScale', 'logoLeftScale', parseFloat, 'vLogoL', (v) => v.toFixed(2) + '×');

  document.getElementById('inpLogoRight').addEventListener('change', (e) => {
    readFileAsDataUrl(e.target.files[0], (d) => {
      card.logoRightAssetId = registerArtAsset(d);
      commitHistoryNow();
      renderStage();
      toast('Uploaded Right Logo');
    });
  });
  document.getElementById('btnClearLogoRight').addEventListener('click', () => {
    card.logoRightAssetId = null;
    commitHistoryNow();
    renderStage();
  });
  bindCard('cLogoRScale', 'logoRightScale', parseFloat, 'vLogoR', (v) => v.toFixed(2) + '×');

  bindCard('cPreviewSleeve', 'previewSleeve');
  bindCard('cSleeveHolo', 'sleeveHolo');
  document.getElementById('cEggEmblem').addEventListener('change', (e) => {
    card.eggEmblem = e.target.value;
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  document.getElementById('inpEggCustom').addEventListener('change', (e) => {
    readFileAsDataUrl(e.target.files[0], (d) => {
      card.eggCustomAssetId = registerArtAsset(d);
      card.eggEmblem = 'custom-egg';
      commitHistoryNow();
      syncAllControls();
      renderStage();
      toast('Uploaded custom Easter egg emblem');
    });
    e.target.value = '';
  });
  const inpRak = document.getElementById('inpRakkanCustom');
  if (inpRak) {
    inpRak.addEventListener('change', (e) => {
      readFileAsDataUrl(e.target.files[0], (d) => {
        card.rakkanCustomAssetId = registerArtAsset(d);
        card.showRakkan = true;
        commitHistoryNow();
        syncAllControls();
        renderStage();
        toast('Uploaded custom Rakkan studio stamp');
      });
      e.target.value = '';
    });
  }
  const clrRak = document.getElementById('btnClearRakkanCustom');
  if (clrRak) {
    clrRak.addEventListener('click', () => {
      card.rakkanCustomAssetId = null;
      commitHistoryNow();
      renderStage();
      toast('Reverted to text Rakkan stamp');
    });
  }
  const rstCard = document.getElementById('btnResetBackingCard');
  if (rstCard) {
    rstCard.addEventListener('click', () => {
      if (!window.confirm('Reset Backing Card style and layout to defaults?')) return;
      resetBackingCard();
    });
  }

  document.getElementById('btnClearEggCustom').addEventListener('click', () => {
    card.eggCustomAssetId = null;
    commitHistoryNow();
    renderStage();
  });
  bindCard('cEggCaption', 'eggCaption');
  bindCard('cEggOp', 'eggOp', parseInt, 'vCEggOp', (v) => v + '%');

  document.getElementById('cMirrorHeader').addEventListener('change', (e) => {
    card.mirrorHeader = e.target.checked;
    syncAllControls();
    renderStage();
    commitHistoryNow();
  });
  bindCard('cBackEmblem', 'backEmblem');
  bindCard('cBackTitle', 'backTitle');

  document.getElementById('btnAddCredit').addEventListener('click', () => {
    card.credits.push({ label: 'ART:', value: 'YOUR NAME' });
    renderCreditsEditor();
    renderStage();
    commitHistoryNow();
  });
  bindCard('cCredSize', 'credSize', parseFloat, 'vCCredSize', (v) => v.toFixed(1) + 'mm');
  bindCard('cCredTrack', 'credTrack', parseFloat, 'vCCredTrack', (v) => v.toFixed(2) + 'mm');

  bindCard('cShowQr', 'showQr');
  bindCard('cQrUrl', 'qrUrl');
  bindCard('cQrCaption', 'qrCaption');
  bindCard('cQrSize', 'qrSize', parseFloat, 'vCQrSize', (v) => v + 'mm');
  bindCard('cQrPad', 'qrPad', parseFloat, 'vCQrPad', (v) => v.toFixed(1) + 'mm');
  bindCard('cQrEcc', 'qrEcc');
  bindCard('cQrStyle', 'qrStyle');
  bindCard('cQrCenterIcon', 'qrCenterIcon');
  bindCard('cQrWhiteBox', 'qrWhiteBox');
  bindCard('cQrFgCol', 'qrFgCol');
  bindCard('cQrBgCol', 'qrBgCol');
  const rstQrBtn = document.getElementById('btnResetQrCols');
  if (rstQrBtn) {
    rstQrBtn.addEventListener('click', () => {
      card.qrFgCol = '#0c0d10';
      card.qrBgCol = '#ffffff';
      commitHistoryNow();
      syncAllControls();
      renderStage();
    });
  }
  const infoModeSel = document.getElementById('cBackInfoMode');
  if (infoModeSel) {
    infoModeSel.addEventListener('change', (e) => {
      card.backInfoMode = e.target.value;
      syncAllControls();
      renderStage();
      commitHistoryNow();
    });
  }
  bindCard('cStatHeight', 'statHeight');
  bindCard('cStatWeight', 'statWeight');
  bindCard('cStatOrigin', 'statOrigin');
  bindCard('cStatPower', 'statPower', parseInt, 'vCStatPwr');
  bindCard('cStatDefense', 'statDefense', parseInt, 'vCStatDef');
  bindCard('cStatSpeed', 'statSpeed', parseInt, 'vCStatSpd');
  bindCard('cBackLore', 'backLore');
  bindCard('cShowEditionBox', 'showEditionBox');
  bindCard('cEditionTotal', 'editionTotal');
  bindCard('cShowRakkan', 'showRakkan');
  bindCard('cRakkanText', 'rakkanText', null, null, null, true);
  bindCard('cShowKenStamp', 'showKenStamp');
  bindCard('cShowBarcode', 'showBarcode');
  bindCard('cBarcodeFormat', 'barcodeFormat');
  bindCard('cBarcodeVal', 'barcodeVal');
  bindCard('cBarcodePrice', 'barcodePrice');
  bindCard('cFooterText', 'footerText');

  // Dedicated Sofubi Header Card controls
  const hcSizeSel = document.getElementById('hcSize');
  if (hcSizeSel) {
    hcSizeSel.addEventListener('change', (e) => {
      card.hcSize = e.target.value;
      syncAllControls();
      if (ui.mode === 'header-card') applyFitZoom();
      else renderStage();
      commitHistoryNow();
    });
  }
  bindCard('hcCustomW', 'hcCustomW', parseFloat);
  bindCard('hcCustomH', 'hcCustomH', parseFloat);
  bindCard('hcBackTheme', 'hcBackTheme');
  bindCard('hcBagFinish', 'hcBagFinish');
  bindCard('hcStapleCount', 'hcStapleCount', parseInt);
  const inpHcArt = document.getElementById('inpHcCustomArt');
  if (inpHcArt) {
    inpHcArt.addEventListener('change', (e) => {
      readFileAsDataUrl(e.target.files[0], (d) => {
        card.hcCustomArtAssetId = registerArtAsset(d);
        commitHistoryNow();
        renderStage();
        toast('Uploaded dedicated Header Card art');
      });
      e.target.value = '';
    });
  }
  const clrHcArt = document.getElementById('btnClearHcCustomArt');
  if (clrHcArt) {
    clrHcArt.addEventListener('click', () => {
      card.hcCustomArtAssetId = null;
      commitHistoryNow();
      renderStage();
      toast('Reverted Header Card to active sticker head');
    });
  }
  bindCard('hcFrontLayout', 'hcFrontLayout');
  const hcBackSel = document.getElementById('hcBackLayout');
  if (hcBackSel) {
    hcBackSel.addEventListener('change', (e) => {
      card.hcBackLayout = e.target.value;
      syncAllControls();
      renderStage();
      commitHistoryNow();
    });
  }
  bindCard('hcHoleType', 'hcHoleType');
  bindCard('hcShape', 'hcShape');
  bindCard('hcTitleWarp', 'hcTitleWarp');
  bindCard('hcRisoMode', 'hcRisoMode');
  bindCard('hcAgedCard', 'hcAgedCard');
  const hcStampSel = document.getElementById('hcStampMode');
  if (hcStampSel) {
    hcStampSel.addEventListener('change', (e) => {
      card.hcStampMode = e.target.value;
      syncAllControls();
      renderStage();
      commitHistoryNow();
    });
  }
  bindCard('hcStampTop', 'hcStampTop');
  bindCard('hcStampBottom', 'hcStampBottom');
  bindCard('hcStampCenter', 'hcStampCenter');
  bindCard('hcColorway', 'hcColorway');
  bindCard('hcMaterial', 'hcMaterial');
  bindCard('hcCopyright', 'hcCopyright');
  bindCard('hcAgeNote', 'hcAgeNote');
  bindCard('hcCautionBody', 'hcCautionBody');
  bindCard('hcShowBackQr', 'hcShowBackQr');

  const setHeaderView = (mode) => {
    ui.headerView = mode;
    ui.headerFolded = mode !== 'flat';
    syncAllControls();
    if (ui.mode === 'header-card') applyFitZoom();
    else renderStage();
  };
  const bFlat = document.getElementById('btnHcViewFlat');
  const bFront = document.getElementById('btnHcViewFront');
  const bBack = document.getElementById('btnHcViewBack');
  const b3d = document.getElementById('btnHcView3d');
  if (bFlat) bFlat.addEventListener('click', () => setHeaderView('flat'));
  if (bFront) bFront.addEventListener('click', () => setHeaderView('folded-front'));
  if (bBack) bBack.addEventListener('click', () => setHeaderView('folded-back'));
  if (b3d) b3d.addEventListener('click', () => setHeaderView('flip-3d'));
}
