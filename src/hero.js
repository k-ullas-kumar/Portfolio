import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const BASE = import.meta.env.BASE_URL

/**
 * Frame sequence with a BOUNDED decode cache.
 * All frames are downloaded as tiny encoded blobs (~16 MB total), but only the ~40 frames around the
 * current scroll position are decoded into memory. (Keeping 600 decoded 832px bitmaps = ~1.6 GB → stutter.)
 */
function makeSeq(count, urlOf, win) {
  const blobs = new Array(count).fill(null)
  const bmp = new Array(count).fill(null)
  const pending = new Set()
  let center = 0,
    lastEvict = -99
  let onDecoded = () => {}

  const want = (i) => {
    if (i < 0 || i >= count || bmp[i] || pending.has(i) || !blobs[i] || pending.size >= 3) return
    pending.add(i)
    createImageBitmap(blobs[i])
      .then((b) => {
        pending.delete(i)
        if (Math.abs(i - center) > win) b.close()
        else {
          bmp[i] = b
          onDecoded(i)
        }
        for (let d = 0; d <= 8 && pending.size < 3; d++) {
          want(center + d)
          want(center - d)
        }
      })
      .catch(() => pending.delete(i))
  }
  const fetchBlob = async (i) => {
    try {
      blobs[i] = await (await fetch(urlOf(i))).blob()
      if (Math.abs(i - center) <= win) want(i)
    } catch {}
  }
  return {
    blobs,
    set onDecoded(fn) { onDecoded = fn },
    fetchBlob,
    want,
    setCenter(i, dir) {
      center = i
      const ahead = 36
      for (let d = -12; d <= ahead; d++) want(i + (dir < 0 ? -d : d))
      if (Math.abs(i - lastEvict) > 8) {
        lastEvict = i
        for (let k = 0; k < count; k++) if (bmp[k] && Math.abs(k - i) > win) (bmp[k].close(), (bmp[k] = null))
      }
    },
    /** exact frame if decoded, otherwise the closest decoded one so a fast scroll never blanks him */
    get(i) {
      if (bmp[i]) return [bmp[i], i]
      for (let d = 1; d <= win; d++) {
        if (bmp[i - d]) return [bmp[i - d], i - d]
        if (bmp[i + d]) return [bmp[i + d], i + d]
      }
      let best = -1
      for (let k = 0; k < count; k++) {
        if (!bmp[k]) continue
        if (best < 0 || Math.abs(k - i) < Math.abs(best - i)) best = k
      }
      return best < 0 ? [null, -1] : [bmp[best], best]
    }
  }
}

/**
 * HERO — one continuous, scroll-scrubbed animation.
 *   p_###.webp = you, cut out (transparent), 36 fps (the 12 fps clip + optical-flow in-betweens)
 *   b_###.jpg  = studio backdrop shown inside the red ring ("portal")
 * Scrolling moves one number `f` (frame index). ONE frame is drawn per position — never a cross-fade,
 * which is what caused the "double / ghost" look. The red slab, ring, name and smoke share the same clock.
 */
