import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join, normalize, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
const raiz = fileURLToPath(new URL('../docs', import.meta.url))
const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' }
createServer(async (req, res) => {
  const caminho = join(raiz, normalize(new URL(req.url, 'http://x').pathname))
  const arquivo = caminho.endsWith('\\') || caminho.endsWith('/') ? join(caminho, 'index.html') : caminho
  try {
    const corpo = await readFile(arquivo)
    res.writeHead(200, { 'Content-Type': tipos[extname(arquivo)] ?? 'application/octet-stream' }).end(corpo)
  } catch { res.writeHead(404).end('nao encontrado') }
}).listen(5190, '127.0.0.1', () => console.log('http://localhost:5190'))
