import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const dir = fileURLToPath(new URL('./dist/', import.meta.url))
const port = Number(process.env.PORT || 3000)
const mime = {
  '.txt': 'text/plain; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}
createServer(async (req, res) => {
  try {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const path = resolve(dir, name === '/' ? 'index.html' : '.' + name)
    if (!path.startsWith(dir) || !mime[extname(path)]) throw Error()
    const data = await readFile(path)
    res.writeHead(200, {
      'Content-Type': mime[extname(path)],
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    })
    res.end(data)
  } catch {
    res.writeHead(404)
    res.end('Not found')
  }
}).listen(port, process.env.HOST || '127.0.0.1', () => console.log('设计力研习室  http://localhost:' + port))
