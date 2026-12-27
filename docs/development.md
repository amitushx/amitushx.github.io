# Development

The page is `index.html`, with its styles and script inside. Open it in a browser to see a change.

The checks need Node and Chrome:

```bash
npm install
npm run check
npm run smoke
```

`npm run check` checks the version, the scripts and the tests, and copies the pages to `dist/`. `npm run smoke` then opens them in Chrome at different hours and widths. Add `-- --safari` for Safari's engine, after `npx playwright-core install webkit`.

Every change gets a version in `package.json` and an entry in [CHANGELOG.md](../CHANGELOG.md). `npm version 1.2.3 --no-git-tag-version` sets the version in both package files.

Merging to `main` runs the checks, publishes to GitHub Pages and tests the live site. Then it tags every new version, and makes a GitHub release when people would notice a change (`npm run release`, with `-- --dry-run` to only see what it would do). This needs **Settings → Pages → Source** set to **GitHub Actions**.

`npm run banner` draws the picture at the top of the README again. Run it when the design changes.

## Which file does what

| File | Role |
| --- | --- |
| `index.html` | The page |
| `google….html` | Proves to Google Search Console who owns the address. Google checks it again from time to time, so keep it |
| `scripts/build.mjs` | Copies the pages to `dist/`, the only folder that is published |
| `scripts/smoke.mjs` | Uses the page in a browser, built or live |
| `scripts/check-version.mjs` | Checks that the version went up and has an entry in the change log |
| `scripts/release.mjs` | Tags and releases versions |
| `scripts/banner.mjs` | Draws the README's picture |
