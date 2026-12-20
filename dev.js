import { createServer } from 'node:http'
import { readFile, readdir } from 'node:fs/promises'
import { extname } from 'node:path'
import './build.js'

// Serve editable source directly and only the vendor files copied by the build.
const routes = new Map()
for (const file of await readdir('dist', { recursive: true })) {
  const type = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' }[extname(file)]
  if (!type) continue
  const root = file.startsWith('vendor/') ? 'dist' : 'src'
  routes.set('/' + file, { path: root + '/' + file, type })
}
routes.set('/', routes.get('/index.html'))

createServer(async (req, res) => {
  const route = routes.get(req.url.split('?')[0])
  if (!route) return res.writeHead(404).end()
  try {
    const data = await readFile(route.path)
    res.writeHead(200, { 'Content-Type': route.type + '; charset=utf-8' }).end(data)
  } catch {
    res.writeHead(404).end()
  }
}).listen(8119, '127.0.0.1', () => console.log('http://127.0.0.1:8119'))
