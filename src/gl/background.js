import { VERT, FRAG } from './shaders.js'

// 星云背景渲染器：负责 WebGL 绘制与主题参数的缓动过渡
const TRANSITION_MS = 2200

const PARAM_KEYS = ['flow', 'turb', 'stars', 'veil', 'seed']
const COLOR_KEYS = ['colorA', 'colorB', 'colorC', 'star']

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function lerp(a, b, t) { return a + (b - a) * t }

function clone(theme) {
  const out = {}
  for (const k of COLOR_KEYS) out[k] = [...theme[k]]
  for (const k of PARAM_KEYS) out[k] = theme[k] ?? 0
  return out
}

export function createBackground(canvas) {
  const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  })

  // ---- 降级：CSS 渐变背景 ----
  if (!gl) {
    document.body.classList.add('no-webgl')
    return {
      setTheme(theme) {
        const s = document.documentElement.style
        const hex = (c) => `rgb(${c.map((v) => Math.round(v * 255)).join(',')})`
        s.setProperty('--fallback-a', hex(theme.colorA))
        s.setProperty('--fallback-b', hex(theme.colorB) + '88')
        s.setProperty('--fallback-c', hex(theme.colorC) + '44')
      },
      surge() {},
    }
  }

  // ---- 编译着色器 ----
  function compile(type, src) {
    const sh = gl.createShader(type)
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sh))
    }
    return sh
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  gl.useProgram(prog)

  // 全屏三角形
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const aPos = gl.getAttribLocation(prog, 'aPos')
  gl.enableVertexAttribArray(aPos)
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

  const U = {}
  for (const name of ['uRes', 'uTime', 'uColorA', 'uColorB', 'uColorC', 'uStarColor', 'uFlow', 'uTurb', 'uStars', 'uVeil', 'uSeed']) {
    U[name] = gl.getUniformLocation(prog, name)
  }

  // ---- 状态 ----
  let current = null // 当前插值后的参数
  let from = null
  let to = null
  let transStart = 0
  let surgeUntil = 0 // 入场时的星云涌动加速
  const t0 = performance.now()

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const w = Math.round(canvas.clientWidth * dpr)
    const h = Math.round(canvas.clientHeight * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
  }
  window.addEventListener('resize', resize)
  resize()

  function draw(now) {
    if (!current) return
    resize()

    // 主题过渡插值
    let p = current
    if (to) {
      const k = easeInOutCubic(Math.min(1, (now - transStart) / TRANSITION_MS))
      p = {}
      for (const key of COLOR_KEYS) p[key] = from[key].map((v, i) => lerp(v, to[key][i], k))
      for (const key of PARAM_KEYS) p[key] = lerp(from[key], to[key], k)
      current = p
      if (k >= 1) { current = clone(to); to = null }
    }

    let time = motionOK ? (now - t0) / 1000 : 0
    let flow = p.flow
    if (motionOK && now < surgeUntil) {
      const s = (surgeUntil - now) / 1600
      flow += s * s * 5.0
    }

    gl.uniform2f(U.uRes, canvas.width, canvas.height)
    gl.uniform1f(U.uTime, time)
    gl.uniform3fv(U.uColorA, p.colorA)
    gl.uniform3fv(U.uColorB, p.colorB)
    gl.uniform3fv(U.uColorC, p.colorC)
    gl.uniform3fv(U.uStarColor, p.star)
    gl.uniform1f(U.uFlow, flow)
    gl.uniform1f(U.uTurb, p.turb)
    gl.uniform1f(U.uStars, p.stars)
    gl.uniform1f(U.uVeil, p.veil)
    gl.uniform1f(U.uSeed, p.seed)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  function loop(now) {
    if (!document.hidden) {
      // 减少动态偏好时：仅在主题过渡期间重绘
      if (motionOK || to) draw(now)
    }
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)

  return {
    setTheme(theme, immediate = false) {
      if (!current || immediate) {
        current = clone(theme)
        from = null
        to = null
        draw(performance.now())
      } else {
        from = clone(current)
        to = clone(theme)
        transStart = performance.now()
      }
    },
    // 入场时星云短暂加速涌动
    surge() {
      surgeUntil = performance.now() + 1600
    },
  }
}
