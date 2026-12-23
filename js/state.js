'use strict';

// EMBEDDED_STATE is declared inline in index.html so standalone HTML exports can inject saved heads.
// app state, undo/redo history, indexeddb autosave, and content-hashed image store
// deduplicating base64 images here saved my browser tab from eating 2gb of ram

// Single binary store keyed by content-hash ID: { [assetId]: "data:image/..." }
let artAssets = {};

function hashDataUrl(str) {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const len = str.length;
  const step = len > 4096 ? Math.floor(len / 2048) : 1;
  for (let i = 0; i < len; i += step) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  // Always fold tail characters so subtle end differences don't collide
  for (let i = Math.max(0, len - 64); i < len; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ ch, 0xc2b2ae35);
  }
  return `img_${len.toString(36)}_${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}`;
}

function registerArtAsset(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const id = hashDataUrl(dataUrl);
  if (!artAssets[id]) artAssets[id] = dataUrl;
  return id;
}

function getArtAsset(assetId) {
  return (assetId && artAssets[assetId]) || null;
}

function getStickerArtUrl(s) {
  if (!s) return null;
  return getArtAsset(s.artCleanAssetId) || getArtAsset(s.artEditedAssetId) || getArtAsset(s.artRawAssetId);
}

function getStickerRawArtUrl(s) {
  return s ? getArtAsset(s.artRawAssetId) : null;
}

function getStickerSourceArtUrl(s) {
  if (!s) return null;
  return getArtAsset(s.artEditedAssetId) || getArtAsset(s.artRawAssetId);
}

function hasStickerArt(s) {
  return !!(s && (getArtAsset(s.artCleanAssetId) || getArtAsset(s.artEditedAssetId) || getArtAsset(s.artRawAssetId)));
}

function getSlotThumbUrl(slot) {
  if (!slot) return null;
  return getArtAsset(slot.cleanAssetId) || getArtAsset(slot.editedAssetId) || getArtAsset(slot.rawAssetId);
}

function getStickerCrestUrl(s) {
  return s ? getArtAsset(s.crestCustomAssetId) : null;
}

function getCardLogoLeftUrl() {
  return getArtAsset(card.logoLeftAssetId);
}

function getCardLogoRightUrl() {
  return getArtAsset(card.logoRightAssetId);
}

function getCardEggCustomUrl() {
  return getArtAsset(card.eggCustomAssetId);
}

function getCardRakkanCustomUrl() {
  return getArtAsset(card.rakkanCustomAssetId);
}

function getCardGroundTexUrl() {
  return getArtAsset(card.groundTexAssetId);
}

function getCardHeaderArtUrl() {
  return getArtAsset(card.hcCustomArtAssetId);
}

const HEAD_ASSET_FIELDS = ['rawAssetId', 'editedAssetId', 'cleanAssetId'];
const STICKER_ASSET_FIELDS = ['artRawAssetId', 'artEditedAssetId', 'artCleanAssetId', 'crestCustomAssetId'];
const CARD_ASSET_FIELDS = ['logoLeftAssetId', 'logoRightAssetId', 'eggCustomAssetId', 'rakkanCustomAssetId', 'groundTexAssetId', 'hcCustomArtAssetId'];

function collectAssetIdsFromObject(targetSet, obj, fields) {
  if (!obj) return;
  for (const f of fields) {
    if (obj[f]) targetSet.add(obj[f]);
  }
}

function collectAssetIdsFromList(targetSet, list, fields) {
  if (!Array.isArray(list)) return;
  for (const item of list) {
    collectAssetIdsFromObject(targetSet, item, fields);
  }
}

function getReferencedArtAssets() {
  const used = new Set();
  collectAssetIdsFromList(used, headLibrary, HEAD_ASSET_FIELDS);
  collectAssetIdsFromList(used, stickers, STICKER_ASSET_FIELDS);
  collectAssetIdsFromObject(used, card, CARD_ASSET_FIELDS);
  const out = {};
  used.forEach((id) => {
    if (artAssets[id]) out[id] = artAssets[id];
  });
  return out;
}

