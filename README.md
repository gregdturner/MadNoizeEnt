# Mad Noize Entertainment (Static HTML/CSS/JS)

A pure, build-free HTML, CSS, and vanilla JavaScript version of the Mad Noize Entertainment website—ready to host directly on **GitHub Pages** with zero build tools, frameworks, or Firebase dependencies.

## Project Structure

```text
MadNoizeEnt-html/
├── index.html      # Semantic page markup (Nav, Hero, 3D Roster, Media Hub, Services, Footer)
├── styles.css      # Pure CSS styling, animations, and responsive layout
├── script.js       # 3D carousel controls, background audio volume, and Media Hub video player
├── .nojekyll       # Tells GitHub Pages to serve files directly without Jekyll processing
└── assets/         # Images, audio tracks, and video files
```

## Editing & Collaboration Guide

Because there is no build step, collaborators can edit files directly in any editor (or right on GitHub) and preview locally by opening `index.html` or running a quick local server (`python3 -m http.server 8000`):

- **Add or update artists**: Edit the `ARTISTS` array at the top of `script.js` and add artist images to `assets/`.
- **Swap background track or featured video**: Update the `src` on `#bg-music` or `#featured-video` in `index.html` (extra assets like `ILL Mind State.mp3` and `Chicken Coop interlude.mp4` are already included in `assets/`).
- **Update colors or fonts**: Edit the CSS custom properties under `:root` in `styles.css`.
- **Update social links / email**: Edit the links inside `<footer id="contact">` in `index.html`.

## Hosting on GitHub Pages

1. Create a new repository on GitHub (or use your existing repo's main branch).
2. Upload or push the contents of this folder (`index.html`, `styles.css`, `script.js`, `.nojekyll`, and `assets/`):
   ```bash
   cd "MadNoizeEnt-html"
   git init
   git add .
   git commit -m "Initial static HTML/CSS site for GitHub Pages"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. In your GitHub repository, go to **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**.
5. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. Wait ~1–2 minutes and your site will be live at `https://<your-username>.github.io/<your-repo>/`!
