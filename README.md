# Mad Noize Entertainment

Static HTML, CSS, and vanilla JavaScript website for **Mad Noize Entertainment**, structured and configured for automated deployment on **GitHub Pages**.

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml        # Automated GitHub Actions build, verify & Pages deploy
├── index.html                # Main semantic HTML5 site entry
├── public/
│   ├── 404.html              # Branded GitHub Pages 404 fallback
│   ├── .nojekyll             # Disables Jekyll processing on GitHub Pages
│   ├── CNAME.example         # Template for custom domain setup
│   ├── robots.txt            # Crawler rules
│   ├── styles.css            # Pure CSS layout, animations, and responsive theme
│   ├── script.js             # 3D roster carousel, audio player, media hub, booking form
│   └── assets/
│       ├── images/           # Lowercase, URL-safe artist photos and logos
│       ├── audio/            # Music tracks (.m4a, .mp3)
│       └── video/            # Tha Coop Media Group videos (.mp4)
├── scripts/
│   └── verify-pages.mjs      # Pre-deploy check for broken/case-mismatched links & file sizes
└── vite.config.ts            # Relative-path (`base: './'`) build config for dist/
```

## Local Development & Verification

```bash
# Start local preview server on port 3000
npm run dev

# Build the production static bundle into dist/ and validate GitHub Pages readiness
npm run pages:prepare
```

`npm run verify:pages` checks that `dist/` includes `index.html`, `404.html`, `.nojekyll`, `styles.css`, `script.js`, and `robots.txt`, confirms every relative `./assets/...` link matches an exact case-sensitive file on disk, rejects root-absolute `/assets/...` paths that break on project subpaths, and verifies all media files stay within GitHub's size limits.

## Deploying to GitHub Pages

1. Push this repository to GitHub on the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Configure Mad Noize Entertainment site for GitHub Pages"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. On GitHub, open **Settings -> Pages**.
3. Under **Build and deployment -> Source**, select **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` runs automatically on every push to `main` (or manually via the **Actions** tab), verifies `dist/`, and publishes your site to `https://<your-username>.github.io/<your-repo>/`.

### Optional: Custom Domain

1. Rename `public/CNAME.example` to `public/CNAME` and replace its contents with your domain on a single line (for example, `madnoize.com`).
2. Configure your DNS records to point to GitHub Pages and enable **Enforce HTTPS** under **Settings -> Pages**.

## Updating Site Content

- **Artists**: Edit the `ARTISTS` array in `public/script.js` and add lowercase image files to `public/assets/images/`.
- **Music tracks**: Edit the `TRACKS` array in `public/script.js` and add audio files to `public/assets/audio/`.
- **Media Hub videos**: Edit the `VIDEOS` array in `public/script.js` and add video files to `public/assets/video/`.
- **Colors & typography**: Edit the CSS custom properties under `:root` in `public/styles.css`.
- **Contact email**: Update `contact@madnoize.com` in `index.html` and `public/script.js`.