function getArtAssetsStats() {
  const refs = getReferencedArtAssets();
  const keys = Object.keys(refs);
  let bytes = 0;
  for (const k of keys) {
    const str = refs[k] || '';
    const comma = str.indexOf(',');
    const payloadLen = comma >= 0 ? str.length - comma - 1 : str.length;
    bytes += Math.round(payloadLen * 0.75);
  }
  const sizeLabel = bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : bytes >= 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${bytes} B`;
  const count = keys.length;
  const label = typeof tAssetStats === 'function' ? tAssetStats(count, sizeLabel) : (count ? `${count} img · ${sizeLabel}` : '0 imgs');
  return { count, bytes, sizeLabel, label };
}

// garbage collector for old head uploads, like clearing out shipping boxes before your partner notices
function pruneUnusedArtAssets() {
  const used = new Set();
  collectAssetIdsFromList(used, headLibrary, HEAD_ASSET_FIELDS);
  collectAssetIdsFromList(used, stickers, STICKER_ASSET_FIELDS);
  collectAssetIdsFromObject(used, card, CARD_ASSET_FIELDS);
  const scanSnap = (snap) => {
    if (!snap) return;
    collectAssetIdsFromList(used, snap.stickers, STICKER_ASSET_FIELDS);
    collectAssetIdsFromList(used, snap.headLibrary, HEAD_ASSET_FIELDS);
    collectAssetIdsFromObject(used, snap.card, CARD_ASSET_FIELDS);
  };
  historyPast.forEach(scanSnap);
  historyFuture.forEach(scanSnap);
  scanSnap(lastHistorySnapshot);
  Object.keys(artAssets).forEach((id) => {
    if (!used.has(id)) delete artAssets[id];
  });
}

function normalizeCardState(rawCard) {
  const next = { ...rawCard };
  if (!next.logoLeftAssetId && next.logoLeftData) next.logoLeftAssetId = registerArtAsset(next.logoLeftData);
  if (!next.logoRightAssetId && next.logoRightData) next.logoRightAssetId = registerArtAsset(next.logoRightData);
  if (!next.eggCustomAssetId && next.eggCustomDataUrl) next.eggCustomAssetId = registerArtAsset(next.eggCustomDataUrl);
  if (!next.qrStyle) next.qrStyle = next.qrRounded ? 'rounded' : 'classic';
  if (!next.qrCenterIcon) next.qrCenterIcon = 'none';
  if (!next.hcSize || (next.hcSize !== 'custom' && !HEADER_CARD_SIZES[next.hcSize])) next.hcSize = '100x80';
  if (!next.hcFrontLayout) next.hcFrontLayout = 'left-art';
  if (!next.hcBackLayout) next.hcBackLayout = 'caution';
  if (!next.hcHoleType) next.hcHoleType = 'none';
  if (typeof next.hcColorway !== 'string') next.hcColorway = '1ST COLOR';
  if (typeof next.hcMaterial !== 'string') next.hcMaterial = 'PVC / SOFT VINYL · MADE IN JAPAN';
  if (typeof next.hcCopyright !== 'string') next.hcCopyright = '';
  if (typeof next.hcAgeNote !== 'string') next.hcAgeNote = '対象年齢15歳以上 / FOR ADULT COLLECTORS AGES 15+';
  if (typeof next.hcCautionBody !== 'string') {
    next.hcCautionBody = '小さな部品があります。誤飲・窒息の危険がありますので小さなお子様には与えないでください。高温多湿・直射日光を避けて保管してください。';
  }
  if (typeof next.hcShowBackQr !== 'boolean') next.hcShowBackQr = false;
  if (!next.hcShape) next.hcShape = 'rect';
  if (!next.hcTitleWarp) next.hcTitleWarp = 'none';
  if (typeof next.hcRisoMode !== 'boolean') next.hcRisoMode = false;
  if (typeof next.hcAgedCard !== 'boolean') next.hcAgedCard = false;
  if (!next.hcStampMode) next.hcStampMode = 'none';
  if (typeof next.hcStampTop !== 'string') next.hcStampTop = 'LIMITED EDITION';
  if (typeof next.hcStampBottom !== 'string') next.hcStampBottom = 'SOFT VINYL TOY';
  if (typeof next.hcStampCenter !== 'string') next.hcStampCenter = '限定';
  if (typeof next.cornerRadius !== 'number') next.cornerRadius = 2.5;
  if (typeof next.groundTexOp !== 'number') next.groundTexOp = 28;
  if (!next.backInfoMode) next.backInfoMode = 'lore';
  if (typeof next.statHeight !== 'string') next.statHeight = '45m';
  if (typeof next.statWeight !== 'string') next.statWeight = '22,000t';
  if (typeof next.statOrigin !== 'string') next.statOrigin = 'TOKYO BAY';
  if (typeof next.statPower !== 'number') next.statPower = 85;
  if (typeof next.statDefense !== 'number') next.statDefense = 70;
  if (typeof next.statSpeed !== 'number') next.statSpeed = 60;
  if (!next.qrFgCol) next.qrFgCol = '#0c0d10';
  if (!next.qrBgCol) next.qrBgCol = '#ffffff';
  if (typeof next.hcCustomW !== 'number') next.hcCustomW = 120;
  if (typeof next.hcCustomH !== 'number') next.hcCustomH = 90;
  if (!next.hcBackTheme) next.hcBackTheme = 'match';
  if (!next.hcBagFinish) next.hcBagFinish = 'clear';
  if (![1, 2, 3].includes(Number(next.hcStapleCount))) next.hcStapleCount = 2;
  delete next.logoLeftData;
  delete next.logoRightData;
  delete next.eggCustomDataUrl;
  return next;
}

function normalizeHeadSlot(slot) {
  const bgMode = typeof slot.bgMode === 'string'
    ? slot.bgMode
    : slot.removeBlackBg
    ? 'black'
    : 'none';
  const next = {
    id: slot.id || `head_${Date.now().toString(36)}`,
    label: slot.label || 'Head',
    swatch: slot.swatch || '#E01B24',
    rawAssetId: slot.rawAssetId || null,
    editedAssetId: slot.editedAssetId || null,
    cleanAssetId: slot.cleanAssetId || null,
    bgMode,
    bgColor: slot.bgColor || '#ffffff',
    bgTol: typeof slot.bgTol === 'number' ? slot.bgTol : 42,
  };
  // Migrate legacy inline base64 properties automatically
  if (!next.rawAssetId && slot.rawDataUrl) next.rawAssetId = registerArtAsset(slot.rawDataUrl);
  if (!next.editedAssetId && slot.editedDataUrl) next.editedAssetId = registerArtAsset(slot.editedDataUrl);
  if (!next.cleanAssetId && slot.cleanDataUrl) next.cleanAssetId = registerArtAsset(slot.cleanDataUrl);
  return next;
}

function getStickerMm() {
  const v = Number(ui.stickerMm);
  return v === 52 || v === 60 ? v : 48;
}

const HEADER_CARD_SIZES = {
  '100x80': { w: 100, h: 80, label: '100×80mm (Mini · 40mm Folded)' },
  '120x90': { w: 120, h: 90, label: '120×90mm (Std · 45mm Folded)' },
  '140x100': { w: 140, h: 100, label: '140×100mm (Med · 50mm Folded)' },
  '160x110': { w: 160, h: 110, label: '160×110mm (Kaiju · 55mm Folded)' },
};

function getHeaderCardDims() {
  if (card.hcSize === 'custom') {
    const w = Math.max(60, Math.min(220, Math.round(Number(card.hcCustomW) || 120)));
    const h = Math.max(50, Math.min(160, Math.round(Number(card.hcCustomH) || 90)));
    return { w, h, label: `${w}×${h}mm (Custom)` };
  }
  return HEADER_CARD_SIZES[card.hcSize] || HEADER_CARD_SIZES['100x80'];
}

function getWhiteMaskSummary(layersOpt) {
  const L = layersOpt || ui.whiteMaskLayers || { art: true, title: true, crestBadge: true, border: true };
  const map = [
    ['art', 'Creature Art'],
    ['title', 'Title'],
    ['crestBadge', 'Crest & Badges'],
    ['border', 'Border & Center Fill'],
  ];
  const solid = [];
  const foil = [];
  map.forEach(([k, lbl]) => {
    if (L[k] !== false) solid.push(lbl);
    else foil.push(lbl);
  });
  return {
    solidKeys: map.filter(([k]) => L[k] !== false).map(([k]) => k),
    solidLabel: solid.length ? solid.join(', ') : 'None (Full Foil)',
    foilLabel: foil.length ? foil.join(', ') : 'None (All Solid Underbase)',
  };
}

function buildSerializedStudioPayload() {
  return {
    version: 5,
    artAssets: getReferencedArtAssets(),
    headLibrary: headLibrary.map((h) => ({ ...h })),
    stickers: stickers.map((s) => ({ ...s })),
    card: { ...card, credits: card.credits.map((c) => ({ ...c })) },
    stylePresets,
    activeIdx: ui.activeIdx,
    exportPrefs: {
      stickerMm: getStickerMm(),
      stickerBleed: !!ui.stickerBleed,
      gangStickerWhitePage: ui.gangStickerWhitePage !== false,
      packBleed: !!ui.packBleed,
      chokeMm: ui.chokeMm,
      whiteMaskLayers: { ...ui.whiteMaskLayers },
    },
  };
}

function applyLoadedStudioState(saved, opts) {
  if (!saved || typeof saved !== 'object') return false;
  const replaceAssets = !!(opts && opts.replaceAssets);
  if (replaceAssets) artAssets = {};
  if (saved.artAssets && typeof saved.artAssets === 'object') {
    Object.keys(saved.artAssets).forEach((id) => {
      if (typeof saved.artAssets[id] === 'string') artAssets[id] = saved.artAssets[id];
    });
  }
  if (Array.isArray(saved.headLibrary) && saved.headLibrary.length) {
    headLibrary = saved.headLibrary.map(normalizeHeadSlot);
  }
  if (Array.isArray(saved.stickers) && saved.stickers.length) {
    stickers = saved.stickers.map((x) => makeSticker(x));
  }
  if (saved.card) {
    card = normalizeCardState({ ...card, ...saved.card });
  }
  if (Array.isArray(saved.stylePresets)) {
    if (saved.stylePresets.length || replaceAssets) {
      stylePresets = saved.stylePresets;
      saveStylePresetsToLocal();
    }
  }
  if (typeof saved.activeIdx === 'number') {
    ui.activeIdx = Math.max(0, Math.min(stickers.length - 1, saved.activeIdx));
  } else if (replaceAssets) {
    ui.activeIdx = 0;
  }
  if (saved.exportPrefs && typeof saved.exportPrefs === 'object') {
    if ([48, 52, 60].includes(Number(saved.exportPrefs.stickerMm))) {
      ui.stickerMm = Number(saved.exportPrefs.stickerMm);
    }
    if (typeof saved.exportPrefs.stickerBleed === 'boolean') {
      ui.stickerBleed = saved.exportPrefs.stickerBleed;
    }
    if (typeof saved.exportPrefs.gangStickerWhitePage === 'boolean') {
      ui.gangStickerWhitePage = saved.exportPrefs.gangStickerWhitePage;
    }
    if (typeof saved.exportPrefs.packBleed === 'boolean') {
      ui.packBleed = saved.exportPrefs.packBleed;
    }
    if (typeof saved.exportPrefs.chokeMm === 'number' && !isNaN(saved.exportPrefs.chokeMm)) {
      ui.chokeMm = Math.max(0, Math.min(0.5, saved.exportPrefs.chokeMm));
    }
    if (saved.exportPrefs.whiteMaskLayers && typeof saved.exportPrefs.whiteMaskLayers === 'object') {
      ui.whiteMaskLayers = {
        art: saved.exportPrefs.whiteMaskLayers.art !== false,
        title: saved.exportPrefs.whiteMaskLayers.title !== false,
        crestBadge: saved.exportPrefs.whiteMaskLayers.crestBadge !== false,
        border: saved.exportPrefs.whiteMaskLayers.border !== false,
      };
    }
  }
  pruneUnusedArtAssets();
  return true;
}

let headLibrary = [
  { id: 'pink', label: '01 Pink', swatch: '#E01B24', rawAssetId: null, editedAssetId: null, cleanAssetId: null, bgMode: 'none', bgColor: '#ffffff', bgTol: 42 },
  { id: 'green', label: '02 Green', swatch: '#15A34A', rawAssetId: null, editedAssetId: null, cleanAssetId: null, bgMode: 'none', bgColor: '#ffffff', bgTol: 42 },
  { id: 'blue', label: '03 Blue', swatch: '#0099CC', rawAssetId: null, editedAssetId: null, cleanAssetId: null, bgMode: 'none', bgColor: '#ffffff', bgTol: 42 },
  { id: 'purple', label: '04 Purple', swatch: '#E31888', rawAssetId: null, editedAssetId: null, cleanAssetId: null, bgMode: 'none', bgColor: '#ffffff', bgTol: 42 },
  { id: 'red', label: '05 Red', swatch: '#FF2A55', rawAssetId: null, editedAssetId: null, cleanAssetId: null, bgMode: 'none', bgColor: '#ffffff', bgTol: 42 },
];
let pendingSlotUploadIdx = null;
const STYLE_PRESET_KEYS = [
  'borderStyle', 'layoutMode', 'borderW', 'cornerScale', 'patternDens', 'keyline',
  'cornerInlay', 'cornerInlayCol', 'roughBorder',
  'titleFont', 'arch', 'titleSize', 'titleTrack', 'titleY', 'extrude', 'outline', 'titleHalftone', 'titleJitter', 'dieCutCorners', 'inkBleed',
  'crestMode', 'kanjiFont', 'kanjiThick', 'kamonType', 'crestShape',
  'badgePrefix', 'badgeFont', 'showPlate', 'tategakiSide', 'tategakiText',
  'titleFill', 'centerFillMode', 'centerFillCol', 'centerFillOp',
];
const SYNC_CARD_EXTRA_KEYS = ['plateText', 'artScale', 'artX', 'artY', 'artRot', 'artFlipX', 'artShadow'];
let stylePresets = [];
try {
  const _rawPresets = localStorage.getItem('prism_seal_style_presets_v1');
  if (_rawPresets) {
    const _parsed = JSON.parse(_rawPresets);
    if (Array.isArray(_parsed)) stylePresets = _parsed;
  }
} catch (e) {}

function saveStylePresetsToLocal() {
  try { localStorage.setItem('prism_seal_style_presets_v1', JSON.stringify(stylePresets)); } catch (e) {}
}

function openStudioDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('No IndexedDB'));
    const req = indexedDB.open('KubiStudioDB_v1', 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains('state')) {
        req.result.createObjectStore('state');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const ACTIVE_PROJECT_LS_KEY = 'haku_press_active_project_id_v1';
let activeProjectId = null;
try {
  activeProjectId = localStorage.getItem(ACTIVE_PROJECT_LS_KEY) || null;
} catch (e) {}

function setActiveProjectId(id) {
  activeProjectId = id || null;
  try {
    if (activeProjectId) localStorage.setItem(ACTIVE_PROJECT_LS_KEY, activeProjectId);
    else localStorage.removeItem(ACTIVE_PROJECT_LS_KEY);
  } catch (e) {}
}

async function idbGetKey(key) {
  const db = await openStudioDB();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('state', 'readonly');
      const req = tx.objectStore('state').get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

async function idbPutKey(key, val) {
  const db = await openStudioDB();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction('state', 'readwrite');
      tx.objectStore('state').put(val, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function idbDeleteKey(key) {
  const db = await openStudioDB();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction('state', 'readwrite');
      tx.objectStore('state').delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function listSavedProjects() {
  try {
    const idx = await idbGetKey('projects_index');
    return Array.isArray(idx) ? idx : [];
  } catch (err) {
    return [];
  }
}

async function updateProjectIndexEntry(id, nameOverride) {
  const list = await listSavedProjects();
  const now = Date.now();
  const existing = list.find((p) => p.id === id);
  const meta = {
    id,
    name: (nameOverride || (existing && existing.name) || card.brandLeft || 'Untitled Project').trim(),
    studioName: (card.brandLeft || 'Studio').trim(),
    plateCount: stickers.length,
    updatedAt: now,
  };
  const next = [meta, ...list.filter((p) => p.id !== id)];
  await idbPutKey('projects_index', next);
  return meta;
}

async function persistStudioState() {
  try {
    const payload = buildSerializedStudioPayload();
    const db = await openStudioDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('state', 'readwrite');
      const store = tx.objectStore('state');
      store.put(payload, 'autosave');
      if (activeProjectId) store.put(payload, activeProjectId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    if (activeProjectId) {
      await updateProjectIndexEntry(activeProjectId, null);
    }
  } catch (err) {
    // Ignore storage restrictions in private/sandboxed frames
  }
}

async function saveCurrentAsNewProject(rawName) {
  const name = String(rawName || '').trim() || card.brandLeft || 'Untitled Toy Line';
  const id = `proj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const payload = buildSerializedStudioPayload();
  await idbPutKey(id, payload);
  await idbPutKey('autosave', payload);
  setActiveProjectId(id);
  return await updateProjectIndexEntry(id, name);
}

