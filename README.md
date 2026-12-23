# Haku Press Studio 21.0

Open index.html in a current desktop browser or serve the extracted directory as a static site. For GitHub Pages keep index.html, styles.css, js/ and vendor/ together at the site root. No build is required. Run python bundle.py to generate the portable HTML edition.

The portable edition and source include the core libraries, demo artwork and default fonts. Optional fonts may need an internet connection. Save JSON before switching browsers, files or website addresses. Each may have separate browser storage.

## Working in 21.0

- Open Layers to import extra images, reuse artwork from the project, or add text and ornaments. Drag items, shift-scroll to resize, or use the controls. Order added objects behind the head, over it or above the lettering. The original frame, main head and title keep their own controls. Apply layers to commit the group. Double-click text on the desk to edit it.
- Design Lab → Colourways → Recolour main head uses the shading of the original illustration. To restore the original head colours, clear the checkbox and apply a palette. Additional image layers retain their colours.
- Design Lab → Foil → Custom foil accepts a square texture. Set its repeat width and apply it to the current seal or series. See the surface and export rules below.
- Design Lab → Vectors lets you drag path points and Bézier handles on supported SVG paths.
- Design Lab → History keeps up to eight local snapshots per project. Automatic snapshots are spaced at least 90 seconds apart. Download important versions as JSON before clearing browser data or deleting a project.
- Design Lab → ICC proof can export the active seal as an 8-bit CMYK TIFF with embedded printer profile and unassociated alpha. The TIFF uses your resolution, bleed and transparency settings. Supply spot white and cutting paths separately. Check transparency support in your printer's software. PDFs remain RGB.

## Surface matching in 20.1

The active seal controls the surface on the desk, in the sleeve, in product mockups and in catalogues. Clear shows the editor checkerboard on both desk previews. To see the backing card through the clear areas, enable “Show card through clear sticker areas” under Card Front. The checkerboard is never printed. Transparent areas reveal the actual surface in mockups. Saved projects retain each seal’s selected surface. The former independent sleeve foil override is ignored.

Print exports still honour “Export with Transparent Background”. Leave it checked for real foil stock. Uncheck it to render the selected simulated surface into the artwork. Choose Foil on the seal itself to preview foil.

## Design Lab

- Variations renders 24 studies. Tick locks before Roll 24 or Shuffle Style. Artwork and wording stay fixed. Locks last until reload. Star favourites before choosing Show starred, Contact sheet PNG or Add starred as plates. Stars last until you leave the tab or reroll.
- Borders, Kit themes, Colourways, Foil and Rarity let you compare the current plate with different treatments. Apply to series updates all plates. Kit themes also update the shared backing card. Main head recolouring is optional.
- Foil is a simulation. The reflection slider adjusts the desk preview. Transparent exports intentionally omit the preview background. Check the real stock with a physical proof.
- Artwork lets you bring the entire head above the frame or title, or brush selected regions above both. Move and scale the art first. Brush paths stay fixed on the seal. Click Apply artwork to commit. Undo in the main toolbar restores the previous version.
- Add Head accepts flat-colour SVG paths and basic geometry. Expand strokes, text, styles, symbols, effects, masks and gradients into plain shapes before import. Complex SVGs may be rejected. Raster cleanup, trimming and pixel filters rasterise SVG artwork. Restore original SVG from Artwork to return to paths. Tracing is an approximation. The trace uses a maximum 900 px working image. Check the result before printing.
- For red stamp, black stencil, negative and three-ink treatments use Monsters & BG and the existing vinyl filter selector.
- Print run or Export → Quantities sets copy counts for the sticker gang-run PDF. Check paper, bleed, resolution and spot white first. Enter zero to skip a design. Automatic mode fills one sheet cyclically for a short series and includes every design once if the series exceeds one sheet. Exact mode leaves unused positions blank. Each colour page is immediately followed by its matching white page if enabled. High-resolution PDFs can use substantial memory.
- The complete kit includes plate_manifest.json. Quantity settings govern the gang-run PDF only. ZIPs retain one file set per design. Inspect the destination of the demonstration QR code before using the files. Palette ink estimates are approximate and do not include bitmap colours or ICC conversion.

