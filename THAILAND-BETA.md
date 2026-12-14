# Cockpit+ Thailand beta — 0.9.30

This is an experimental modification of Hyperionism's Cockpit+ 0.9.26.
The original application ID is deliberately unchanged to update the existing
app instead of running two competing overlays. It is not an official upstream
release. No change to native/fullview-patch.js, CarPlay, cluster-render,
waze-on-cluster or cockpit-fullview is included. The dependency versions remain
2.9.11, 2.9.8 and 1.1.0, respectively.

## Changes

- Thai glyph fallback using the card-th bitmap asset supplied with Robert
  Nisipeanu's idrive-apps source, and mark stacking adapted from card_font.cpp.
- Thai-aware measurements, wrapping/truncation and music metadata preservation.
- The Thai fallback bitmap is originally 18px; enlarged text may be softer than
  the native vector font. This is basic Thai shaping, not a full OpenType engine.
- The original native or BMW stock card/HUD is not modified. Thai text is only
  fixed in the Cockpit+ JS-rendered elements when input retains Thai Unicode.
- Font attribution and OFL 1.1 text are embedded in the installed NOTICE.

## Local checks

`npm run build:stub`, `REQUIRE_DIST=1 npm test`, then
`node release/build_catalog.js --repo OWNER/REPO --tag v0.9.30`.
The no-SDK package is `dist/id7_cockpit_plus@0.9.30.tgz`.

## Publishing to your fork (after review)

Commit the changes to a fork of Hyperionism/idrive7-cockpit-plus. Enable Actions.
Run the manual workflow **Publish Thailand beta (app only)**. Do not manually
push a v* tag or run the upstream full-stack workflow for this test; those build
native packages. The manual workflow publishes only the app and a catalog for
MGU Store. The native dependencies must already be installed from the original
source. This feed is an experiment, not a replacement for the full original
repository. The workflow itself has not been run on GitHub here.

## Test procedure (parked car only)

Record original app settings and the original source. Do not remove native
components. Add the fork's Releases source, keep Hyperionism as the source of
native tools, and confirm Store offers 0.9.30 for id7_cockpit_plus. If Store
chooses another version or asks to replace a native dependency, stop. Back up
settings using the app's available methods before changing it.

Check Thai street names in top-center turn card, custom HUD, custom road banner,
and Thai song titles; compare against English and standard BMW instruments.
Check that map, sound, phone calls, stock warning display and original settings
remain normal. Do not use beta on customer cars until verified. If anything
fails, disable the beta, remove the fork source, reinstall the original 0.9.26
using the original source (if Store cannot downgrade, uninstall only Cockpit+
then reinstall original; settings may reset). Never remove the shared renderer.

## Licences

Original Cockpit+ source GPL-3.0-only; preserve all upstream notices. Thai glyph
bitmap Noto Sans Thai (SIL OFL 1.1), see apps/id7_cockpit_plus/THAI-FONT-LICENSE.txt.
Robert's mark layout reference GPL-3.0-or-later. Vendor files retain their
upstream licences; the modified canvas.js is identified by an inline comment.