async function loadSavedProjectById(id) {
  if (!id) return false;
  // Save outgoing active slot before switching
  await persistStudioState();
  const saved = await idbGetKey(id);
  if (!saved) return false;
  applyLoadedStudioState(saved, { replaceAssets: true });
  await idbPutKey('autosave', buildSerializedStudioPayload());
  setActiveProjectId(id);
  historyPast.length = 0;
  historyFuture.length = 0;
  lastHistorySnapshot = captureStudioSnapshot();
  syncHistoryButtons();
  syncAllControls();
  await loadActiveFonts();
  if (ui.autoFit) applyFitZoom();
  else renderStage();
  return true;
}

async function renameSavedProject(id, newName) {
  const clean = String(newName || '').trim();
  if (!id || !clean) return false;
  const list = await listSavedProjects();
  const target = list.find((p) => p.id === id);
  if (!target) return false;
  target.name = clean;
  target.updatedAt = Date.now();
  await idbPutKey('projects_index', list);
  return true;
}

async function duplicateSavedProject(id) {
  const list = await listSavedProjects();
  const srcMeta = list.find((p) => p.id === id);
  const srcData = await idbGetKey(id);
  if (!srcMeta || !srcData) return null;
  const copyId = `proj_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  await idbPutKey(copyId, srcData);
  const copyMeta = {
    ...srcMeta,
    id: copyId,
    name: `${srcMeta.name} (Copy)`,
    updatedAt: Date.now(),
  };
  await idbPutKey('projects_index', [copyMeta, ...list]);
  return copyMeta;
}

async function deleteSavedProject(id) {
  const list = await listSavedProjects();
  const next = list.filter((p) => p.id !== id);
  await idbDeleteKey(id);
  await idbPutKey('projects_index', next);
  if (activeProjectId === id) setActiveProjectId(null);
}

let autosaveTimer = null;
function scheduleAutosave() {
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => {
    persistStudioState();
  }, 420);
}

async function loadPersistedStudioState() {
  try {
    if (activeProjectId) {
      const list = await listSavedProjects();
      if (list.some((p) => p.id === activeProjectId)) {
        const projData = await idbGetKey(activeProjectId);
        if (projData) return projData;
      } else {
        setActiveProjectId(null);
      }
    }
    return await idbGetKey('autosave');
  } catch (err) {
    return null;
  }
}

async function clearPersistedStudioState() {
  clearTimeout(autosaveTimer);
  setActiveProjectId(null);
  try {
    await idbDeleteKey('autosave');
  } catch (err) {
    // Ignore storage restrictions in private/sandboxed frames
  }
}

function createDefaultHeadLibrary() {
  return [
    { id: 'pink', label: '01 Pink', swatch: '#E01B24', rawAssetId: null, editedAssetId: null, cleanAssetId: null, bgMode: 'none', bgColor: '#ffffff', bgTol: 42 },
    { id: 'green', label: '02 Green', swatch: '#15A34A', rawAssetId: null, editedAssetId: null, cleanAssetId: null, bgMode: 'none', bgColor: '#ffffff', bgTol: 42 },
    { id: 'blue', label: '03 Blue', swatch: '#0099CC', rawAssetId: null, editedAssetId: null, cleanAssetId: null, bgMode: 'none', bgColor: '#ffffff', bgTol: 42 },
    { id: 'purple', label: '04 Purple', swatch: '#E31888', rawAssetId: null, editedAssetId: null, cleanAssetId: null, bgMode: 'none', bgColor: '#ffffff', bgTol: 42 },
    { id: 'red', label: '05 Red', swatch: '#FF2A55', rawAssetId: null, editedAssetId: null, cleanAssetId: null, bgMode: 'none', bgColor: '#ffffff', bgTol: 42 },
  ];
}

function createDefaultStickers(idObj) {
  const id = idObj || INITIAL_IDENTITY;
  return [
    makeSticker({ name: 'No. 01 Pink Box', badgeNum: '01', titleText: id.toyName, plateText: id.studioName, borderStyle: 'raimon', col1: '#E01B24', col2: '#990C15', gold: '#DDB241', accent: '#8E1616' }),
    makeSticker({ name: 'No. 02 Green Blade', badgeNum: '02', titleText: id.toyName, plateText: id.studioName, borderStyle: 'kikko', col1: '#15A34A', col2: '#09632B', gold: '#DDB241', accent: '#0A6B30' }),
    makeSticker({ name: 'No. 03 Blue Chrome', badgeNum: '03', titleText: id.toyName, plateText: id.studioName, borderStyle: 'asanoha', titleFill: 'chrome', col1: '#0099CC', col2: '#15B3B8', gold: '#C99824', accent: '#0B3B5E' }),
    makeSticker({ name: 'No. 04 Purple Chain', badgeNum: '04', titleText: id.toyName, plateText: id.studioName, borderStyle: 'hanabishi', col1: '#E31888', col2: '#6D1168', gold: '#C99B2E', accent: '#531166', cornerInlay: true, cornerInlayCol: '#531166' }),
    makeSticker({ name: 'No. 05 Red Spear', badgeNum: '05', titleText: id.toyName, plateText: id.studioName, borderStyle: 'sayagata', titleFill: 'sunset', col1: '#FF2A55', col2: '#8B0B2A', gold: '#E5B83B', accent: '#6B0D22', cornerInlay: true, cornerInlayCol: '#4a0818' }),
  ];
}

function createDefaultCard(idObj) {
  const id = idObj || INITIAL_IDENTITY;
  return {
    palettePreset: 'makie',
    baseBg: '#111114',
    gold: '#d6a842',
    accent: '#b82025',
    patInk: '#d6a842',
    textCol: '#f5f2ea',

    pattern: 'sayagata',
    patOp: 16,
    patScale: 1.0,
    patMarginOnly: false,

    groundStyle: 'solid',
    groundHalftone: false,
    washiGrain: false,
    woodblockOffset: false,
    frameStyle: 'plateB',
    overlay: 'none',
    ovOp: 45,
    showGuides: true,

    headerMode: 'brand',
    brandLeft: id.studioName,
    brandRight: id.toyName,
    collabXCol: '#e01b24',
    headEmblem: 'kiku',
    headFont: 'Alfa Slab One',
    headSize: 1.0,
    logoLeftAssetId: null,
    logoRightAssetId: null,
    logoLeftScale: 1.0,
    logoRightScale: 1.0,

    previewSleeve: true,
    sleeveHolo: true,
    eggEmblem: 'crane-sun',
    eggCustomAssetId: null,
    eggCaption: id.eggCaption,
    eggOp: 26,

    mirrorHeader: true,
    backEmblem: 'kiri',
    backTitle: id.studioName,

    credits: [
      { label: 'TOY:', value: id.studioName },
      { label: 'CHARACTER:', value: id.toyName },
      { label: 'SERIES:', value: 'PRISM SEAL 01' },
    ],
    credSize: 2.2,
    credTrack: 0.25,

    showQr: true,
    qrUrl: id.qrUrl,
    qrCaption: id.qrCaption,
    qrSize: 27,
    qrPad: 2.5,
    qrEcc: 'M',
    qrStyle: 'classic',
    qrCenterIcon: 'none',
    qrRounded: false,
    qrWhiteBox: true,

    backLore: '',
    showEditionBox: false,
    editionTotal: '50',
    showRakkan: false,
    rakkanText: '首',
    rakkanCustomAssetId: null,
    showKenStamp: false,
    showBarcode: false,
    barcodeFormat: 'CODE128',
    barcodeVal: '4589000100014',
    barcodePrice: '¥1,200 · ED-01',
    footerText: id.footerText,
    hcSize: '100x80',
    hcFrontLayout: 'left-art',
    hcBackLayout: 'caution',
    hcHoleType: 'none',
    hcColorway: '1ST COLOR',
    hcMaterial: 'PVC / SOFT VINYL · MADE IN JAPAN',
    hcCopyright: '',
    hcAgeNote: '対象年齢15歳以上 / FOR ADULT COLLECTORS AGES 15+',
    hcCautionBody: '小さな部品があります。誤飲・窒息の危険がありますので小さなお子様には与えないでください。高温多湿・直射日光を避けて保管してください。',
    hcShowBackQr: false,
    hcShape: 'rect',
    hcTitleWarp: 'none',
    hcRisoMode: false,
    hcAgedCard: false,
    hcStampMode: 'none',
    hcStampTop: 'LIMITED EDITION',
    hcStampBottom: 'SOFT VINYL TOY',
    hcStampCenter: '限定',
    cornerRadius: 2.5,
    groundTexAssetId: null,
    groundTexOp: 28,
    backInfoMode: 'lore',
    statHeight: '45m',
    statWeight: '22,000t',
    statOrigin: 'TOKYO BAY',
    statPower: 85,
    statDefense: 70,
    statSpeed: 60,
    qrFgCol: '#0c0d10',
    qrBgCol: '#ffffff',
  hcCustomW: 120,
  hcCustomH: 90,
  hcCustomArtAssetId: null,
  hcBackTheme: 'match',
  hcBagFinish: 'clear',
  hcStapleCount: 2,
    hcCustomW: 120,
    hcCustomH: 90,
    hcCustomArtAssetId: null,
    hcBackTheme: 'match',
    hcBagFinish: 'clear',
    hcStapleCount: 2,
  };
}

// nuke the current session and start fresh (still easier than winning an ig lottery drop)
async function resetStudioProject() {
  const freshId = generateSofubiIdentity();
  artAssets = {};
  headLibrary = createDefaultHeadLibrary();
  stickers = createDefaultStickers(freshId);
  card = createDefaultCard(freshId);
  ui.activeIdx = 0;
  ui.stickerMm = 48;
  ui.stickerBleed = false;
  ui.gangStickerWhitePage = true;
  ui.packBleed = false;
  ui.chokeMm = 0.2;
  ui.whiteMaskLayers = { art: true, title: true, crestBadge: true, border: true };
  historyPast.length = 0;
  historyFuture.length = 0;
  lastHistorySnapshot = captureStudioSnapshot();
  await clearPersistedStudioState();
  syncHistoryButtons();
  syncAllControls();
  loadActiveFonts().then(() => (ui.autoFit ? applyFitZoom() : renderStage()));
  toast(`Started fresh project: ${freshId.studioName}`);
}

function resetActiveSticker() {
  const cur = stickers[ui.activeIdx];
  const fresh = makeSticker({
    name: cur.name,
    badgePrefix: cur.badgePrefix,
    badgeNum: cur.badgeNum,
    titleText: cur.titleText,
    plateText: cur.plateText,
    artLibraryId: cur.artLibraryId,
    artRawAssetId: cur.artRawAssetId,
    artEditedAssetId: cur.artEditedAssetId,
    artCleanAssetId: cur.artCleanAssetId,
    artBgMode: cur.artBgMode,
    artBgColor: cur.artBgColor,
    artBgTol: cur.artBgTol,
    artDefringe: cur.artDefringe,
  });
  stickers[ui.activeIdx] = fresh;
  commitHistoryNow();
  syncAllControls();
  loadActiveFonts().then(renderStage);
  toast(`Reset style on Plate ${cur.badgeNum || ui.activeIdx + 1}`);
}

function resetBackingCard() {
  const keepId = {
    studioName: card.brandLeft || INITIAL_IDENTITY.studioName,
    toyName: card.brandRight || INITIAL_IDENTITY.toyName,
    eggCaption: card.eggCaption || INITIAL_IDENTITY.eggCaption,
    qrUrl: card.qrUrl || INITIAL_IDENTITY.qrUrl,
    qrCaption: card.qrCaption || INITIAL_IDENTITY.qrCaption,
    footerText: card.footerText || INITIAL_IDENTITY.footerText,
  };
  card = createDefaultCard(keepId);
  commitHistoryNow();
  syncAllControls();
  loadActiveFonts().then(renderStage);
  toast('Reset Backing Card to default layout');
}

function makeSticker(o) {
  const src = o || {};
  const st = {
    name: 'No. 01 Crimson',
    borderStyle: 'raimon',
    cornerStyle: 'match',
    borderFill: 'solid',
    dieCutShape: 'square',
    layoutMode: 'rails',
    borderW: 1.0,
    cornerScale: 1.0,
    patternDens: 1.0,
    keyline: 3.0,
    cornerInlay: false,
    cornerInlayCol: '#531166',
    roughBorder: false,

    titleText: INITIAL_IDENTITY.toyName,
    subTitleText: '',
    titleFont: 'Alfa Slab One',
    arch: 18,
    titleSize: 136,
    titleTrack: 6,
    titleY: 188,
    extrude: 18,
    outline: 16,
    titleHalftone: false,
    titleJitter: false,
    dieCutCorners: false,
    inkBleed: false,

    crestMode: 'kanji',
    kanjiText: '首',
    kanjiFont: 'Yuji Boku',
    kanjiThick: 3.5,
    kamonType: 'kiku',
    crestCustomAssetId: null,
    crestShape: 'double-circle',

    badgePrefix: 'No.',
    badgeNum: '01',
    badgeFont: 'Montserrat',
    showPlate: false,
    plateText: INITIAL_IDENTITY.studioName,
    tategakiSide: 'none',
    tategakiText: '怪獣標本',

    titleFill: 'gradient',
    col1: '#E01B24',
    col2: '#990C15',
    gold: '#DDB241',
    accent: '#8E1616',
    shadow: '#0a0a0c',
    backdrop: 'transparent',
    holoStyle: 'prism',
    holoTexture: 'diamond',
    centerFillMode: 'none',
    centerFillCol: '#111114',
    centerFillOp: 35,
    starburstMode: 'none',
    starburstCol: '#ffffff',
    starburstOp: 22,

    artLibraryId: null,
    artRawAssetId: null,
    artEditedAssetId: null,
    artCleanAssetId: null,
    artBgMode: 'none',
    artBgColor: '#ffffff',
    artBgTol: 42,
    artDefringe: true,
    artRemoveIslands: true,
    artAutoTrim: true,
    artVibrance: 100,
    artContrast: 100,
    artHue: 0,
    artTemp: 0,
    artVinylFilter: 'none',
    artOutlineW: 0,
    artOutlineCol: '#ffffff',
    artOutlineSmooth: true,
    artShadow: 0,
    artScale: 68,
    artX: 0,
    artY: 95,
    artRot: 0,
    artFlipX: false,
    ...src,
  };

  // Migrate legacy inline base64 properties into deduplicated artAssets store
  if (!st.artRawAssetId && st.artRawDataUrl) st.artRawAssetId = registerArtAsset(st.artRawDataUrl);
  if (!st.artEditedAssetId && st.artEditedDataUrl) st.artEditedAssetId = registerArtAsset(st.artEditedDataUrl);
  if (!st.artCleanAssetId && st.artDataUrl) st.artCleanAssetId = registerArtAsset(st.artDataUrl);
  if (!st.crestCustomAssetId && st.crestCustomDataUrl) st.crestCustomAssetId = registerArtAsset(st.crestCustomDataUrl);
  // Migrate legacy black-only BG removal properties
  if (!src.artBgMode && typeof src.artRemoveBlackBg === 'boolean') {
    st.artBgMode = src.artRemoveBlackBg ? 'black' : 'none';
  }
  if (typeof src.artBgTol !== 'number' && typeof src.artBlackTol === 'number') {
    st.artBgTol = src.artBlackTol;
  }
  delete st.artRemoveBlackBg;
  delete st.artBlackTol;
  delete st.artRawDataUrl;
  delete st.artEditedDataUrl;
  delete st.artDataUrl;
  delete st.crestCustomDataUrl;
  return st;
}

let stickers = [
  makeSticker({ name: 'No. 01 Pink Box', badgeNum: '01', borderStyle: 'raimon', col1: '#E01B24', col2: '#990C15', gold: '#DDB241', accent: '#8E1616' }),
  makeSticker({ name: 'No. 02 Green Blade', badgeNum: '02', borderStyle: 'kikko', col1: '#15A34A', col2: '#09632B', gold: '#DDB241', accent: '#0A6B30' }),
  makeSticker({ name: 'No. 03 Blue Chrome', badgeNum: '03', borderStyle: 'asanoha', titleFill: 'chrome', col1: '#0099CC', col2: '#15B3B8', gold: '#C99824', accent: '#0B3B5E' }),
  makeSticker({ name: 'No. 04 Purple Chain', badgeNum: '04', borderStyle: 'hanabishi', col1: '#E31888', col2: '#6D1168', gold: '#C99B2E', accent: '#531166', cornerInlay: true, cornerInlayCol: '#531166' }),
  makeSticker({ name: 'No. 05 Red Spear', badgeNum: '05', borderStyle: 'sayagata', titleFill: 'sunset', col1: '#FF2A55', col2: '#8B0B2A', gold: '#E5B83B', accent: '#6B0D22', cornerInlay: true, cornerInlayCol: '#4a0818' }),
];

let card = {
  palettePreset: 'makie',
  baseBg: '#111114',
  gold: '#d6a842',
  accent: '#b82025',
  patInk: '#d6a842',
  textCol: '#f5f2ea',

  pattern: 'sayagata',
  patOp: 16,
  patScale: 1.0,
  patMarginOnly: false,

  groundStyle: 'solid',
  groundHalftone: false,
  washiGrain: false,
  woodblockOffset: false,
  frameStyle: 'plateB',
  overlay: 'none',
  ovOp: 45,
  showGuides: true,

  headerMode: 'brand',
  brandLeft: INITIAL_IDENTITY.studioName,
  brandRight: INITIAL_IDENTITY.toyName,
  collabXCol: '#e01b24',
  headEmblem: 'kiku',
  headFont: 'Alfa Slab One',
  headSize: 1.0,
  logoLeftAssetId: null,
  logoRightAssetId: null,
  logoLeftScale: 1.0,
  logoRightScale: 1.0,

  previewSleeve: true,
  sleeveHolo: true,
  eggEmblem: 'crane-sun',
  eggCustomAssetId: null,
  eggCaption: INITIAL_IDENTITY.eggCaption,
  eggOp: 26,

  mirrorHeader: true,
  backEmblem: 'kiri',
  backTitle: INITIAL_IDENTITY.studioName,

  credits: [
    { label: 'TOY:', value: INITIAL_IDENTITY.studioName },
    { label: 'CHARACTER:', value: INITIAL_IDENTITY.toyName },
    { label: 'SERIES:', value: 'PRISM SEAL 01' },
  ],
  credSize: 2.2,
  credTrack: 0.25,

  showQr: true,
  qrUrl: INITIAL_IDENTITY.qrUrl,
  qrCaption: INITIAL_IDENTITY.qrCaption,
  qrSize: 27,
  qrPad: 2.5,
  qrEcc: 'M',
  qrStyle: 'classic',
  qrCenterIcon: 'none',
  qrRounded: false,
  qrWhiteBox: true,

  backLore: '',
  showEditionBox: false,
  editionTotal: '50',
  showRakkan: false,
  rakkanText: '首',
  rakkanCustomAssetId: null,
  showKenStamp: false,
  showBarcode: false,
  barcodeFormat: 'CODE128',
  barcodeVal: '4589000100014',
  barcodePrice: '¥1,200 · ED-01',
  footerText: INITIAL_IDENTITY.footerText,
  hcSize: '100x80',
  hcFrontLayout: 'left-art',
  hcBackLayout: 'caution',
  hcHoleType: 'none',
  hcColorway: '1ST COLOR',
  hcMaterial: 'PVC / SOFT VINYL · MADE IN JAPAN',
  hcCopyright: '',
  hcAgeNote: '対象年齢15歳以上 / FOR ADULT COLLECTORS AGES 15+',
  hcCautionBody: '小さな部品があります。誤飲・窒息の危険がありますので小さなお子様には与えないでください。高温多湿・直射日光を避けて保管してください。',
  hcShowBackQr: false,
  hcShape: 'rect',
  hcTitleWarp: 'none',
  hcRisoMode: false,
  hcAgedCard: false,
  hcStampMode: 'none',
  hcStampTop: 'LIMITED EDITION',
  hcStampBottom: 'SOFT VINYL TOY',
  hcStampCenter: '限定',
  cornerRadius: 2.5,
  groundTexAssetId: null,
  groundTexOp: 28,
  backInfoMode: 'lore',
  statHeight: '45m',
  statWeight: '22,000t',
  statOrigin: 'TOKYO BAY',
  statPower: 85,
  statDefense: 70,
  statSpeed: 60,
  qrFgCol: '#0c0d10',
  qrBgCol: '#ffffff',
};

const ui = {
  mode: window.innerWidth < 1024 ? 'sticker' : 'kit',
  sidebarPanel: 'sticker',
  stickerGrid: false,
  stickerCompare: false,
  compareIdx: 1,
  activeIdx: 0,
  zoom: 100,
  autoFit: true,
  stickerGuides: false,
  exportArt: true,
  exportTransparent: true,
  embedFonts: true,
  outlineText: false,
  cutContour: false,
  cropMarks: false,
  stickerMm: 48,
  stickerBleed: false,
  gangStickerWhitePage: true,
  gangPaper: 'a4',
  packBleed: false,
  chokeMm: 0.2,
  previewWhiteMask: false,
  whiteMaskLayers: { art: true, title: true, crestBadge: true, border: true },
  kitPerCardBacking: false,
  autoShimmer: false,
  holo3dTilt: true,
  matteProof: false,
  cmykProof: false,
  proofSplit: false,
  proofSplitPct: 50,
  cardRoundedCorners: false,
  deskSurface: 'washi',
  showRulers: window.innerWidth >= 1024,
  headerFolded: false,
  headerView: 'flat',
  headerFlipped3d: false,
  sidebarCollapsed: false,
  darkMode: false,
};

// 4a. main studio 30-step undo / redo history stack (lightweight id snapshots)
const historyPast = [];
const historyFuture = [];
let lastHistorySnapshot = null;
let historyDebounceTimer = null;

function captureStudioSnapshot() {
  return {
    activeIdx: ui.activeIdx,
    headLibrary: headLibrary.map((h) => ({ ...h })),
    stickers: stickers.map((s) => ({ ...s })),
    card: { ...card, credits: card.credits.map((c) => ({ ...c })) },
  };
}

function syncHistoryButtons() {
  const uBtn = document.getElementById('btnMainUndo');
  const rBtn = document.getElementById('btnMainRedo');
  if (uBtn) uBtn.disabled = historyPast.length === 0;
  if (rBtn) rBtn.disabled = historyFuture.length === 0;
}

function commitHistoryNow() {
  clearTimeout(historyDebounceTimer);
  if (lastHistorySnapshot) {
    historyPast.push(lastHistorySnapshot);
    if (historyPast.length > 30) historyPast.shift();
    historyFuture.length = 0;
  }
  lastHistorySnapshot = captureStudioSnapshot();
  pruneUnusedArtAssets();
  syncHistoryButtons();
  scheduleAutosave();
}

function scheduleHistoryCommit() {
  scheduleAutosave();
  clearTimeout(historyDebounceTimer);
  historyDebounceTimer = setTimeout(() => {
    commitHistoryNow();
  }, 420);
}

function restoreSnapshot(snap) {
  if (!snap) return;
  if (Array.isArray(snap.headLibrary) && snap.headLibrary.length) {
    headLibrary = snap.headLibrary.map((h) => ({ ...h }));
  }
  stickers = snap.stickers.map((s) => ({ ...s }));
  card = { ...snap.card, credits: snap.card.credits.map((c) => ({ ...c })) };
  ui.activeIdx = Math.max(0, Math.min(stickers.length - 1, snap.activeIdx || 0));
  lastHistorySnapshot = captureStudioSnapshot();
  syncHistoryButtons();
  syncAllControls();
  loadActiveFonts().then(renderStage);
  scheduleAutosave();
}

function performUndo() {
  if (!historyPast.length) return;
  historyFuture.push(captureStudioSnapshot());
  const prev = historyPast.pop();
  restoreSnapshot(prev);
  toast('Undid change');
}

function performRedo() {
  if (!historyFuture.length) return;
  historyPast.push(captureStudioSnapshot());
  const next = historyFuture.pop();
  restoreSnapshot(next);
  toast('Redid change');
}

const userEditedFields = new Set();

function applySofubiIdentity(idObj, silent, respectUserEdits) {
  const canEdit = (key) => !respectUserEdits || !userEditedFields.has(key);
  if (!respectUserEdits) userEditedFields.clear();

  stickers.forEach((st) => {
    if (canEdit('titleText')) st.titleText = idObj.toyName;
    if (canEdit('plateText')) st.plateText = idObj.studioName;
    if (idObj.titleFont && canEdit('titleFont')) st.titleFont = idObj.titleFont;
    if (idObj.kanjiFont && canEdit('kanjiFont')) st.kanjiFont = idObj.kanjiFont;
  });

  if (canEdit('brandLeft')) card.brandLeft = idObj.studioName;
  if (canEdit('brandRight')) card.brandRight = idObj.toyName;
  if (canEdit('backTitle')) card.backTitle = idObj.studioName;
  if (idObj.titleFont && canEdit('headFont')) card.headFont = idObj.titleFont;
  if (canEdit('eggCaption')) card.eggCaption = idObj.eggCaption;
  if (!respectUserEdits) {
    card.qrUrl = idObj.qrUrl;
    card.qrCaption = idObj.qrCaption;
  }
  if (canEdit('footerText')) card.footerText = idObj.footerText;
  if (idObj.hcColorway && canEdit('hcColorway')) card.hcColorway = idObj.hcColorway;
  if (idObj.hcMaterial && canEdit('hcMaterial')) card.hcMaterial = idObj.hcMaterial;
  if (idObj.hcAgeNote && canEdit('hcAgeNote')) card.hcAgeNote = idObj.hcAgeNote;
  if (idObj.hcCautionBody && canEdit('hcCautionBody')) card.hcCautionBody = idObj.hcCautionBody;
  if (idObj.hcStampTop && canEdit('hcStampTop')) card.hcStampTop = idObj.hcStampTop;
  if (idObj.hcStampBottom && canEdit('hcStampBottom')) card.hcStampBottom = idObj.hcStampBottom;
  if (idObj.hcStampCenter && canEdit('hcStampCenter')) card.hcStampCenter = idObj.hcStampCenter;

  if (canEdit('credits') && Array.isArray(card.credits)) {
    const lbls = idObj.creditsLabels || { toy: 'TOY:', char: 'CHARACTER:', series: 'SERIES:' };
    card.credits = card.credits.map((row, idx) => {
      if (idx === 0) return { label: lbls.toy, value: canEdit('brandLeft') ? idObj.studioName : card.brandLeft };
      if (idx === 1) return { label: lbls.char, value: canEdit('titleText') ? idObj.toyName : (stickers[ui.activeIdx] ? stickers[ui.activeIdx].titleText : idObj.toyName) };
      if (idx === 2) return { label: lbls.series, value: idObj.seriesVal || row.value };
      return row;
    });
  }

  if (!silent) {
    commitHistoryNow();
    syncAllControls();
    loadActiveFonts().then(renderStage);
    toast(`Rolled: ${idObj.studioName} — "${idObj.toyName}"`);
  }
}

try {
  ui.darkMode = localStorage.getItem('haku_press_theme_v1') === 'night';
} catch (e) {}