export async function initHero(smoke, hooks = {}) {
  const meta = await (await fetch(BASE + 'seq/meta.json')).json()
  const N = meta.count
  const STEP = meta.step || 1

  const personCv = document.getElementById('personCv')
  const warCv = document.getElementById('warriorCv')
  const pctx = personCv.getContext('2d', { alpha: true })
  const wctx = warCv.getContext('2d')
  const probe = document.createElement('canvas')
  probe.width = probe.height = 96
  const xctx = probe.getContext('2d', { willReadFrequently: true })

  const num = (i) => String(i).padStart(3, '0')
  const P = makeSeq(N, (i) => `${BASE}seq/p_${num(i)}.webp`, 72)

  const state = { f: 0 }
  const rad = { v: 0 }
  let lastI = -1,
    drawn = -1,
    lastF = 0,
    shownF = 0,
    litePaint = false

  const sizeCanvases = () => {
    const css = personCv.clientWidth || 600
    const px = Math.min(Math.round(css * Math.min(window.devicePixelRatio || 1, 1.5)), meta.size)
    personCv.width = personCv.height = warCv.width = warCv.height = px
    lastI = -1
    render(true)
  }

  /* Paint one frame with cinematic lighting baked onto the cutout itself.
     source-atop means light only lands on him (never the transparent bg),
     so the key light can travel as you scroll — matte suit, glossy highlights. */
  function paint(ctx, img, w, h, progress, lite) {
    ctx.clearRect(0, 0, w, h)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = lite ? 'low' : 'medium'

    // the frame itself, full-bleed at native resolution (sharpest possible)
    ctx.drawImage(img, 0, 0, w, h)
    if (lite) return

    ctx.save()
    ctx.globalCompositeOperation = 'source-atop'
    // strong red light raking in from the right (like the reference portrait)
    const side = ctx.createLinearGradient(0, 0, w, 0)
    side.addColorStop(0, 'rgba(120,10,16,0.08)')
    side.addColorStop(0.42, 'rgba(0,0,0,0)')
    side.addColorStop(0.76, 'rgba(255,70,55,0.16)')
    side.addColorStop(1, 'rgba(255,150,100,0.28)')
    ctx.globalAlpha = 0.7
    ctx.fillStyle = side
    ctx.fillRect(0, 0, w, h)
    // warm key light travelling with scroll
    const lx = w * (0.3 + progress * 0.4)
    const ly = h * (0.06 + Math.sin(progress * Math.PI) * 0.12)
    const key = ctx.createRadialGradient(lx, ly, w * 0.02, lx, ly, w * 0.72)
    key.addColorStop(0, 'rgba(255,246,236,0.62)')
    key.addColorStop(0.25, 'rgba(255,150,140,0.12)')
    key.addColorStop(0.6, 'rgba(255,80,80,0.03)')
    key.addColorStop(1, 'rgba(40,0,6,0.10)')
    ctx.globalAlpha = 0.42
    ctx.fillStyle = key
    ctx.fillRect(0, 0, w, h)
    // glassy diagonal sheen sliding across him
    const sx = w * (progress * 1.4 - 0.35)
    const sheen = ctx.createLinearGradient(sx, 0, sx + w * 0.55, h)
    sheen.addColorStop(0, 'rgba(255,255,255,0)')
    sheen.addColorStop(0.45, 'rgba(255,255,255,0.16)')
    sheen.addColorStop(0.52, 'rgba(255,120,120,0.10)')
    sheen.addColorStop(0.6, 'rgba(255,255,255,0.04)')
    sheen.addColorStop(1, 'rgba(0,0,0,0.14)')
    ctx.globalAlpha = 0.55
    ctx.fillStyle = sheen
    ctx.fillRect(0, 0, w, h)
    // depth: face/shoulders up, base down
    const depth = ctx.createLinearGradient(0, 0, 0, h)
    depth.addColorStop(0, 'rgba(255,255,255,0.12)')
    depth.addColorStop(0.45, 'rgba(0,0,0,0)')
    depth.addColorStop(1, 'rgba(40,0,4,0.08)')
    ctx.globalAlpha = 0.55
    ctx.fillStyle = depth
    ctx.fillRect(0, 0, w, h)
    ctx.restore()
  }

  /* ───────── render exactly one frame ───────── */
  function render(force) {
    const i = Math.min(Math.max(Math.round(shownF), 0), N - 1)
    const lite = Math.abs(state.f - shownF) > 8
    const changed = force || i !== lastI
    if (!changed && rad.v <= 1 && !(litePaint && !lite)) return
    const dir = shownF - lastF
    lastF = shownF
    const progress = N > 1 ? shownF / (N - 1) : 0
    if (changed || (litePaint && !lite)) {
      lastI = i
      P.setCenter(i, dir)
      const [img, at] = P.get(i)
      drawn = at
      if (img) {
        paint(pctx, img, personCv.width, personCv.height, progress, lite)
        litePaint = lite
      }
      scene.style.setProperty('--hero-p', progress.toFixed(4))
    }
    if (rad.v > 1) {
      const [img] = P.get(lastI)
      if (img) paint(wctx, img, warCv.width, warCv.height, progress, lite)
    }
  }
  // a frame we were waiting for just finished decoding → repaint if it is the one on screen
  P.onDecoded = (i) => i === lastI && drawn !== i && render(true)

  /* ───────── loading: ascending (matches scroll direction), 6 parallel downloads ───────── */
  const queueP = [...Array(N).keys()]
  const firstBatch = Promise.all(queueP.splice(0, 18).map(P.fetchBlob))
  const worker = async () => {
    while (queueP.length) await P.fetchBlob(queueP.shift())
  }
  for (let k = 0; k < 8; k++) worker()

  /* ───────── scroll timeline (everything on one clock) ───────── */
  const q = gsap.utils.selector('#scene')
  const scene = document.getElementById('scene')
  gsap.set(q('.bgname .ch'), { yPercent: 118 })

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '#scene',
      start: 'top top',
      end: '+=260%',
      pin: true,
      scrub: true,
      anticipatePin: 0,
      onUpdate: (self) => {
        // fades are CSS classes, not tweens: two animations (intro + scroll) fighting
        // over the same opacity could leave panels invisible after scrolling back up
        scene.classList.toggle('scrolled', self.progress > 0.01)
        scene.classList.toggle('name-mode', self.progress > 0.64)
        smoke.setScroll(self.progress)
        hooks.onProgress && hooks.onProgress(self.progress)
      }
    }
  })

  tl.to(state, { f: N - 1, duration: 0.9, onUpdate: () => P.setCenter(Math.round(state.f), state.f - shownF) }, 0.03)
  let heroOn = true
  new IntersectionObserver((e) => (heroOn = e[0].isIntersecting), { rootMargin: '80px' }).observe(scene)
  const follow = () => {
    if (heroOn) {
      const gap = state.f - shownF
      if (Math.abs(gap) > 0.01) {
        shownF += gap * (Math.abs(gap) > 24 ? 0.55 : 0.42)
        render()
      } else if (shownF !== state.f) {
        shownF = state.f
        render()
      }
    }
    requestAnimationFrame(follow)
  }
  requestAnimationFrame(follow)

  tl.to(q('.slab'), { xPercent: -24, rotation: -2, duration: 0.24, ease: 'power2.inOut' }, 0.3)
    .to(q('.slab'), { xPercent: 24, rotation: 2, duration: 0.26, ease: 'power2.inOut' }, 0.54)
    .to(q('.slab'), { xPercent: 0, rotation: 0, scaleX: 1.12, duration: 0.2, ease: 'power3.out' }, 0.8)
    .to(q('.ring'), { scale: 1.06, duration: 0.95 }, 0)
    .to(q('.rig'), { scale: 0.97, duration: 0.95 }, 0)
    // clear every distraction before the name appears
    .fromTo(q('.slab-frame'), { xPercent: 0, rotation: 0 }, { xPercent: 30, rotation: 6, duration: 0.5, ease: 'power2.inOut', immediateRender: false }, 0.3)
    .to(q('.bgname .ch'), { yPercent: 0, duration: 0.14, ease: 'power4.out', stagger: 0.012 }, 0.73)
    .add(() => smoke.burst(1.1), 0.78)
    .to({}, { duration: 0.07 }, 0.93)

  gsap.to(q('.slab'), { y: -9, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 }) // idle float
  firstBatch.then(() => render(true))
  window.addEventListener('resize', sizeCanvases)
  sizeCanvases()

  /* ───────── hover → warrior reveal (only when the cursor is ON him) ───────── */
  const actor = document.getElementById('actor')
  let on = false
  const setR = () => warCv.style.setProperty('--r', rad.v + 'px')
  const enter = () => {
    on = true
    warCv.style.display = 'block'
    warCv.classList.remove('glitch')
    void warCv.offsetWidth
    warCv.classList.add('glitch')
    document.body.classList.add('cur-warrior')
    smoke.burst(1)
    gsap.to(rad, { v: personCv.clientWidth * 0.3, duration: 0.7, ease: 'expo.out', overwrite: true, onUpdate: () => (setR(), render()) })
  }
  const leave = () => {
    if (!on) return
    on = false
    document.body.classList.remove('cur-warrior')
    gsap.to(rad, { v: 0, duration: 0.5, ease: 'power3.in', overwrite: true, onUpdate: setR, onComplete: () => !on && (warCv.style.display = 'none') })
  }
  let lastScrollAt = 0
  addEventListener('scroll', () => (lastScrollAt = performance.now()), { passive: true })
  actor.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || performance.now() - lastScrollAt < 140) return
    const r = personCv.getBoundingClientRect()
    const x = e.clientX - r.left,
      y = e.clientY - r.top
    let hit = false
    if (x >= 0 && y >= 0 && x < r.width && y < r.height) {
      const [img] = P.get(lastI)
      xctx.clearRect(0, 0, 96, 96)
      if (img) xctx.drawImage(img, 0, 0, 96, 96)
    }
    if (x >= 0 && y >= 0 && x < r.width && y < r.height) {
      hit = xctx.getImageData(Math.floor((x / r.width) * 96), Math.floor((y / r.height) * 96), 1, 1).data[3] > 40
    }
    if (!hit) return leave()
    if (!on) enter()
    warCv.style.setProperty('--mx', x + 'px')
    warCv.style.setProperty('--my', y + 'px')
  })
  actor.addEventListener('pointerleave', leave)

  initParallax()
  return { tl } // wrapped: a bare GSAP timeline is "thenable" and would hang an await
}

