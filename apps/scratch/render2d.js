// Сцена Scratch без WebGL (старая видеокарта, выключенное аппаратное ускорение): тот же отрисовщик редактора, но рисует на обычном 2D-холсте.
// Редактор не правим. Его RenderWebGL получает «пустой» gl, который только запоминает картинки костюмов, а методы рисования заменяем.
// Касания, границы, слои и клик по спрайту RenderWebGL и так считает на процессоре.
export const hasGL = () => { try { const o = { alpha: false, stencil: true, antialias: false }, c = document.createElement('canvas'); return !!(c.getContext('webgl', o) || c.getContext('webgl2', o)) } catch { return false } }
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, w), height: Math.max(1, h) })
const ctx2d = (c) => c.getContext('2d', { willReadFrequently: true })

// числа, которые редактор ищет в своих таблицах форматов; остальные константы ему безразличны
const K = { TEXTURE_2D: 3553, RGBA: 6408, UNSIGNED_BYTE: 5121, FLOAT: 5126, DEPTH_STENCIL: 34041, NEAREST: 9728, LINEAR: 9729, CLAMP_TO_EDGE: 33071, ARRAY_BUFFER: 34962, FRAMEBUFFER: 36160 }
// редактор проверяет instanceof; в браузере совсем без WebGL этих классов может не быть
const make = (cls) => Object.create((window[cls] ||= class {}).prototype)
function fakeGL(cv) {
  let cur = null, n = 1
  const own = {
    ...K, canvas: cv, getExtension: () => null, getParameter: () => 4096, getBufferParameter: () => 48, createTexture: () => make('WebGLTexture'), createRenderbuffer: () => make('WebGLRenderbuffer'),
    bindTexture: (_, t) => { cur = t },
    texImage2D: (...a) => {
      const s = a.at(-1); if (!cur || !s || !(s.width || s.videoWidth)) return
      cur.cv = canvas(s.videoWidth || s.width, s.videoHeight || s.height)
      if (s instanceof ImageData) ctx2d(cur.cv).putImageData(s, 0, 0); else ctx2d(cur.cv).drawImage(s, 0, 0)
    },
  }
  return new Proxy(own, { get: (t, k) => (k in t || typeof k !== 'string' ? t[k] : (t[k] = /^[A-Z][A-Z0-9_]*$/.test(k) ? n++ : () => ({}))) })
}

const GHOST = 1 << 6 // ShaderManager.EFFECT_INFO.ghost.mask
/** Рисует спрайты в g: левый верхний угол холста — точка сцены (left, top), S — пикселей холста на шаг сцены */
function paint(r, g, ids, left, top, S, { hidden = false, ghost = true } = {}) {
  for (const id of ids) {
    const d = r._allDrawables[id]; if (!d || !d.skin || (!hidden && !d.getVisible())) continue
    const scale = d.scale.map((x) => x * S), tex = d.skin.getTexture(scale), u = d.getUniforms(), m = u.u_modelMatrix
    if (!tex || !tex.cv) continue
    g.globalAlpha = ghost && d.enabledEffects & GHOST ? Math.max(0, Math.min(1, u.u_ghost)) : 1
    if (d.enabledEffects & ~GHOST) { effects(d, g, left, top, S); continue }
    g.imageSmoothingEnabled = !d.skin.useNearest(scale, d)
    g.setTransform(-m[0] * S, m[1] * S, m[4] * S, -m[5] * S, ((m[0] - m[4]) / 2 + m[12] - left) * S, (top - (m[1] - m[5]) / 2 - m[13]) * S)
    g.drawImage(tex.cv, 0, 0, 1, 1)
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1
}
/** Цвет, яркость, рыбий глаз и т. п.: по точкам, той же функцией, которой редактор проверяет «касается цвета» */
function effects(d, g, left, top, S) {
  d.updateCPURenderAttributes()
  const b = d.getAABB(), k = Math.min(S, 1), x0 = Math.max(Math.floor(b.left), left), x1 = Math.min(Math.ceil(b.right), left + g.canvas.width / S), y1 = Math.min(Math.ceil(b.top), top), y0 = Math.max(Math.floor(b.bottom), top - g.canvas.height / S)
  const w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * k); if (w < 1 || h < 1) return
  const c = canvas(w, h), q = ctx2d(c), im = q.createImageData(w, h), a = im.data, px = new Uint8ClampedArray(4), v = [0, 0, 0], sample = d.constructor.sampleColor4b
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    v[0] = x0 + (x + 0.5) / k; v[1] = y1 - (y + 0.5) / k; sample(v, d, px, ~GHOST)
    if (px[3]) { const f = 255 / px[3]; a[i] = px[0] * f; a[i + 1] = px[1] * f; a[i + 2] = px[2] * f; a[i + 3] = px[3] }
  }
  q.putImageData(im, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true
  g.drawImage(c, (x0 - left) * S, (top - y1) * S, (x1 - x0) * S, (y1 - y0) * S)
}

