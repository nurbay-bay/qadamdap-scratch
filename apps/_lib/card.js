// Плавающая карточка с заданием и руководством, как «Руководства» в Scratch: её двигают за шапку, сворачивают и закрывают.
// pages: [{name, body}] — первая страница — задание, дальше шаги. Возвращает {box, show(i), open(on), fold(on), place(x, y)}
import { el } from './lesson.js'
const TX = { ru: { min: 'Свернуть', max: 'Развернуть', x: 'Закрыть', prev: 'Назад', next: 'Дальше' }, kz: { min: 'Жию', max: 'Жаю', x: 'Жабу', prev: 'Артқа', next: 'Келесі' } }
const svg = (d) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
export function card(pages, L, onOpen) {
  const T = TX[L]; let at = 0, drag = null
  const name = el('b', { class: 'lp-c-name' }), dots = el('span', { class: 'lp-c-dots' }, pages.length > 1 ? pages.map(() => el('i')) : null)
  const btn = (cls, d, label, onclick) => el('button', { class: cls, type: 'button', title: label, 'aria-label': label, html: svg(d), onclick })
  const min = btn('lp-c-b', 'M6 15l6-6 6 6', T.min, () => fold(!box.classList.contains('min')))
  const head = el('div', { class: 'lp-c-head' }, name, dots, min, btn('lp-c-b', 'M6 6l12 12M18 6L6 18', T.x, () => open(false)))
  const prev = btn('lp-c-go prev', 'M15 5l-7 7 7 7', T.prev, () => show(at - 1)), next = btn('lp-c-go next', 'M9 5l7 7-7 7', T.next, () => show(at + 1))
  const box = el('aside', { class: 'lp-card' }, head, el('div', { class: 'lp-c-body' }, pages.map((p) => p.body)), prev, next)
  function show(i) {
    at = Math.max(0, Math.min(pages.length - 1, i)); name.textContent = pages[at].name; prev.hidden = !at; next.hidden = at === pages.length - 1
    pages.forEach((p, k) => { p.body.hidden = k !== at }); [...dots.children].forEach((d, k) => d.classList.toggle('on', k === at)); box.querySelector('.lp-c-body').scrollTop = 0; fit()
  }
  function fold(on) { box.classList.toggle('min', on); min.title = on ? T.max : T.min; min.setAttribute('aria-label', min.title); fit() }
  function open(on) { box.hidden = !on; if (on) { fold(false); if (box.style.left) place(box.offsetLeft, box.offsetTop); else fit() } /* пока была закрыта, экран могли повернуть */ onOpen?.(on) }
  function place(x, y) { box.style.left = Math.max(8, Math.min(innerWidth - box.offsetWidth - 8, x)) + 'px'; box.style.top = Math.max(4, Math.min(innerHeight - 44, y)) + 'px'; fit() }
  // низ карточки не уходит за экран: длинный текст прокручивается внутри
  function fit() { box.style.setProperty('--lp-c-h', Math.max(120, innerHeight - box.offsetTop - 60) + 'px') }
  head.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; drag = [e.clientX - box.offsetLeft, e.clientY - box.offsetTop]; head.setPointerCapture(e.pointerId) })
  head.addEventListener('pointermove', (e) => drag && place(e.clientX - drag[0], e.clientY - drag[1]))
  for (const n of ['pointerup', 'pointercancel']) head.addEventListener(n, () => { drag = null })
  window.addEventListener('resize', () => box.offsetWidth && place(box.offsetLeft, box.offsetTop))
  show(0)
  return { box, show, open, fold, place, isOpen: () => !box.hidden }
}
