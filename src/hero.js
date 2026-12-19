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
    if (i < 0 || i >= count || bmp[i] || pending.has(i) || !blobs[i]) return
    pending.add(i)
    createImageBitmap(blobs[i])
      .then((b) => {
        pending.delete(i)
        if (Math.abs(i - center) > win) return b.close()
        bmp[i] = b
        onDecoded(i)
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
      for (let d = -8; d <= 20; d++) want(i + (dir < 0 ? -d : d))
      if (Math.abs(i - lastEvict) > 10) {
        lastEvict = i
        for (let k = 0; k < count; k++) if (bmp[k] && Math.abs(k - i) > win) (bmp[k].close(), (bmp[k] = null))
      }
    },
    /** exact frame if decoded, otherwise the closest decoded one */
    get(i) {
      if (bmp[i]) return [bmp[i], i]
      for (let d = 1; d <= win; d++) {
        if (bmp[i - d]) return [bmp[i - d], i - d]
        if (bmp[i + d]) return [bmp[i + d], i + d]
      }
      return [null, -1]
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
  const pctx = personCv.getContext('2d')
  const wctx = warCv.getContext('2d')
  const probe = document.createElement('canvas')
  probe.width = probe.height = 96
  const xctx = probe.getContext('2d', { willReadFrequently: true })

  const num = (i) => String(i).padStart(3, '0')
  const P = makeSeq(N, (i) => `${BASE}seq/p_${num(i)}.webp`, 30)

  const state = { f: 0 }
  const rad = { v: 0 }
  let lastI = -1,
    drawn = -1,
    lastF = 0

  const sizeCanvases = () => {
    const css = personCv.clientWidth || 600
    const px = Math.min(Math.round(css * Math.min(window.devicePixelRatio || 1, 2)), meta.size)
    personCv.width = personCv.height = warCv.width = warCv.height = px
    lastI = -1
    render(true)
  }

  /* ───────── render exactly one frame ───────── */
  function render(force) {
    const i = Math.min(Math.max(Math.round(state.f), 0), N - 1)
    const changed = force || i !== lastI
    if (!changed && rad.v <= 1) return
    const dir = state.f - lastF
    lastF = state.f
    if (changed) {
      lastI = i
      P.setCenter(i, dir)
      const [img, at] = P.get(i)
      drawn = at
      pctx.clearRect(0, 0, personCv.width, personCv.height)
      if (img) pctx.drawImage(img, 0, 0, personCv.width, personCv.height)
    }
    if (rad.v > 1) {
      wctx.clearRect(0, 0, warCv.width, warCv.height)
      const [img] = P.get(lastI)
      if (img) wctx.drawImage(img, 0, 0, warCv.width, warCv.height)
    }
  }
  // a frame we were waiting for just finished decoding → repaint if it is the one on screen
  P.onDecoded = (i) => i === lastI && drawn !== i && render(true)

  /* ───────── loading: ascending (matches scroll direction), 6 parallel downloads ───────── */
  const queueP = [...Array(N).keys()]
  const firstBatch = Promise.all(queueP.splice(0, 10).map(P.fetchBlob))
  const worker = async () => {
    while (queueP.length) await P.fetchBlob(queueP.shift())
  }
  for (let k = 0; k < 6; k++) worker()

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
      anticipatePin: 1,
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

  tl.to(state, { f: N - 1, duration: 0.9, onUpdate: render }, 0.03)

  tl.to(q('.slab'), { xPercent: -46, rotation: -5, scaleY: 0.9, duration: 0.24, ease: 'power2.inOut' }, 0.3)
    .to(q('.slab'), { xPercent: 46, rotation: 4, scaleY: 1.04, duration: 0.26, ease: 'power2.inOut' }, 0.54)
    .to(q('.slab'), { xPercent: 0, rotation: 0, scaleY: 1.1, scaleX: 1.15, duration: 0.2, ease: 'power3.out' }, 0.8)
    .to(q('.ring'), { scale: 1.1, duration: 0.95 }, 0)
    .to(q('.rig'), { scale: 1.05, duration: 0.95 }, 0)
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
  actor.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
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
  window.addEventListener('pointermove', (e) => {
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
