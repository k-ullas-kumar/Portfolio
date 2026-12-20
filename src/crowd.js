import gsap from 'gsap'
import { IMG } from './util.js'

const SOCIAL_ICON = {
  GITHUB: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/></svg>',
  LINKEDIN: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.3zM5.3 7.4a2.1 2.1 0 1 1 0-4.1 2.1 2.1 0 0 1 0 4.1zM7.1 20.5H3.6V9h3.5v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.5C0 23.2.8 24 1.8 24h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z"/></svg>',
  EMAIL: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>'
}

/**
 * FOOTER CROWD — uses the illustrated rows supplied by the site owner (public/img/crowd).
 * Each row was cut into individual characters. The top row walks RIGHT, the bottom row walks LEFT,
 * forever; every character bobs with a phase offset so a wave travels along the row.
 * Ullas stands still in the middle, facing the viewer, while the crowd walks past.
 */
const ROWS = [
  { key: 't', id: 'rowTop', dir: 1, speed: 52 },
  { key: 'b', id: 'rowBot', dir: -1, speed: 70 }
]

export function crowdMarkup(P) {
  const links = ['work', 'about', 'services', 'contact']
  return `
  <section class="crowd" id="crowd">
    <div class="cr-quote">
      <p class="q">“Deployed, secured, and kept running.”</p>
      <div class="soc-ic">${P.socials.map((s) => `<a href="${s.href}" aria-label="${s.label}"${s.href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${SOCIAL_ICON[s.label] || ''}</a>`).join('')}</div>
      <div class="cr-info">
        <div class="l"><b>${P.name.join(' ')}</b><span>${P.role}.</span></div>
        <nav class="c">${links.map((s) => `<a href="#${s}" data-to="#${s}">${s}</a>`).join('')}</nav>
        <div class="r"><b>@${P.name.join('').toLowerCase()}</b><span>AWS • CI/CD • Linux • DevSecOps</span><a href="mailto:${P.email}">${P.email}</a><small>© ${P.year} ${P.name.join(' ')}</small></div>
      </div>
    </div>
    <div class="cr-top"><h3>See you around.</h3><a class="btt" href="#" data-to="#scene" data-cursor="TOP">Back to top <i>↑</i></a></div>
    <div class="cr-stage" id="crStage">
      <div class="cr-name" aria-hidden="true">${P.name[0]}<span>.</span></div>
      <div class="crow top" id="rowTop"></div>
      <div class="cr-hero"><img src="${IMG}ullas-crowd.webp" alt="Ullas Kumar" draggable="false" /></div>
      <div class="crow bot" id="rowBot"></div>
    </div>
  </section>`
}

export async function initCrowd() {
  const el = document.getElementById('crowd')
  if (!el) return
  let meta
  try {
    meta = await (await fetch(IMG + 'crowd/meta.json')).json()
  } catch {
    return
  }
  let visible = false
  new IntersectionObserver((e) => ((visible = e[0].isIntersecting), el.classList.toggle('off', !visible)), { rootMargin: '120px' }).observe(el)

  const state = ROWS.map((r) => ({ ...r, el: document.getElementById(r.id), track: null, off: 0, set: 0, maxW: 0 }))

  function build() {
    state.forEach((r) => {
      const dims = meta[r.key].map((d, i) => ({ d, i }))
      const h = r.el.clientHeight || 300
      const sc = h / dims[0].d[1]
      const pitch = dims.map((item) => (item.d[0] - 3) * sc)
      const set = pitch.reduce((a, b) => a + b, 0)
      const maxW = Math.max(...dims.map((item) => item.d[0] * sc))
      // One extra set sits off the left edge, and enough copies fill the screen,
      // so wrapping by one set never opens a gap.
      const copies = Math.max(3, Math.ceil((innerWidth + maxW * 2) / set) + 2)
      r.set = set
      r.maxW = maxW
      r.off = 0
      let html = '<div class="crow-track">',
        x = 0,
        n = 0
      for (let c = 0; c < copies; c++)
        dims.forEach((item, i) => {
          const delay = (-(n * 0.11) % 1.1).toFixed(2) // phase offset → travelling wave
          html += `<span class="p" style="left:${x.toFixed(2)}px"><span class="bo" style="--d:${delay}s"><img src="${IMG}crowd/${r.key}${String(item.i).padStart(2, '0')}.webp" alt="" draggable="false" decoding="async" style="height:${h}px;width:${(item.d[0] * sc).toFixed(1)}px"/></span></span>`
          x += pitch[i]
          n++
        })
      r.el.innerHTML = html + '</div>'
      r.track = r.el.firstElementChild
      r.track.style.transform = `translate3d(${(-r.set).toFixed(1)}px,0,0)`
    })
    const hero = document.querySelector('.cr-hero')
    const stageH = document.getElementById('crStage').clientHeight
    if (hero && stageH) {
      // Keep his size tied to the stage, so shrinking a walking row does not shrink him.
      const want = stageH * 0.58 * 7.2
      hero.style.height = want + 'px'
      // Keep the head inside the stage when the figure is taller than the band.
      const overflow = Math.max(0, want - stageH)
      hero.style.top = overflow ? Math.max(8, stageH * 0.04) + 'px' : '50%'
      hero.style.transform = overflow ? 'translateX(-50%)' : 'translate(-50%, -50%)'
    }
  }
  build()
  let rt
  addEventListener('resize', () => (clearTimeout(rt), (rt = setTimeout(build, 200))))

  gsap.ticker.add((_, dt) => {
    if (!visible || document.hidden) return
    const s = Math.min(dt, 50) / 1000
    for (const r of state) {
      if (!r.track || !r.set) continue
      r.off += r.dir * r.speed * s
      if (r.off >= r.set) r.off -= r.set
      if (r.off < 0) r.off += r.set
      r.track.style.transform = `translate3d(${(r.off - r.set).toFixed(1)}px,0,0)`
    }
  })
  gsap.from('.cr-name', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '.cr-stage', start: 'top 80%' } })
}