## Compatibility

Project data extends the existing sticker fields and remains readable from v18.7. The two additional demo plates reuse Ouni and Tengu artwork. Existing saves are retained. Core Design Lab controls support the six interface languages. Some instructions, effects, preset names and status messages remain in English. Always proof printer-specific layers, fonts, trim, registration and white ink before production.


## What's new in 20.0

Select Studio, Simple or Production at the top. The original editor remains in Studio. Open Design Lab to access the following tools.

- Builder assembles a vector head with six groups of parts. Select the part to move, scale or rotate. Lock any group before using Mutate. Apply artwork replaces the current head. Use Undo to recover it.
- Vectors edits basic SVG geometry by shape, colour, stroke, transform and path data. The panel supports the same restricted flat SVG vocabulary as the uploader. It is not a general Bézier drawing application. Applying a vector edit replaces the head source and resets head position and foreground settings.
- Cuts traces a transparent head into one or more closed paths. Uploading a flat SVG silhouette replaces the trace source. It is fitted to the same square as the artwork. The cut is sampled on a 512 px grid and exported as a magenta SVG path. Inspect islands, radius and registration before converting to your cutter's named spot colour. This tool exports a standalone head. Use the ordinary Die-Cut Shape menu to cut the entire decorated seal.
- Borders includes 8 additional traditional motifs and 10 horror motifs. The inspector also offers 9 new shapes, 5 illustration treatments, and 6 extra foil previews inherited from 19.0. The foil reflection controls change spot-white settings across the project. Motion tilt needs a secure browser context, device support and permission. Use the same button to stop it.
- Mockups exports six 1800 px studio compositions. Select a transparent PNG of your figure to place it in the bag or beside the seal. The photo stays in the current preview only. These are illustrative composites. The header is taken from your actual header card.
- Releases generates 14 products. Set first, last and total to choose a numbered range. With first 3, last 5 and total 50, the output runs from 003/050 to 005/050. Numbered seals and card backs can be saved as a ZIP of PNGs. For a QR destination on the card back or certificate, include {n} in the URL for the unpadded number. No QR website or authentication service is created. Leave blank to omit it. Demo character credit follows the active title until edited.
- Preview and PNG show the first page. PDF produces the full run. The checklist and catalogue use all plates. The hide-secrets option masks Secret and One of one. Foil is simulated on promotional materials. Numbered seals use your transparent export preference. New release PDFs use raster pages at trim size. Existing press exports retain their separate bleed, cut and white options. Prototype the folding carton on ordinary paper to allow for material thickness. Pink and blue guides are printed into the template.
- ICC proof uses Little CMS locally. Upload a CMYK output profile supporting both directions. The report evaluates non-transparent sticker pixels at the selected export resolution. The preview simulates an sRGB to CMYK to sRGB round trip. Colour-shift marks use a 30-level channel difference as a visual heuristic. It does not create a CMYK PDF or validate metallic foil. The profile is discarded when you leave the panel. Limit memory use by testing one plate before a large series.

## Build and test notes

The application is static. For deployment copy index.html, styles.css and the whole js and vendor directories. The build directory includes the source entry and optional npm rebuild script for the enclosed Little CMS engine. Use sh build/rebuild-colour.sh only to rebuild that dependency. Then run python bundle.py for a new single HTML edition.

Desktop Chromium tests exercised galleries, generated vectors, mask output, mockups, new patterns, shapes, filters, serial ZIPs, PDFs, ICC conversion, project state, language changes and the bundled editor. Test fonts and production output on your own printer and RIP. Phone motion and physical cutting were not tested.


## Offline regression test

With Python Playwright and Chromium installed, run python bundle.py and then python tests/smoke.py. Set CHROMIUM to select a browser executable and ICC to a local CMYK printer profile to include TIFF checks. The script runs with browser networking disabled and creates temporary test downloads.
