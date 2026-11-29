# Deploying & Sharing *Crown & Citadel*

*Crown & Citadel* is a 100% client-side static web app (no backend server required). All campaign progress, family profiles, and quicksaves are stored locally in each browser's `IndexedDB`, and can be moved between devices using **👑 Profile → Export / Import Saves**.

---

## Option 1 — Play on Any Tablet or Laptop on Your Home Wi-Fi (Instant)

Build and preview the production bundle on your home network:

```bash
npm run build
npx vite preview --host --port 4173
```

Vite will print a **Network URL** (for example `http://192.168.1.42:4173/`). Any laptop, iPad, or phone on your home Wi-Fi can open that address and play immediately.

---

## Option 2 — Free Static Web Hosting (Play From Anywhere)

Because `vite.config.ts` uses `base: './'`, the `dist/` folder works on any static host with zero configuration:

### Netlify Drop (Fastest — 30 seconds, no Git required)
1. Run `npm run build` to generate the `dist/` folder.
2. Go to [https://app.netlify.com/drop](https://app.netlify.com/drop) and drag-and-drop the `dist/` folder.
3. Bookmark the URL on your daughters' laptops or tablets!

### GitHub Pages
1. Push this repo to GitHub.
2. Build `dist/` (or use a GitHub Actions workflow running `npm ci && npm run build` and deploying `dist/`).
3. Everything (including the Web Worker AI and relative assets) works out-of-the-box on `https://<user>.github.io/<repo>/`.

### Cloudflare Pages / Vercel
- **Build command:** `npm run build`
- **Output directory:** `dist`
