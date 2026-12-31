# 📸 Family Media Folder (`public/media/`) — Option C (Free GitHub Pages WebP)

All local family portraits, gravestones, and archival scans live here as compressed **WebP** files (`loading="lazy"`).

## How to Add New Family Photos (After Tonight's Dinner!)
1. Drop any raw JPG / PNG / HEIC photos into the `media-inbox/` folder in the repo root (e.g., `valentin_1965.jpg`, `olga_shchedrin.jpg`).
2. Run:
   ```bash
   npm run optimize-media
   ```
   This automatically generates:
   - `public/media/<name>.webp` (max 1600px, ~100–160 KB — crisp for gallery lightbox)
   - `public/media/<name>_thumb.webp` (320px, ~15–30 KB — instant loading on tree cards!)
3. Add the key to `src/data/media.ts` (e.g., `valentin1965: "./media/valentin_1965.webp"`) and reference `"mediaKey": "valentin1965"` in `src/data/people.json` or `src/data/gallery.json`.
4. Commit & push — GitHub Actions automatically rebuilds and publishes the site!
