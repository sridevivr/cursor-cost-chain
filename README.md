# Cursor Cost Chain

An interactive visualization of the 6-layer cost chain between a developer paying $20/month for Cursor and the physical silicon (TSMC, SK Hynix) that makes it work. Built to explore where the value actually accumulates in the AI economy, and why the reported $60B SpaceX acquisition price depends on bets that aren't obvious from the headline.

Live site: `https://YOUR-GITHUB-USERNAME.github.io/cursor-cost-chain/`

Companion essay: *(link to your Substack post)*

---

## Running locally

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`.

## Deploying to GitHub Pages

### One-time setup

1. Create a new public GitHub repo named `cursor-cost-chain` (or whatever you prefer — but if you change the name, update `vite.config.js` and `package.json` homepage accordingly).
2. Push this project to the repo:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-GITHUB-USERNAME/cursor-cost-chain.git
   git push -u origin main
   ```
3. In `package.json`, replace `YOUR-GITHUB-USERNAME` in the `homepage` field with your actual GitHub username.

### Deploy

```bash
npm run deploy
```

This builds the project and pushes the compiled output to a `gh-pages` branch on GitHub.

### Enable GitHub Pages

1. Go to your repo on GitHub
2. Settings → Pages
3. Under "Source", select: **Deploy from a branch**
4. Branch: **gh-pages**, folder: **/ (root)**
5. Save

Your site will be live at `https://YOUR-GITHUB-USERNAME.github.io/cursor-cost-chain/` within 1–2 minutes.

## Updating the site

Edit `src/App.jsx`, then:

```bash
npm run deploy
```

Changes go live in a minute or two.

## Notes

- Built with Vite + React 18
- All styles inline, single-file component
- No external dependencies beyond React
- Fonts loaded from Google Fonts
