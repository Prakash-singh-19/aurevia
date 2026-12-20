# AURÉVIA FINAL — The Art of Adornment

An original premium jewellery e-commerce UI concept for a hackathon. No backend, database, online checkout, or third-party runtime dependencies.

## Run on Windows with VS Code

1. Extract the entire ZIP into a new folder. Keep V3 as a backup.
2. Open the extracted AUREVIA_FINAL folder in VS Code.
3. Open the integrated terminal in that folder. Stop the previous server if necessary.
4. Run `python -m http.server 8000`.
5. Visit http://localhost:8000 in Chrome or Edge, then refresh with Ctrl+F5.
6. To stop the server press Ctrl+C.

Opening index.html directly also works; a local HTTP server is recommended for browser consistency. Everything, including fonts and photography, is bundled for offline use. No npm install.

## What changed

- Full-height cinematic hero with line reveals, gold illumination sweep and desktop magnetic calls to action.
- Self-hosted Bodoni Moda and Manrope typography, included with their font licenses.
- Scroll-snap jewellery carousel: buttons, touch swipe, keyboard arrows, category filters, previews and favourites.
- WebGL 3D emerald ring: original procedural mesh, three metal finishes, drag/orbit, rotation toggle, reset, zoom buttons and keyboard control. This is a conceptual 3D model, not a scan or a physically accurate rendering of the pictured ring.
- Three-chapter scroll-driven story: Stone, Craft and Wear.
- Retained interactive Light Atelier and editable simulated spotlight.
- Responsive layout, reduced-motion support, keyboard controls, local optimized WebP imagery, and offscreen WebGL pause.

## Files
- index.html — sections and content
- style.css — layout, palette, typography, animations
- script.js — carousel, filters, favourites, story, cursor, Light Atelier
- showroom.js — procedural 3D geometry, shaders and interaction
- assets/ — generated imagery and bundled licensed fonts

## 3D controls
Drag (or horizontal touch gesture) to rotate. Keyboard: focus the canvas, use arrow keys for view rotation and +/- for zoom. Use the visible +/- buttons to zoom without keyboard. Mouse wheel zoom works only when the canvas is focused. Pause/resume, reset, and metal finish controls are available beside the display. If WebGL is unavailable, the section displays a labelled photo fallback. Enable hardware acceleration in your browser for the best experience.

## Test before submitting
- Check the opening, hover and scroll animations on Chrome or Edge.
- Use the carousel arrows and each category filter, then open a product and save/remove a favourite.
- Try all three metal finishes, rotate/zoom the model, reset it, and test keyboard controls.
- Scroll through each of the Stone, Craft and Wear chapters; click their buttons.
- Test mobile viewport, touch controls, and prefers-reduced-motion.
- Turn off internet and confirm the local site still loads.
- Confirm hackathon rules about AI assistance and asset disclosure; generated images are included as conceptual campaign visuals.

## Final release refinements
- Dynamic sticky-header offset, smoother responsive hero and story layouts.
- Improved category carousel visibility, navigation controls and dialog focus restoration.
- Improved 3D framing for narrow screens, reduced-motion behavior and zoom guidance.

## Verification performed
See FINAL_TEST_REPORT.md for specific passed checks and remaining browser checks. The release includes tests/interaction-smoke.cjs, which runs the eight synthetic-DOM interaction tests using Node.js (optional). Run it with `node tests/interaction-smoke.cjs` from the project folder.

## Suggested 60-second judge demonstration
1. Open the hero and let the opening reveal finish.
2. Explore the jewellery carousel, filter a category, and preview a piece.
3. Enter the 3D showroom. Rotate the ring and change from yellow to rose to white gold.
4. Scroll through the Stone, Craft and Wear story.
5. Move the simulated spotlight across the emerald in Light Atelier.
6. Explain the offline-first implementation, accessibility features, original procedural mesh and generated campaign imagery.

Product names and prices are illustrative; favourites are session-only.
