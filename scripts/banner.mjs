// Draws the README's banner, docs/banner.png: the page by day and by night, split by a slanted line.
// Uses Chrome, or CHROME_PATH for another Chromium-based browser. Run it when the design changes.
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'

const size = { width: 1280, height: 640 }
const executablePath = process.env.CHROME_PATH
const browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' })

async function picture(time) {
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1.5 })
  await page.clock.install({ time: new Date(`2027-01-02T${time}:00`) })
  await page.goto(pathToFileURL('index.html').href)
  await page.evaluate(() => document.fonts.ready)
  if (!(await page.evaluate(() => document.fonts.check('800 20px Outfit') && document.fonts.size > 0))) {
    throw new Error('The fonts did not load, so the banner would look wrong.')
  }
  const png = await page.screenshot()
  await page.close()
  return `data:image/png;base64,${png.toString('base64')}`
}

try {
  const [day, night] = [await picture('12:00'), await picture('22:00')]
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1.5 })
  await page.setContent(`<style>
    body { margin: 0; }
    img { position: absolute; inset: 0; width: 100%; }
    img + img { clip-path: polygon(74% 0, 100% 0, 100% 100%, 62% 100%); }
  </style><img src="${day}"><img src="${night}">`)
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())))
  await page.screenshot({ path: 'docs/banner.png' })
  console.log('Drew docs/banner.png.')
} finally {
  await browser.close()
}
