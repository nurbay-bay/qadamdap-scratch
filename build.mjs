// Собирает программу в dist/scratch/. Готовый редактор Scratch скачивается из npm и правится в apps/scratch/assets.mjs
import { build } from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import assets from './apps/scratch/assets.mjs'
const ROOT = import.meta.dirname, out = join(ROOT, 'dist/scratch'); mkdirSync(out, { recursive: true })
await build({ entryPoints: { app: join(ROOT, 'apps/scratch/main.js') }, bundle: true, minify: true, format: 'iife', target: 'es2020', outdir: out, charset: 'utf8', logLevel: 'error', legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"', global: 'globalThis' }, loader: { '.svg': 'dataurl', '.png': 'dataurl' }, external: ['fs', 'path', 'crypto'] })
await assets(out, ROOT)
writeFileSync(join(out, 'index.html'), '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>scratch</title><link rel="stylesheet" href="app.css"></head><body><script src="app.js"></script></body></html>\n')
console.log('Готово: dist/scratch')
