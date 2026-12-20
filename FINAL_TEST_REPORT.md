# AURÉVIA Final — Verification and submission handoff

Baseline: previously delivered V3, reported by the user as running locally. This is a separate final candidate; the V3 package has not been modified.

## Completed checks

| Check | Outcome |
|---|---|
| JavaScript syntax (script.js and showroom.js) | Pass |
| HTML unique IDs, internal anchors and JavaScript ID selectors | Pass |
| Local image/font references and no external HTML runtime URLs | Pass |
| Button accessible names and image alternative text | Pass (static checks only) |
| CSS brace balance | Pass (not a complete CSS validation) |
| Synthetic-DOM: menu toggle / Escape / focus | Pass |
| Synthetic-DOM: all category filters | Pass |
| Synthetic-DOM: collection rail filtering | Pass |
| Synthetic-DOM: product dialog content / focus | Pass |
| Synthetic-DOM: favourites toggle / list / removal | Pass |
| Synthetic-DOM: carousel previous / next / boundaries | Pass |
| Synthetic-DOM: Light Atelier slider / clamping / reset | Pass |
| Synthetic-DOM: scroll story and chapter navigation | Pass |
| Procedural 3D geometry (12,304 triangles) | Pass |
| 3D model metal selection, zoom, reset, keyboard logic | Pass (mocked browser/WebGL inputs) |
| Vertex/fragment shaders compile and link | Pass (native OpenGL ES 2.0) |
| Model renders within frame at 512×380 and 260×480 | Pass (native OpenGL ES 2.0 default view) |
| Yellow, rose and white metal finishes produce distinct pixel output | Pass (native OpenGL ES 2.0) |

The synthetic-DOM tests do not replace full real-browser tests. Native GPU rendering verifies model/shader output, not browser layout or animation smoothness. Full visual inspection on the user's actual devices has not been performed in this environment.

## Mandatory laptop sign-off

- [ ] Hero opening: no blank text, image clipping or overlapping controls.
- [ ] Desktop: at 100% browser zoom, scroll to all sections; verify no horizontal page overflow.
- [ ] Mobile: use Chrome DevTools device toolbar at 390×844 and 320×568; check the menu, carousel, story, 3D and footer.
- [ ] Check the console (F12 → Console) for unexpected JavaScript and resource-loading errors.
- [ ] Drag the ring, switch all three metal finishes, use zoom, reset and keyboard controls.
- [ ] Verify the Light Atelier slider and chapter buttons.
- [ ] Open a detail modal, save/remove a favourite, and dismiss with Escape.
- [ ] Reload offline with the local server running; verify images, fonts and 3D.
- [ ] Verify reduced-motion behavior in browser developer tools or OS settings.
- [ ] Confirm organizer rules about AI-generated artwork, AI assistance and submissions.

## Scope
Original static UI concept. No real checkout, authentication, stock or payment system. The ring is procedural, not a product scan, and the light effect is simulated. The hosted demo from earlier phases was not changed; this ZIP is the final local candidate.
