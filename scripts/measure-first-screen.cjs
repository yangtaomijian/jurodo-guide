// Use the production origin for the site's feature checks but serve only this build.
// Each visit has a fresh context, no service workers, no live API and no saved data.
const { chromium } = require('playwright-core')
const path = require('node:path')
const fs = require('node:fs')
const root = fs.realpathSync(path.join(__dirname, '../_site'))
const origin = 'https://jurodo.carambi.com'
const screens = {desktop: {width:1440, height:900}, phone: {width:390, height:844}}

async function visit(browser, file, screen, colorScheme) {
  const phone = screen === 'phone'
  const page = await browser.newPage({
    viewport: screens[screen], isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 3 : 1,
    colorScheme, serviceWorkers: 'block', reducedMotion: 'reduce'
  })
  const requests = [], errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.context().route('**/*', async route => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.origin !== origin || req.method() !== 'GET') return route.abort()
    const name = decodeURIComponent(url.pathname.slice(1)) || 'index.html'
    const local = path.resolve(root, name)
    if (!local.startsWith(root + path.sep) || !fs.existsSync(local) ||
        !fs.statSync(local).isFile() || fs.realpathSync(local) !== local) {
      errors.push('Missing or unsafe path: ' + name)
      return route.abort()
    }
    requests.push(name)
    return route.fulfill({path:local})
  })
  try {
    await page.goto(origin + '/' + (file === 'index.html' ? '' : file))
    await page.evaluate(() => document.fonts.ready)
    // Fixed observation window after load. Scroll and user interaction are excluded.
    await page.waitForTimeout(1100)
    if (errors.length || !requests.includes(file)) throw Error(file + ': ' + errors.join(', '))
    return requests
  } finally {
    await page.close()
  }
}

async function main() {
  const browser = await chromium.launch({executablePath: process.env.CHROME_BIN || undefined})
  try {
    const results = {}
    for (const file of process.argv.slice(2)) {
      const themes = file === 'index.html' ? ['light','dark'] : ['light']
      for (const theme of themes) {
        const samples = await Promise.all(Object.keys(screens).map(async screen =>
          [file + ' ' + screen + ' ' + theme, await visit(browser,file,screen,theme)]))
        Object.assign(results, Object.fromEntries(samples))
      }
    }
    process.stdout.write(JSON.stringify(results))
  } finally {
    await browser.close()
  }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