function pen(r, skin) {
  let c, g
  skin._setCanvasSize = function ([w, h]) { c = canvas(w, h); g = ctx2d(c); g.lineCap = 'round'; this._size = [w, h]; this._rotationCenter[0] = w / 2; this._rotationCenter[1] = h / 2; this._texture = { cv: c }; this._silhouetteDirty = true }
  skin.clear = function () { g.clearRect(0, 0, c.width, c.height); this._silhouetteDirty = true }
  skin._drawLineOnBuffer = function (p, x0, y0, x1, y1) {
    const [R, G, B, A] = p.color4f || [0, 0, 1, 1], w = p.diameter || 1, X = c.width / 2, Y = c.height / 2
    g.fillStyle = g.strokeStyle = `rgba(${R * 255},${G * 255},${B * 255},${A})`; g.lineWidth = w; g.beginPath()
    if (x0 === x1 && y0 === y1) { g.arc(X + x0, Y - y0, w / 2, 0, 7); g.fill() } else { g.moveTo(X + x0, Y - y0); g.lineTo(X + x1, Y - y1); g.stroke() }
    this._silhouetteDirty = true
  }
  skin.updateSilhouette = function () { if (this._silhouetteDirty) { this._silhouette.update(g.getImageData(0, 0, c.width, c.height)); this._silhouetteDirty = false } }
  skin.stamp = function (id) { paint(r, g, [id], -c.width / 2, c.height / 2, 1, { hidden: true }); this._silhouetteDirty = true }
  skin._setCanvasSize(r.getNativeSize())
}

function patch(r) {
  const cv = r.canvas, g = cv.getContext('2d'), makePen = r.createPenSkin
  r.setUseGpuMode('ForceCPU')
  r._shaderManager.getShader = () => ({})
  r.draw = function () {
    const [w, h] = this._nativeSize; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1
    g.fillStyle = `rgb(${this._backgroundColor3b.join()})`; g.fillRect(0, 0, cv.width, cv.height)
    paint(this, g, this._drawList, -w / 2, h / 2, cv.width / w)
    if (this._snapshotCallbacks.length) { const s = cv.toDataURL(); this._snapshotCallbacks.splice(0).forEach((f) => f(s)) }
  }
  r.createPenSkin = function () { const id = makePen.call(this); pen(this, this._allSkins[id]); return id }
  r.penStamp = function (penId, id) { if (this._allDrawables[id] && this._touchingBounds(id)) this._allSkins[penId].stamp(id) }
  // картинка спрайта, пока его тащат мышью
  r.extractDrawableScreenSpace = function (id) {
    const d = this._allDrawables[id]; if (!d) throw new Error('no drawable ' + id)
    const [W, H] = this._nativeSize, S = cv.width / W, b = d.getFastBounds(), x = Math.floor((b.left + W / 2) * S), y = Math.floor((H / 2 - b.top) * S)
    const w = Math.min(2048, Math.max(1, Math.ceil((b.right + W / 2) * S) - x)), h = Math.min(2048, Math.max(1, Math.ceil((H / 2 - b.bottom) * S) - y)), q = ctx2d(canvas(w, h)), k = cv.getBoundingClientRect().width / cv.width
    paint(this, q, [id], x / S - W / 2, H / 2 - y / S, S, { hidden: true, ghost: false })
    return { imageData: q.getImageData(0, 0, w, h), x: x * k, y: y * k, width: w * k, height: h * k }
  }
  // пипетка
  r.extractColor = function (x, y, rad) {
    const [W, H] = this._nativeSize, sx = Math.round(W * (x / cv.clientWidth - 0.5)), sy = Math.round(-H * (y / cv.clientHeight - 0.5)), n = rad * 2, q = ctx2d(canvas(n, n))
    q.fillStyle = `rgb(${this._backgroundColor3b.join()})`; q.fillRect(0, 0, n, n); paint(this, q, this._drawList, sx - rad, sy + rad, 1)
    const data = new Uint8Array(q.getImageData(0, 0, n, n).data.buffer), i = 4 * (rad * n + rad)
    return { data, width: n, height: n, color: { r: data[i], g: data[i + 1], b: data[i + 2], a: data[i + 3] } }
  }
}

/** Вызвать до первого показа редактора. Возвращает функцию, которая вернёт браузеру обычный getContext. */
export function use2d(vm) {
  const P = HTMLCanvasElement.prototype, get = P.getContext, attach = vm.attachRenderer
  P.getContext = function (type, ...a) { return /webgl/.test(type) ? fakeGL(this) : get.call(this, type, ...a) }
  vm.attachRenderer = function (r) { patch(r); return attach.call(this, r) }
  return () => { P.getContext = get }
}
