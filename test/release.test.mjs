import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { notes, versions } from '../scripts/release.mjs'

const log = `# Change log

## 1.1.1 - 2026-01-03

### For developers

- Faster tests.

## 1.1.0 - 2026-01-02

- Stars at night.

### For developers

- Stars are SVG.

## 1.0.0 - 2026-01-01

- First version.
`

test('notes hold what people would notice, without the notes for developers', () => {
  assert.match(notes(log, '1.0.0'), /^- Stars at night\.\n\n\*\*\[Open the page\]/)
})
test('the first release covers every version, by name', () => {
  assert.match(notes(log, ''), /^### 1\.1\.0\n\n- Stars at night\.\n\n### 1\.0\.0\n\n- First version\.\n/)
})
test('nothing is released when only developers would notice', () => {
  assert.equal(notes(log, '1.1.0'), '')
})
test('a release the change log does not know stops it', () => {
  assert.throws(() => notes(log, '0.9.0'), /0\.9\.0/)
})
test('the real change log can be read', () => {
  assert.equal(versions(readFileSync('CHANGELOG.md', 'utf8')).at(-1).version, '1.0.0')
})
