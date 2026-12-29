// Готовая сборка официального редактора берётся из npm (≈50 МБ архив) и кешируется в node_modules/.cache: в зависимости проекта она не входит.
// Картинки обучающих карточек (66 МБ) не копируем — в уроке карточек нет.
import { execFileSync } from 'node:child_process'
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const VER = '16.1.0'
// Две правки готовой сборки. Не нашлись после смены VER — сборка останавливается: без первой библиотека спрайтов молча не работает.
const PATCH = [
  // свои файлы (chunks, static) редактор ищет в корне сайта, а лежат они рядом с ним
  ['.p="/"', '.p=""', 2],
  // картинки библиотеки качать, только когда до них долистали (их больше 300)
  ['createElement("img",{className:e,src:o})', 'createElement("img",{loading:"lazy",className:e,src:o})', 1],
]
// картинки окна «Выбрать дополнение» (у обучающих карточек в имени ещё и язык)
const EXT = /(^|node_modules)(music|pen|video-sensing|faceSensing|text2speech|translate|microbit|wedo|makeymakey|gdxfor|ev3|boost)\.[0-9a-f]{20}\.png$/
function patch(s) {
  for (const [a, b, n] of PATCH) { const p = s.split(a); if (p.length !== n + 1) throw new Error(`Scratch ${VER}: «${a}» найдено ${p.length - 1}, нужно ${n} — проверь PATCH в apps/scratch/assets.mjs`); s = p.join(b) }
  return s
}
export default (out, root) => {
  const cache = join(root, 'node_modules/.cache/scratch-gui-' + VER), pkg = join(cache, 'package')
  if (!existsSync(join(pkg, 'dist/scratch-gui-standalone.js'))) {
    rmSync(cache, { recursive: true, force: true }); mkdirSync(cache, { recursive: true }); console.log('Скачиваю редактор Scratch ' + VER + '…')
    const win = process.platform === 'win32'
    execFileSync(win ? 'npm.cmd' : 'npm', ['pack', '@scratch/scratch-gui@' + VER, '--silent'], { cwd: cache, stdio: ['ignore', 'ignore', 'inherit'], shell: win })
    const tgz = readdirSync(cache).find((f) => f.endsWith('.tgz')); execFileSync('tar', ['-xzf', tgz], { cwd: cache }); rmSync(join(cache, tgz))
  }
  const d = join(pkg, 'dist'), g = out; mkdirSync(join(g, 'static/assets'), { recursive: true }); mkdirSync(join(g, 'chunks'), { recursive: true })
  writeFileSync(join(g, 'scratch-gui-standalone.js'), patch(readFileSync(join(d, 'scratch-gui-standalone.js'), 'utf8')))
  copyFileSync(join(d, 'extension-worker.js'), join(g, 'extension-worker.js'))
  for (const f of ['LICENSE', 'TRADEMARK']) copyFileSync(join(pkg, f), join(g, 'scratch-' + f + '.txt'))
  cpSync(join(d, 'static/blocks-media'), join(g, 'static/blocks-media'), { recursive: true })
  for (const f of readdirSync(join(d, 'static/assets'))) if (/\.(svg|js|wav|mp3|cur)$/.test(f) || EXT.test(f)) copyFileSync(join(d, 'static/assets', f), join(g, 'static/assets', f))
  for (const f of readdirSync(join(d, 'chunks'))) if (/\.js$/.test(f) && !/-steps\./.test(f)) copyFileSync(join(d, 'chunks', f), join(g, 'chunks', f))
}
