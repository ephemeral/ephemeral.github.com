// Régénère les images d'aperçu après un changement visuel : npm run build && npm run og
// Produit public/og.jpg (aperçu de lien 1200×630, vue satellite) et public/apple-touch-icon.png.
// Demande Playwright avec Chromium (npx playwright install chromium), qui n'est pas une dépendance du site.
import { preview } from 'vite'
import { chromium } from 'playwright'

const server = await preview({ preview: { port: 4179, strictPort: true }, logLevel: 'error' })
const url = 'http://localhost:4179/'
const browser = await chromium.launch({ args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await page.goto(url, { waitUntil: 'networkidle' })
  // Seulement la ville, le nom et les étiquettes : on retire les commandes et les liens.
  await page.addStyleTag({ content: '.hud.bottom,nav,.links,.track,.alt{display:none!important}' })
  await page.waitForTimeout(2500)
  await page.mouse.move(600, 330)
  await page.mouse.wheel(0, -260)   // un peu plus près, pour que la ville remplisse l'image
  await page.waitForTimeout(3000)
  await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 88 })

  const icon = await browser.newPage({ viewport: { width: 180, height: 180 }, deviceScaleFactor: 1 })
  await icon.goto(url + 'cv.md')   // une page du site, pour que l'image se charge depuis la même origine
  await icon.setContent(`<style>html,body{margin:0;background:#0a0a0c}img{width:180px;height:180px;display:block}</style><img src="${url}favicon.svg">`)
  await icon.waitForTimeout(300)
  await icon.screenshot({ path: 'public/apple-touch-icon.png' })
  console.log('public/og.jpg et public/apple-touch-icon.png régénérés')
} finally {
  await browser.close()
  server.httpServer.close()
}
