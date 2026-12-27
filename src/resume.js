import gsap from 'gsap'

const BASE = import.meta.env.BASE_URL
const PDF = `${BASE}resume/Ullas_Kumar_DevOps_Engineer_Resume.pdf`
const PREVIEW = `${BASE}resume/preview.webp`
const FILE_NAME = 'Ullas_Kumar_DevOps_Engineer_Resume.pdf'
const UPDATED = '20 AUG 26'
// the DevOps infinity loop, drawn as one continuous stroke like a sideways 8
const LOOP = 'M100 45C80 15 28 8 28 45S80 75 100 45S172 8 172 45S120 75 100 45'

/** RESUME in the menu → popup under it → view in the centre, or download with the DevOps loop */
export function initResume(lenis) {
  const pop = document.createElement('div')
  pop.className = 'res-pop'
  pop.id = 'resPop'
  pop.setAttribute('role', 'dialog')
  pop.setAttribute('aria-label', 'Resume')
  pop.setAttribute('data-lenis-prevent', '')
  pop.innerHTML = `
    <button type="button" class="res-file" data-view aria-label="View resume" data-cursor="VIEW"><img src="${PREVIEW}" alt="First page of the resume" loading="lazy" /></button>
    <p class="res-date">last updated on: ${UPDATED}<small>(contact for latest)</small></p>
    <div class="res-btns">
      <button type="button" data-view>View</button>
      <button type="button" id="resDl">Download</button>
    </div>
    <div class="res-loop" id="resLoop" hidden>
      <svg viewBox="0 0 200 90" aria-hidden="true">
        <path class="track" d="${LOOP}" />
        <path class="run" id="resRun" d="${LOOP}" pathLength="100" />
        <circle id="resDot" r="5" />
        <text x="60" y="49">DEV</text><text x="140" y="49">OPS</text>
      </svg>
      <span id="resPct">0%</span>
    </div>
    <div class="res-done" id="resDone" role="status" hidden><b></b><i></i></div>`

  const modal = document.createElement('div')
  modal.className = 'res-modal'
  modal.innerHTML = `
    <div class="res-sheet" role="dialog" aria-modal="true" aria-label="Resume preview">
      <div class="res-head"><span>${FILE_NAME}</span><a href="${PDF}" target="_blank" rel="noopener">Open PDF ↗</a><button type="button" aria-label="Close">✕</button></div>
      <div class="res-page" data-lenis-prevent><img src="${PREVIEW}" alt="Resume of Ullas Kumar" loading="lazy" /></div>
    </div>`
  document.body.append(pop, modal)

  const $ = (id) => pop.querySelector('#' + id)
  const dlBtn = $('resDl'),
    loop = $('resLoop'),
    run = $('resRun'),
    dot = $('resDot'),
    pct = $('resPct'),
    done = $('resDone')
  let anchor = null
  let busy = false
  let startY = 0

  const place = () => {
    // under the menu item on desktop; top right when it was opened from the burger menu
    const r = anchor?.closest('.links') && anchor.offsetParent ? anchor.getBoundingClientRect() : null
    const w = pop.offsetWidth
    const left = r ? r.left + r.width / 2 - w / 2 : innerWidth - w - 12
    const top = r ? r.bottom + 16 : 70
    pop.style.left = `${Math.max(12, Math.min(left, innerWidth - w - 12))}px`
    pop.style.top = `${top}px`
    pop.style.maxHeight = `${innerHeight - top - 12}px`
  }
  const openPop = (from) => {
    anchor = from
    startY = scrollY
    place()
    pop.classList.add('on')
  }
  // stays open while a download is running, so the finish can be seen
  const closePop = () => !busy && pop.classList.remove('on')

  const closeModal = () => {
    if (!modal.classList.contains('on')) return
    modal.classList.remove('on')
    lenis.start()
  }
  const openModal = () => {
    closePop()
    modal.classList.add('on')
    lenis.stop()
  }

  document.querySelectorAll('[data-resume]').forEach((b) =>
    b.addEventListener('click', () => {
      if (document.body.classList.contains('menu-open')) document.getElementById('burger').click()
      pop.classList.contains('on') ? closePop() : openPop(b)
    })
  )
  pop.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', openModal))
  modal.querySelector('button').addEventListener('click', closeModal)
  modal.addEventListener('click', (e) => e.target === modal && closeModal())
  document.addEventListener('pointerdown', (e) => !e.target.closest('.res-pop, [data-resume]') && closePop())
  addEventListener('keydown', (e) => e.key === 'Escape' && (closeModal(), closePop()))
  addEventListener('scroll', () => Math.abs(scrollY - startY) > 40 && closePop(), { passive: true })
  addEventListener('resize', () => pop.classList.contains('on') && place())

  const draw = (p) => {
    run.style.strokeDashoffset = 100 - p * 100
    const at = run.getPointAtLength(p * run.getTotalLength())
    dot.setAttribute('cx', at.x)
    dot.setAttribute('cy', at.y)
    pct.textContent = `${Math.round(p * 100)}%`
  }

  const notify = (text, failed) => {
    done.querySelector('b').textContent = text
    done.classList.toggle('failed', !!failed)
    done.hidden = false // unhiding restarts the 4 s timer line
    setTimeout(() => {
      done.hidden = true
      loop.hidden = true
      dlBtn.disabled = false
      busy = false
    }, 4000)
  }

  dlBtn.addEventListener('click', async () => {
    busy = true
    dlBtn.disabled = true
    loop.hidden = false
    loop.scrollIntoView({ block: 'nearest' })
    const file = fetch(PDF).then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
    file.catch(() => {}) // handled below, after the loop

    const o = { p: 0 }
    draw(0)
    await gsap.to(o, { p: 1, duration: 2.6, ease: 'power1.inOut', onUpdate: () => draw(o.p) })

    // the loop has closed: now hand the file to the browser
    try {
      const url = URL.createObjectURL(await file)
      const a = Object.assign(document.createElement('a'), { href: url, download: FILE_NAME })
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      notify('✓ Download completed')
    } catch {
      notify('Download failed. Please try again.', true)
    }
    done.scrollIntoView({ block: 'nearest' })
  })
}
