// Общая оболочка программ: верхняя полоса (условие, «Проверить», «Вернуться»), связь с уроком, сохранение, свободный режим.
// mount({ id, card?: true — условие и руководство в плавающей карточке (_lib/card.js), без card — в панели сбоку, её ставит на место studio.js ('bar' — и в свободном режиме остаётся верхняя полоса), name: {ru, kz}, setup({root, task, L, answer, free, changed, theme}) → {get(), grade?(answer) → [bool], locked?(on), reset?() — вернуть начало задания (кнопка внизу карточки), result?(marks), missing?() → текст, если ответ неполный: первое «Проверить» покажет его, второе сдаст, destroy?()} , grade?(task, answer, L) → [bool] })
import './lesson.css'
import { card } from './card.js'
import { dock } from './dock.js'
const TX = {
  ru: { again: 'Начать заново', ask: 'Вернуть всё, как было в начале задания? Твои изменения сотрутся.', yes: 'Да, начать заново', no: 'Нет', check: 'Проверить', back: 'Вернуться к уроку', back1: 'Урок', next: 'Дальше', task: 'Задание', hint: 'Подсказка', good: 'Верно!', wait: 'Проверяю…', done: 'Работа сдана', free: 'Свободный режим', load: 'Открываю программу…', fail: 'Программа не открылась. Обновите страницу.', stay: 'Остаться', step: 'Шаг', of: 'из', guide: 'Начать по шагам' },
  kz: { again: 'Басынан бастау', ask: 'Бәрін тапсырманың басындағы күйге қайтарасың ба? Өзгерістерің өшеді.', yes: 'Иә, басынан бастау', no: 'Жоқ', check: 'Тексеру', back: 'Сабаққа оралу', back1: 'Сабақ', next: 'Келесі', task: 'Тапсырма', hint: 'Кеңес', good: 'Дұрыс!', wait: 'Тексеріп жатырмын…', done: 'Жұмыс тапсырылды', free: 'Еркін режим', load: 'Бағдарлама ашылуда…', fail: 'Бағдарлама ашылмады. Бетті жаңартыңыз.', stay: 'Қалу', guide: 'Қадамдап бастау' },
}
export const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'html') n.innerHTML = v; else if (k === 'style' && typeof v === 'object') Object.assign(n.style, v); else n.setAttribute(k, v === true ? '' : v) }
  n.append(...kids.flat(9).filter((x) => x != null && x !== false)); return n
}
export const tr = (x, L) => (x == null ? '' : typeof x === 'object' ? x[L] || x.ru || x.kz || '' : String(x))
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
/** Разметка условий — как в уроке: **жирный**, `код`, ```блок```, списки, {Ctrl+S} */
export function md(s) {
  const blocks = []
  s = String(s).replace(/```\w*\n?([\s\S]*?)```/g, (_, c) => `\u0001${blocks.push(`<pre>${esc(c.replace(/\n$/, ''))}</pre>`) - 1}\u0002`)
  const inl = (x) => x.split(/(`[^`]*`)/).map((p) => (/^`.*`$/.test(p) ? `<code>${esc(p.slice(1, -1))}</code>` : esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\{([^{}]{1,24})\}/g, '<kbd>$1</kbd>').replace(/\[\[(.+?)\]\]/g, '$1'))).join('')
  let out = '', li = false
  for (const line of s.split('\n')) {
    const m = /^\s*[-•]\s+(.*)/.exec(line)
    if (m) { out += (li ? '' : '<ul>') + `<li>${inl(m[1])}</li>`; li = true; continue }
    if (li) { out += '</ul>'; li = false }
    const b = /^\u0001(\d+)\u0002$/.exec(line.trim())
    out += b ? blocks[+b[1]] : line.trim() ? `<p>${inl(line)}</p>` : ''
  }
  return (out + (li ? '</ul>' : '')).replace(/\u0001(\d+)\u0002/g, (_, i) => blocks[+i])
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
/** Адресат сообщений. В уроке без интернета (file://) у страницы нет своего адреса: тогда хватает проверки, от кого сообщение */
export const ORIGIN = /^(null|file)/.test(window.origin) ? '*' : window.origin
export const known = (e) => ORIGIN === '*' || e.origin === ORIGIN
/** Рамка для чужого HTML: на сайте — src/site/frame.html, без интернета её текст кладёт src/offline.js */
export const FRAME = window.LP_FRAME ? { srcdoc: window.LP_FRAME } : { src: '../../frame.html' }
export function mount(app) {
  const host = window.parent !== window ? window.parent : window.opener
  const send = (m) => host && host.postMessage({ lp: 1, ...m }, ORIGIN)
  const splash = el('div', { class: 'lp-splash' }, TX.ru.load); document.body.append(splash)
  let started = false
  if (!host || new URLSearchParams(location.search).has('free')) return start({ free: true, L: new URLSearchParams(location.search).get('L') || 'ru', task: {} })
  window.addEventListener('message', (e) => { if (e.source === host && known(e) && e.data?.lp === 1 && e.data.t === 'init' && !started) { started = true; start(e.data) } })
  send({ t: 'ready' }); const again = setInterval(() => (started ? clearInterval(again) : send({ t: 'ready' })), 400)

  async function start(m) {
    const L = m.L === 'kz' ? 'kz' : 'ru', T = TX[L], task = m.task || {}, KEY = 'lp-free:' + app.id
    document.documentElement.lang = L === 'kz' ? 'kk' : 'ru'
    if (m.gradeOnly) {
      try { send({ t: 'graded', marks: await app.grade(task, m.answer, L) }) } catch (x) { console.error(x); send({ t: 'graded', error: String(x.message || x) }) }
      return
    }
    const root = el('main', { class: 'lp-root' })
    const cond = el('section', { class: 'lp-cond', html: md(tr(task.prompt, L)) })
    const checks = el('ul', { class: 'lp-checks' }), labs = (task.checks || task.goals || []).map((c) => tr(c.label, L))
    const drawChecks = (marks) => { checks.replaceChildren(...labs.map((x, i) => x && el('li', { class: marks ? (marks[i] ? 'ok' : 'no') : '' }, x)).filter(Boolean)) }
    drawChecks(null); if (labs.some(Boolean)) cond.append(checks)
    const hints = m.hints || []; let hn = 0
    if (hints.length) { const hb = el('button', { class: 'lp-btn', onclick: () => { hb.before(el('p', { class: 'lp-hint', html: md(hints[hn++]) })); if (hn >= hints.length) hb.remove() } }, T.hint); cond.append(hb) }
    const say = el('div', { class: 'lp-say', role: 'status' })
    const bCheck = el('button', { class: 'lp-btn primary', onclick: check }, T.check)
    let pane = null
    const bTask = el('button', { class: 'lp-btn', 'aria-expanded': 'true', onclick: () => { if (pane.isOpen()) pane.open(false); else { if (!pane.dock) pane.show(0); pane.open(true) } } }, T.task)
    const bBack = el('button', { class: 'lp-btn', onclick: () => close(false), 'aria-label': T.back }, '← ', el('span', { class: 'lp-w' }, T.back), el('span', { class: 'lp-n' }, T.back1))
    const bar = el('header', { class: 'lp-bar' }, m.free ? null : bBack, el('b', { class: 'lp-title' }, m.free ? `${tr(app.name, L)} · ${T.free}` : tr(task.title, L)), m.free ? null : bTask, m.free ? null : bCheck, say)
    // отзыв — отдельной строкой под шапкой: виден целиком и ничего не закрывает
    new MutationObserver(() => window.dispatchEvent(new Event('resize'))).observe(say, { childList: true })
    document.body.append(bar, root); document.body.classList.add(app.card ? 'lp-cards' : 'lp-dock')
    // широкие программы (Scratch, Excel): условие, отзыв и шаги — в карточке поверх; программы с кодом: условие и шаги — в панели, отзыв — под шапкой
    const codes = []
    {
      if (m.free) { if (app.card === true) bar.remove() }
      else {
        const G = Array.isArray(task.guide) ? task.guide.filter((g) => g && (g.text || g.code || g.range)) : [], first = el('div', { class: 'lp-c-page' }, app.card ? say : null, cond)
        if (G.length) cond.append(el('button', { class: 'lp-btn' + (app.card ? '' : ' on'), onclick: () => pane.show(1) }, T.guide + ' →'))
        pane = (app.card ? card : dock)([{ name: T.task, body: first }, ...G.map((g, i) => { codes[i] = el('div', { class: 'lp-c-code' }); return { name: L === 'kz' ? `${i + 1}-қадам / ${G.length}` : `${T.step} ${i + 1} ${T.of} ${G.length}`, body: el('div', { class: 'lp-c-page' }, el('div', { html: md(tr(g.text, L)) }), codes[i]) } })], L, (on) => bTask.setAttribute('aria-expanded', String(on)))
        pane.steps = G; pane.codes = codes; pane.note = first; pane.foot = el('div', { class: 'lp-c-foot', hidden: true }); pane.box.querySelector('.lp-c-body').after(pane.foot); if (app.card) document.body.append(pane.box)
      }
    }
    let api = null, last = m.answer ?? null, locked = !!m.locked, tm = null, closing = null, busy = false, warned = false
    if (m.free) try { last = JSON.parse(localStorage.getItem(KEY) || 'null') } catch { /* пусто */ }
    const flush = () => { clearTimeout(tm); tm = null; if (!api || locked || busy) return; const a = api.get(); if (same(a, last)) return; last = a; if (m.free) { try { localStorage.setItem(KEY, JSON.stringify(a)) } catch { /* нет места */ } } else send({ t: 'change', answer: a }) }
    const changed = () => { if (!tm) tm = setTimeout(flush, 700) }
    const lock = () => { bCheck.hidden = locked; if (api?.locked) api.locked(locked); if (pane) { pane.foot.hidden = locked || !api?.reset; askAgain(false) } }
    // «Начать заново»: сначала вопрос, потом программа возвращается к началу задания; попытки и отзывы урока не меняются
    function askAgain(on) {
      pane.foot.replaceChildren(...(on ? [el('p', {}, T.ask), el('button', { class: 'lp-btn danger', onclick: again }, T.yes), el('button', { class: 'lp-btn', onclick: () => askAgain(false) }, T.no)] : [el('button', { class: 'lp-c-again', onclick: () => askAgain(true) }, '↺ ' + T.again)]))
      if (on) pane.foot.lastChild.focus()
    }
    async function again() {
      if (busy || locked) return
      busy = true; bCheck.disabled = true; pane.foot.querySelectorAll('button').forEach((b) => { b.disabled = true })
      try { await api.reset(); say.className = 'lp-say'; say.textContent = ''; drawChecks(null) } catch (x) { console.error(x); say.className = 'lp-say need'; say.textContent = T.fail; feedback() }
      busy = false; bCheck.disabled = false; askAgain(false); flush()
    }
    const feedback = () => { if (pane && app.card) { pane.open(true); pane.show(0) } } // отзыв — на первой странице карточки
    function check() { if (locked || busy || bCheck.disabled) return; const miss = !warned && api.missing?.(); if (miss) { warned = true; say.className = 'lp-say mid'; say.textContent = miss; return feedback() } warned = false; clearTimeout(tm); tm = null; last = api.get(); bCheck.disabled = true; say.className = 'lp-say'; say.textContent = T.wait; feedback(); send({ t: 'check', answer: last }); setTimeout(() => { bCheck.disabled = false }, 8000) }
    function close(next) { if (busy) return; clearTimeout(closing); flush(); send({ t: 'close', next, answer: locked ? undefined : api?.get() }) }
    window.addEventListener('message', (e) => {
      if (e.source !== host || !known(e) || e.data?.lp !== 1 || e.data.t !== 'result') return
      const r = e.data; bCheck.disabled = false
      if (r.marks) { drawChecks(r.marks); if (pane?.dock) pane.show(0); api?.result?.(r.marks) }
      if (r.text) { say.className = 'lp-say ' + (r.cls || ''); say.innerHTML = md(r.text); feedback() }
      if (r.locked != null && r.locked !== locked) { locked = r.locked; lock() }
      if (r.done && r.correct && !closing) {
        const stay = el('button', { class: 'lp-btn', onclick: () => { clearTimeout(closing); over.remove() } }, T.stay)
        const over = el('div', { class: 'lp-win', role: 'alertdialog' }, el('div', {}, el('b', {}, T.good), el('div', { class: 'lp-win-b' }, el('button', { class: 'lp-btn primary', onclick: () => close(true) }, T.next + ' →'), stay)))
        document.body.append(over); over.querySelector('button').focus(); closing = setTimeout(() => close(true), 4000)
      } else if (r.done && !r.correct) { bBack.classList.add('primary') }
    })
    window.addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => document.hidden && flush())
    if (m.last?.text) { say.className = 'lp-say ' + (m.last.cls || ''); say.innerHTML = md(m.last.text) }
    try {
      api = await app.setup({ root, task, L, answer: last, free: !!m.free, changed, theme: m.theme || 'light', pane, test: !!m.test })
      window.__app = api // для тестов
      lock(); splash.remove(); document.documentElement.classList.add('lp-ready')
    } catch (x) { console.error(x); splash.textContent = T.fail; if (!m.free) send({ t: 'fail' }) }
  }
}
