import gsap from 'gsap'

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`

// Cheap on purpose: 4 octaves, 3 fbm calls (was 5 octaves x 5 calls), rendered tiny and upscaled.
const FRAG = `
precision mediump float;
uniform vec2  uRes;
uniform float uTime;
uniform vec2  uMouse;
uniform float uBurst;
uniform float uScroll;
uniform float uDim;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0., a = .5;
  for(int i=0;i<4;i++){ v += a*noise(p); p = p*2.02 + vec2(1.7,9.2); a *= .5; }
  return v;
}
void main(){
  vec2 p = (gl_FragCoord.xy - .5*uRes) / uRes.y;
  float t = uTime * .11;
  vec2 q = vec2(fbm(p*1.8 + vec2(0., t)), fbm(p*1.8 + vec2(5.2,1.3) - t));
  float f = fbm(p*1.5 + 2.6*q + vec2(0., uScroll*1.5));

  vec2 m = (uMouse - .5*uRes) / uRes.y;
  float md = smoothstep(.6, 0., length(p - m));

  float smoke = smoothstep(.22, .95, f) * (.3 + .7*f);
  float vig = smoothstep(1.35, .15, length(p));
  float inten = smoke * (.5 + 1.0*md + uBurst*1.6) * (.4 + .6*vig) * uDim;

  vec3 deep = vec3(.14, .0, .0), red = vec3(.8, .0, .0), hot = vec3(1., .16, .1);
  vec3 col = mix(deep, red, smoothstep(.1, .72, f));
  col = mix(col, hot, smoothstep(.72, 1., f) * (.25 + uBurst));
  gl_FragColor = vec4(col * inten, 1.);
}`

export function createSmoke(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
  const api = { burst() {}, setScroll() {}, setDim() {}, arm() {} }
  const fallback = () => {
    canvas.style.background = 'radial-gradient(60% 60% at 50% 55%, #3a0008, #050505 70%)'
  }
  if (!gl) {
    fallback()
    return api
  }

  const sh = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const U = {}
  ;['uRes', 'uTime', 'uMouse', 'uBurst', 'uScroll', 'uDim'].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)))

  // Quality levels. The smoke measures the page's own frame rate and steps DOWN by itself
  // on slower computers, so it can never be the reason scrolling feels laggy.
  const small = window.innerWidth < 800
  const LEVELS = [
    { scale: small ? 0.16 : 0.26, minDt: 1000 / 30 },
    { scale: small ? 0.11 : 0.16, minDt: 1000 / 20 },
    { scale: 0, minDt: 0 } // off → static gradient
  ]
  let level = 0
  const resize = () => {
    const sc = LEVELS[Math.min(level, 1)].scale
    canvas.width = Math.max(2, Math.floor(window.innerWidth * sc))
    canvas.height = Math.max(2, Math.floor(window.innerHeight * sc))
    gl.viewport(0, 0, canvas.width, canvas.height)
  }
  resize()
  window.addEventListener('resize', resize)

  const s = { burst: 0, scroll: 0, dim: 1, mx: canvas.width / 2, my: canvas.height / 2, tx: canvas.width / 2, ty: canvas.height / 2 }
  window.addEventListener('pointermove', (e) => {
    s.tx = (e.clientX / window.innerWidth) * canvas.width
    s.ty = (1 - e.clientY / window.innerHeight) * canvas.height
  })

  let armed = false // adaptation starts only after the intro + frame loading are over
  let raf,
    running = true,
    lastDraw = 0,
    lastTick = performance.now(),
    slow = 0,
    fast = 0
  const t0 = performance.now()

  const frame = (now) => {
    if (!running) return
    raf = requestAnimationFrame(frame)

    // watch the real page frame time (not our own) and degrade gracefully
    const dt = now - lastTick
    lastTick = now
    if (armed) {
      if (dt > 38) slow++
      else slow = Math.max(0, slow - 1)
      if (dt < 20) fast++
      else fast = 0
      if (slow > (level === 0 ? 45 : 90) && level < 2) {
        level++
        slow = 0
        if (level === 2) {
          cancelAnimationFrame(raf)
          running = false
          fallback()
          return
        }
        resize()
      }
    }

    if (now - lastDraw < LEVELS[level].minDt) return
    lastDraw = now
    s.mx += (s.tx - s.mx) * 0.08
    s.my += (s.ty - s.my) * 0.08
    gl.uniform2f(U.uRes, canvas.width, canvas.height)
    gl.uniform1f(U.uTime, (now - t0) / 1000)
    gl.uniform2f(U.uMouse, s.mx, s.my)
    gl.uniform1f(U.uBurst, s.burst)
    gl.uniform1f(U.uScroll, s.scroll)
    gl.uniform1f(U.uDim, s.dim)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  raf = requestAnimationFrame(frame)
  document.addEventListener('visibilitychange', () => {
    if (level >= 2) return
    running = !document.hidden
    if (running) {
      lastTick = performance.now()
      raf = requestAnimationFrame(frame)
    } else cancelAnimationFrame(raf)
  })

  api.burst = (amt = 1) => gsap.fromTo(s, { burst: amt }, { burst: 0, duration: 1.8, ease: 'power2.out', overwrite: true })
  api.arm = () => {
    armed = true
    slow = 0
    lastTick = performance.now()
  }
  api.setScroll = (v) => (s.scroll = v)
  api.setDim = (v) => gsap.to(s, { dim: v, duration: 0.6, overwrite: 'auto' })
  return api
}
