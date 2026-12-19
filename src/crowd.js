import gsap from 'gsap'
import { IMG } from './util.js'

/**
 * FOOTER CROWD — uses the illustrated rows supplied by the site owner (public/img/crowd).
 * Each row was cut into individual characters. The top row walks RIGHT, the bottom row walks LEFT,
 * forever; every character bobs up and down with a phase offset so a wave travels along the row.
 * The middle is reserved for the main character (a placeholder figure for now).
 */
const ROWS = [
  { key: 't', cls: 'top', dir: 1, speed: 52 },
  { key: 'b', cls: 'bot', dir: -1, speed: 70 }
]

/** the still main character: black outfit, standing, arms at his sides (original drawing) */
function standing() {
  return `<svg class="st" viewBox="0 0 100 270" aria-label="Ullas">
    <g class="stb">
      <rect class="k" x="33" y="150" width="14" height="104" rx="6"/><rect class="k" x="53" y="150" width="14" height="104" rx="6"/>
      <path class="k" d="M30 252h20l2 10H26ZM50 252h20l4 10H48Z"/>
      <path class="k" d="M26 70Q50 60 74 70L72 156H28Z"/>
      <rect class="k" x="14" y="72" width="13" height="78" rx="6"/><rect class="k" x="73" y="72" width="13" height="78" rx="6"/>
      <circle class="w" cx="20.5" cy="156" r="6"/><circle class="w" cx="79.5" cy="156" r="6"/>
      <rect class="w" x="44" y="52" width="12" height="16" rx="4"/>
      <ellipse class="w" cx="50" cy="32" rx="17" ry="21"/>
      <path class="k" d="M32 30Q28 6 52 6Q74 8 68 30Q62 18 50 20Q38 18 32 30Z"/>
      <circle class="g" cx="43" cy="33" r="5.5"/><circle class="g" cx="57" cy="33" r="5.5"/><path class="g" d="M48.5 33h3"/>
      <circle class="e" cx="43" cy="33" r="1.6"/><circle class="e" cx="57" cy="33" r="1.6"/>
      <path class="g" d="M44 44Q50 49 56 44"/>
    </g></svg>`
}

export function crowdMarkup(P) {
  const links = ['work', 'about', 'services', 'contact']
  return `
  <section class="crowd" id="crowd">
    <div class="cr-quote">
      <p class="q">“Built, shipped &amp; running 24/7.”</p>
      <div class="soc-ic">${P.socials.map((s) => `<a href="${s.href}" aria-label="${s.label}"><i></i></a>`).join('')}</div>
      <div class="cr-info">
        <div class="l"><b>${P.name.join(' ')}</b><span>${P.role}.</span></div>
        <nav class="c">${links.map((s) => `<a href="#${s}" data-to="#${s}">${s}</a>`).join('')}</nav>
        <div class="r"><b>@${P.name.join('').toLowerCase()}</b><span>Pipelines • Cloud • Automation</span><a href="mailto:${P.email}">${P.email}</a><small>© ${P.year} ${P.name.join(' ')}</small></div>
      </div>
    </div>
    <div class="cr-top"><h3>See you around.</h3><a class="btt" href="#" data-to="#scene" data-cursor="TOP">Back to top <i>↑</i></a></div>
    <div class="cr-stage" id="crStage">
      <div class="cr-name" aria-hidden="true">${P.name[0]}<span>.</span></div>
      <div class="crow top" id="rowTop"></div>
      <div class="cr-hero">${standing()}</div>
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

  const state = ROWS.map((r) => ({ ...r, el: document.getElementById(r.cls === 'top' ? 'rowTop' : 'rowBot'), items: [], off: 0, total: 0 }))

  function build() {
    state.forEach((r) => {
      const dims = meta[r.key]
      const h = r.el.clientHeight || 300
      const sc = h / dims[0][1]
      const pitch = dims.map((d) => (d[0] - 3) * sc)
      const set = pitch.reduce((a, b) => a + b, 0)
      const maxW = Math.max(...dims.map((d) => d[0] * sc))
      const copies = Math.max(1, Math.ceil((innerWidth + maxW * 2) / set))
      r.total = set * copies
      r.maxW = maxW
      let html = '',
        x = 0,
        n = 0
      r.items = []
      for (let c = 0; c < copies; c++)
        dims.forEach((d, i) => {
          const delay = (-(n * 0.11) % 1.1).toFixed(2) // phase offset → travelling wave
          html += `<span class="p" data-x="${x.toFixed(2)}"><span class="bo" style="--d:${delay}s"><img src="${IMG}crowd/${r.key}${String(i).padStart(2, '0')}.webp" alt="" draggable="false" style="height:${h}px;width:${(d[0] * sc).toFixed(1)}px"/></span></span>`
          x += pitch[i]
          n++
        })
      r.el.innerHTML = html
      r.items = [...r.el.children].map((c) => ({ c, x: +c.dataset.x }))
    })
  }
  build()
  let rt
  addEventListener('resize', () => (clearTimeout(rt), (rt = setTimeout(build, 200))))

  gsap.ticker.add((_, dt) => {
    if (!visible || document.hidden) return
    const s = Math.min(dt, 50) / 1000
    for (const r of state) {
      r.off = (r.off + r.dir * r.speed * s) % r.total
      for (const it of r.items) {
        let x = (it.x + r.off) % r.total
        if (x < 0) x += r.total
        it.c.style.transform = `translate3d(${(x - r.maxW).toFixed(1)}px,0,0)`
      }
    }
  })
  gsap.from('.cr-name', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '.cr-stage', start: 'top 80%' } })
}
