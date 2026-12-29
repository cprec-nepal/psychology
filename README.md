# TU MA Psychology Entrance Prep
Static study site: searchable syllabus, notes, topic practice, timed mocks, flashcards, study plan. No build step.

## UI/UX
Glass sticky header, animated gradient hero with a live progress ring and count-up stats, topic-mastery bars (tap to practise), hover-lift tiles, and a mobile bottom tab bar. Interactive extras: manual 🌙/☀️ theme toggle (saved, respects `prefers-color-scheme`), 3D-flip flashcards with Got-it / Still-learning marking, practice streaks 🔥 with A–D/1–4 keyboard answering, mock progress bar + low-time pulse, confetti on passing scores, toasts, back-to-top, and keyboard shortcuts (`1–7` tabs, `/` search, `Space` flip, arrow keys). All animations respect `prefers-reduced-motion`.

## Syllabus tab (`#syllabus`)
TU states the entrance exam is 50 MCQs (100 marks, 60 minutes, 40% to pass) based on the bachelor's-level syllabus of the subject; it does not publish a unit-wise weightage. `SYLLABUS` in `data.js` maps that curriculum into 13 units matching the question-bank topics, each with subtopics, "must-know" flags, live search/highlighting, topic chips, and per-unit practice counts/accuracy from the visitor's saved progress.

## Logo & favicon
Psi (Ψ) over an open book, indigo→violet gradient: `assets/logo.svg` (source), `favicon.svg`, `favicon.png` (512×512), `apple-touch-icon.png` (180×180). The same artwork lives in Canva as the design **"MA Psych Prep — Logo (Psi Mark)"** (design `DAHfHxrV8zk`, asset `MAHfH5RWITM`) — open it in Canva to recolour or export other sizes, then replace the files above.

## Publish on GitHub Pages
1. Sign in to github.com, create a new **public** repository (e.g. `ma-psych-prep`).
2. Choose "uploading an existing file" and drop in `index.html`, `style.css`, `app.js`, `data.js`, `README.md`. Commit.
3. Settings → Pages → Source: "Deploy from a branch", Branch: `main`, folder `/ (root)`. Save.
4. After a few minutes the site is at `https://YOUR-USERNAME.github.io/ma-psych-prep/`.

Unofficial study aid. Questions are original practice items, not TU past papers. Check dates on the official TU portal.
