'use strict';

// backing card inspector panes markup
// kept as a plain js template string so index.html works straight off file:// with no server
const TPL_CARD_PANES = `

          <!-- CTAB 1: CUTLER STYLE -->
          <div id="ctab-style" class="ctab-pane space-y-2.5">
            <!-- Palette Presets -->
            <div class="folio-card p-2.5 space-y-2">
              <div class="flex items-center justify-between border-b border-brass-hair pb-1">
                <label class="font-serif text-xs font-bold uppercase tracking-[0.1em] text-oxblood">Cutler 1880 Palette Preset</label>
                <button id="btnResetBackingCard" type="button" class="ink-btn px-1.5 py-0.5 text-[9.5px] font-mono text-oxblood" title="Reset Backing Card style &amp; layout to defaults">Reset Card</button>
              </div>
              <select id="cPalettePreset" class="folio-field">
                <option value="makie">Maki-e Lacquer (Black &amp; Gold)</option>
                <option value="plate47">Plate 47 Aventurine (Brown &amp; Two-Tone Gold)</option>
                <option value="cover1880">1880 Book Cover (Oxblood, Cream &amp; Gold)</option>
                <option value="plate32">Plate 32 Cloisonné Indigo (Navy, Silver &amp; Gold)</option>
                <option value="aiiro">Dentōshoku · Ai-iro &amp; Gofun (Edo Indigo &amp; Cream)</option>
                <option value="shuiro">Dentōshoku · Shu-iro &amp; Sumi (Cinnabar &amp; Soot)</option>
                <option value="uguisu">Dentōshoku · Uguisu-cha &amp; Kin (Olive Tea &amp; Gold)</option>
                <option value="washi">Dentōshoku · Washi &amp; Sumi (Raw Paper &amp; Vermilion)</option>
                <option value="sync">Sync Accent to Active Sticker</option>
              </select>
              <div class="grid grid-cols-2 gap-1.5 pt-0.5">
                <label class="folio-swatch"><span class="text-[10px] font-medium text-sumi-soft">Base Ground</span><input id="cBaseBg" type="color" class="w-5 h-5" /></label>
                <label class="folio-swatch"><span class="text-[10px] font-medium text-sumi-soft">Gold / Trim</span><input id="cGold" type="color" class="w-5 h-5" /></label>
                <label class="folio-swatch"><span class="text-[10px] font-medium text-sumi-soft">2nd Accent</span><input id="cAccent" type="color" class="w-5 h-5" /></label>
                <label class="folio-swatch"><span class="text-[10px] font-medium text-sumi-soft">Pattern Ink</span><input id="cPatInk" type="color" class="w-5 h-5" /></label>
                <label class="folio-swatch col-span-2"><span class="text-[10px] font-medium text-sumi-soft">Body Text Color</span><input id="cTextCol" type="color" class="w-5 h-5" /></label>
              </div>
            </div>

            <!-- Plate A & G Ground Diaper -->
            <div class="folio-card p-2.5 space-y-2">
              <label class="folio-head">Plate A &amp; G Ground Diaper</label>
              <select id="cPattern" class="folio-field">
                <option value="sayagata">Sayagata (Plate A Key-Fret)</option>
                <option value="kikko">Bishamon Kikkō (Plate A Tri-Hexagon)</option>
                <option value="kagome">Kagome (Plate A Woven Bamboo Star)</option>
                <option value="shippo">Shippō-tsunagi (Plate A Seven Treasures)</option>
                <option value="asanoha">Asanoha (Plate A Hemp Leaf)</option>
                <option value="tatewaku">Tatewaku (Plate A Rising Steam)</option>
                <option value="seigaiha">Seigaiha (Plate G Ocean Waves)</option>
                <option value="yoroke">Yoroke-jima (Plate A Wavy Lines)</option>
                <option value="kakutsunagi">Kaku-tsunagi (Plate A Stepped Cross)</option>
                <option value="blotted47">Plate 47 Blotted Fret (Cloud Pockets)</option>
                <option value="none">Solid Matte Stock (No Pattern)</option>
              </select>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <div class="folio-range-row"><span>Opacity</span><span id="vCPatOp" class="folio-val">16%</span></div>
                  <input id="cPatOp" type="range" min="0" max="45" value="16" class="w-full" />
                </div>
                <div>
                  <div class="folio-range-row"><span>Scale</span><span id="vCPatScale" class="folio-val">1.0×</span></div>
                  <input id="cPatScale" type="range" min="0.5" max="2.0" step="0.1" value="1.0" class="w-full" />
                </div>
              </div>
              <label class="flex items-center gap-2 text-[11px] text-sumi-soft cursor-pointer">
                <input id="cPatMarginOnly" type="checkbox" class="folio-chk" />
                Outer Margin Band Only (Clean Inner Panel)
              </label>
            </div>

            <!-- Card Frame & Overlays -->
            <div class="folio-card p-2.5 space-y-2">
              <label class="folio-head">Cutler Frame &amp; Decorative Overlays</label>
              <div>
                <span class="block text-[10px] text-sumi-muted mb-0.5">Card &amp; Pocket Frame Style</span>
                <select id="cFrameStyle" class="folio-field">
                  <option value="double">Double Lacquer Keylines</option>
                  <option value="plateB">Plate B Carved Timber Corners</option>
                  <option value="raimon">Plate A Raimon Fret Corners</option>
                  <option value="plateC">Plate C Bamboo Culm Frame</option>
                  <option value="plateG">Plate G Wave Crest Frame</option>
                  <option value="plate46">Plate 46 Folding Fan Corners</option>
                </select>
              </div>
              <div>
                <span class="block text-[10px] text-sumi-muted mb-0.5">Decorative Margin Overlay</span>
                <select id="cOverlay" class="folio-field">
                  <option value="none">None</option>
                  <option value="medallions47">Plate 47 Medallions on Fret</option>
                  <option value="blossoms56">Plate 56 Scattered Blossoms</option>
                  <option value="clouds6">Cover &amp; Plate 6 Rolling Clouds (Kumo)</option>
                  <option value="bambooC">Plate C Bamboo Leaf Sprays</option>
                </select>
              </div>
              <div>
                <div class="folio-range-row"><span>Overlay Opacity</span><span id="vCOvOp" class="folio-val">45%</span></div>
                <input id="cOvOp" type="range" min="10" max="100" value="45" class="w-full" />
              </div>
              <div>
                <div class="folio-range-row"><span>Corner Radius (RIP)</span><span id="vCCornerRadius" class="folio-val">2.5mm</span></div>
                <input id="cCornerRadius" type="range" min="0" max="6" step="0.5" value="2.5" class="w-full" />
              </div>
              <label class="flex items-center gap-2 text-xs font-medium text-brass-dark cursor-pointer pt-1 border-t border-brass-hair">
                <input id="cGuides" type="checkbox" checked class="folio-chk" />
                Print Guides (Bleed / Trim / Safe / Pocket)
              </label>
              <div class="pt-1.5 border-t border-brass-hair space-y-1.5">
                <span class="block text-[10px] text-sumi-muted">Ground Wash &amp; Asymmetric Ma</span>
                <select id="cGroundStyle" class="folio-field-sm">
                  <option value="solid">Flat Solid Stock</option>
                  <option value="bokashi-top">Top-Down Bokashi Ink Wash (to Washi)</option>
                  <option value="bokashi-vignette">Hiroshige Perimeter Bokashi Wipe</option>
                  <option value="kumo-split">Edo Kumo (Diagonal Cloud Split)</option>
                </select>
                <label class="folio-check">
                  <input id="cGroundHalftone" type="checkbox" class="folio-chk" />
                  Offset Halftone Dot Screen (Ami-ten)
                </label>
                <div class="pt-1 border-t border-brass-hair space-y-1">
                  <div class="flex items-center gap-1">
                    <label class="flex-1 text-center ink-btn py-0.5 px-2 text-[10px] font-medium cursor-pointer" title="Upload a scanned washi, linen, or marbled paper texture for the card ground">
                      + Ground Texture Image
                      <input id="inpGroundTex" type="file" accept="image/*" class="hidden" />
                    </label>
                    <button id="btnClearGroundTex" type="button" class="ink-btn px-2 py-0.5 text-[10px] font-semibold text-oxblood">Clear</button>
                  </div>
                  <div id="boxGroundTexOp" class="hidden">
                    <div class="folio-range-row"><span>Texture Opacity</span><span id="vCGroundTexOp" class="folio-val">28%</span></div>
                    <input id="cGroundTexOp" type="range" min="5" max="90" value="28" class="w-full" />
                  </div>
                </div>
                <label class="folio-check">
                  <input id="cWashiGrain" type="checkbox" class="folio-chk" />
                  Baren / Washi Paper Fiber Grain
                </label>
                <label class="folio-check">
                  <input id="cWoodblockOffset" type="checkbox" class="folio-chk" />
                  Nishiki-e Plate Misregistration (0.2mm Shift)
                </label>
              </div>
              <label class="flex items-center gap-2 text-xs font-medium text-sumi-soft cursor-pointer pt-1 border-t border-brass-hair">
                <input id="cMatteProof" type="checkbox" class="folio-chk" />
                Matte 350gsm Print Proof Simulation (Preview Only)
              </label>
            </div>
          </div>

          <!-- CTAB 2: FRONT & ART -->
          <div id="ctab-front" class="ctab-pane hidden space-y-2.5">
            <!-- Header Lockup -->
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Front Top Header <span class="font-mono text-[10px] font-normal text-sumi-muted">(y=6–32mm)</span></span>
              <select id="cHeaderMode" class="folio-field">
                <option value="brand">Brand + Cutler Emblem</option>
                <option value="collab">Collab Lockup (Left × Right)</option>
                <option value="logos">Custom Uploaded Logo PNG/SVG</option>
              </select>

              <div id="boxCHeadText" class="space-y-2">
                <input id="cBrandLeft" type="text" class="w-full bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 text-xs font-semibold text-sumi focus:outline-none focus:border-oxblood" placeholder="STUDIO NAME" />
                <div id="boxCCollab" class="hidden flex gap-2 items-center">
                  <input id="cBrandRight" type="text" class="flex-1 bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 text-xs font-semibold text-sumi focus:outline-none focus:border-oxblood" placeholder="CHARACTER" />
                  <input id="cCollabXCol" type="color" class="w-7 h-7" value="#e01b24" title="Collab × Color" />
                </div>
                <div id="boxCHeadEmblem">
                  <span class="block text-[10px] text-sumi-muted mb-0.5">Header Cutler Emblem</span>
                  <select id="cHeadEmblem" class="folio-field-sm"></select>
                </div>
                <select id="cHeadFont" class="folio-field-sm"></select>
                <div>
                  <div class="folio-range-row"><span>Header Size</span><span id="vCHeadSize" class="folio-val">1.00×</span></div>
                  <input id="cHeadSize" type="range" min="0.6" max="1.5" step="0.05" value="1.0" class="w-full" />
                </div>
              </div>

              <div id="boxCHeadLogos" class="hidden space-y-2">
                <div class="flex items-center gap-1.5">
                  <label class="flex-1 text-center py-1.5 px-2 rounded-[2px] bg-washi-well hover:bg-brass-wash border border-dashed border-brass-dark text-[11px] text-sumi cursor-pointer">
                    Upload Main / Left Logo
                    <input id="inpLogoLeft" type="file" accept="image/png,image/svg+xml,image/webp" class="hidden" />
                  </label>
                  <button id="btnClearLogoLeft" class="ink-btn px-2 py-1.5 text-oxblood text-[10px] font-semibold">Clear</button>
                </div>
                <div><div class="folio-range-row"><span>Left Logo Scale</span><span id="vLogoL" class="folio-val">1.0×</span></div><input id="cLogoLScale" type="range" min="0.4" max="1.8" step="0.05" value="1.0" class="w-full" /></div>

                <div class="flex items-center gap-1.5 pt-1">
                  <label class="flex-1 text-center py-1.5 px-2 rounded-[2px] bg-washi-well hover:bg-brass-wash border border-dashed border-brass-dark text-[11px] text-sumi cursor-pointer">
                    Upload Right Collab Logo
                    <input id="inpLogoRight" type="file" accept="image/png,image/svg+xml,image/webp" class="hidden" />
                  </label>
                  <button id="btnClearLogoRight" class="ink-btn px-2 py-1.5 text-oxblood text-[10px] font-semibold">Clear</button>
                </div>
                <div><div class="folio-range-row"><span>Right Logo Scale</span><span id="vLogoR" class="folio-val">1.0×</span></div><input id="cLogoRScale" type="range" min="0.4" max="1.8" step="0.05" value="1.0" class="w-full" /></div>
              </div>
            </div>

            <!-- 50x50mm Sticker Pocket & Easter Egg -->
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">50×50mm Sticker Pocket Window</span>
              <label class="flex items-center gap-2 text-xs font-medium text-sumi cursor-pointer" title="Uncheck to inspect the hidden Easter egg printed behind the sticker">
                <input id="cPreviewSleeve" type="checkbox" checked class="folio-chk" />
                Preview Active Sticker in Clear Sleeve
              </label>
              <label class="flex items-center gap-2 text-[11px] text-sumi-soft cursor-pointer pl-4">
                <input id="cSleeveHolo" type="checkbox" checked class="folio-chk" />
                Imitation Prism Holo inside Sleeve Preview
              </label>
              <div>
                <span class="block text-[10px] text-sumi-muted mb-0.5">Hidden Window Cutler Emblem</span>
                <select id="cEggEmblem" class="folio-field"></select>
              </div>
              <div id="boxCustomEgg" class="hidden flex items-center gap-1.5">
                <label class="flex-1 text-center py-1 px-2 rounded-[2px] bg-washi-well hover:bg-brass-wash border border-dashed border-brass-dark text-[11px] text-sumi cursor-pointer">
                  Upload Custom Emblem (PNG/SVG)
                  <input id="inpEggCustom" type="file" accept="image/png,image/svg+xml,image/webp" class="hidden" />
                </label>
                <button id="btnClearEggCustom" type="button" class="ink-btn px-2 py-1 text-oxblood text-[10px] font-semibold">Clear</button>
              </div>
              <input id="cEggCaption" type="text" class="folio-field" placeholder="STUDIO NAME • SERIES 01" />
              <div>
                <div class="folio-range-row"><span>Easter Egg Opacity</span><span id="vCEggOp" class="folio-val">26%</span></div>
                <input id="cEggOp" type="range" min="5" max="75" value="26" class="w-full" />
              </div>
            </div>
          </div>

          <!-- CTAB 3: BACK & QR -->
          <div id="ctab-back" class="ctab-pane hidden space-y-2.5">
            <!-- Back Header -->
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Back Top Header</span>
              <label class="flex items-center gap-2 text-xs text-sumi cursor-pointer">
                <input id="cMirrorHeader" type="checkbox" checked class="folio-chk" />
                Mirror Front Header on Back
              </label>
              <div id="boxCustomBackHead" class="hidden space-y-2 pt-1">
                <select id="cBackEmblem" class="folio-field"></select>
                <input id="cBackTitle" type="text" class="w-full bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 text-xs font-semibold text-sumi" placeholder="STUDIO NAME" />
              </div>
            </div>

            <!-- Credits Block -->
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">2-Column Tracked Credits</span>
              <div id="creditsList" class="space-y-1.5"></div>
              <button id="btnAddCredit" class="ink-btn w-full py-1.5 text-[11px] font-semibold text-sumi">+ Add Credit Row</button>
              <div class="grid grid-cols-2 gap-2 pt-1">
                <div><div class="folio-range-row"><span>Font Size</span><span id="vCCredSize" class="folio-val">2.2mm</span></div><input id="cCredSize" type="range" min="1.5" max="3.4" step="0.1" value="2.2" class="w-full" /></div>
                <div><div class="folio-range-row"><span>Tracking</span><span id="vCCredTrack" class="folio-val">0.25mm</span></div><input id="cCredTrack" type="range" min="0" max="0.9" step="0.05" value="0.25" class="w-full" /></div>
              </div>
            </div>

            <!-- True Vector QR Code -->
            <div class="folio-card p-2.5 space-y-2">
              <div class="flex items-center justify-between border-b border-brass-hair pb-1">
                <span class="font-serif text-xs font-bold uppercase tracking-[0.1em] text-oxblood">Vector QR Code</span>
                <label class="flex items-center gap-1.5 text-[11px] text-sumi-soft cursor-pointer">
                  <input id="cShowQr" type="checkbox" checked class="folio-chk" />
                  Show QR
                </label>
              </div>
              <input id="cQrUrl" type="text" class="w-full bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 font-mono text-[11px] text-sumi" />
              <input id="cQrCaption" type="text" class="folio-field" />
              <div class="grid grid-cols-2 gap-2">
                <div><div class="folio-range-row"><span>QR Size</span><span id="vCQrSize" class="folio-val">27mm</span></div><input id="cQrSize" type="range" min="18" max="35" step="1" value="27" class="w-full" /></div>
                <div><div class="folio-range-row"><span>Quiet Zone</span><span id="vCQrPad" class="folio-val">2.5mm</span></div><input id="cQrPad" type="range" min="1.0" max="4.5" step="0.5" value="2.5" class="w-full" /></div>
              </div>
              <div class="grid grid-cols-2 gap-1.5 items-center">
                <select id="cQrStyle" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 text-[11px] font-semibold text-oxblood focus:outline-none focus:border-oxblood" title="Visual style of QR code data modules (100% native vector SVG)">
                  <option value="classic">Classic Squares</option>
                  <option value="rounded">Rounded Squares</option>
                  <option value="dots">Ink Dots</option>
                  <option value="kaiju">Kaiju Ink Creatures</option>
                </select>
                <select id="cQrCenterIcon" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 text-[11px] text-sumi focus:outline-none focus:border-oxblood" title="Center badge automatically switches QR to ECC H (30%) for reliable scanning">
                  <option value="none">Center: None</option>
                  <option value="kaiju" selected>Center: Kaiju Silhouette</option>
                  <option value="oni">Center: Oni Mask</option>
                  <option value="kanji">Center: Active Kanji</option>
                </select>
              </div>
              <div class="grid grid-cols-2 gap-2 items-center">
                <select id="cQrEcc" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 font-mono text-[11px] text-sumi">
                  <option value="L">ECC L (7%)</option>
                  <option value="M" selected>ECC M (15%)</option>
                  <option value="Q">ECC Q (25%)</option>
                  <option value="H">ECC H (30%)</option>
                </select>
                <span class="font-mono text-[9.5px] text-sumi-muted leading-tight">Center icon auto-uses ECC H</span>
              </div>
              <div class="grid grid-cols-2 gap-1.5 items-center">
                <label class="folio-swatch"><span class="text-[10px] text-sumi-soft">QR Ink</span><input id="cQrFgCol" type="color" value="#0c0d10" class="w-5 h-5" /></label>
                <label class="folio-swatch"><span class="text-[10px] text-sumi-soft">QR BG</span><input id="cQrBgCol" type="color" value="#ffffff" class="w-5 h-5" /></label>
              </div>
              <div class="flex items-center justify-between gap-2">
                <label class="flex items-center gap-1.5 text-[11px] text-sumi-soft cursor-pointer">
                  <input id="cQrWhiteBox" type="checkbox" checked class="folio-chk" />
                  Gold Trim Frame
                </label>
                <button id="btnResetQrCols" type="button" class="ink-btn px-1.5 py-0.5 text-[9.5px] font-mono text-sumi" title="Reset QR to pure black on white">B/W Reset</button>
              </div>
              <div id="qrContrastWarn" class="hidden px-2 py-1 rounded-[2px] bg-oxblood-wash border border-oxblood/40 text-[10px] text-oxblood font-medium leading-snug"></div>
              <div id="cardBackOverlapWarn" class="hidden px-2 py-1 rounded-[2px] bg-oxblood-wash border border-oxblood/40 text-[10px] text-oxblood font-medium leading-snug"></div>
            </div>

            <!-- Retail Barcode (JAN / Code128 via JsBarcode) -->
            <div class="folio-card p-2.5 space-y-2">
              <div class="flex items-center justify-between border-b border-brass-hair pb-1">
                <span class="font-serif text-xs font-bold uppercase tracking-[0.1em] text-oxblood">Retail Barcode (JAN / Code128)</span>
                <label class="flex items-center gap-1.5 text-[11px] text-sumi-soft cursor-pointer">
                  <input id="cShowBarcode" type="checkbox" class="folio-chk" />
                  Show
                </label>
              </div>
              <div class="grid grid-cols-2 gap-1.5">
                <select id="cBarcodeFormat" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 font-mono text-[10.5px] text-sumi">
                  <option value="CODE128">Code 128</option>
                  <option value="EAN13">JAN / EAN-13</option>
                </select>
                <input id="cBarcodePrice" type="text" maxlength="16" value="¥1,200 · ED-01" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 font-mono text-[10.5px] text-sumi" placeholder="¥1,200" />
              </div>
              <input id="cBarcodeVal" type="text" maxlength="24" value="4589000100014" class="w-full bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 font-mono text-[11px] text-sumi" placeholder="4589000100014 or TOY-01" />
            </div>

            <!-- Optional Lore / Bio OR Kaiju Stat Block & Hand-Numbering Box -->
            <div class="folio-card p-2.5 space-y-2">
              <div class="flex items-center justify-between border-b border-brass-hair pb-1">
                <span class="font-serif text-xs font-bold uppercase tracking-[0.1em] text-oxblood">Lore / Kaiju Stats</span>
                <select id="cBackInfoMode" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-0.5 text-[10px] font-mono text-sumi">
                  <option value="lore">Lore Note</option>
                  <option value="stats">Kaiju Stat Block</option>
                </select>
              </div>
              <textarea id="cBackLore" rows="2" maxlength="110" class="w-full bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 text-[11px] text-sumi resize-none focus:outline-none focus:border-oxblood" placeholder="Optional short character lore / bio (1–2 lines)"></textarea>
              <div id="boxCardStats" class="hidden space-y-1.5">
                <div class="grid grid-cols-3 gap-1">
                  <input id="cStatHeight" type="text" maxlength="10" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] text-sumi" placeholder="45m" title="Height" />
                  <input id="cStatWeight" type="text" maxlength="12" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] text-sumi" placeholder="22,000t" title="Weight" />
                  <input id="cStatOrigin" type="text" maxlength="16" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] text-sumi" placeholder="TOKYO BAY" title="Origin" />
                </div>
                <div class="grid grid-cols-3 gap-1.5">
                  <div><div class="folio-range-row"><span>PWR</span><span id="vCStatPwr" class="folio-val">85</span></div><input id="cStatPower" type="range" min="10" max="100" step="5" value="85" class="w-full" /></div>
                  <div><div class="folio-range-row"><span>DEF</span><span id="vCStatDef" class="folio-val">70</span></div><input id="cStatDefense" type="range" min="10" max="100" step="5" value="70" class="w-full" /></div>
                  <div><div class="folio-range-row"><span>SPD</span><span id="vCStatSpd" class="folio-val">60</span></div><input id="cStatSpeed" type="range" min="10" max="100" step="5" value="60" class="w-full" /></div>
                </div>
              </div>
              <div class="flex items-center justify-between gap-2">
                <label class="flex items-center gap-1.5 text-[11px] text-sumi cursor-pointer">
                  <input id="cShowEditionBox" type="checkbox" class="folio-chk" />
                  Hand-Numbering Box
                </label>
                <div class="flex items-center gap-1 text-[10px] font-mono text-sumi-muted">
                  <span>___ /</span>
                  <input id="cEditionTotal" type="text" maxlength="5" value="50" class="w-12 bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-0.5 text-center text-[11px] text-sumi" />
                </div>
              </div>
              <div class="space-y-1.5 pt-1 border-t border-brass-hair">
                <div class="flex items-center justify-between gap-2">
                  <label class="flex items-center gap-1.5 text-[11px] text-oxblood font-semibold cursor-pointer">
                    <input id="cShowRakkan" type="checkbox" class="folio-chk" />
                    Vermilion Rakkan Stamp
                  </label>
                  <input id="cRakkanText" type="text" maxlength="2" value="首" class="w-12 bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-0.5 text-center font-serif text-xs font-bold text-oxblood" title="1–2 kanji for hand-carved artist seal" />
                </div>
                <div class="flex items-center gap-1">
                  <label class="flex-1 text-center ink-btn py-0.5 px-2 text-[10px] font-medium cursor-pointer" title="Upload a custom PNG or SVG studio seal for the bottom-right stamp">
                    Custom Stamp PNG/SVG
                    <input id="inpRakkanCustom" type="file" accept="image/png,image/svg+xml,image/webp" class="hidden" />
                  </label>
                  <button id="btnClearRakkanCustom" type="button" class="ink-btn px-2 py-0.5 text-[10px] font-semibold text-oxblood" title="Revert to text Rakkan stamp">Clear</button>
                </div>
              </div>
              <label class="flex items-center gap-1.5 text-[11px] text-sumi cursor-pointer">
                <input id="cShowKenStamp" type="checkbox" class="folio-chk" />
                Print-Shop Inspection Stamp (検 · Okuzuke)
              </label>
            </div>

            <!-- Footer Edition Line -->
            <div class="folio-card p-2.5 space-y-1.5">
              <span class="folio-head">Optional Footer Edition Line</span>
              <input id="cFooterText" type="text" class="folio-field" placeholder="MADE IN JAPAN • EDITION OF ___" />
            </div>
          </div>

          <!-- CTAB 4: SOFUBI HEADER CARD STUDIO -->
          <div id="ctab-header" class="ctab-pane hidden space-y-2.5">
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Sofubi Bag Header Card</span>
              <div>
                <label class="text-[10.5px] text-sumi-soft block mb-0.5">Bag Width &amp; Flat Size Preset</label>
                <select id="hcSize" class="folio-field font-mono text-[11px]">
                  <option value="100x80">100×80mm (Mini · 40mm Folded)</option>
                  <option value="120x90">120×90mm (Std · 45mm Folded)</option>
                  <option value="140x100">140×100mm (Med · 50mm Folded)</option>
                  <option value="160x110">160×110mm (Kaiju · 55mm Folded)</option>
                  <option value="custom">Custom Dimensions (mm)…</option>
                </select>
                <div id="boxHcCustomSize" class="hidden grid grid-cols-2 gap-1.5 mt-1.5">
                  <label class="flex items-center gap-1 bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-0.5 text-[10px] font-mono text-sumi-soft">
                    <span>W</span>
                    <input id="hcCustomW" type="number" min="60" max="220" step="2" value="120" class="w-full bg-transparent text-sumi font-semibold focus:outline-none" />
                    <span>mm</span>
                  </label>
                  <label class="flex items-center gap-1 bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-0.5 text-[10px] font-mono text-sumi-soft">
                    <span>H</span>
                    <input id="hcCustomH" type="number" min="50" max="160" step="2" value="90" class="w-full bg-transparent text-sumi font-semibold focus:outline-none" />
                    <span>mm</span>
                  </label>
                </div>
              </div>
              <div>
                <label class="text-[10.5px] text-sumi-soft block mb-0.5">Stage Preview Mode</label>
                <div class="grid grid-cols-4 gap-0.5 bg-washi-well p-0.5 rounded-[2px] border border-brass-rule">
                  <button id="btnHcViewFlat" type="button" class="py-1 px-1 rounded-[1px] text-[9.5px] font-semibold bg-sumi text-washi-sheet transition">Flat</button>
                  <button id="btnHcViewFront" type="button" class="py-1 px-1 rounded-[1px] text-[9.5px] font-medium text-sumi-muted hover:text-sumi transition">Front</button>
                  <button id="btnHcViewBack" type="button" class="py-1 px-1 rounded-[1px] text-[9.5px] font-medium text-sumi-muted hover:text-sumi transition">Back</button>
                  <button id="btnHcView3d" type="button" class="py-1 px-1 rounded-[1px] text-[9.5px] font-medium text-oxblood hover:text-sumi transition" title="Interactive 3D flip header stapled onto a clear poly bag">3D Bag</button>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-1.5">
                <div>
                  <label class="text-[10px] text-sumi-soft block mb-0.5">Front Layout</label>
                  <select id="hcFrontLayout" class="folio-field text-[11px]">
                    <option value="left-art">Left Art + Title</option>
                    <option value="centered">Vintage Centered</option>
                    <option value="split-banner">Split Banner</option>
                  </select>
                </div>
                <div>
                  <label class="text-[10px] text-sumi-soft block mb-0.5">Hang Hole (RIP)</label>
                  <select id="hcHoleType" class="folio-field text-[11px]">
                    <option value="none" selected>No Hole (Indie Std)</option>
                    <option value="euro">Euro-Slot</option>
                    <option value="round">6mm Round Hole</option>
                  </select>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-1.5">
                <div>
                  <label class="text-[10px] text-sumi-soft block mb-0.5">Die-Cut Silhouette</label>
                  <select id="hcShape" class="folio-field text-[11px]" title="Exported directly onto the magenta CutContour RIP layer">
                    <option value="rect">Classic Rectangle</option>
                    <option value="arched">Arched Shoulders</option>
                    <option value="scalloped">Scalloped Cloud Lip</option>
                    <option value="notched">Vintage Ticket-Notch</option>
                  </select>
                </div>
                <div>
                  <label class="text-[10px] text-sumi-soft block mb-0.5">Showa Title Warp</label>
                  <select id="hcTitleWarp" class="folio-field text-[11px]">
                    <option value="none">Straight</option>
                    <option value="arch">Showa Arch</option>
                    <option value="wave">Kaiju Wave</option>
                    <option value="bulge">70s Hero Bulge</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="text-[10px] text-sumi-soft block mb-0.5">Front Colorway / Version Tag (blank to hide)</label>
                <input id="hcColorway" type="text" maxlength="20" class="folio-field font-mono text-[11px]" placeholder="1ST COLOR / GID / MARBLE" />
              </div>
              <div class="grid grid-cols-2 gap-1.5 pt-1 border-t border-brass-hair">
                <label class="folio-check" title="Simulate 2-color Risograph halftone dot screen &amp; subtle ink misregistration">
                  <input id="hcRisoMode" type="checkbox" class="folio-chk" />
                  Riso / Halftone
                </label>
                <label class="folio-check" title="Pure SVG cardstock grain &amp; weathered vintage ink edges">
                  <input id="hcAgedCard" type="checkbox" class="folio-chk" />
                  Aged Cardstock
                </label>
              </div>
              <div class="grid grid-cols-2 gap-1.5 pt-1 border-t border-brass-hair">
                <div>
                  <label class="text-[10px] text-sumi-soft block mb-0.5">3D Bag Finish</label>
                  <select id="hcBagFinish" class="folio-field text-[11px]">
                    <option value="clear">Clear Cello</option>
                    <option value="frosted">Frosted Matte</option>
                    <option value="tinted">Tinted Vinyl</option>
                  </select>
                </div>
                <div>
                  <label class="text-[10px] text-sumi-soft block mb-0.5">Staple Placement</label>
                  <select id="hcStapleCount" class="folio-field text-[11px]">
                    <option value="1">1 Center Staple</option>
                    <option value="2" selected>2 Side Staples</option>
                    <option value="3">3 Wide Staples</option>
                  </select>
                </div>
              </div>
              <div class="pt-1 border-t border-brass-hair flex items-center gap-1">
                <label class="flex-1 text-center ink-btn py-0.5 px-2 text-[10px] font-medium cursor-pointer" title="Upload a dedicated illustration or banner just for the Header Card (leaves sticker head untouched)">
                  + Dedicated Header Art
                  <input id="inpHcCustomArt" type="file" accept="image/*" class="hidden" />
                </label>
                <button id="btnClearHcCustomArt" type="button" class="ink-btn px-2 py-0.5 text-[10px] font-semibold text-oxblood">Clear</button>
              </div>
            </div>

            <div class="folio-card p-2.5 space-y-2">
              <div class="flex items-center justify-between border-b border-brass-hair pb-1">
                <span class="font-serif text-xs font-bold uppercase tracking-[0.1em] text-oxblood">Collector Stamp Builder</span>
                <select id="hcStampMode" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-0.5 text-[10px] font-mono text-sumi">
                  <option value="none">Off</option>
                  <option value="front">On Front</option>
                  <option value="back">On Back</option>
                </select>
              </div>
              <div id="boxHcStampFields" class="hidden space-y-1.5">
                <div class="grid grid-cols-2 gap-1.5">
                  <input id="hcStampTop" type="text" maxlength="22" class="folio-field font-mono text-[10px]" placeholder="LIMITED EDITION" />
                  <input id="hcStampBottom" type="text" maxlength="22" class="folio-field font-mono text-[10px]" placeholder="SOFT VINYL TOY" />
                </div>
                <div class="flex items-center gap-1.5">
                  <span class="text-[10px] text-sumi-soft shrink-0">Center Mark:</span>
                  <input id="hcStampCenter" type="text" maxlength="6" class="flex-1 bg-washi-well border border-brass-rule rounded-[2px] px-2 py-0.5 font-serif text-xs font-bold text-oxblood text-center" placeholder="限定" />
                </div>
              </div>
            </div>

            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Header Back Layout &amp; Sofubi Copy</span>
              <div class="grid grid-cols-2 gap-1.5">
                <select id="hcBackLayout" class="folio-field text-[11px]">
                <option value="caution">Classic JP/EN 15+ Caution Box</option>
                <option value="edition">Edition Box + Rakkan &amp; Credits</option>
                <option value="minimal">Minimal Indie (Emblem + ©)</option>
                <option value="retail">Retail Shop (Barcode + Caution)</option>
                </select>
                <select id="hcBackTheme" class="folio-field text-[11px]" title="Use an independent clean cream or white stock for the Header Back while keeping a dark graphic Front">
                  <option value="match">Back: Match Front</option>
                  <option value="washi">Back: Cream Washi</option>
                  <option value="white">Back: Crisp White</option>
                  <option value="sumi">Back: Sumi Black</option>
                </select>
              </div>
              <div>
                <label class="text-[10px] text-sumi-soft block mb-0.5">Material &amp; Origin Line</label>
                <input id="hcMaterial" type="text" maxlength="48" class="folio-field font-mono text-[10.5px]" placeholder="PVC / SOFT VINYL · MADE IN JAPAN" />
              </div>
              <div>
                <label class="text-[10px] text-sumi-soft block mb-0.5">Copyright Line (blank = © Studio Name)</label>
                <input id="hcCopyright" type="text" maxlength="48" class="folio-field text-[11px]" placeholder="© STUDIO NAME ALL RIGHTS RESERVED" />
              </div>
              <div id="boxHcCautionFields" class="space-y-1.5 pt-1 border-t border-brass-hair">
                <div>
                  <label class="text-[10px] text-sumi-soft block mb-0.5">Target Age Header</label>
                  <input id="hcAgeNote" type="text" maxlength="54" class="folio-field text-[10.5px]" />
                </div>
                <div>
                  <label class="text-[10px] text-sumi-soft block mb-0.5">Safety / Heat Caution Copy</label>
                  <textarea id="hcCautionBody" rows="3" maxlength="160" class="w-full bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1 text-[10.5px] text-sumi resize-none focus:outline-none focus:border-oxblood"></textarea>
                </div>
              </div>
              <label class="folio-check" title="Optional tiny vector QR on the header back (off by default — most sofubi headers omit URLs)">
                <input id="hcShowBackQr" type="checkbox" class="folio-chk" />
                Add Optional Mini QR on Header Back
              </label>
            </div>

            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Quick Header Card Exports</span>
              <div class="grid grid-cols-2 gap-1.5">
                <button id="btnExpHeaderPng2" type="button" class="ink-btn-sumi py-1.5 text-[11px] font-semibold">Header PNG</button>
                <button id="btnExpHeaderSvg2" type="button" class="ink-btn py-1.5 text-[11px] font-semibold text-sumi">Header SVG</button>
                <button id="btnExpHeaderPdf2" type="button" class="ink-btn py-1.5 text-[11px] font-semibold text-oxblood">1:1 Press PDF</button>
                <button id="btnExpHeaderPsd2" type="button" class="ink-btn py-1.5 text-[11px] font-semibold text-oxblood" title="Layered Photoshop .PSD (Back, Front &amp; CutContour/Fold guides)">Layered PSD</button>
              </div>
              <button id="btnExpGangHeaderPdf2" type="button" class="ink-btn w-full py-1.5 text-[11px] font-semibold text-sumi" title="Tile flat header cards onto an A4 press sheet PDF with trim &amp; fold ticks">Gang-Run A4 Sheet (Headers PDF)</button>
              <div class="pt-1.5 border-t border-brass-hair space-y-1">
                <label class="text-[10px] text-sumi-soft block">Batch Colorway Tags (comma-separated)</label>
                <input id="hcBatchColorways" type="text" value="1ST COLOR, GID, MARBLE, CHASE" class="folio-field font-mono text-[10px]" placeholder="1ST COLOR, GID, MARBLE, CHASE" />
                <button id="btnExpBatchColorwaysZip" type="button" class="ink-btn-oxblood w-full py-1.5 text-[11px] font-semibold" title="Export a ZIP with matching 300 DPI PNG + Vector SVG headers for every colorway tag">Export Batch Colorways (.ZIP)</button>
              </div>
            </div>
          </div>

          <!-- CTAB 5: CARD EXPORT -->
          <div id="ctab-cexport" class="ctab-pane hidden space-y-2.5">
            <div class="folio-card p-2.5 space-y-1.5">
              <span class="folio-head">Print-Shop Export Presets</span>
              <div class="flex gap-1">
                <select id="selPrintShopPreset2" class="flex-1 bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1 text-[10.5px] font-mono text-sumi">
                  <option value="mpc">MakePlayingCards (3mm Bleed · 600 DPI)</option>
                  <option value="printpac">Printpac JP (3mm Bleed · Outlines)</option>
                  <option value="graphicjp">Graphic.jp (600 DPI · CutContour)</option>
                  <option value="stickerapp">StickerApp (2mm Bleed · 2048px)</option>
                  <option value="stickermule">Sticker Mule (3000px · CutContour)</option>
                </select>
                <button id="btnApplyPrintShop2" type="button" class="ink-btn-sumi px-2 py-1 text-[10px] font-semibold shrink-0">Apply</button>
              </div>
            </div>
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">63×88mm Backing Card Exports</span>
              <div class="grid grid-cols-2 gap-2">
                <select id="selCardDpi" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 font-mono text-[11px] text-sumi font-semibold">
                  <option value="300">300 DPI (Press)</option>
                  <option value="600" selected>600 DPI (Ultra)</option>
                </select>
                <label class="flex items-center justify-center gap-1.5 bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 text-xs text-sumi cursor-pointer">
                  <input id="chkCardBleed" type="checkbox" checked class="folio-chk" />
                  3mm Bleed
                </label>
              </div>
              <label class="folio-check">
                <input id="chkCardCropMarks" type="checkbox" class="folio-chk" />
                Include Corner Crop Marks (Outside Trim)
              </label>
              <label class="folio-check">
                <input id="chkEmbedFontsCard" type="checkbox" checked class="folio-chk" />
                Embed Active Webfonts in PNG &amp; SVG
              </label>
              <label class="flex items-center gap-2 text-[11px] text-oxblood font-semibold cursor-pointer" title="Convert SVG text to raw vector paths via opentype.js (no font install needed by printer)">
                <input id="chkOutlineTextCard" type="checkbox" class="folio-chk" />
                Convert SVG Text to Outlines (opentype.js)
              </label>
              <label class="folio-check" title="Add a #EC008C magenta CutContour vector die-line layer to exported SVGs for print RIPs">
                <input id="chkCutContourCard" type="checkbox" class="folio-chk" />
                Include CutContour Die-Line (SVG RIP)
              </label>
              <div class="grid grid-cols-2 gap-1.5" title="Print guides &amp; live sleeve preview are automatically hidden on export">
                <button id="btnExpFrontPng" class="ink-btn-sumi py-1.5 text-xs font-semibold">Front PNG</button>
                <button id="btnExpBackPng" class="ink-btn-sumi py-1.5 text-xs font-semibold">Back PNG</button>
                <button id="btnExpFrontSvg" class="ink-btn py-1.5 text-xs font-semibold text-sumi">Front SVG (mm)</button>
                <button id="btnExpBackSvg" class="ink-btn py-1.5 text-xs font-semibold text-sumi">Back SVG (mm)</button>
                <button id="btnExpFrontPsd" type="button" class="ink-btn py-1.5 text-xs font-semibold text-oxblood" title="Layered Photoshop .PSD (Card Front + CutContour guide at selected DPI)">Front PSD</button>
                <button id="btnExpBackPsd" type="button" class="ink-btn py-1.5 text-xs font-semibold text-oxblood" title="Layered Photoshop .PSD (Card Back + CutContour guide at selected DPI)">Back PSD</button>
              </div>
              <button id="btnExpCardPdf" type="button" class="ink-btn-oxblood w-full py-1.5 text-xs font-semibold">2-Page Print PDF (Front + Back)</button>
              <div class="flex gap-1">
                <select id="selGangPaperCard" class="bg-washi-well border border-brass-rule rounded-[2px] px-1.5 py-1 font-mono text-[10px] text-sumi">
                  <option value="a4" selected>A4</option>
                  <option value="a3">A3</option>
                  <option value="letter">Letter</option>
                </select>
                <button id="btnExpGangCardsPdf" type="button" class="ink-btn flex-1 py-1.5 text-[11px] font-semibold text-sumi" title="Tile backing cards onto a press sheet PDF with shared crop marks">Gang-Run Sheet (Cards PDF)</button>
              </div>
            </div>
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">1:1 Home Scissor Proof Sheet</span>
              <div class="flex gap-1.5" title="Exact millimeter layout of Card Front &amp; Back + all Stickers with hairline scissor trim marks">
                <select id="selProofPaper" class="bg-washi-well border border-brass-rule rounded-[2px] px-2 py-1.5 font-mono text-[11px] text-sumi font-semibold">
                  <option value="a4" selected>A4 (210×297mm)</option>
                  <option value="letter">US Letter (8.5×11")</option>
                </select>
                <button id="btnExpProofPdfCard" type="button" class="ink-btn-sumi flex-1 py-1.5 text-[11px] font-semibold">1:1 PDF</button>
                <button id="btnExpProofSheetCard" type="button" class="ink-btn px-2 py-1.5 text-[11px] font-semibold text-sumi">SVG</button>
                <button id="btnPrintProofSheetCard" type="button" class="ink-btn px-2 py-1.5 text-[11px] font-semibold text-sumi">Print</button>
              </div>
            </div>
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head">Header Card &amp; Ofuda Exports</span>
              <div class="grid grid-cols-4 gap-1">
                <button id="btnExpHeaderPng" type="button" class="ink-btn-sumi py-1.5 text-[10px] font-semibold">Hdr PNG</button>
                <button id="btnExpHeaderSvg" type="button" class="ink-btn py-1.5 text-[10px] font-semibold text-sumi">SVG</button>
                <button id="btnExpHeaderPdf" type="button" class="ink-btn py-1.5 text-[10px] font-semibold text-oxblood">PDF</button>
                <button id="btnExpHeaderPsd" type="button" class="ink-btn py-1.5 text-[10px] font-semibold text-oxblood">PSD</button>
              </div>
              <button id="btnExpGangHeaderPdf" type="button" class="ink-btn w-full py-1 text-[10.5px] font-semibold text-sumi">Gang-Run A4 Sheet (Header Cards PDF)</button>
              <div class="grid grid-cols-3 gap-1 pt-1 border-t border-brass-hair">
                <button id="btnExpOfudaPng" type="button" class="ink-btn-sumi py-1.5 text-[10.5px] font-semibold">Ofuda PNG</button>
                <button id="btnExpOfudaSvg" type="button" class="ink-btn py-1.5 text-[10.5px] font-semibold text-sumi">SVG</button>
                <button id="btnExpOfudaPdf" type="button" class="ink-btn py-1.5 text-[10.5px] font-semibold text-oxblood">1:1 PDF</button>
              </div>
              <label class="folio-check" title="Add 3mm print bleed to Header Card &amp; Ofuda exports; pairs with Crop Marks, CutContour &amp; Text Outlines above">
                <input id="chkPackBleed" type="checkbox" class="folio-chk" />
                3mm Bleed on Header &amp; Ofuda Exports
              </label>
            </div>
            <div class="folio-card p-2.5 space-y-2">
              <span class="folio-head-sumi">Complete Release Kit (.ZIP)</span>
              <label class="folio-check">
                <input id="chkKitPerCard1" type="checkbox" class="folio-chk" />
                Export Matched Card Front/Back per Sticker
              </label>
              <button id="btnPreflightCheck1" type="button" class="ink-btn w-full py-1.5 text-xs font-semibold text-brass-dark">Run Pre-Flight Print Check</button>
              <button id="btnExpReleaseKit1" class="ink-btn-oxblood w-full py-2 text-xs font-semibold tracking-wide" title="Bundles all 48×48mm Stickers (PNG + SVG + White Underbase Masks) + 63×88mm Card Front &amp; Back (Bleed PNG + mm SVG) + 1:1 Proof Sheet + print_specs.txt">Download Complete Release Kit (.ZIP)</button>
            </div>
          </div>
`;
