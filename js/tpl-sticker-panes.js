'use strict';

// sticker inspector panes markup
// yes this is a big template literal. beats running a local dev server just to make a sticker.
const TPL_STICKER_PANES = `

          <!-- STAB 1: BORDER -->
          <div id="stab-border" class="stab-pane space-y-2.5">
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Full-Kit Theme Presets</span>
              <div class="flex gap-1 items-center">
                <select id="sKitThemeSelect" class="flex-1 bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 text-[11px] text-sumi focus:outline-none focus:border-oxblood"></select>
                <button id="btnApplyKitTheme" type="button" class="ink-btn-oxblood px-2.5 py-1 text-[10px] font-semibold shrink-0" title="Apply coordinated border, foil, colors &amp; backing card theme in one click">Apply Kit</button>
              </div>
            </div>

            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Named Style Presets</span>
              <div class="flex gap-1">
                <input id="sStylePresetName" type="text" maxlength="28" placeholder="Preset name (e.g. Showa Gold)" class="flex-1 bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 text-[11px] text-sumi focus:outline-none focus:border-oxblood" />
                <button id="btnSaveStylePreset" type="button" class="ink-btn-sumi px-2.5 py-1 text-[10px] font-semibold shrink-0">Save</button>
              </div>
              <div class="flex gap-1 items-center">
                <select id="sStylePresetSelect" class="flex-1 bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 text-[11px] text-sumi focus:outline-none focus:border-oxblood">
                  <option value="">No saved presets yet</option>
                </select>
                <button id="btnApplyStylePreset" type="button" class="ink-btn px-2 py-1 text-[10px] font-semibold text-sumi shrink-0" title="Apply preset to active card">Card</button>
                <button id="btnApplyStylePresetAll" type="button" class="ink-btn px-2 py-1 text-[10px] font-semibold text-brass-dark shrink-0" title="Apply preset to all cards in series">All</button>
                <button id="btnDelStylePreset" type="button" class="ink-btn px-1.5 py-1 text-[10px] font-semibold text-oxblood hover:bg-oxblood-wash shrink-0" title="Delete selected preset">Del</button>
              </div>
            </div>

            <div class="folio-card p-2.5 space-y-2">
              <label class="folio-head">Cutler (1880) Sticker Border</label>
              <select id="sBorderStyle" class="folio-field">
                <option value="raimon">1. Raimon Key Fret (雷紋)</option>
                <option value="kikko">2. Bishamon Kikkō (毘沙門亀甲)</option>
                <option value="sayagata">3. Sayagata Interlock (紗綾形)</option>
                <option value="asanoha">4. Asanoha Star (麻の葉)</option>
                <option value="shippo">5. Shippō Circles (七宝)</option>
                <option value="tatewaku">6. Tatewaku Wave (立涌)</option>
                <option value="hanabishi">7. Hanabishi Diamond (花菱)</option>
                <option value="kakutsunagi">8. Kaku-Tsunagi Cross (角繋ぎ)</option>
                <option value="meiji">9. Meiji Cloud &amp; Timber Scroll (Plate B)</option>
                <option value="seigaiha">10. Seigaiha Waves (Plate G)</option>
              </select>
              <div class="grid grid-cols-2 gap-1.5">
                <div>
                  <label class="text-[10px] text-sumi-soft block mb-0.5">Die-Cut Shape (RIP)</label>
                  <select id="sDieCutShape" class="folio-field text-[11px]">
                    <option value="square">Square Seal</option>
                    <option value="circle">Circle Die-Cut</option>
                    <option value="octagon">Octagon Seal</option>
                    <option value="shield">Showa Shield</option>
                  </select>
                </div>
                <div>
                  <label class="text-[10px] text-sumi-soft block mb-0.5">Border Rail Fill</label>
                  <select id="sBorderFill" class="folio-field text-[11px]">
                    <option value="solid">Flat Gold Trim</option>
                    <option value="gold-grad">Gold Foil Grad</option>
                    <option value="silver-grad">Silver Foil Grad</option>
                    <option value="copper-grad">Copper Foil Grad</option>
                    <option value="rainbow-grad">Rainbow Prism</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="text-[10px] text-sumi-soft block mb-0.5">Corner Ornament (Mix &amp; Match)</label>
                <select id="sCornerStyle" class="folio-field text-[11px]">
                  <option value="match">Match Border Style</option>
                  <option value="raimon">1. Raimon Key Fret</option>
                  <option value="kikko">2. Bishamon Kikkō</option>
                  <option value="sayagata">3. Sayagata Interlock</option>
                  <option value="asanoha">4. Asanoha Star</option>
                  <option value="shippo">5. Shippō Circles</option>
                  <option value="tatewaku">6. Tatewaku Wave</option>
                  <option value="hanabishi">7. Hanabishi Diamond</option>
                  <option value="kakutsunagi">8. Kaku-Tsunagi Cross</option>
                  <option value="meiji">9. Meiji Cloud Scroll</option>
                  <option value="seigaiha">10. Seigaiha Waves</option>
                </select>
              </div>
              <div class="grid grid-cols-2 gap-1 bg-washi-well p-1 rounded-[2px] border border-brass-rule">
                <button id="btnLayoutRails" class="py-1 px-2 rounded-[1px] text-[11px] font-semibold transition">Clean Rails + Corners</button>
                <button id="btnLayoutBand" class="py-1 px-2 rounded-[1px] text-[11px] font-semibold transition">Full Pattern Band</button>
              </div>
              <div class="space-y-1.5 pt-1">
                <div><div class="folio-range-row"><span>Border Width</span><span id="vBorderW" class="folio-val">1.00×</span></div><input id="sBorderW" type="range" min="0.7" max="1.45" step="0.05" value="1.0" class="w-full" /></div>
                <div><div class="folio-range-row"><span>Corner Size</span><span id="vCornerScale" class="folio-val">1.00×</span></div><input id="sCornerScale" type="range" min="0.75" max="1.3" step="0.05" value="1.0" class="w-full" /></div>
                <div><div class="folio-range-row"><span>Pattern Density</span><span id="vPatternDens" class="folio-val">1.00×</span></div><input id="sPatternDens" type="range" min="0.6" max="1.6" step="0.05" value="1.0" class="w-full" /></div>
                <div><div class="folio-range-row"><span>Keyline Width</span><span id="vKeyline" class="folio-val">3.0</span></div><input id="sKeyline" type="range" min="1.0" max="7.0" step="0.5" value="3.0" class="w-full" /></div>
              </div>
              <div class="pt-2 border-t border-brass-hair flex items-center justify-between">
                <label class="flex items-center gap-2 text-xs text-sumi cursor-pointer"><input id="sCornerInlay" type="checkbox" class="folio-chk" />Solid Lacquer Corner Inlays</label>
                <input id="sCornerInlayCol" type="color" class="w-6 h-6" value="#531166" />
              </div>
              <label class="flex items-center gap-2 text-xs text-oxblood font-semibold cursor-pointer pt-1" title="Replace crisp geometric rails with hand-cut woodblock vector strokes via rough.js">
                <input id="sRoughBorder" type="checkbox" class="folio-chk" />
                Hand-Cut Woodblock Border (rough.js)
              </label>
            </div>
          </div>

          <!-- STAB 2: TEXT & FONTS -->
          <div id="stab-text" class="stab-pane hidden space-y-2.5">
            <div class="folio-card p-2.5 space-y-2">
              <div class="flex items-center justify-between border-b border-brass-hair pb-1">
                <span class="font-serif text-xs font-bold uppercase tracking-[0.1em] text-oxblood">Main Title &amp; Arch</span>
                <span id="fontStatusBadge" class="font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] bg-brass-wash text-brass-dark border border-brass">Ready</span>
              </div>
              <input id="sTitleText" type="text" maxlength="20" class="w-full bg-washi-well border border-brass-rule rounded-[2px] px-2.5 py-1.5 text-sm font-bold text-sumi focus:outline-none focus:border-oxblood" placeholder="CHARACTER" />
              <input id="sSubTitleText" type="text" maxlength="26" class="w-full bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 text-[11px] font-semibold text-sumi-soft focus:outline-none focus:border-oxblood" placeholder="Optional 2nd arched subtitle (e.g. 怪獣シリーズ)" />
              <select id="sTitleFont" class="folio-field"></select>
              <div class="grid grid-cols-2 gap-2 pt-0.5">
                <div><div class="folio-range-row"><span>Arch Curve</span><span id="vArch" class="folio-val">18</span></div><input id="sArch" type="range" min="-30" max="55" value="18" class="w-full" /></div>
                <div><div class="folio-range-row"><span>Font Size</span><span id="vTitleSize" class="folio-val">136</span></div><input id="sTitleSize" type="range" min="60" max="190" value="136" class="w-full" /></div>
                <div><div class="folio-range-row"><span>Letter Spacing</span><span id="vTitleTrack" class="folio-val">6</span></div><input id="sTitleTrack" type="range" min="-8" max="36" value="6" class="w-full" /></div>
                <div><div class="folio-range-row"><span>Vertical Y</span><span id="vTitleY" class="folio-val">188</span></div><input id="sTitleY" type="range" min="130" max="260" value="188" class="w-full" /></div>
                <div><div class="folio-range-row"><span>3D Extrude</span><span id="vExtrude" class="folio-val">18</span></div><input id="sExtrude" type="range" min="0" max="36" value="18" class="w-full" /></div>
                <div><div class="folio-range-row"><span>Gold Outline</span><span id="vOutline" class="folio-val">16</span></div><input id="sOutline" type="range" min="4" max="30" value="16" class="w-full" /></div>
              </div>
              <div class="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-brass-hair text-[11px] text-sumi">
                <label class="flex items-center gap-1.5 cursor-pointer" title="Overlay 45° offset halftone dots on the title fill">
                  <input id="sTitleHalftone" type="checkbox" class="folio-chk" />
                  Halftone (Ami-ten)
                </label>
                <label class="flex items-center gap-1.5 cursor-pointer" title="Subtle per-letter baseline shift &amp; tilt like hand-set Showa type">
                  <input id="sTitleJitter" type="checkbox" class="folio-chk" />
                  Hand-Set Jitter
                </label>
                <label class="flex items-center gap-1.5 cursor-pointer" title="Subtle ink-trap softening on dark outlines">
                  <input id="sInkBleed" type="checkbox" class="folio-chk" />
                  Ink-Trap Soften
                </label>
                <label class="flex items-center gap-1.5 cursor-pointer" title="Clip sticker to realistic 1.2mm die-cut rounded corners">
                  <input id="sDieCutCorners" type="checkbox" class="folio-chk" />
                  1.2mm Die-Cut
                </label>
              </div>
            </div>

            <div class="folio-card p-2.5 space-y-2">
              <div class="flex items-center justify-between border-b border-brass-hair pb-1">
                <span class="font-serif text-xs font-bold uppercase tracking-[0.1em] text-oxblood">Top-Left Seal Crest</span>
                <select id="sCrestMode" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-0.5 text-[11px] text-sumi">
                  <option value="kanji">Kanji / Text</option>
                  <option value="kamon">Cutler Emblem</option>
                  <option value="custom">Custom PNG/SVG</option>
                  <option value="none">Hidden</option>
                </select>
              </div>
              <div id="boxKanji" class="space-y-2">
                <div class="flex gap-1.5">
                  <input id="sKanjiText" type="text" maxlength="4" class="w-16 bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 text-center font-serif text-base font-bold text-oxblood" />
                  <select id="sKanjiFont" class="flex-1 bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 text-xs text-sumi"></select>
                </div>
                <div id="kanjiChips" class="grid grid-cols-6 gap-1"></div>
                <div><div class="folio-range-row"><span>Brush Thickening</span><span id="vKanjiThick" class="folio-val">3.5</span></div><input id="sKanjiThick" type="range" min="0" max="10" step="0.5" value="3.5" class="w-full" /></div>
              </div>
              <div id="boxKamon" class="hidden">
                <select id="sKamonType" class="folio-field"></select>
              </div>
              <div id="boxCustomCrest" class="hidden flex items-center gap-1.5">
                <label class="flex-1 text-center py-1 px-2 rounded-[2px] bg-washi-well hover:bg-brass-wash border border-dashed border-brass-dark text-[11px] text-sumi cursor-pointer">
                  Upload Crest Logo (PNG/SVG)
                  <input id="inpCrestCustom" type="file" accept="image/png,image/svg+xml,image/webp" class="hidden" />
                </label>
                <button id="btnTraceCrestSvg" type="button" class="ink-btn px-1.5 py-1 text-brass-dark text-[10px] font-semibold" title="Trace uploaded raster PNG into pure vector SVG paths via imagetracerjs">Vectorize</button>
                <button id="btnClearCrestCustom" type="button" class="ink-btn px-2 py-1 text-oxblood text-[10px] font-semibold">Clear</button>
              </div>
              <select id="sCrestShape" class="folio-field-sm">
                <option value="double-circle">Double Circle</option>
                <option value="single-circle">Single Circle</option>
                <option value="octagon">Octagon</option>
                <option value="square">Rounded Square</option>
                <option value="diamond">Diamond</option>
                <option value="hanko">Hand-Carved Vermilion Hanko (Square)</option>
                <option value="hanko-gourd">Hand-Carved Vermilion Gourd (Hyōtan)</option>
                <option value="none">None</option>
              </select>
            </div>

            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Badge &amp; Nameplate</span>
              <div class="grid grid-cols-2 gap-1.5">
                <input id="sBadgePrefix" type="text" maxlength="6" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 text-xs font-semibold text-sumi" />
                <input id="sBadgeNum" type="text" maxlength="6" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 font-mono text-xs font-semibold text-sumi" />
              </div>
              <select id="sBadgeFont" class="folio-field-sm"></select>
              <label class="flex items-center gap-2 text-xs text-sumi cursor-pointer pt-1"><input id="sShowPlate" type="checkbox" class="folio-chk" />Bottom Nameplate Banner</label>
              <input id="sPlateText" type="text" maxlength="28" class="w-full bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 text-xs font-semibold text-sumi" />
              <div class="pt-1.5 border-t border-brass-hair space-y-1.5">
                <div class="flex items-center justify-between gap-1.5">
                  <span class="font-serif text-[10.5px] font-bold text-oxblood">Tategaki / Ofuda <span id="vTategakiCount" class="font-mono text-[9.5px] text-sumi-muted">(4/8)</span></span>
                  <select id="sTategakiSide" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-0.5 text-[10.5px] text-sumi">
                    <option value="none">Off</option>
                    <option value="left">Left Margin</option>
                    <option value="right">Right Margin</option>
                  </select>
                </div>
                <input id="sTategakiText" type="text" maxlength="8" placeholder="怪獣標本" class="w-full bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 font-serif text-xs font-bold text-sumi" />
              </div>
            </div>

            <div class="folio-card p-2.5 space-y-1.5">
              <div class="flex items-center justify-between"><span class="font-serif text-xs font-bold uppercase tracking-[0.1em] text-sumi">Local Font Uploader</span><span class="font-mono text-[10px] text-sumi-muted">.ttf / .otf / .woff2</span></div>
              <label class="block w-full text-center py-1.5 px-3 rounded-[2px] bg-washi-well hover:bg-brass-wash border border-dashed border-brass-dark text-xs font-semibold text-sumi cursor-pointer transition">
                + Load Local Font File
                <input id="inpLocalFont" type="file" accept=".ttf,.otf,.woff,.woff2" class="hidden" />
              </label>
            </div>
          </div>

          <!-- STAB 3: ART & CENTER -->
          <div id="stab-colors" class="stab-pane hidden space-y-2.5">
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Title Fill &amp; Colors</span>
              <select id="sTitleFill" class="folio-field">
                <option value="solid">Solid</option>
                <option value="gradient">2-Color Gradient</option>
                <option value="chrome">80s Chrome Horizon</option>
                <option value="gold">Gold Metallic</option>
                <option value="sunset">Neon Sunset</option>
              </select>
              <div class="grid grid-cols-2 gap-1.5">
                <label class="folio-swatch"><span class="text-[10px] font-medium text-sumi-soft">Primary</span><input id="sCol1" type="color" class="w-5 h-5" /></label>
                <label class="folio-swatch"><span class="text-[10px] font-medium text-sumi-soft">Secondary</span><input id="sCol2" type="color" class="w-5 h-5" /></label>
                <label class="folio-swatch"><span class="text-[10px] font-medium text-sumi-soft">Gold Trim</span><input id="sGold" type="color" class="w-5 h-5" /></label>
                <label class="folio-swatch"><span class="text-[10px] font-medium text-sumi-soft">Accent</span><input id="sAccent" type="color" class="w-5 h-5" /></label>
                <label class="folio-swatch col-span-2"><span class="text-[10px] font-medium text-sumi-soft">Extrude Shadow</span><input id="sShadow" type="color" class="w-5 h-5" /></label>
              </div>
              <div class="pt-1.5 border-t border-brass-hair space-y-1.5">
                <div class="flex items-center justify-between">
                  <span class="font-serif text-[10px] font-bold uppercase tracking-wider text-sumi-muted">Dentōshoku Pigments</span>
                  <button id="btnScreenEyeDropper" type="button" class="ink-btn px-1.5 py-0.5 text-[9.5px] font-mono font-semibold text-oxblood" title="Sample any pixel from your screen into Primary color">Eyedropper</button>
                </div>
                <div id="dentoshokuSwatches" class="grid grid-cols-6 gap-1"></div>
                <div class="flex gap-1 pt-1">
                  <select id="sKasaneSelect" class="flex-1 bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1 text-[10.5px] text-sumi"></select>
                  <button id="btnApplyKasane" type="button" class="ink-btn px-2 py-1 text-[10px] font-semibold text-brass-dark shrink-0" title="Apply this traditional Kasane colorway across the entire series">Apply Series</button>
                </div>
              </div>
            </div>

            <div class="folio-card p-2.5 space-y-2">
              <div class="flex items-center justify-between border-b border-brass-hair pb-1">
                <span class="font-serif text-xs font-bold uppercase tracking-[0.1em] text-oxblood">Head Art &amp; Cleanup Filters</span>
                <button id="btnClearArt" class="hidden text-[11px] text-oxblood hover:underline font-semibold">Clear</button>
              </div>
              <div class="grid grid-cols-2 gap-1.5">
                <label id="artDropZone" class="block border border-dashed border-brass-dark hover:border-sumi rounded-[2px] p-2 text-center cursor-pointer bg-washi-well/70 hover:bg-brass-wash/60 transition">
                  <span class="text-[11px] font-semibold text-sumi block">Add Head (This Card)</span>
                  <span class="font-mono text-[9px] text-sumi-muted block">PNG / JPG / WebP</span>
                  <input id="inpArtFile" type="file" accept="image/png,image/webp,image/jpeg" class="hidden" />
                </label>
                <label class="block border border-dashed border-oxblood hover:bg-oxblood-wash rounded-[2px] p-2 text-center cursor-pointer bg-oxblood-wash/40 transition">
                  <span class="text-[11px] font-semibold text-oxblood block">Bulk Add All 5 Heads</span>
                  <span class="font-mono text-[9px] text-sumi-muted block">Auto-matches colors</span>
                  <input id="inpBulkArt" type="file" multiple accept="image/png,image/webp,image/jpeg" class="hidden" />
                </label>
              </div>
              <input id="inpSlotArt" type="file" accept="image/png,image/webp,image/jpeg" class="hidden" />

              <!-- Monster Head Library Picker (Click any head to put it on the active card) -->
              <div class="bg-washi-well border border-brass-rule rounded-[2px] p-2 space-y-2">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-serif text-[10px] font-bold uppercase tracking-wider text-sumi truncate">Monster Head Picker</span>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span id="headAssetStats" class="font-mono text-[9px] text-sumi-muted" title="Deduplicated image assets currently stored in memory">0 imgs</span>
                    <button id="btnAddHeadSlot" type="button" class="ink-btn px-1.5 py-0.5 text-[9.5px] font-mono font-semibold text-sumi" title="Add a new head slot">+ Slot</button>
                  </div>
                </div>
                <div id="headLibraryGrid" class="grid grid-cols-5 gap-1.5"></div>
                <div class="grid grid-cols-2 gap-1.5 pt-1">
                  <button id="btnExportHeadsZip" type="button" class="ink-btn py-1 px-2 text-[10px] font-semibold text-sumi">
                    Cleaned Heads (.ZIP)
                  </button>
                  <button id="btnDownloadSelfContainedHtml" type="button" class="ink-btn py-1 px-2 text-[10px] font-semibold text-oxblood">
                    Save HTML w/ Heads
                  </button>
                </div>
              </div>

              <div id="artControls" class="hidden space-y-2 pt-1">
                <!-- Smart Cleanup Filters -->
                <div class="folio-subbox">
                  <span class="block font-serif text-[10px] font-bold uppercase tracking-wider text-oxblood">Background Removal &amp; Cleanup (2048px)</span>
                  <div class="flex items-center gap-1.5">
                    <select id="sArtBgMode" class="flex-1 bg-washi-sheet border border-brass-rule rounded-[2px] px-1.5 py-1 text-[11px] text-sumi focus:outline-none focus:border-oxblood" title="Edge flood-fill removes solid backgrounds without cutting enclosed interior details">
                      <option value="none">Keep Original BG (Off)</option>
                      <option value="auto">Auto-Detect Corners</option>
                      <option value="black">Remove Black BG</option>
                      <option value="white">Remove White BG</option>
                      <option value="custom">Remove Custom Color…</option>
                    </select>
                    <input id="sArtBgColor" type="color" value="#ffffff" class="hidden w-6 h-6 shrink-0" title="Target background color to flood-remove" />
                  </div>
                  <div id="boxBgOpts" class="space-y-1.5 pl-1 border-l-2 border-brass-rule">
                    <div>
                      <div class="folio-range-row"><span>BG Tolerance</span><span id="vArtBgTol" class="folio-val">42</span></div>
                      <input id="sArtBgTol" type="range" min="5" max="110" value="42" class="w-full" />
                    </div>
                    <label class="folio-check" title="Decontaminates and softens colored halo pixels bordering the removed background">
                      <input id="sArtDefringe" type="checkbox" checked class="folio-chk" />
                      Defringe &amp; Soften Halo Edges
                    </label>
                  </div>
                  <label class="folio-check">
                    <input id="sArtRemoveIslands" type="checkbox" checked class="folio-chk" />
                    Remove Stray Floating Bits
                  </label>
                  <label class="folio-check">
                    <input id="sArtAutoTrim" type="checkbox" checked class="folio-chk" />
                    Auto-Trim &amp; Center Head
                  </label>
                </div>

                <!-- Visual Pop, Vinyl Paint Mockups & Die-Cut Outline Filters -->
                <div class="folio-subbox">
                  <div class="flex items-center justify-between gap-1">
                    <span class="font-serif text-[10px] font-bold uppercase tracking-wider text-sumi">Vinyl Finish &amp; Grade</span>
                    <button id="btnResetArtGrade" type="button" class="ink-btn px-1.5 py-0.5 text-[9.5px] font-mono text-oxblood" title="Reset Hue, Saturation, Temperature, Contrast &amp; Vinyl Filter">Reset Grade</button>
                  </div>
                  <select id="sArtVinylFilter" class="folio-field-sm" title="One-click sofubi vinyl material preview">
                    <option value="none">Standard (Original Paint)</option>
                    <option value="gid">GID (Glow-in-the-Dark)</option>
                    <option value="clear">Clear Vinyl (Translucent)</option>
                    <option value="blank">Unpainted Blank (Test Pull)</option>
                    <option value="halftone">Manga Halftone (Screen Tone)</option>
                  </select>
                  <div class="grid grid-cols-2 gap-2">
                    <div><div class="folio-range-row"><span>Hue Shift</span><span id="vArtHue" class="folio-val">0°</span></div><input id="sArtHue" type="range" min="-180" max="180" step="5" value="0" class="w-full" /></div>
                    <div><div class="folio-range-row"><span>Temperature</span><span id="vArtTemp" class="folio-val">0</span></div><input id="sArtTemp" type="range" min="-100" max="100" step="5" value="0" class="w-full" /></div>
                    <div><div class="folio-range-row"><span>Vibrance</span><span id="vArtVib" class="folio-val">100%</span></div><input id="sArtVib" type="range" min="0" max="200" value="100" class="w-full" /></div>
                    <div><div class="folio-range-row"><span>Contrast</span><span id="vArtCon" class="folio-val">100%</span></div><input id="sArtCon" type="range" min="50" max="170" value="100" class="w-full" /></div>
                  </div>
                  <div class="pt-1 border-t border-brass-hair space-y-1.5">
                    <div class="flex items-center gap-1.5">
                      <div class="flex-1">
                        <div class="folio-range-row"><span>Die-Cut Outline</span><span id="vArtOutW" class="folio-val">0px</span></div>
                        <input id="sArtOutW" type="range" min="0" max="30" value="0" class="w-full" />
                      </div>
                      <input id="sArtOutCol" type="color" value="#ffffff" class="w-6 h-6 mt-2 shrink-0" title="Outline Color" />
                    </div>
                    <div class="flex items-center justify-between gap-1.5">
                      <label class="folio-check" title="Smooth multi-ring dilation with rounded kiss-cut edges">
                        <input id="sArtOutlineSmooth" type="checkbox" checked class="folio-chk" />
                        Smooth Rounded Contour
                      </label>
                      <button id="btnAutoWhiteOutline" type="button" class="ink-btn px-1.5 py-0.5 text-[9.5px] font-mono font-semibold text-sumi shrink-0" title="Apply a crisp 12px white die-cut sticker border">Auto White</button>
                    </div>
                  </div>
                  <div>
                    <div class="folio-range-row"><span>Drop Shadow</span><span id="vArtShadow" class="folio-val">0px</span></div>
                    <input id="sArtShadow" type="range" min="0" max="24" value="0" class="w-full" />
                  </div>
                </div>

                <!-- Touch-Up Modal, Save Clean PNG & Palette Sampler -->
                <div class="grid grid-cols-2 gap-1.5">
                  <button id="btnOpenArtEditor" type="button" class="ink-btn-oxblood py-1.5 px-2 text-[11px] font-semibold">
                    Fix / Touch-Up Brush
                  </button>
                  <button id="btnDownloadCleanHead" type="button" class="ink-btn py-1.5 px-2 text-[11px] font-semibold text-sumi">
                    Save Clean PNG
                  </button>
                </div>
                <button id="btnSampleHeadColors" type="button" class="ink-btn w-full py-1.5 px-2 text-[11px] font-semibold text-brass-dark">
                  Sample Sticker Palette from Head
                </button>

                <!-- Placement Sliders -->
                <div class="space-y-1.5 pt-1 border-t border-brass-hair">
                  <div class="flex items-center justify-between gap-1">
                    <span class="font-serif text-[10px] font-bold uppercase tracking-wider text-sumi">Head Placement</span>
                    <div class="flex items-center gap-1">
                      <button id="btnFlipHeadX" type="button" class="ink-btn px-1.5 py-0.5 text-[9.5px] font-mono font-semibold text-sumi" title="Flip head horizontally">Flip H</button>
                      <button id="btnResetHeadPos" type="button" class="ink-btn px-1.5 py-0.5 text-[9.5px] font-mono font-semibold text-oxblood" title="Reset Scale, X, Y, Flip &amp; Rotation to defaults">Reset Pos</button>
                    </div>
                  </div>
                  <div><div class="folio-range-row"><span>Scale</span><span id="vArtScale" class="folio-val">68%</span></div><input id="sArtScale" type="range" min="20" max="125" value="68" class="w-full" /></div>
                  <div class="grid grid-cols-2 gap-2">
                    <div><div class="folio-range-row"><span>X</span><span id="vArtX" class="folio-val">0</span></div><input id="sArtX" type="range" min="-300" max="300" value="0" class="w-full" /></div>
                    <div><div class="folio-range-row"><span>Y</span><span id="vArtY" class="folio-val">95</span></div><input id="sArtY" type="range" min="-300" max="300" value="95" class="w-full" /></div>
                  </div>
                  <div><div class="folio-range-row"><span>Rotation</span><span id="vArtRot" class="folio-val">0°</span></div><input id="sArtRot" type="range" min="-180" max="180" value="0" class="w-full" /></div>
                </div>
              </div>
            </div>

            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Background / Center Fill</span>
              <select id="sCenterFillMode" class="folio-field" title="Leave on None / Fully Transparent so real prism holo paper shines through the center">
                <option value="none">None / Fully Transparent (Default)</option>
                <option value="wash">Translucent Tint Wash</option>
                <option value="solid">Solid Color Fill</option>
              </select>
              <div id="boxCenterFillOpts" class="hidden space-y-2 pt-1">
                <label class="folio-swatch">
                  <span class="text-[10px] text-sumi-soft">Center Color</span>
                  <input id="sCenterFillCol" type="color" class="w-5 h-5" value="#111114" />
                </label>
                <div id="boxCenterFillOp">
                  <div class="folio-range-row"><span>Wash Opacity</span><span id="vCenterFillOp" class="folio-val">35%</span></div>
                  <input id="sCenterFillOp" type="range" min="5" max="95" value="35" class="w-full" />
                </div>
              </div>
              <div class="pt-2 border-t border-brass-hair space-y-1.5">
                <div class="flex items-center justify-between gap-1.5">
                  <span class="text-[10.5px] font-semibold text-oxblood">Showa Starburst</span>
                  <select id="sStarburstMode" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-0.5 text-[10.5px] text-sumi">
                    <option value="none">None</option>
                    <option value="rays">Radial Sunburst</option>
                    <option value="speedlines">Comic Speedlines</option>
                  </select>
                </div>
                <div id="boxStarburstOpts" class="hidden space-y-1.5">
                  <div class="flex items-center gap-2">
                    <input id="sStarburstCol" type="color" class="w-6 h-6 shrink-0" value="#ffffff" />
                    <div class="flex-1">
                      <div class="folio-range-row"><span>Opacity</span><span id="vStarburstOp" class="folio-val">22%</span></div>
                      <input id="sStarburstOp" type="range" min="5" max="80" value="22" class="w-full" />
                    </div>
                  </div>
                </div>
              </div>
              <label class="flex items-center gap-2 text-xs font-medium text-brass-dark cursor-pointer pt-1 border-t border-brass-hair">
                <input id="sGuides" type="checkbox" class="folio-chk" />
                <span id="lblStickerGuides">48mm Print &amp; Safe Guides</span>
              </label>
            </div>
          </div>

          <!-- STAB 4: STICKER EXPORT -->
          <div id="stab-export" class="stab-pane hidden space-y-2.5">
            <div class="folio-card p-2.5 space-y-1.5">
              <span class="folio-head">Print-Shop Export Presets</span>
              <div class="flex gap-1">
                <select id="selPrintShopPreset1" class="flex-1 bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1 text-[10.5px] font-mono text-sumi">
                  <option value="stickerapp">StickerApp (2mm Bleed · 2048px)</option>
                  <option value="stickermule">Sticker Mule (3000px · CutContour)</option>
                  <option value="printpac">Printpac JP (3mm Bleed · Outlines)</option>
                  <option value="graphicjp">Graphic.jp (600 DPI · CutContour)</option>
                  <option value="mpc">MakePlayingCards (3mm Bleed · 600 DPI)</option>
                </select>
                <button id="btnApplyPrintShop1" type="button" class="ink-btn-sumi px-2 py-1 text-[10px] font-semibold shrink-0">Apply</button>
              </div>
            </div>
            <div class="folio-card p-2.5 space-y-2">
              <span id="lblStickerExportHead" class="folio-head">48×48mm Sticker Exports</span>
              <div class="grid grid-cols-2 gap-1.5">
                <select id="selStickerMm" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 font-mono text-[11px] text-oxblood font-semibold" title="Physical square seal size (updates SVG mm, choke math, 1:1 scale &amp; A4 sheets)">
                  <option value="48" selected>48×48mm (Classic)</option>
                  <option value="52">52×52mm (Big Seal)</option>
                  <option value="60">60×60mm (Jumbo)</option>
                </select>
                <select id="selStickerRes" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 font-mono text-[11px] text-sumi font-semibold">
                  <option value="1024">1024 px</option>
                  <option value="2048" selected>2048 px (Press)</option>
                  <option value="3000">3000 px (Ultra)</option>
                </select>
              </div>
              <div class="bg-washi-well border border-brass-rule rounded-[2px] p-2 space-y-1">
                <label class="flex items-center gap-2 text-xs font-semibold text-sumi cursor-pointer">
                  <input id="chkExportTransparent" type="checkbox" checked class="folio-chk" />
                  Export with Transparent Background
                </label>
                <p class="text-[10px] text-sumi-muted leading-snug">Keep checked for printing on real prism holo sticker paper — imitation holo and checkerboard are never exported.</p>
              </div>
              <label class="flex items-center gap-2 text-xs text-sumi-soft cursor-pointer">
                <input id="chkExportArt" type="checkbox" checked class="folio-chk" />
                Include Uploaded Creature Art
              </label>
              <label class="flex items-center gap-2 text-xs text-sumi-soft cursor-pointer">
                <input id="chkEmbedFontsSticker" type="checkbox" checked class="folio-chk" />
                Embed Active Webfonts in PNG &amp; SVG
              </label>
              <label class="flex items-center gap-2 text-[11px] text-oxblood font-semibold cursor-pointer" title="Convert SVG text to raw vector paths via opentype.js (no font install needed by printer)">
                <input id="chkOutlineTextSticker" type="checkbox" class="folio-chk" />
                Convert SVG Text to Outlines (opentype.js)
              </label>
              <label class="folio-check" title="Add a #EC008C magenta CutContour vector die-line layer to exported SVGs for print RIPs">
                <input id="chkCutContourSticker" type="checkbox" class="folio-chk" />
                Include CutContour Die-Line (SVG RIP)
              </label>
              <label class="folio-check" title="Expand sticker PNG, SVG, Spot White &amp; A4 Gang-Run exports by 2mm per side for full-bleed die-cut trimming">
                <input id="chkStickerBleed" type="checkbox" class="folio-chk" />
                2mm Print Bleed on Sticker Exports
              </label>
              <button id="btnExpStickerPng" class="ink-btn-sumi w-full py-2 text-xs font-semibold">Download Transparent PNG</button>
              <div class="grid grid-cols-2 gap-1.5">
                <button id="btnExpStickerSvg" class="ink-btn py-2 text-xs font-semibold text-sumi">Layered SVG</button>
                <button id="btnExpStickerPsd" type="button" class="ink-btn py-2 text-xs font-semibold text-oxblood" title="Layered Photoshop .PSD with separate Creature Art, Border, Title, Spot White &amp; CutContour layers">Layered PSD</button>
              </div>
              <button id="btnExpAllStickersZip" class="ink-btn w-full py-2 text-xs font-semibold text-brass-dark">All Series Stickers (.ZIP)</button>
              <div class="pt-1 border-t border-brass-hair space-y-1">
                <label class="folio-check" title="Append Page 2 with the registered Spot White underbase mask + 4-corner registration marks">
                  <input id="chkGangStickerWhite" type="checkbox" checked class="folio-chk" />
                  Gang-Run Page 2: Spot White Mask
                </label>
                <div class="flex gap-1">
                  <select id="selGangPaperSticker" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1 font-mono text-[10px] text-sumi">
                    <option value="a4" selected>A4</option>
                    <option value="a3">A3</option>
                    <option value="letter">Letter</option>
                  </select>
                  <button id="btnExpGangStickersPdf" type="button" class="ink-btn flex-1 py-1.5 text-[11px] font-semibold text-sumi" title="Tile stickers onto a press sheet PDF with trim &amp; registration marks">Gang-Run Sheet (PDF)</button>
                </div>
              </div>
            </div>
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Social &amp; Promo Exports</span>
              <button id="btnExpPromoMockup" type="button" class="ink-btn w-full py-1.5 text-xs font-semibold text-oxblood" title="Export a 1200×1200 social/promo mockup with your chosen foil stock &amp; drop shadow">Single Sticker Mockup PNG</button>
              <div class="flex items-center gap-1.5">
                <button id="btnExpPromoVideo" type="button" class="ink-btn-sumi flex-1 py-1.5 text-[10.5px] font-semibold" title="Record a 3-second looping WebM foil shimmer video">3s WebM</button>
                <button id="btnExpPromoGif" type="button" class="ink-btn flex-1 py-1.5 text-[10.5px] font-semibold text-oxblood" title="Export a pure-JS looping animated GIF (works on iPhone, Reddit, Discord &amp; LINE)">Looping GIF</button>
                <label class="flex items-center gap-1 text-[10px] text-sumi cursor-pointer shrink-0 bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1">
                  <input id="chkVideoTilt" type="checkbox" checked class="folio-chk" />
                  Tilt
                </label>
              </div>
              <div class="pt-1 border-t border-brass-hair space-y-1.5">
                <div class="flex items-center gap-1.5">
                  <select id="selLineupAspect" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1 font-mono text-[10.5px] text-sumi">
                    <option value="4:5" selected>4:5 (IG 1080×1350)</option>
                    <option value="16:9">16:9 (Wide 1920×1080)</option>
                  </select>
                  <label class="flex items-center gap-1 text-[10.5px] text-sumi cursor-pointer">
                    <input id="chkLineupCard" type="checkbox" checked class="folio-chk" />
                    + Card
                  </label>
                </div>
                <button id="btnExpSeriesLineup" type="button" class="ink-btn w-full py-1.5 text-[11px] font-semibold text-sumi">Full Series Lineup PNG</button>
              </div>
            </div>
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Spot White Underbase / Foil Mask</span>
              <label class="flex items-center gap-2 text-[11px] font-semibold text-oxblood cursor-pointer">
                <input id="chkPreviewWhiteMask" type="checkbox" class="folio-chk" />
                Live Magenta Choke Overlay on Stage
              </label>
              <div class="folio-subbox" title="Checked layers get opaque Spot White ink underneath. Unchecked layers print directly onto holographic foil for a metallic shine-through effect.">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-serif text-[10px] font-bold uppercase tracking-wider text-sumi">Underbased Layers</span>
                  <span class="font-mono text-[9px] text-sumi-muted">Uncheck = Foil</span>
                </div>
                <div class="grid grid-cols-2 gap-1 text-[11px] text-sumi">
                  <label class="flex items-center gap-1.5 cursor-pointer"><input id="chkWmArt" type="checkbox" checked class="folio-chk" />Creature Art</label>
                  <label class="flex items-center gap-1.5 cursor-pointer"><input id="chkWmTitle" type="checkbox" checked class="folio-chk" />Main Title</label>
                  <label class="flex items-center gap-1.5 cursor-pointer"><input id="chkWmCrestBadge" type="checkbox" checked class="folio-chk" />Crest &amp; Badge</label>
                  <label class="flex items-center gap-1.5 cursor-pointer"><input id="chkWmBorder" type="checkbox" checked class="folio-chk" />Border &amp; Fill</label>
                </div>
                <div class="grid grid-cols-3 gap-1 pt-0.5">
                  <button id="btnWmAll" type="button" class="ink-btn py-0.5 text-[10px] font-mono font-semibold text-sumi" title="Solid white underbase behind all printed artwork">All Solid</button>
                  <button id="btnWmFoilFrame" type="button" class="ink-btn py-0.5 text-[10px] font-mono font-semibold text-brass-dark" title="Knock out Border &amp; Fill so the gold frame shines as metallic foil">Foil Frame</button>
                  <button id="btnWmArtOnly" type="button" class="ink-btn py-0.5 text-[10px] font-mono font-semibold text-oxblood" title="Solid white underbase on Creature Art only; frame, title &amp; crest shine metallic">Art Only</button>
                </div>
              </div>
              <div>
                <div class="folio-range-row"><span>Edge Choke (Shrink)</span><span id="vChokeMm" class="folio-val">0.20mm</span></div>
                <input id="sChokeMm" type="range" min="0" max="0.5" step="0.05" value="0.2" class="w-full" />
              </div>
              <div class="grid grid-cols-2 gap-1.5" title="Outputs a solid black-on-clear Spot White ink silhouette choked inward so white underbase never peeks out on prism foil">
                <button id="btnExpWhiteMaskPng" type="button" class="ink-btn py-1.5 text-[11px] font-semibold text-sumi">White Mask PNG</button>
                <button id="btnExpWhiteMaskSvg" type="button" class="ink-btn py-1.5 text-[11px] font-semibold text-sumi">White Mask SVG</button>
              </div>
            </div>
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head-sumi">Proof Sheet &amp; Release Kit</span>
              <div class="grid grid-cols-3 gap-1">
                <button id="btnExpProofPdfSticker" type="button" class="ink-btn-sumi py-1.5 text-[10.5px] font-semibold">1:1 PDF</button>
                <button id="btnExpProofSheetSticker" type="button" class="ink-btn py-1.5 text-[10.5px] font-semibold text-sumi">SVG</button>
                <button id="btnPrintProofSheetSticker" type="button" class="ink-btn py-1.5 text-[10.5px] font-semibold text-sumi">Print</button>
              </div>
              <label class="folio-check">
                <input id="chkKitPerCard2" type="checkbox" class="folio-chk" />
                Export Matched Card Front/Back per Sticker
              </label>
              <button id="btnPreflightCheck2" type="button" class="ink-btn w-full py-1.5 text-xs font-semibold text-brass-dark">Run Pre-Flight Print Check</button>
              <button id="btnExpReleaseKit2" class="ink-btn-oxblood w-full py-2 text-xs font-semibold tracking-wide">Download Complete Release Kit (.ZIP)</button>
            </div>
          </div>
`;
