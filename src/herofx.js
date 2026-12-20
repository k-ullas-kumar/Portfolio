import gsap from 'gsap'
import { profile as P } from './config.js'

/* ═══════════ extra hero effects (all paused when the hero is off-screen) ═══════════ */

export const heroFxMarkup = () => `
  <canvas class="dots-hot" id="dotsHot" width="336" height="336" aria-hidden="true"></canvas><i class="dots-ring" id="dotsRing" aria-hidden="true"></i>
  <div class="hud-xy hud" aria-hidden="true"><span>X <b id="hx">0000</b></span><span>Y <b id="hy">0000</b></span><span>CLICK TO DEPLOY</span></div>
  <div class="vtick l" aria-hidden="true"><div>${`${P.name.join(' ')} ✕ ${P.role.toUpperCase()} ✕ ${P.location.toUpperCase()} ✕ `.repeat(4)}</div></div>
  <div class="vtick r" aria-hidden="true"><div>${'AVAILABLE FOR WORK ✕ CLOUD ✕ DEVOPS ✕ DEVSECOPS ✕ '.repeat(4)}</div></div>`

export function initHeroFx(smoke) {
  const scene = document.getElementById('scene')
  const fine = matchMedia('(pointer:fine)').matches
  let visible = true
  new IntersectionObserver((e) => {
    visible = e[0].isIntersecting
    scene.classList.toggle('fx-off', !visible)
  }).observe(scene)

  /* ── dot grid backdrop: one 28px image tile, painted once ── */
  const t = document.createElement('canvas')
  t.width = t.height = 28
  const tg = t.getContext('2d')
  tg.fillStyle = 'rgba(255,255,255,0.11)'
  tg.beginPath()
  tg.arc(14, 14, 1.1, 0, Math.PI * 2)
  tg.fill()
  scene.style.setProperty('--tile', `url(${t.toDataURL()})`)

  /* ── scanner lens: a red dot disc drawn ONCE, snapped to the grid so its dots sit on the faint
        ones, plus a smooth ring. Only transforms change → no repaints. ── */
  const hot = document.getElementById('dotsHot'),
    ring = document.getElementById('dotsRing')
  const HR = 168
  const lg = hot.getContext('2d')
  lg.fillStyle = '#ff2a2a'
  for (let j = 0; j <= 12; j++)
    for (let i = 0; i <= 12; i++) {
      const d = Math.hypot(i * 28 - HR, j * 28 - HR)
      if (d >= HR) continue
      const k = 1 - d / HR
      lg.globalAlpha = 0.2 + 0.8 * k
      lg.beginPath()
      lg.arc(i * 28, j * 28, 1.2 + 2.6 * k, 0, Math.PI * 2)
      lg.fill()
    }
  const m = { x: 0, y: 0, tx: 0, ty: 0 }
  let seen = false
  if (fine) {
    addEventListener('pointermove', (e) => {
      m.tx = e.clientX
      m.ty = e.clientY
      if (!seen) (seen = true), (m.x = m.tx), (m.y = m.ty), hot.classList.add('on'), ring.classList.add('on')
    })
    gsap.ticker.add(() => {
      if (!visible || !seen) return
      const dx = m.tx - m.x,
        dy = m.ty - m.y
      if (Math.abs(dx) + Math.abs(dy) < 0.1) return
      m.x += dx * 0.22
      m.y += dy * 0.22
      hot.style.transform = `translate3d(${Math.round(m.x / 28) * 28 - HR}px,${Math.round(m.y / 28) * 28 - HR}px,0)`
      ring.style.transform = `translate3d(${(m.x - 110).toFixed(1)}px,${(m.y - 110).toFixed(1)}px,0)`
    })
  }

  /* ── click → shockwave ring + smoke burst ── */
  scene.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button, input, .term, .pipe')) return
    const ring = document.createElement('i')
    ring.className = 'shock'
    const ring2 = document.createElement('i')
    ring2.className = 'shock dotted'
    ring2.style.left = e.clientX + 'px'
    ring2.style.top = e.clientY + 'px'
    document.body.appendChild(ring2)
    gsap.fromTo(ring2, { scale: 0.2, opacity: 1 }, { scale: 2.4, opacity: 0, duration: 1.3, ease: 'power2.out', onComplete: () => ring2.remove() })
    ring.style.left = e.clientX + 'px'
    ring.style.top = e.clientY + 'px'
    document.body.appendChild(ring)
    gsap.fromTo(ring, { scale: 0, opacity: 1 }, { scale: 1, opacity: 0, duration: 0.9, ease: 'expo.out', onComplete: () => ring.remove() })
    smoke.burst(0.9)
  })

  /* ── HUD cursor read-out ── */
  const hx = document.getElementById('hx'),
    hy = document.getElementById('hy')
  if (fine)
    addEventListener('pointermove', (e) => {
      if (!visible) return
      hx.textContent = String(e.clientX).padStart(4, '0')
      hy.textContent = String(e.clientY).padStart(4, '0')
    })

  /* ── magnetic nav / buttons ── */
  if (fine)
    document.querySelectorAll('.links a, .burger, .logo, .view').forEach((el) => {
      const qx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }),
        qy = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' })
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect()
        qx((e.clientX - (r.left + r.width / 2)) * 0.35)
        qy((e.clientY - (r.top + r.height / 2)) * 0.35)
      })
      el.addEventListener('pointerleave', () => (qx(0), qy(0)))
    })

  /* ── ULLAS auto-glitch every 4.5s; both name lines glitch when the cursor is near ── */
  const title = document.querySelector('.hero-title')
  const ullas = title?.querySelector('span i')
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (title && ullas && !reduceMotion) {
    const pulseUllas = () => {
      if (!visible || title.classList.contains('near') || scene.classList.contains('scrolled') || scene.classList.contains('name-mode')) return
      ullas.classList.remove('auto-glitch')
      void ullas.offsetWidth
      ullas.classList.add('auto-glitch')
    }
    ullas.addEventListener('animationend', () => ullas.classList.remove('auto-glitch'))
    setInterval(pulseUllas, 4500)

    if (fine) {
      addEventListener('pointermove', (e) => {
        if (!visible || scene.classList.contains('scrolled') || scene.classList.contains('name-mode')) {
          title.classList.remove('near')
          return
        }
        const r = title.getBoundingClientRect()
        const pad = 56
        const near = e.clientX >= r.left - pad && e.clientX <= r.right + pad && e.clientY >= r.top - pad && e.clientY <= r.bottom + pad
        title.classList.toggle('near', near)
      })
    }
  }

}
