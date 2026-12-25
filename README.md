# SPI Exam Preparation Lab

A fast, responsive, offline-ready study website for the **Sonography Principles & Instrumentation (SPI)** exam — built from the uploaded single-file lab with extracted assets, instant full-text search, ultrasound image zoom, progress backups, and PWA support.

## What's Inside

- **1,828 Bank Questions** organized by both the **5 SPI Exam Domains** (matching exam blueprint weights) and **19 Lessons**, plus a dedicated True/False bank and a Wrong Answers review queue.
- **19 Extracted Ultrasound Figures** (`images/q*.jpg`) with click-to-zoom lightbox inspection.
- **Timed 2-Hour Mock Exams** (110 weighted questions matching the blueprint: 23% / 7% / 26% / 34% / 10%), random mock generator, question navigator palette, flagging, tutor mode, and post-exam review.
- **Physics Lab**:
  - **Interactive SPI Physics & Doppler Sandbox** (wavelength, period, SPL, axial resolution, Nyquist limit, aliasing, baseline shift, attenuation, live SVG diagram).
  - **Semi-Interactive Visual Questions** (focus, TGC, overall gain, Doppler baseline, PRF/aliasing, shadowing & enhancement, reverberation, mirror image, speed error).
  - **Formula Sheet & Worked Practice Calculations** across 11 sections.
- **Website Enhancements**:
  - Sticky navigation bar (Home, Mock Exams, Sandbox, Visual Qs, Formulas)
  - Instant search across all 1,828 questions, answers, and explanations (press `/` or `Ctrl/Cmd + K`)
  - Light & Dark theme toggle with automatic system preference detection
  - Export / Import progress as JSON to move between phone and laptop
  - Offline-capable PWA (`manifest.json` + `sw.js`)

## Folder Structure

```text
spi-exam-website/
├── index.html          # Main website shell
├── manifest.json       # PWA manifest (installable on mobile/desktop)
├── sw.js               # Service worker for offline studying
├── css/
│   └── styles.css      # Responsive light/dark clinical design system
├── data/
│   └── questions.js    # 1,828 questions, 19 lessons & metadata (~612 KB)
├── images/
│   ├── icon.svg        # Site favicon & app icon
│   └── q*.jpg          # 19 extracted ultrasound figure images
└── js/
    ├── app.js          # Core quiz engine & 2-hour mock exam simulator
    ├── semi-lab.js     # Interactive Doppler & physics sandbox
    ├── semi-q.js       # Semi-interactive SVG visual questions
    ├── formula.js      # Formula sheet & worked calculations
    ├── board-parts.js  # Home screen section layout
    ├── focus.js        # Focus mode helper
    └── website.js      # Top nav, hero readiness panel, search, lightbox, backups
```

## How to Publish Online for Free (No Coding Required)

### Option 1: Netlify Drop (Fastest — ~30 seconds)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the `spi-exam-website` folder (or unzip `spi-exam-website.zip` and drop the folder).
3. Netlify instantly gives you a live `https://...netlify.app` link to share!

### Option 2: Cloudflare Pages
1. Sign in to [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
2. Upload the `spi-exam-website` folder and deploy.

### Option 3: GitHub Pages
1. Create a new GitHub repository and upload all files from `spi-exam-website/` to the repository root.
2. Go to **Settings** → **Pages**, choose **Deploy from a branch**, select `main` / `/ (root)`, and save.
3. Your website goes live at `https://<your-username>.github.io/<repo-name>/`.

## Running Locally

You can double-click `index.html` directly, or run a local server for full PWA/offline service worker support:

```bash
cd spi-exam-website
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
