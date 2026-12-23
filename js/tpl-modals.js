'use strict';

// workbench modals markup + synchronous template mounter
const TPL_MODALS = `
  <!-- HEAD ART CLEANUP & HAIR TOUCH-UP EDITOR MODAL -->
  <div id="artEditorModal" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
      <div class="px-4 py-2.5 double-rule-b flex flex-wrap items-center justify-between gap-2 bg-washi-sheet">
        <div>
          <h2 class="font-serif text-base font-bold text-sumi tracking-wide">Head Art Touch-Up &amp; Hair Patch Desk</h2>
          <p class="text-[11px] text-sumi-muted">Scroll to <strong class="text-sumi">Zoom</strong>, hold <strong class="text-sumi">Space + Drag</strong> to pan, use <strong class="text-oxblood">Lasso / Magic Wand</strong> to clear regions, or <strong class="text-brass-dark">Eyedropper / Brush</strong> to patch details.</p>
        </div>
        <button id="btnCloseArtEditor" class="ink-btn px-3 py-1 text-xs font-semibold">Cancel</button>
      </div>

      <!-- Toolbar -->
      <div class="px-4 py-2 border-b border-brass-rule bg-washi-ground flex flex-wrap items-center gap-2 text-xs">
        <div class="flex items-center gap-1 bg-washi-well p-1 rounded-[2px] border border-brass-rule">
          <button data-tool="brush" class="ed-tool px-2.5 py-1 rounded-[1px] font-semibold bg-sumi text-washi-sheet">Paint</button>
          <button data-tool="eraser" class="ed-tool px-2.5 py-1 rounded-[1px] font-medium text-sumi-soft hover:text-sumi">Eraser</button>
          <button data-tool="restore" class="ed-tool px-2.5 py-1 rounded-[1px] font-medium text-sumi-soft hover:text-sumi" title="Brush pixels back from the original uncleaned upload">Restore</button>
          <button data-tool="lasso" class="ed-tool px-2.5 py-1 rounded-[1px] font-medium text-sumi-soft hover:text-sumi" title="Freehand drag around any unwanted region to erase inside the polygon">Lasso</button>
          <button data-tool="wand" class="ed-tool px-2.5 py-1 rounded-[1px] font-medium text-sumi-soft hover:text-sumi" title="Click any trapped background pocket to flood-erase it">Magic Wand</button>
          <button data-tool="eyedropper" class="ed-tool px-2.5 py-1 rounded-[1px] font-medium text-sumi-soft hover:text-sumi">Eyedropper</button>
        </div>
        <label class="flex items-center gap-1.5 bg-washi-sheet border border-brass-rule rounded-[2px] px-2 py-1">
          <span class="text-[11px] text-sumi-soft">Ink</span>
          <input id="edColor" type="color" value="#ffd41f" class="w-5 h-5" />
        </label>
        <div id="edSizeWrap" class="flex items-center gap-1.5 bg-washi-sheet border border-brass-rule rounded-[2px] px-2.5 py-1">
          <span class="text-[11px] text-sumi-soft">Size</span>
          <input id="edSize" type="range" min="2" max="70" value="18" class="w-20" />
          <span id="vEdSize" class="font-mono text-[11px] font-semibold text-oxblood w-6">18</span>
        </div>
        <div id="edWandWrap" class="hidden flex items-center gap-1.5 bg-washi-sheet border border-brass-rule rounded-[2px] px-2.5 py-1">
          <span class="text-[11px] text-sumi-soft">Tol</span>
          <input id="edWandTol" type="range" min="5" max="95" value="34" class="w-20" />
          <span id="vEdWandTol" class="font-mono text-[11px] font-semibold text-oxblood w-6">34</span>
        </div>
        <div class="flex items-center gap-1 bg-washi-sheet px-1.5 py-0.5 rounded-[2px] border border-brass-rule text-[11px]">
          <button id="btnEdZoomOut" type="button" class="px-1.5 py-0.5 hover:bg-washi-well font-mono font-semibold" title="Zoom Out">−</button>
          <span id="edZoomLabel" class="font-mono text-oxblood font-semibold w-10 text-center">Fit</span>
          <button id="btnEdZoomIn" type="button" class="px-1.5 py-0.5 hover:bg-washi-well font-mono font-semibold" title="Zoom In">+</button>
          <button id="btnEdZoomFit" type="button" class="px-1.5 py-0.5 bg-washi-well hover:bg-brass-wash border border-brass-hair text-[10px] font-mono uppercase">Fit</button>
          <button id="btnEdZoom100" type="button" class="px-1.5 py-0.5 bg-washi-well hover:bg-brass-wash border border-brass-hair text-[10px] font-mono" title="Actual 100% pixel zoom">100%</button>
        </div>
        <button id="btnEdSoftBrush" type="button" class="ink-btn px-2 py-1 text-[10.5px] font-mono font-semibold text-sumi" title="Toggle soft feathered brush &amp; eraser edge">Hard Edge</button>
        <button id="btnEdToggleChecker" type="button" class="ink-btn px-2 py-1 text-[10.5px] font-mono font-semibold text-sumi" title="Toggle dark checkerboard to spot faint white halos">Dark BG</button>
        <div class="flex items-center gap-1.5 ml-auto">
          <button id="btnEdCompareOrig" type="button" class="ink-btn px-2.5 py-1 font-semibold text-brass-dark select-none" title="Press and hold to view the uncleaned original image">Hold: Original</button>
          <button id="btnEdUndo" class="ink-btn px-2.5 py-1 font-semibold">Undo</button>
          <button id="btnEdReset" class="ink-btn px-2.5 py-1 text-oxblood border-oxblood/50 hover:bg-oxblood-wash font-semibold">Reset Edits</button>
        </div>
      </div>

      <!-- Canvas Area -->
      <div id="edCanvasViewport" class="flex-1 overflow-auto flex p-4 workbench-desk relative">
        <div class="m-auto">
          <canvas id="artEditorCanvas" class="block rounded-[2px] stage-checker border-2 border-brass cursor-crosshair touch-none shadow-[3px_3px_0_rgba(29,27,24,0.16)]"></canvas>
        </div>
        <div id="edBrushCursor" aria-hidden="true"></div>
      </div>

      <!-- Footer -->
      <div class="px-4 py-2.5 double-rule-t bg-washi-sheet flex flex-wrap items-center justify-between gap-2">
        <button id="btnEdDownload" class="ink-btn px-3 py-1.5 text-xs font-semibold">Download Edited PNG</button>
        <button id="btnEdApply" class="ink-btn-oxblood px-4 py-1.5 text-xs font-semibold tracking-wide">Apply Changes to Card</button>
      </div>
    </div>
  </div>

  <!-- PRE-FLIGHT PRINT CHECK MODAL -->
  <div id="preflightModal" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
      <div class="px-4 py-2.5 double-rule-b flex items-center justify-between bg-washi-sheet">
        <div>
          <h2 class="font-serif text-base font-bold text-sumi tracking-wide">Pre-Flight Print Check</h2>
          <p class="font-mono text-[10px] text-sumi-muted">Checks 300 DPI head resolution, missing plates, QR URL &amp; CMYK neon gamut</p>
        </div>
        <button id="btnClosePreflight" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Close</button>
      </div>
      <div id="preflightResults" class="flex-1 overflow-y-auto p-3 space-y-2 text-xs"></div>
      <div class="px-4 py-2.5 double-rule-t bg-washi-sheet flex items-center justify-between gap-2">
        <span id="preflightSummary" class="font-mono text-[11px] font-semibold text-sumi"></span>
        <button id="btnPreflightProceed" type="button" class="ink-btn-oxblood px-3.5 py-1.5 text-xs font-semibold">Export Release Kit (.ZIP)</button>
      </div>
    </div>
  </div>

  <!-- BATCH TEXT / CSV SERIES IMPORTER MODAL -->
  <div id="batchImportModal" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-lg flex flex-col overflow-hidden">
      <div class="px-4 py-2.5 double-rule-b flex items-center justify-between bg-washi-sheet">
        <div>
          <h2 class="font-serif text-base font-bold text-sumi tracking-wide">Batch Series Plate Importer</h2>
          <p class="font-mono text-[10px] text-sumi-muted">One plate per line: <code class="text-oxblood">Number, Title, Optional #Hex</code></p>
        </div>
        <button id="btnCloseBatchModal" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Cancel</button>
      </div>
      <div class="p-3 space-y-2">
        <textarea id="txtBatchCsv" rows="7" class="w-full bg-washi-sheet border border-brass-rule rounded-[2px] p-2 font-mono text-xs text-sumi focus:outline-none focus:border-oxblood" placeholder="01, MARUGON, #E01B24&#10;02, ONIGON, #15A34A&#10;03, DOKUMARU, #0099CC&#10;04, KAIJIN, #6B3D7A"></textarea>
        <label class="flex items-center gap-2 text-xs text-sumi cursor-pointer">
          <input id="chkBatchReplace" type="checkbox" class="folio-chk" />
          Replace existing series (uncheck to append)
        </label>
      </div>
      <div class="px-4 py-2.5 double-rule-t bg-washi-sheet flex items-center justify-end gap-2">
        <button id="btnRunBatchImport" type="button" class="ink-btn-oxblood px-4 py-1.5 text-xs font-semibold">Import Plates</button>
      </div>
    </div>
  </div>

  <!-- KEYBOARD & WORKBENCH SHORTCUTS MODAL -->
  <div id="shortcutsModal" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-md overflow-hidden">
      <div class="px-4 py-2.5 double-rule-b flex items-center justify-between bg-washi-sheet">
        <h2 class="font-serif text-base font-bold text-sumi tracking-wide">Workbench Shortcuts</h2>
        <button id="btnCloseShortcuts" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Close</button>
      </div>
      <div class="p-3.5 space-y-2 text-xs text-sumi">
        <div class="flex justify-between border-b border-brass-hair pb-1"><span>Undo / Redo</span><span class="font-mono text-oxblood">Ctrl+Z / Ctrl+Y</span></div>
        <div class="flex justify-between border-b border-brass-hair pb-1"><span>Jump to Series Plate 1–9</span><span class="font-mono text-oxblood">Keys 1 – 9</span></div>
        <div class="flex justify-between border-b border-brass-hair pb-1"><span>Guides / Fit / 1:1 / Cycle Backdrop</span><span class="font-mono text-oxblood">G / F / 0 / B</span></div>
        <div class="flex justify-between border-b border-brass-hair pb-1"><span>Nudge Monster Head (1px / 10px)</span><span class="font-mono text-oxblood">Arrows / Shift+Arrows</span></div>
        <div class="flex justify-between border-b border-brass-hair pb-1"><span>Zoom Preview Stage</span><span class="font-mono text-oxblood">Ctrl / Cmd + Wheel</span></div>
        <div class="flex justify-between border-b border-brass-hair pb-1"><span>Scale Monster Head on Stage</span><span class="font-mono text-oxblood">Shift + Mouse Wheel</span></div>
        <div class="flex justify-between border-b border-brass-hair pb-1"><span>Reset Any Slider to Default</span><span class="font-mono text-oxblood">Double-Click Slider</span></div>
        <div class="flex justify-between border-b border-brass-hair pb-1"><span>Load Heads or Project JSON</span><span class="font-mono text-oxblood">Drag &amp; Drop onto Stage</span></div>
        <div class="flex justify-between border-b border-brass-hair pb-1"><span>Bypass Center Snap While Dragging</span><span class="font-mono text-oxblood">Hold Alt + Drag</span></div>
        <div class="flex justify-between border-b border-brass-hair pb-1"><span>Touch-Up: Zoom / Pan / Brush Size</span><span class="font-mono text-oxblood">Wheel / Space / [ ]</span></div>
        <div class="flex justify-between border-b border-brass-hair pb-1"><span>Close Active Modal</span><span class="font-mono text-oxblood">Esc / Click Backdrop</span></div>
        <div class="flex justify-between border-b border-brass-hair pb-1"><span>Collapse / Expand Sidebar</span><span class="font-mono text-oxblood">\</span></div>
        <div class="flex justify-between"><span>Toggle This Sheet</span><span class="font-mono text-oxblood">?</span></div>
      </div>
    </div>
  </div>

  <!-- MULTI-PROJECT WORKSPACE SWITCHER MODAL (IndexedDB) -->
  <div id="projectsModal" class="hidden folio-modal">
    <div class="washi-texture border-2 border-sumi shadow-[6px_6px_0_rgba(29,27,24,0.35)] rounded-[2px] w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
      <div class="px-4 py-2.5 double-rule-b flex items-center justify-between bg-washi-sheet">
        <div>
          <h2 class="font-serif text-base font-bold text-sumi tracking-wide">Saved Projects (Local)</h2>
          <p class="font-mono text-[10px] text-sumi-muted">Stored locally in IndexedDB inside your browser. Zero cloud uploads.</p>
        </div>
        <button id="btnCloseProjects" type="button" class="ink-btn px-2.5 py-1 text-xs font-semibold">Close</button>
      </div>
      <div class="p-3 border-b border-brass-rule bg-washi-ground/70 space-y-2">
        <div class="flex gap-1.5">
          <input id="inpNewProjectName" type="text" maxlength="40" placeholder="Project name (e.g. Kubi Wave 1)" class="flex-1 bg-washi-sheet border border-brass-rule rounded-[2px] px-2.5 py-1.5 text-xs text-sumi focus:outline-none focus:border-oxblood" />
          <button id="btnSaveProjectAs" type="button" class="ink-btn-oxblood px-3 py-1.5 text-[11px] font-semibold shrink-0">Save As</button>
        </div>
        <div class="flex items-center justify-between text-[10.5px]">
          <span id="lblActiveProjectStatus" class="font-mono text-sumi-muted truncate">Session: Unsaved Draft (autosaved)</span>
          <button id="btnCreateBlankProject" type="button" class="ink-btn px-2 py-0.5 text-[10px] font-semibold text-sumi shrink-0">+ New Blank</button>
        </div>
      </div>
      <div id="projectsList" class="flex-1 overflow-y-auto p-3 space-y-2 text-xs"></div>
    </div>
  </div>
`;

function mountStudioTemplates() {
  const cardEl = document.getElementById('cardPanes');
  if (cardEl && !cardEl.children.length) cardEl.innerHTML = TPL_CARD_PANES;
  const stickerEl = document.getElementById('stickerPanes');
  if (stickerEl && !stickerEl.children.length) stickerEl.innerHTML = TPL_STICKER_PANES;
  const modalsEl = document.getElementById('modalsMount');
  if (modalsEl && !modalsEl.children.length) modalsEl.innerHTML = TPL_MODALS;
}
