# Mad Noize Entertainment

Static HTML, CSS, and vanilla JavaScript website for **Mad Noize Entertainment**, ready for **GitHub Pages** via either direct branch hosting (`main` / `(root)`) or automated GitHub Actions deployment.

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml        # Automated GitHub Actions build, verify & Pages deploy
├── index.html                # Main semantic HTML5 site entry
├── styles.css                # Pure CSS layout, animations, and responsive theme
├── script.js                 # 3D roster carousel, audio player, media hub, booking form
├── 404.html                  # Branded GitHub Pages 404 fallback
├── .nojekyll                 # Disables Jekyll processing on GitHub Pages
├── CNAME.example             # Template for custom domain setup
├── robots.txt                # Crawler rules
├── assets/
│   ├── images/               # Lowercase, URL-safe artist photos and logos
│   ├── audio/                # Music tracks (.m4a, .mp3)
│   └── video/                # Tha Coop Media Group videos (.mp4)
├── scripts/
│   └── verify-pages.mjs      # Checks both root and dist/ for broken links & file sizes
└── vite.config.ts            # Relative-path (`base: './'`) build config for dist/
```

## Local Development & Verification

```bash
# Start local preview server on port 3000
npm run dev

# Build into dist/ and validate both root and dist/ for GitHub Pages
npm run pages:prepare
```

## Deploying to GitHub Pages

Both GitHub Pages deployment methods work out of the box:

### Option 1: Deploy directly from branch (simplest)
1. Push your repository to GitHub on the `main` branch.
2. Open **Settings -> Pages**.
3. Under **Build and deployment -> Source**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.

### Option 2: Deploy via GitHub Actions
1. Push your repository to GitHub on the `main` branch.
2. Open **Settings -> Pages**.
3. Under **Build and deployment -> Source**, select **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` builds, runs `verify:pages`, and publishes `dist/` automatically on every push to `main`.

### Optional: Custom Domain
1. Rename `CNAME.example` to `CNAME` and replace its contents with your domain on a single line (for example, `madnoize.com`).
2. Configure your DNS records to point to GitHub Pages and enable **Enforce HTTPS** under **Settings -> Pages**.

## Updating Site Content

- **Artists**: Edit the `ARTISTS` array in `script.js` and add lowercase image files to `assets/images/`.
- **Music tracks**: Edit the `TRACKS` array in `script.js` and add audio files to `assets/audio/`.
- **Media Hub videos**: Edit the `VIDEOS` array in `script.js` and add video files to `assets/video/`.
- **Colors & typography**: Edit the CSS custom properties under `:root` in `styles.css`.
- **Contact email**: Update `contact@madnoize.com` in `index.html` and `script.js`.