/* mouse parallax — stage tilts, name + ring drift the opposite way (depth) */
function initParallax() {
  if (!matchMedia('(pointer:fine)').matches) return
  gsap.set('.rig', { transformPerspective: 1000 }) // portal + person share one rig so they stay registered
  const rY = gsap.quickTo('.rig', 'rotationY', { duration: 0.9, ease: 'power3' })
  const rX = gsap.quickTo('.rig', 'rotationX', { duration: 0.9, ease: 'power3' })
  const aX = gsap.quickTo('.rig', 'x', { duration: 0.9, ease: 'power3' })
  const nX = gsap.quickTo('.bgname', 'x', { duration: 1.2, ease: 'power3' })
  const nY = gsap.quickTo('.bgname', 'y', { duration: 1.2, ease: 'power3' })
  const sX = gsap.quickTo('.slab', 'x', { duration: 1.3, ease: 'power3' })
  const fX = gsap.quickTo('.slab-frame', 'x', { duration: 1.6, ease: 'power3' })
  const fY = gsap.quickTo('.slab-frame', 'y', { duration: 1.6, ease: 'power3' })
  const tY = gsap.quickTo('.term', 'y', { duration: 1.1, ease: 'power3' })
  const pY = gsap.quickTo('.pipe', 'y', { duration: 1.1, ease: 'power3' })
  let lastScrollAt = 0
  addEventListener('scroll', () => (lastScrollAt = performance.now()), { passive: true })
  window.addEventListener('pointermove', (e) => {
    if (performance.now() - lastScrollAt < 140) return
    const nx = e.clientX / innerWidth - 0.5,
      ny = e.clientY / innerHeight - 0.5
    rY(nx * 8)
    rX(-ny * 4)
    aX(nx * -10)
    nX(nx * 34)
    nY(ny * 16)
    sX(nx * -34)
    fX(nx * 46)
    fY(ny * 30)
    tY(ny * -14)
    pY(ny * -14)
  })
}
