import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { profile as P } from './config.js'
import { splitChars } from './util.js'
import { devopsMarkup, devopsOverlay } from './devops.js'
import { crowdMarkup, initCrowd } from './crowd.js'
import { opsMarkup, initOps } from './ops.js'
import { heroFxMarkup } from './herofx.js'

export function renderPage() {
  const links = ['about', 'stack', 'work', 'contact']
  document.getElementById('root').innerHTML = `
  <div class="progress" id="progress"></div>
  <header class="nav" id="nav">
    <a class="logo" href="#scene" data-to="#scene">${P.name[0][0]}${P.name[1][0]}<sup>*</sup></a>
    <nav class="links">${links.map((s) => `<a href="#${s}" data-to="#${s}">${s}</a>`).join('')}</nav>
    <button class="burger" id="burger" type="button" aria-label="Open menu"><i></i><i></i></button>
  </header>

  <div class="menu" id="menu">
    <nav>${links.map((s, i) => `<a href="#${s}" data-to="#${s}"><small>0${i + 1}</small>${s}</a>`).join('')}</nav>
  </div>

  <main id="app">
    <!-- ───── HERO: top view → front view → seated, driven by scroll ───── -->
    <section class="scene" id="scene">
      ${devopsMarkup()}
      ${heroFxMarkup()}
      <div class="center-wrap slab-wrap"><div class="slab-frame"></div><div class="slab"><i class="slab-st"></i><span class="slab-tag">BUILD #1842 · PROD</span></div></div>
      <div class="center-wrap"><div class="ring"><i></i></div></div>
      <div class="center-wrap"><h2 class="bgname" aria-label="${P.name.join(' ')}">
        <span class="ln"><span class="row" data-t="${P.name[0]}"></span></span>
        <span class="ln"><span class="row" data-t="${P.name[1]}"></span></span>
      </h2></div>

      <div class="actor-in rig"><div class="actor" id="actor">
        <div class="stage"><canvas id="personCv" aria-label="${P.name.join(' ')}"></canvas><canvas id="warriorCv" class="warrior"></canvas></div>
      </div></div>

      <div class="fog"></div>
      ${devopsOverlay()}

      <div class="hero-copy">
        <div class="tick"></div>
        <small>HELLO, I'M ${P.name[0]} — ${P.role.toUpperCase()}</small>
        <p>${P.tagline[0]}<br />${P.tagline[1]}</p>
        <div class="prompt"><b>ullas@prod</b><u>:~$</u> <span class="typed"></span><i class="caret"></i></div>
      </div>
      <a class="view" href="#work" data-to="#work">VIEW WORK ↗</a>
      <div class="hint"><span>SCROLL</span><i></i></div>
      <div class="hero-foot">
        <div class="soc">${P.socials.map((s) => `<a href="${s.href}">${s.label}</a>`).join('')}</div>
        <div class="copy"><i class="live"></i>ALL SYSTEMS OPERATIONAL · ap-south-1</div>
      </div>
    </section>

    ${opsMarkup()}

    <!-- ───── FOOTER: walking crowd ───── -->
    ${crowdMarkup(P)}
  </main>`

  // letters for the big background name
  document.querySelectorAll('.bgname .row').forEach((r) => splitChars(r, r.dataset.t))
}

export function initSections(lenis) {
  initOps(lenis)
  initCrowd()

  // dim the smoke a little after the hero so text stays readable
  return (smoke) => {
    ScrollTrigger.create({
      trigger: '.band',
      start: 'top 90%',
      onEnter: () => smoke.setDim(0.45),
      onLeaveBack: () => smoke.setDim(1)
    })
  }
}

// menu (burger) + smooth anchor links
export function initNav(lenis) {
  const menu = document.getElementById('menu')
  const burger = document.getElementById('burger')
  let open = false
  const toggle = (force) => {
    open = force ?? !open
    document.body.classList.toggle('menu-open', open)
    gsap.to(menu, {
      clipPath: open ? 'circle(150% at calc(100% - 4vw) 36px)' : 'circle(0% at calc(100% - 4vw) 36px)',
      duration: open ? 0.8 : 0.6,
      ease: open ? 'power4.inOut' : 'power3.inOut'
    })
    open ? lenis.stop() : lenis.start()
  }
  burger.addEventListener('click', () => toggle())
  document.querySelectorAll('[data-to]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault()
      const wasOpen = open
      if (wasOpen) toggle(false)
      const target = a.dataset.to === '#scene' ? 0 : a.dataset.to
      setTimeout(() => lenis.scrollTo(target, { duration: 1.6 }), wasOpen ? 450 : 0)
    })
  )
}
