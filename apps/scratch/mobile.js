// Телефон и планшет: редактор Scratch рассчитан на 1024 точки в ширину, сам он уже не становится.
// До 700 px — два вида («Код» и «Сцена») и полоса внизу с флажком; до 1024 px — рядом, сцена малая. Палитра в обоих случаях выезжает поверх поля.
// Сам редактор не правим: классы на .sc-box и body (стили — scratch.css), остальное — его же настройки.
import { el } from '../_lib/lesson.js'
const TX = { ru: { code: 'Код', stage: 'Сцена', go: 'Запустить', stop: 'Остановить', keys: 'Клавиши' }, kz: { code: 'Код', stage: 'Сахна', go: 'Іске қосу', stop: 'Тоқтату', keys: 'Пернелер' } }
const svg = (d, fill) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="${fill || 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const IC = {
  code: svg('<path d="M4 5h5l1.5 2h3L15 5h5v6H4zM4 14h4l1.5 2h3l1.5-2h2v5H4z"/>'), stage: svg('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
  go: svg('<path d="M5 3h2v18H5zM8 4c4-2 7 2 12 0v10c-5 2-8-2-12 0z"/>', '#3d9a50'), stop: svg('<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8z"/>', '#d2453d'),
}
// клавиша в блоке Scratch → что нажать и что написать на кнопке
const KEYS = { 'left arrow': ['ArrowLeft', '←'], 'up arrow': ['ArrowUp', '↑'], 'down arrow': ['ArrowDown', '↓'], 'right arrow': ['ArrowRight', '→'], space: [' ', '␣'], any: [' ', '␣'] }
/** Клавиши, на которые отвечает программа: на телефоне клавиатуры нет, поэтому они появляются кнопками */
function usedKeys(vm) {
  const out = new Set()
  for (const t of vm.runtime.targets) for (const b of Object.values(t.blocks._blocks)) { const k = b.fields?.KEY_OPTION?.value; if (k) out.add(k === 'any' ? 'space' : k) }
  const order = Object.keys(KEYS), at = (k) => (order.includes(k) ? order.indexOf(k) : 99)
  return [...out].sort((a, b) => at(a) - at(b)).slice(0, 10)
}
/** mobile({root, box, vm, store, panel, pane, L}) — panel: компонент блоков (palette.js), pane: карточка задания */
export function mobile({ root, box, vm, store, panel, pane, L }) {
  const T = TX[L], phone = matchMedia('(max-width:700px)'), narrow = matchMedia('(max-width:1023px)'), finger = matchMedia('(pointer:coarse)')
  const tab = (id) => el('button', { type: 'button', class: 'sc-tab', 'data-v': id, 'aria-pressed': 'false', html: IC[id] + `<span>${T[id]}</span>`, onclick: () => show(id) })
  const act = (id, f) => el('button', { type: 'button', class: 'sc-act', title: T[id], 'aria-label': T[id], html: IC[id], onclick: f })
  const nav = el('nav', { class: 'sc-nav' }, tab('code'), act('go', () => { show('stage'); vm.greenFlag() }), act('stop', () => vm.stopAll()), tab('stage'))
  const keys = el('div', { class: 'sc-keys', role: 'group', 'aria-label': T.keys }); root.append(keys, nav)
  const relay = () => window.dispatchEvent(new Event('resize')) // и поле блоков, и сцена меряют себя по этому событию
  let view = 'code', list = ''

  function show(v) {
    view = v; box.classList.toggle('sc-v-stage', v === 'stage'); document.body.classList.toggle('sc-on-stage', v === 'stage')
    for (const b of nav.querySelectorAll('.sc-tab')) b.setAttribute('aria-pressed', String(b.dataset.v === v))
    if (v === 'stage' && phone.matches) { panel?.ScratchBlocks.hideChaff?.(); pane?.fold(true) }
    fit()
  }
  // кнопки-клавиши: только те, что есть в программе ученика
  function drawKeys() {
    const now = finger.matches || phone.matches ? usedKeys(vm) : [], id = now.join(); if (id === list) return
    list = id; keys.replaceChildren(...now.map((k) => {
      const [key, name] = KEYS[k] || [k, k.toUpperCase()], b = el('button', { type: 'button', 'aria-label': k }, name)
      const send = (isDown) => { b.classList.toggle('on', isDown); vm.postIOData('keyboard', { key, isDown }) }
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); send(true) })
      for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => send(false))
      b.addEventListener('contextmenu', (e) => e.preventDefault())
      return b
    })); keys.hidden = !now.length; fit()
  }
  // сцена шире телефона — уменьшаем её целиком (координаты касаний редактор берёт из размера на экране, поэтому они верные)
  const size = () => { box.style.setProperty('--sc-k', phone.matches ? Math.min(1, (root.clientWidth - 16) / 410) : 1); document.body.style.setProperty('--sc-foot', nav.offsetHeight + keys.offsetHeight + 'px') }
  const fit = () => { size(); relay() }
  function drawer(on) {
    const ws = panel?.workspace, F = ws?.getFlyout(), B = ws?.getToolbox(); if (!F?.setAutoClose) return
    const m = ws.getMetricsManager()
    if (!m.lpFlyout) { m.lpFlyout = m.getFlyoutMetrics; m.getFlyoutMetrics = function (own) { const r = m.lpFlyout.call(this, own); return F.autoClose ? { ...r, width: 0 } : r } } // выехавшая палитра места у поля не отнимает
    F.setAutoClose(on)
    if (!on && !F.isVisible()) B.selectItemByPosition(0)
    B.handleToolboxItemResize(); ws.resize()
  }
  function layout() {
    const p = phone.matches, n = narrow.matches
    box.classList.toggle('sc-phone', p); box.classList.toggle('sc-narrow', n); document.body.classList.toggle('sc-body-phone', p)
    store.dispatch({ type: 'scratch-gui/StageSize/SET_STAGE_SIZE', stageSize: n && !p ? 'small' : 'large' })
    drawer(n); show(view)
  }
  // раздел палитры открыт — карточка с заданием сворачивается, чтобы не закрывать блоки
  box.addEventListener('pointerdown', (e) => {
    // раздел уже выбран, а палитра уехала: сам редактор её с касания не откроет (он считает, что раздел закрывают)
    const ws = panel?.workspace, F = ws?.getFlyout()
    if (F?.autoClose && !F.isVisible() && e.target.closest?.('.blocklyToolbox,.blocklyToolboxDiv')) setTimeout(() => { const B = ws.getToolbox(), it = B.getSelectedItem(); if (it && !F.isVisible()) { B.updateFlyout_(null, it); F.scrollToCategory(it) } }, 0)
    if (phone.matches && e.target.closest?.('.blocklyToolbox,.blocklyToolboxDiv,.blocklyFlyout,.blocklySvg')) pane?.fold(true)
  }, true)
  for (const q of [phone, narrow, finger]) q.addEventListener('change', layout)
  vm.on('PROJECT_CHANGED', drawKeys); vm.on('workspaceUpdate', drawKeys); window.addEventListener('resize', size, true)
  drawKeys(); keys.hidden = !list; layout()
  return { show }
}
