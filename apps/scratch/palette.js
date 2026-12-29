// Палитра урока и картинки блоков для руководства. Редактор не правим: берём его компонент блоков через React и пользуемся его же ScratchBlocks.
import { MAP } from './map.js'
export function blocksPane(box) {
  const host = box.querySelector('.injectionDiv')?.parentElement; if (!host) return null
  let f = host[Object.keys(host).find((k) => k.startsWith('__reactFiber$'))]
  while (f && !(f.stateNode?.workspace && f.stateNode.ScratchBlocks)) f = f.return
  return f?.stateNode || null
}
/** Убрать «записать…» из списка звуков в блоках, если запись закрыта */
export function noRecord(pane, on) {
  if (on) return
  const B = pane.ScratchBlocks.Blocks.sound_sounds_menu, init = B.init
  const cut = (b) => { const f = b.getField('SOUND_MENU'), g = f.menuGenerator_; f.menuGenerator_ = function () { return g.call(this).filter((x) => x[1] !== 'SOUND_RECORD') } }
  B.init = function () { init.call(this); cut(this) }
  pane.workspace.getAllBlocks().filter((b) => b.type === 'sound_sounds_menu').forEach(cut) // уже стоят на поле
}
const HATS = ['flag', 'key', 'click', 'recv', 'bgHat', 'cloneHat']
/** Оставить в палитре только блоки из списка урока (ids), пустые разделы убрать */
export function limit(pane, ids) {
  const list = ids.some((k) => HATS.includes(k)) ? ids : ['flag', ...ids], ops = new Set(list.map((k) => MAP[k]?.op).filter(Boolean)), ws = pane.workspace
  if (list.includes('var')) ops.add('data_variable')
  const data = [...ops].some((o) => o.startsWith('data_')), my = list.includes('call')
  const tidy = (nodes, type) => { // без чужих блоков и двойных промежутков
    const out = []
    for (const n of nodes) { const t = type(n); if (t === 'sep' ? out.length && type(out.at(-1)) !== 'sep' : t === 'other' || ops.has(t)) out.push(n) }
    while (out.length && type(out.at(-1)) === 'sep') out.pop()
    return out
  }
  const kind = (n) => { const tag = (n.tagName || n.kind || '').toLowerCase(); return tag === 'block' ? n.getAttribute?.('type') || n.type : tag === 'sep' ? 'sep' : 'other' }
  function filter(xml) {
    const doc = typeof xml === 'string' ? new DOMParser().parseFromString(xml, 'text/xml') : xml, root = doc.documentElement || doc
    for (const c of [...root.querySelectorAll('category')]) {
      const custom = c.getAttribute('custom'), keep = custom ? (custom === 'VARIABLE' ? data : my) : tidy([...c.children], kind)
      if (custom ? !keep : !keep.some((n) => n.tagName.toLowerCase() === 'block')) { c.remove(); continue }
      if (!custom) for (const n of [...c.children]) if (!keep.includes(n)) n.remove()
    }
    const cats = [...root.children]; cats.forEach((n, i) => { if (n.tagName === 'sep' && (!i || !n.nextElementSibling || n.previousElementSibling?.tagName !== 'category')) n.remove() })
    return typeof xml === 'string' ? new XMLSerializer().serializeToString(root) : xml
  }
  const vars = ws.getToolboxCategoryCallback?.('VARIABLE')
  if (vars) ws.registerToolboxCategoryCallback('VARIABLE', (w) => tidy([...vars(w)], kind).filter((n) => !/LIST/i.test(n.getAttribute?.('callbackKey') || n.callbackkey || n.callbackKey || '')))
  const update = ws.updateToolbox; ws.updateToolbox = function (x) { return update.call(this, x && filter(x)) }
  ws.updateToolbox(pane.props.toolboxXML); ws.getToolbox().forceRerender?.(); ws.getToolbox().selectItemByPosition(0)
}
/** Скрипты (XML из vm) → неподвижная картинка теми же блоками, что в редакторе */
export function picture(pane, xml) {
  const SB = pane.ScratchBlocks, main = pane.workspace, div = document.createElement('div')
  Object.assign(div.style, { position: 'fixed', left: '-3000px', top: '0', width: '1200px', height: '900px' }); document.body.append(div)
  const ws = SB.inject(div, { readOnly: true, scrollbars: false, zoom: { startScale: 1 }, media: main.options.pathToMedia, theme: main.getTheme(), scratchTheme: 'classic' })
  try {
    SB.Xml.domToWorkspace(SB.utils.xml.textToDom('<xml>' + xml + '</xml>'), ws)
    let y = 0; for (const b of ws.getTopBlocks(true)) { const p = b.getRelativeToSurfaceXY(); b.moveBy(-p.x, y - p.y); b.render?.(); y += b.getHeightWidth().height + 24 }
    const g = ws.getCanvas(), r = g.getBBox(), wrap = div.querySelector('.injectionDiv').cloneNode(false), svg = div.querySelector('.blocklySvg').cloneNode(false), k = 0.62
    for (const d of div.querySelectorAll('.blocklySvg > defs')) svg.append(d.cloneNode(true))
    const c = g.cloneNode(true); c.removeAttribute('transform'); c.style.transform = ''; svg.append(c)
    svg.setAttribute('viewBox', [r.x - 2, r.y - 2, r.width + 4, r.height + 4].join(' ')); svg.setAttribute('style', `position:static;display:block;width:${Math.ceil((r.width + 4) * k)}px;max-width:100%;height:auto;background:none`); svg.removeAttribute('width'); svg.removeAttribute('height')
    wrap.setAttribute('style', 'position:static;height:auto;width:auto;overflow:visible;background:none;pointer-events:none'); wrap.append(svg)
    for (const n of wrap.querySelectorAll('[tabindex],[id]')) { n.removeAttribute('tabindex'); if (!n.closest('defs')) n.removeAttribute('id') }
    wrap.setAttribute('aria-hidden', 'true'); return wrap
  } finally { ws.dispose(); div.remove(); SB.common?.setMainWorkspace?.(main) }
}
