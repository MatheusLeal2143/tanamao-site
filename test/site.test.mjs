import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const ler = f => readFileSync(new URL(`../docs/${f}`, import.meta.url), 'utf8')
const paginas = ['index.html', 'privacidade.html']
const semComentario = html => html.replace(/<!--[\s\S]*?-->/g, '')
const cartao = app => semComentario(ler('index.html')).match(new RegExp(`data-app="${app}"[\\s\\S]*?</article>`))[0]
const links = html => [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1])

test('cada app leva para a compra certa, com o preço certo', () => {
  const apps = {
    'meu-guincho': ['https://meuguincho.tanamaoapps.com.br/comprar', ['49,90']],
    'meu-decor': ['https://meu-decor.lovable.app/comprar', ['69,90', '14,90']],
    'meu-volante': ['https://meuvolante.tanamaoapps.com.br/comprar', ['69,90', '14,90']],
    'reserva-certa': ['https://reservacertaapp.lovable.app/comprar', ['49,90']],
  }
  for (const [app, [url, precos]] of Object.entries(apps)) {
    assert.deepEqual(links(cartao(app)), [url], app)
    for (const p of precos) assert.ok(cartao(app).includes(`R$&nbsp;${p}`), `${app}: ${p}`)
  }
})

test('textos sem as palavras proibidas', () => {
  for (const p of paginas) assert.doesNotMatch(semComentario(ler(p)), /offline|pagamento único|para sempre|vitalício/i, p)
})

test('links internos, âncoras e arquivos existem', () => {
  for (const p of paginas) {
    const html = semComentario(ler(p))
    for (const [, alvo] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:)/.test(alvo)) continue
      if (alvo.startsWith('#')) assert.ok(html.includes(`id="${alvo.slice(1)}"`), `${p}: ${alvo}`)
      else if (alvo !== './') assert.ok(existsSync(new URL(`../docs/${alvo}`, import.meta.url)), `${p}: ${alvo}`)
    }
  }
  for (const [, a] of ler('style.css').matchAll(/url\(([^)]+)\)/g)) assert.ok(existsSync(new URL(`../docs/${a}`, import.meta.url)), a)
})
