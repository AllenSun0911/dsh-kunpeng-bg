// Build ./client.js from the source renderer + template.
//
//   node scripts/build.mjs
//
// Reads:
//   src/kunpeng/phoenix/kun.js      (the supplied WebGL renderer, embedded as-is)
//   src/kunpeng/phoenix/poster.png  (rendered first frame, for the fallback poster)
//   src/input-bg.client.template.js (the client wiring: mount, ambient colour,
//                                    frosted glass, waves / mountains, CSS)
// Writes:
//   poster-thumb.webp               1600x1280 WebP fallback (inlined into CSS)
//   client.js                       the bundled client module
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const src = join(root, 'src/kunpeng/phoenix')
const posterPng = join(src, 'poster.png')
const posterWebp = join(root, 'poster-thumb.webp')
const python = process.env.PYTHON ?? 'python3'

execFileSync(python, ['-c', [
  'import sys',
  'from PIL import Image',
  'src, dst = sys.argv[1], sys.argv[2]',
  'Image.open(src).convert("RGB").resize((1600, 1280), Image.LANCZOS).save(dst, "WEBP", quality=55, method=6)',
].join('\n'), posterPng, posterWebp], { stdio: 'inherit' })

const pkgName = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).name
const kun = readFileSync(join(src, 'kun.js'), 'utf8').trimEnd()
const template = readFileSync(join(root, 'src/input-bg.client.template.js'), 'utf8')
const poster = readFileSync(posterWebp).toString('base64')
const posterData = `data:image/webp;base64,${poster}`

if (!template.includes('/*__KUN__*/')) throw new Error('template missing /*__KUN__*/ marker')
if (!template.includes('__POSTER_DATA__')) throw new Error('template missing __POSTER_DATA__ marker')
if (!template.includes("'__MODULE_ID__'")) throw new Error('template missing __MODULE_ID__ marker')

const indentedKun = kun.split('\n').map(line => (line ? `    ${line}` : line)).join('\n')
const out = template
  .replace('/*__KUN__*/', indentedKun)
  .replace("'__POSTER_DATA__'", JSON.stringify(posterData))
  .replace("'__MODULE_ID__'", JSON.stringify(pkgName))

writeFileSync(join(root, 'client.js'), out)
console.log('wrote client.js', out.length, 'chars; module id:', pkgName, '; poster-thumb.webp', posterWebp.length === 0 ? 0 : 'written')
