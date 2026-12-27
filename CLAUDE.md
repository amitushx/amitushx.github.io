# Amit's home page

The page at https://amitushx.github.io/: one `index.html`, no framework and no
build tools. `docs/development.md` covers the checks and which file does what.

# Working here

- `npm run check`, then `npm run smoke` (needs Chrome, or `CHROME_PATH`) and
  `npm run smoke -- --safari`.
- Every change gets a version in `package.json` and an entry in
  `CHANGELOG.md`. CI checks that they match.
- **Merging to `main` publishes the live site.** Say so before merging.
- Keep the `google….html` file: it proves who owns the address.

# Decisions

- Day and night (1.0.0): the look follows the clock on the visitor's device, day
  from 6:00 to 18:00. Amit's ask, in place of the device's light or dark setting,
  which is used only when scripts are off.
- Repository (1.0.0): set up like Overlap's, at Amit's ask.
