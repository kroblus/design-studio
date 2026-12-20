// Standalone package tests: no listening port, temporary browser profile, no uploads.
import { readFile } from 'node:fs/promises'
import { resolve, sep, extname } from 'node:path'
export const base = 'https://studio.test/'
const root = resolve(process.env.STUDIO_DIST || 'dist')
const mime = {
  '.css': 'text/css',
  '.html': 'text/html;charset=utf-8',
  '.js': 'text/javascript;charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
}
export async function localFiles(page) {
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== new URL(base).origin || route.request().method() !== 'GET') return route.abort()
    const file = resolve(root, url.pathname === '/' ? 'index.html' : '.' + decodeURIComponent(url.pathname))
    if (!file.startsWith(root + sep) || !mime[extname(file)]) return route.abort()
    try {
      await route.fulfill({ body: await readFile(file), status: 200, contentType: mime[extname(file)] })
    } catch {
      return route.fulfill({ status: 404 })
    }
  })
}
