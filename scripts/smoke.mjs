// Opens the page in a browser at different hours and widths, and checks its look, its layout and its links.
// Tests the build in dist/, or a live site: `smoke.mjs https://example.com/`.
// Uses Chrome, or CHROME_PATH for another Chromium-based browser. With --safari it is Safari's engine.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { chromium, webkit } from 'playwright-core'

const safari = process.argv.includes('--safari')
const live = process.argv.slice(2).find((arg) => arg.startsWith('http'))
const verification = readdirSync('.').find((name) => /^google\w+\.html$/.test(name))

const server = live ? null : createServer((request, response) => {
  const name = request.url === '/' ? 'index.html' : request.url.slice(1)
  if (!readdirSync('dist').includes(name)) return response.writeHead(404).end()
  response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(readFileSync(`dist/${name}`))
})
if (server) await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const site = live ?? `http://127.0.0.1:${server.address().port}/`

const executablePath = process.env.CHROME_PATH
const browser = await (safari ? webkit.launch() : chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' }))

/** Opens the page at an hour of a time zone far from UTC, so only the visitor's own clock gives the right look. */
async function open(time, colorScheme, width = 1280) {
  const context = await browser.newContext({ colorScheme, timezoneId: 'Asia/Tokyo', viewport: { width, height: 800 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.clock.install({ time: new Date(`2027-01-02T${time}:00+09:00`) })
  const response = await page.goto(site)
  assert.equal(response.status(), 200)
  return { page, errors, close: () => context.close() }
}
const look = (page) => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)

try {
  // The look follows the clock, whatever the device's light or dark setting says.
  for (const colorScheme of ['light', 'dark']) {
    for (const [time, expected] of [['05:59', 'dark'], ['06:00', 'light'], ['17:59', 'light'], ['18:00', 'dark']]) {
      const { page, errors, close } = await open(time, colorScheme)
      assert.equal(await look(page), expected, `at ${time}, on a device set to ${colorScheme}`)
      if (time.endsWith('59')) {
        await page.clock.runFor(61_000)
        assert.equal(await look(page), expected === 'dark' ? 'light' : 'dark', `a minute after ${time}, with the page left open`)
      }
      assert.deepEqual(errors, [])
      await close()
    }
  }

  for (const width of [320, 390, 768, 1280]) {
    const { page, close } = await open('12:00', 'light', width)
    const wide = await page.evaluate(() => document.documentElement.scrollWidth)
    assert.ok(wide <= width, `the page scrolls sideways at ${width} pixels: it is ${wide} wide`)
    await close()
  }

  const { page, close } = await open('12:00', 'light')
  assert.deepEqual(await page.locator('a').evaluateAll((links) => links.map((link) => link.href)), [
    'https://github.com/amitushx',
    'https://github.com/amitushx/dotfiles',
  ])
  const google = await page.request.get(new URL(verification, site).href)
  assert.equal((await google.text()).trim(), `google-site-verification: ${verification}`)
  await close()
  console.log(`The page works in ${safari ? 'Safari’s engine' : 'Chrome'}.`)
} finally {
  await browser.close()
  server?.close()
}
