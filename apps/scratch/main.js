// Scratch: официальный редактор (@scratch/scratch-gui, AGPL-3.0, см. LICENSE рядом) со спрайтами урока.
// Ответ урока — тот же, что у встроенного тренажёра: {id спрайта: [скрипты]} + _sb (расположение блоков). Проверяет src/scratch.js.
// kit приходит с заданием (C.scratch.kit): спрайты с костюмами SVG, звуки WAV, фоны PNG — программа о библиотеке урока ничего не знает.
import JSZip from 'jszip'
import { mount, el } from '../_lib/lesson.js'
import { MAP, fromBlocks, names, toBlocks } from './map.js'
import { hasGL, use2d } from './render2d.js'
import { blocksPane, limit, noRecord, picture } from './palette.js'
import { mobile } from './mobile.js'
import './scratch.css'
// AGPL-3.0: каждому пользователю — адрес исходника. В задании это текст, а не ссылка: новая вкладка на СОР считается выходом
const SRC = 'https://github.com/nurbay-bay/qadamdap-scratch', SRC_T = { ru: 'Исходный код Scratch', kz: 'Scratch бастапқы коды' }
const FREE = { sprites: [], bgs: [{ id: 'white', name: 'фон1' }], vars: [], msgs: [], colors: {}, start: {} }
const EMPTY = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360"><rect width="480" height="360" fill="#fff"/></svg>'
const md5 = (s) => { let a = 0xdeadbeef, b = 0x41c6ce57, c = 0x9e3779b9, d = 0x85ebca6b; for (let i = 0; i < s.length; i++) { const x = s.charCodeAt(i); a = Math.imul(a ^ x, 2654435761); b = Math.imul(b ^ x, 1597334677); c = Math.imul(c ^ x, 3266489917); d = Math.imul(d ^ x, 668265263) } return [a, b, c, d].map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('') }
// Что ученик добавил или изменил сам — в ответе _sb._lib: {id спрайта | _stage: {c, s, cur}, _new: [спрайты], _data: {файл: содержимое}}.
// Файлы из библиотеки не храним, редактор снова берёт их с сервера Scratch по номеру (clean); нарисованное и записанное — в _data.
const merge = (own, xs = []) => [...own.map((o) => xs.find((x) => x.name === o.name) || o), ...xs.filter((x) => !own.some((o) => o.name === x.name))]
const plus = (own, x, now) => { const costumes = merge(own, x?.c); return { costumes, currentCostume: x?.cur >= 0 ? costumes.indexOf(x.c[x.cur]) : now } }
const b64 = new WeakMap(), dataOf = (a) => { if (a.dataFormat === 'svg') return a.decodeText(); if (!b64.has(a)) b64.set(a, a.encodeDataURI().split(',')[1]); return b64.get(a) }
const MAX = 300000 // знаков в ответе: больше — рисунки и записи ученика не сохраняем
const TMP = '__guide' // временные спрайты с блоками руководства: из них берём XML и сразу удаляем
async function project(kit, N, answer, L, steps = []) {
  const zip = new JSZip(), asset = (data, fmt) => { const id = md5(data + fmt); zip.file(`${id}.${fmt}`, fmt === 'svg' ? data : data.split(',')[1], fmt === 'svg' ? {} : { base64: true }); return { assetId: id, md5ext: `${id}.${fmt}`, dataFormat: fmt } }
  for (const [f, d] of Object.entries(answer?._sb?._lib?._data || {})) zip.file(f, d, { base64: !f.endsWith('.svg') })
  const vars = Object.fromEntries(kit.vars.map((v) => ['v-' + v, [v, 0]])), sb = answer?._sb || {}, lib = sb._lib || {}
  const stage = { isStage: true, name: 'Stage', variables: { ...vars, ...(sb._vars || {}) }, lists: {}, broadcasts: Object.fromEntries(kit.msgs.map((m) => ['m-' + m, m])), blocks: sb._stage || {}, comments: {}, ...plus(kit.bgs.map((b) => ({ name: b.name, ...(b.png ? { bitmapResolution: 2, ...asset(b.png, 'png'), rotationCenterX: 480, rotationCenterY: 360 } : { ...asset(EMPTY, 'svg'), rotationCenterX: 240, rotationCenterY: 180 }) })), lib._stage, 0), sounds: lib._stage?.s || [], volume: 100, layerOrder: 0, tempo: 60, videoTransparency: 50, videoState: 'off', textToSpeechLanguage: null }
  const sprites = kit.sprites.map((s, i) => ({ isStage: false, name: s.name, variables: {}, lists: {}, broadcasts: {}, blocks: s.lock ? toBlocks(kit.start[s.id], s.id, N, kit, L) : sb[s.id] || toBlocks(answer?.[s.id] || kit.start[s.id], s.id, N, kit, L), comments: {}, ...plus(s.costumes.map((c) => ({ name: c.name, ...asset(c.svg, 'svg'), rotationCenterX: s.cx, rotationCenterY: s.cy })), lib[s.id], s.c), sounds: merge(s.sounds.map((x) => ({ name: x.name, ...asset(x.wav, 'wav'), format: '', rate: 22050, sampleCount: x.n })), lib[s.id]?.s), volume: 100, layerOrder: i + 1, visible: s.show, x: s.x, y: s.y, size: s.size, direction: s.dir, draggable: false, rotationStyle: { lr: 'left-right', none: "don't rotate", all: 'all around' }[s.rot] }))
  for (const s of lib._new || []) sprites.push({ ...s, layerOrder: sprites.length + 1 })
  steps.forEach((g, i) => Object.entries(g.code || {}).forEach(([id, sc]) => { const k = kit.sprites.findIndex((s) => s.id === id); if (k >= 0 && Array.isArray(sc)) sprites.push({ ...sprites[k], name: TMP + i + ':' + id, blocks: toBlocks(sc, id, N, kit, L), visible: false, layerOrder: sprites.length + 1 }) }))
  zip.file('project.json', JSON.stringify({ targets: [stage, ...sprites], monitors: [], extensions: ['pen', 'music'], meta: { semver: '3.0.0', vm: '0.2.0', agent: 'lesson' } }))
  return zip.generateAsync({ type: 'arraybuffer' })
}
const T = { ru: { unk: 'Проверка пока не понимает эти блоки: ', lock: 'Код уже готов, менять его не нужно: ', idle: 'Программа не нужна: ', part: 'Часть программы уже есть, допиши или исправь её: ', big: 'Рисунки и записи слишком большие: после закрытия Scratch они не сохранятся.' }, kz: { unk: 'Тексеру бұл блоктарды әзірге түсінбейді: ', lock: 'Код дайын, оны өзгертудің қажеті жоқ: ', idle: 'Бағдарлама қажет емес: ', part: 'Бағдарламаның бір бөлігі бар, толықтыр немесе түзет: ', big: 'Суреттер мен жазбалар тым үлкен: Scratch жабылғаннан кейін сақталмайды.' } }
const script = (src) => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src)); document.head.append(s) })
/** Что открыл учитель: task.lib — библиотека, task.paint — рисование и запись. Без них ученик работает только с подготовленным. Загрузка своих файлов в уроке закрыта всегда. */
function access(box, { lib, paint }) {
  box.classList.add('sc-task'); box.classList.toggle('sc-nolib', !lib); box.classList.toggle('sc-nopaint', !paint)
  // библиотека закрыта: большая кнопка «+» сразу рисует (в её меню этот пункт третий)
  if (!lib) box.addEventListener('click', (e) => { const b = e.target.closest?.('[class*=action-menu_main-button]'); if (!b) return; e.stopPropagation(); e.preventDefault(); if (paint) b.parentElement.querySelectorAll('[class*=action-menu_more-button_]')[2]?.click() }, true)
  // меню правой кнопки на спрайте: копия, скачивание, удаление
  if (!lib && !paint) box.addEventListener('contextmenu', (e) => { if (e.target.closest?.('[class*=sprite-selector-item]')) { e.stopPropagation(); e.preventDefault() } }, true)
}
mount({
  id: 'scratch', card: true, name: { ru: 'Scratch', kz: 'Scratch' },
  async setup({ root, task, L, answer, changed, free, pane }) {
    const kit = task._kit || FREE, N = names(kit), box = el('div', { class: 'sc-box' }), note = el('div', { class: 'sc-note', hidden: true }); root.append(box)
    if (pane) pane.note.append(note, el('p', { class: 'sc-src' }, `${SRC_T[L]} (AGPL-3.0): ${SRC.slice(8)}`)); else root.append(el('a', { class: 'sc-src', href: SRC, target: '_blank', rel: 'noopener' }, SRC_T[L]))
    await script('scratch-gui-standalone.js')
    const G = window.GUI; G.setAppElement(box)
    const st = new G.EditorState({ locale: L === 'kz' ? 'kk' : 'ru', showTelemetryModal: false }), view = G.createStandaloneRoot(st, box)
    const real = hasGL() ? null : use2d(st.store.getState().scratchGui.vm) // нет WebGL — сцена на 2D-холсте
    view.render({ projectId: '0', canSave: false, canEditTitle: false, backpackVisible: false, showComingSoon: false, menuBarHidden: !free, isFullScreen: false })
    const gui = () => st.store.getState().scratchGui, until = (f, ms = 40000) => new Promise((res, rej) => { const t0 = Date.now(), i = setInterval(() => { if (f()) { clearInterval(i); res() } else if (Date.now() - t0 > ms) { clearInterval(i); rej(new Error('Scratch не запустился')) } }, 60) })
    await until(() => /SHOWING/.test(gui().projectState?.loadingState || '') && gui().vm.runtime.targets.length); real?.()
    const vm = gui().vm
    if (!free || answer?._zip) { await vm.loadProject(answer?._zip ? Uint8Array.from(atob(answer._zip), (c) => c.charCodeAt(0)).buffer : await project(kit, N, answer, L, pane?.steps)); await until(() => vm.runtime.targets.length > (free ? 0 : kit.sprites.length)) }
    const target = (s) => vm.runtime.targets.find((t) => t.isOriginal && !t.isStage && t.getName() === s.name) || vm.runtime.targets.filter((t) => t.isOriginal && !t.isStage)[kit.sprites.indexOf(s)]
    const first = kit.sprites.find((s) => !s.lock), panel = blocksPane(box)
    // файлы урока по именам: всё остальное у спрайта — работа ученика
    let base = new Map()
    const mark0 = (lib = {}) => { base = new Map([[vm.runtime.targets[0], kit.bgs, [], lib._stage], ...kit.sprites.map((s) => [target(s), s.costumes, s.sounds, lib[s.id]])].map(([t, c, w, x]) => { const own = (list, items, his = []) => new Map(items.filter((i) => list.some((k) => k.name === i.name) && !his.some((h) => h.name === i.name)).map((i) => [i.name, i.assetId])); return [t.id, { c: own(c, t.sprite.costumes, x?.c), s: own(w, t.sprite.sounds, x?.s) }] })) }
    if (!free) { mark0(answer?._sb?._lib); access(box, task); if (panel) noRecord(panel, !!task.paint) }
    // руководство: блоки шагов рисует сам Scratch, на языке ученика
    for (const t of vm.runtime.targets.filter((x) => x.isOriginal && x.getName().startsWith(TMP))) {
      const [, i, id] = /^__guide(\d+):(.*)$/.exec(t.getName()), xml = t.blocks.toXML()
      vm.deleteSprite(t.id); vm.setEditingTarget(target(kit.sprites.find((s) => s.id === id)).id)
      if (panel && xml) try { pane.codes[i].append(picture(panel, xml)) } catch (x) { console.warn(x) }
    }
    if (first) vm.setEditingTarget(target(first).id)
    // Scratch сам подключает «Перо» и «Музыку», только если их блоки уже есть в программе
    for (const x of ['pen', 'music']) if (kit.pal?.some((k) => MAP[k]?.op.startsWith(x + '_')) && !vm.extensionManager.isExtensionLoaded(x)) await vm.extensionManager.loadExtensionURL(x)
    if (panel && !free && !kit.pal) panel.workspace.getToolbox()?.forceRerender?.()
    if (panel && kit.pal) { limit(panel, kit.pal); box.classList.add('sc-few') } // без кнопки «Добавить расширение»
    // что уже сделано в задании: готовый код (замок), спрайт без программы (замок без start), заготовка для ученика
    const ready = (s) => (kit.start[s.id] || []).length > 0, list = (k, f) => { const n = kit.sprites.filter(f).map((s) => s.name); return n.length && T[L][k] + n.join(', ') }
    const info = [list('part', (s) => !s.lock && ready(s)), list('lock', (s) => s.lock && ready(s)), list('idle', (s) => s.lock && !ready(s))]
    const say = (x) => { note.textContent = x; note.hidden = !x }
    function mine(j, small) {
      const lib = {}, data = {}
      vm.runtime.targets.filter((t) => t.isOriginal).forEach((t, i) => {
        if (t.getName().startsWith(TMP)) return
        const own = base.get(t.id), J = j.targets[i]
        const his = (list, real, k) => list.filter((x, n) => { const a = real[n].asset; if (own?.[k].get(x.name) === x.assetId) return false; if (real[n].broken || !a || a.clean) return true; if (small) return false; data[`${x.assetId}.${x.dataFormat}`] = dataOf(a); return true })
        const c = his(J.costumes, t.sprite.costumes, 'c'), s = his(J.sounds, t.sprite.sounds, 's'), cur = c.indexOf(J.costumes[J.currentCostume])
        if (own ? c.length || s.length : c.length) { if (own) lib[t.isStage ? '_stage' : kit.sprites.find((x) => target(x) === t).id] = { c, s, cur }; else (lib._new ||= []).push({ ...J, costumes: c, sounds: s, currentCostume: Math.max(0, cur) }) }
      })
      if (Object.keys(data).length) lib._data = data
      return Object.keys(lib).length ? lib : null
    }
    function get() {
      const j = JSON.parse(vm.toJSON()), out = {}, unk = new Set()
      if (free) return { n: j.targets.length }
      const sb = { _vars: j.targets[0].variables, _stage: j.targets[0].blocks }
      for (const s of kit.sprites) { if (s.lock) continue; const t = j.targets.find((x) => !x.isStage && x.name === target(s)?.getName()); if (!t) { out[s.id] = []; continue } out[s.id] = fromBlocks(t.blocks, s.id, N, kit, unk); sb[s.id] = t.blocks }
      if (Object.keys(j.targets[0].blocks).length) unk.add(L === 'kz' ? 'сахна блоктары' : 'блоки сцены')
      const big = (sb._lib = mine(j)) && JSON.stringify(sb).length > MAX; if (big) sb._lib = mine(j, true); if (!sb._lib) delete sb._lib
      say([...info, big && T[L].big, unk.size && T[L].unk + [...unk].join(', ')].filter(Boolean).join('\n'))
      if (JSON.stringify(sb).length < MAX) out._sb = sb
      return out
    }
    vm.on('PROJECT_CHANGED', changed); get()
    // замок: значок на плитке спрайта, его блоки можно смотреть, но не менять (проверка всё равно берёт готовый код из задания)
    const ids = () => kit.sprites.filter((s) => s.lock).map((s) => target(s)?.id)
    let shut = ids(), mark = () => {}
    if (shut.length && !free) {
      mark = () => {
        const names = shut.map((id) => vm.runtime.getTargetById(id)?.getName())
        box.classList.toggle('sc-shut', shut.includes(vm.editingTarget?.id))
        for (const n of box.querySelectorAll('[class*=sprite-selector-item_sprite-name]')) n.parentElement.closest('[class*=sprite-selector-item_sprite-selector-item]')?.toggleAttribute('data-lock', names.includes(n.textContent))
      }
      vm.on('targetsUpdate', () => { mark(); setTimeout(mark, 80) }); mark(); setTimeout(mark, 300)
    }
    mobile({ root, box, vm, store: st.store, panel, pane, L })
    window.dispatchEvent(new Event('resize'))
    // карточка — в свободном углу поля блоков, рядом со сценой
    if (pane) requestAnimationFrame(() => { const s = box.querySelector('[class*=gui_stage-and-target-wrapper]')?.getBoundingClientRect(), w = box.querySelector('.injectionDiv')?.getBoundingClientRect(); if (s && w) pane.place(s.left - pane.box.offsetWidth - 34, w.top + 12) })
    // начало задания: те же спрайты, фоны и заготовка; лишние спрайты и блоки ученика исчезают
    async function reset() {
      vm.stopAll(); await vm.loadProject(await project(kit, N, null, L)); await until(() => vm.runtime.targets.length === kit.sprites.length + 1, 15000)
      mark0(); shut = ids(); if (first) vm.setEditingTarget(target(first).id); mark(); get()
    }
    return { get, reset: free ? null : reset, locked(on) { box.classList.toggle('sc-lock', on) }, vm, names: N }
  },
})
