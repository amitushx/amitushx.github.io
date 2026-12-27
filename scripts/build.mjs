// Copies what the site serves to dist/, so nothing else in the repository is published.
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs'

rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')
const files = readdirSync('.').filter((name) => name.endsWith('.html'))
for (const name of files) cpSync(name, `dist/${name}`)
console.log(`Built dist/ with ${files.join(' and ')}.`)
