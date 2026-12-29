// Блоки урока (src/scratch.js: {b:'move', n:10}) ↔ блоки Scratch 3 (sb3). Перевод в обе стороны.
// Поля: num|txt — значение с полем ввода; ang — угол; bool; tgt|cos|bg|snd|key|drum|instr|note — меню; F:… — поле блока; col — цвет; stack — вложенные блоки
const M = (op, args = {}, x = {}) => ({ op, args, ...x })
const n = (k) => ['num', k], s = (k) => ['txt', k], b = (k) => ['bool', k]
export const MAP = {
  move: M('motion_movesteps', { n: n('STEPS') }), turnR: M('motion_turnright', { n: n('DEGREES') }), turnL: M('motion_turnleft', { n: n('DEGREES') }), goto: M('motion_goto', { t: ['tgt', 'TO', 'motion_goto_menu'] }), gotoXY: M('motion_gotoxy', { x: n('X'), y: n('Y') }),
  glide: M('motion_glideto', { s: n('SECS'), t: ['tgt', 'TO', 'motion_glideto_menu'] }), glideXY: M('motion_glidesecstoxy', { s: n('SECS'), x: n('X'), y: n('Y') }), point: M('motion_pointindirection', { n: ['ang', 'DIRECTION'] }), towards: M('motion_pointtowards', { t: ['tgt', 'TOWARDS', 'motion_pointtowards_menu'] }),
  chX: M('motion_changexby', { n: n('DX') }), setX: M('motion_setx', { n: n('X') }), chY: M('motion_changeyby', { n: n('DY') }), setY: M('motion_sety', { n: n('Y') }), bounce: M('motion_ifonedgebounce'), rotStyle: M('motion_setrotationstyle', { r: ['F', 'STYLE', { lr: 'left-right', none: "don't rotate", all: 'all around' }] }),
  xpos: M('motion_xposition'), ypos: M('motion_yposition'), dirR: M('motion_direction'),
  sayFor: M('looks_sayforsecs', { s: s('MESSAGE'), n: n('SECS') }), say: M('looks_say', { s: s('MESSAGE') }), thinkFor: M('looks_thinkforsecs', { s: s('MESSAGE'), n: n('SECS') }), think: M('looks_think', { s: s('MESSAGE') }),
  costume: M('looks_switchcostumeto', { c: ['cos', 'COSTUME', 'looks_costume'] }), nextCostume: M('looks_nextcostume'), bgTo: M('looks_switchbackdropto', { bg: ['bg', 'BACKDROP', 'looks_backdrops'] }), bgToW: M('looks_switchbackdroptoandwait', { bg: ['bg', 'BACKDROP', 'looks_backdrops'] }), nextBg: M('looks_nextbackdrop'),
  chSize: M('looks_changesizeby', { n: n('CHANGE') }), setSize: M('looks_setsizeto', { n: n('SIZE') }), chEff: M('looks_changeeffectby', { e: ['F', 'EFFECT', { color: 'COLOR', ghost: 'GHOST' }], n: n('CHANGE') }), setEff: M('looks_seteffectto', { e: ['F', 'EFFECT', { color: 'COLOR', ghost: 'GHOST' }], n: n('VALUE') }), clearEff: M('looks_cleargraphiceffects'),
  show: M('looks_show'), hide: M('looks_hide'), layer: M('looks_gotofrontback', { l: ['F', 'FRONT_BACK', { front: 'front', back: 'back' }] }), costumeN: M('looks_costumenumbername', { f: ['F', 'NUMBER_NAME', { num: 'number', name: 'name' }] }), bgN: M('looks_backdropnumbername', { f: ['F', 'NUMBER_NAME', { num: 'number', name: 'name' }] }), sizeR: M('looks_size'),
  playW: M('sound_playuntildone', { snd: ['snd', 'SOUND_MENU', 'sound_sounds_menu'] }), play: M('sound_play', { snd: ['snd', 'SOUND_MENU', 'sound_sounds_menu'] }), stopSnd: M('sound_stopallsounds'), chPitch: M('sound_changeeffectby', { n: n('VALUE') }, { fix: { EFFECT: 'PITCH' } }), setPitch: M('sound_seteffectto', { n: n('VALUE') }, { fix: { EFFECT: 'PITCH' } }), clearSndEff: M('sound_cleareffects'), chVol: M('sound_changevolumeby', { n: n('VOLUME') }), setVol: M('sound_setvolumeto', { n: n('VOLUME') }), vol: M('sound_volume'),
  flag: M('event_whenflagclicked', {}, { hat: 1 }), key: M('event_whenkeypressed', { key: ['F', 'KEY_OPTION', 'key'] }, { hat: 1 }), click: M('event_whenthisspriteclicked', {}, { hat: 1 }), bgHat: M('event_whenbackdropswitchesto', { bg: ['F', 'BACKDROP', 'bg'] }, { hat: 1 }), recv: M('event_whenbroadcastreceived', { m: ['F', 'BROADCAST_OPTION', 'msg'] }, { hat: 1 }), bcast: M('event_broadcast', { m: ['msg', 'BROADCAST_INPUT'] }), bcastW: M('event_broadcastandwait', { m: ['msg', 'BROADCAST_INPUT'] }),
  wait: M('control_wait', { n: n('DURATION') }), repeat: M('control_repeat', { n: n('TIMES'), do: ['stack', 'SUBSTACK'] }), forever: M('control_forever', { do: ['stack', 'SUBSTACK'] }), if: M('control_if', { c: b('CONDITION'), do: ['stack', 'SUBSTACK'] }), ifelse: M('control_if_else', { c: b('CONDITION'), do: ['stack', 'SUBSTACK'], else: ['stack', 'SUBSTACK2'] }), waitUntil: M('control_wait_until', { c: b('CONDITION') }), until: M('control_repeat_until', { c: b('CONDITION'), do: ['stack', 'SUBSTACK'] }), stop: M('control_stop', { w: ['F', 'STOP_OPTION', { allS: 'all', this: 'this script' }] }), cloneHat: M('control_start_as_clone', {}, { hat: 1 }), clone: M('control_create_clone_of', { t: ['tgt', 'CLONE_OPTION', 'control_create_clone_of_menu'] }), delClone: M('control_delete_this_clone'),
  touching: M('sensing_touchingobject', { t: ['tgt', 'TOUCHINGOBJECTMENU', 'sensing_touchingobjectmenu'] }), dist: M('sensing_distanceto', { t: ['tgt', 'DISTANCETOMENU', 'sensing_distancetomenu'] }), ask: M('sensing_askandwait', { s: s('QUESTION') }), answer: M('sensing_answer'), keyDown: M('sensing_keypressed', { key: ['key', 'KEY_OPTION', 'sensing_keyoptions'] }), mouseDown: M('sensing_mousedown'), mouseX: M('sensing_mousex'), mouseY: M('sensing_mousey'), timer: M('sensing_timer'), resetTimer: M('sensing_resettimer'),
  add: M('operator_add', { l: n('NUM1'), r: n('NUM2') }), sub: M('operator_subtract', { l: n('NUM1'), r: n('NUM2') }), mul: M('operator_multiply', { l: n('NUM1'), r: n('NUM2') }), div: M('operator_divide', { l: n('NUM1'), r: n('NUM2') }), rand: M('operator_random', { l: n('FROM'), r: n('TO') }), gt: M('operator_gt', { l: s('OPERAND1'), r: s('OPERAND2') }), lt: M('operator_lt', { l: s('OPERAND1'), r: s('OPERAND2') }), eq: M('operator_equals', { l: s('OPERAND1'), r: s('OPERAND2') }),
  and: M('operator_and', { l: b('OPERAND1'), r: b('OPERAND2') }), or: M('operator_or', { l: b('OPERAND1'), r: b('OPERAND2') }), not: M('operator_not', { a: b('OPERAND') }), join: M('operator_join', { l: s('STRING1'), r: s('STRING2') }), letter: M('operator_letter_of', { n: n('LETTER'), s: s('STRING') }), len: M('operator_length', { s: s('STRING') }), has: M('operator_contains', { s: s('STRING1'), t: s('STRING2') }), mod: M('operator_mod', { l: n('NUM1'), r: n('NUM2') }), round: M('operator_round', { a: n('NUM') }), math: M('operator_mathop', { f: ['F', 'OPERATOR', { abs: 'abs', floor: 'floor', ceil: 'ceiling', sqrt: 'sqrt' }], a: n('NUM') }),
  set: M('data_setvariableto', { v: ['F', 'VARIABLE', 'var'], n: s('VALUE') }), change: M('data_changevariableby', { v: ['F', 'VARIABLE', 'var'], n: n('VALUE') }), showVar: M('data_showvariable', { v: ['F', 'VARIABLE', 'var'] }), hideVar: M('data_hidevariable', { v: ['F', 'VARIABLE', 'var'] }),
  clearPen: M('pen_clear'), stamp: M('pen_stamp'), penDown: M('pen_penDown'), penUp: M('pen_penUp'), penColor: M('pen_setPenColorToColor', { col: ['col', 'COLOR'] }), penSize: M('pen_setPenSizeTo', { n: n('SIZE') }), chPenSize: M('pen_changePenSizeBy', { n: n('SIZE') }),
  drum: M('music_playDrumForBeats', { dr: ['drum', 'DRUM', 'music_menu_DRUM'], n: n('BEATS') }), rest: M('music_restForBeats', { n: n('BEATS') }), note: M('music_playNoteForBeats', { note: ['note', 'NOTE', 'note'], n: n('BEATS') }), instr: M('music_setInstrument', { i: ['instr', 'INSTRUMENT', 'music_menu_INSTRUMENT'] }), tempo: M('music_setTempo', { n: n('TEMPO') }), chTempo: M('music_changeTempo', { n: n('TEMPO') }), tempoR: M('music_getTempo'),
  call: M('procedures_call'),
}
const BACK = Object.fromEntries(Object.entries(MAP).map(([k, v]) => [v.op, k]))
const KEY = { up: 'up arrow', down: 'down arrow', left: 'left arrow', right: 'right arrow' }, DRUM = { snare: '1', kick: '2', hihat: '6', crash: '4', hclap: '8', tom: '14', cowbell: '11', tri: '12' }, INS = { piano: '1', organ: '3', guitar: '4', flute: '12', xylo: '19', bass: '6', synth: '20', mbox: '17' }, TGT = { _random: '_random_', _mouse: '_mouse_', _edge: '_edge_', _self: '_myself_' }
const inv = (o) => Object.fromEntries(Object.entries(o).map(([a, c]) => [c, a]))
/** Имена урока ↔ имена в Scratch: спрайты, костюмы, звуки и фоны ученик видит на своём языке */
export function names(kit) {
  const by = (l) => ({ to: Object.fromEntries(l.map((x) => [x.id, x.name])), from: Object.fromEntries(l.map((x) => [x.name, x.id])) }), sp = by(kit.sprites)
  return { tgt: { to: { ...sp.to, ...TGT }, from: { ...sp.from, ...inv(TGT) } }, bg: by(kit.bgs), key: { to: KEY, from: inv(KEY) }, drum: { to: DRUM, from: inv(DRUM) }, instr: { to: INS, from: inv(INS) }, of: (id) => { const s = kit.sprites.find((x) => x.id === id); return { cos: by(s?.costumes || []), snd: by(s?.sounds || []) } } }
}
const CALL = { tagName: 'mutation', children: [], proccode: null, argumentids: '[]', warp: 'false' }
/** Скрипты урока → blocks цели sb3 */
export function toBlocks(scripts, id, N, kit, L) {
  const out = {}, own = { ...N, ...N.of(id) }; let k = 0, y = 20; const nid = () => id.replace(/\W/g, '') + '-' + ++k, my = L === 'kz' ? 'Менің блогым' : 'Мой блок'
  const T = (v) => (v && typeof v === 'object' && !v.b ? v[L] ?? v.ru ?? '' : v)
  function value(kind, v, me) {
    const sh = kind === 'num' ? [4, String(T(v) ?? '')] : kind === 'ang' ? [8, String(v ?? '')] : kind === 'col' ? [9, kit.colors[v] || (/^#/.test(v) ? v : '#1f5bd6')] : [10, String(T(v) ?? '')]
    if (v && typeof v === 'object' && v.b) { const dflt = kind === 'num' ? [4, ''] : kind === 'ang' ? [8, ''] : [10, '']; if (v.b === 'var') return [3, [12, String(v.v), 'v-' + v.v], dflt]; return [3, block(v, me), dflt] }
    return [1, sh]
  }
  function block(x, parent) {
    const m = MAP[x.b]; if (!m) return null; const me = nid(), o = (out[me] = { opcode: m.op, next: null, parent, inputs: {}, fields: {}, shadow: false, topLevel: false })
    if (x.b === 'call') o.mutation = { ...CALL, proccode: my }
    if (x.b === 'stop') o.mutation = { tagName: 'mutation', children: [], hasnext: 'false' }
    for (const [f, v] of Object.entries(m.fix || {})) o.fields[f] = [v, null]
    for (const [a, [kind, nm, z]] of Object.entries(m.args)) {
      const v = x[a]
      if (kind === 'stack') { const c = chain(v, me); if (c) o.inputs[nm] = [2, c] }
      else if (kind === 'bool') { if (v?.b) o.inputs[nm] = [2, block(v, me)] }
      else if (kind === 'F') o.fields[nm] = z === 'var' ? [String(v), 'v-' + v] : z === 'msg' ? [String(v), 'm-' + v] : [typeof z === 'object' ? z[v] ?? Object.values(z)[0] : own[z].to[v] ?? String(v), null]
      else if (kind === 'msg') o.inputs[nm] = [1, [11, String(v), 'm-' + v]]
      else if (['num', 'txt', 'ang', 'col'].includes(kind)) o.inputs[nm] = value(kind, v, me)
      else { const mi = nid(), rep = v && typeof v === 'object' && v.b; out[mi] = { opcode: z, next: null, parent: me, inputs: {}, fields: { [z.startsWith('music_menu') ? nm : nm]: [String(rep ? Object.values(own[kind]?.to || { a: '60' })[0] : own[kind]?.to[v] ?? v), null] }, shadow: true, topLevel: false }; o.inputs[nm] = rep ? [3, v.b === 'var' ? [12, String(v.v), 'v-' + v.v] : block(v, me), mi] : [1, mi] }
    }
    return me
  }
  function chain(list, parent) { let first = null, prev = null; for (const x of list || []) { const c = block(x, prev || parent); if (!c) continue; if (prev) out[prev].next = c; else first = c; prev = c } return first }
  for (const sc of scripts || []) {
    let top
    if (sc.b === 'def') { top = nid(); const p = nid(); out[top] = { opcode: 'procedures_definition', next: null, parent: null, inputs: { custom_block: [1, p] }, fields: {}, shadow: false, topLevel: true }; out[p] = { opcode: 'procedures_prototype', next: null, parent: top, inputs: {}, fields: {}, shadow: true, topLevel: false, mutation: { ...CALL, proccode: my, argumentnames: '[]', argumentdefaults: '[]' } } }
    else top = sc.b === '_' ? chain(sc.do, null) : block({ ...sc, do: undefined }, null)
    if (!top) continue
    if (sc.b !== '_') { const c = chain(sc.do, top); out[top].next = c }
    Object.assign(out[top], { topLevel: true, parent: null, x: 30, y }); y += 90 + JSON.stringify(sc.do || []).length * 0.9
  }
  return out
}
/** blocks цели sb3 → скрипты урока; unknown — названия блоков, которых проверка не знает */
export function fromBlocks(blocks, id, N, kit, unknown) {
  const own = { ...N, ...N.of(id) }, num = (v) => (v !== '' && v != null && !Number.isNaN(+v) ? +v : v ?? ''), colors = inv(kit.colors)
  function val(inp) {
    if (!inp) return ''; const v = inp[1]
    if (Array.isArray(v)) { if (v[0] === 12) return { b: 'var', v: v[1] }; if (v[0] === 13) { unknown.add('список'); return '' } if (v[0] === 9) return colors[String(v[1]).toLowerCase()] || v[1]; return v[1] }
    return v ? one(v) : ''
  }
  function one(bid) {
    const o = blocks[bid]; if (!o) return null
    if (Array.isArray(o)) return o[0] === 12 ? { b: 'var', v: o[1] } : null
    const k = BACK[o.opcode], m = MAP[k]
    if (!m || (m.fix && Object.entries(m.fix).some(([f, v]) => o.fields[f]?.[0] !== v)) || (k === 'call' && /%[sbn]/.test(o.mutation?.proccode || ''))) { unknown.add(o.opcode); return null }
    const r = { b: k }
    for (const [a, [kind, nm, z]] of Object.entries(m.args)) {
      const inp = o.inputs[nm]
      if (kind === 'stack') r[a] = chain(inp?.[1])
      else if (kind === 'bool') { const c = inp?.[1] ? one(inp[1]) : null; if (c) r[a] = c }
      else if (kind === 'F') { const f = o.fields[nm]?.[0]; if (typeof z === 'object') { const x = inv(z)[f]; if (!x) { unknown.add(o.opcode + ' ' + f); return null } r[a] = x } else r[a] = z === 'var' || z === 'msg' ? f : own[z].from[f] ?? f }
      else if (kind === 'msg') r[a] = Array.isArray(inp?.[1]) ? inp[1][1] : val(inp)
      else if (kind === 'num' || kind === 'ang') { const v = val(inp); r[a] = v && typeof v === 'object' ? v : num(v) }
      else if (kind === 'txt' || kind === 'col') r[a] = val(inp)
      else { const q = blocks[inp?.[1]]; if (q?.shadow) { const f = Object.values(q.fields)[0]?.[0]; r[a] = kind === 'note' ? num(f) : own[kind].from[f] ?? f } else r[a] = val(inp) }
    }
    return r
  }
  function chain(bid) { const l = []; while (bid) { const x = one(bid); if (x) l.push(x); bid = blocks[bid]?.next } return l }
  const res = []
  for (const [bid, o] of Object.entries(blocks).filter(([, o]) => !Array.isArray(o) && o.topLevel && !o.shadow).sort((a, c) => a[1].y - c[1].y)) {
    if (o.opcode === 'procedures_definition') { res.push({ b: 'def', do: chain(o.next) }); continue }
    const m = MAP[BACK[o.opcode]]
    if (m?.hat) { const x = one(bid); if (x) { x.do = chain(o.next); res.push(x) } }
    else if (BACK[o.opcode] || !/_when/.test(o.opcode)) { const l = chain(bid).filter((x) => MAP[x.b] && !/^(xpos|ypos|dirR|costumeN|bgN|sizeR|vol|answer|mouseX|mouseY|timer|tempoR)$/.test(x.b)); if (l.length) res.push({ b: '_', do: l }) } else unknown.add(o.opcode)
  }
  return res
}
