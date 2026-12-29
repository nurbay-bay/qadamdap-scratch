// Задание и шаги руководства в панели сбоку (мастерская кода, studio.js). Снаружи — то же, что карточка card.js: {box, show(i), open(on), isOpen()}
// pages: [{name, body}] — первая страница — задание, дальше шаги
import { el } from './lesson.js'
const TX = { ru: { prev: 'Назад', next: 'Дальше', end: 'Готово', x: 'Скрыть задание', nav: 'Шаги руководства' }, kz: { prev: 'Артқа', next: 'Келесі', end: 'Дайын', x: 'Тапсырманы жасыру', nav: 'Нұсқаулық қадамдары' } }
export function dock(pages, L, onOpen) {
  const T = TX[L], many = pages.length > 1; let at = 0
  const chip = pages.map((p, i) => el('button', { type: 'button', title: p.name, 'aria-label': p.name, onclick: () => show(i) }, i ? String(i) : p.name))
  const prev = el('button', { type: 'button', class: 'lp-btn', onclick: () => show(at - 1) }, '← ' + T.prev), next = el('button', { type: 'button', class: 'lp-btn on', onclick: () => show(at === pages.length - 1 ? 0 : at + 1) })
  const go = el('div', { class: 'dk-go' }, prev, next), body = el('div', { class: 'dk-body lp-c-body' }, pages.map((p) => p.body)), name = el('b', { class: 'dk-name' })
  const box = el('aside', { class: 'dk st-p' }, el('header', { class: 'st-h' }, many ? el('div', { class: 'dk-chips', role: 'group', 'aria-label': T.nav }, chip) : el('b', {}, pages[0].name), el('button', { type: 'button', class: 'st-b dk-x', title: T.x, 'aria-label': T.x, onclick: () => open(false) }, '✕')), name, body, many ? go : null)
  function show(i) {
    at = Math.max(0, Math.min(pages.length - 1, i)); pages.forEach((p, k) => { p.body.hidden = k !== at }); chip.forEach((c, k) => { c.setAttribute('aria-pressed', String(k === at)); c.classList.toggle('was', k > 0 && k < at) })
    name.textContent = at ? pages[at].name : ''; go.hidden = !at; next.textContent = at === pages.length - 1 ? T.end : T.next + ' →'; body.scrollTop = 0; api.onShow?.(at)
  }
  function open(on) { box.hidden = !on; onOpen?.(on); window.dispatchEvent(new Event('resize')) }
  const api = { box, show, open, isOpen: () => !box.hidden, at: () => at, dock: true }
  show(0); return api
}
