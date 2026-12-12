// Antes de publicar: não pode sobrar nenhum [FALTA: ...].
import { readFileSync } from 'node:fs'
const faltas = ['index.html', 'privacidade.html'].flatMap(f =>
  [...readFileSync(new URL(`../docs/${f}`, import.meta.url), 'utf8').matchAll(/\[FALTA: [^\]]+\]/g)].map(m => `${f}: ${m[0]}`))
if (faltas.length) { console.error(faltas.join('\n')); process.exit(1) }
console.log('Pronto para publicar.')
