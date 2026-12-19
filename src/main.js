import './style.css'
import './ops.css'
import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/800.css'
import '@fontsource/unbounded/900.css'
import '@fontsource/archivo-black/400.css'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/700.css'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

import { renderPage, initSections, initNav } from './sections.js'
import { initHero } from './hero.js'
import { initDevops } from './devops.js'
import { initHeroFx } from './herofx.js'
import { playIntro } from './intro.js'
import { createSmoke } from './smoke.js'
import { initCursor } from './cursor.js'

gsap.registerPlugin(ScrollTrigger)
history.scrollRestoration = 'manual'
window.scrollTo(0, 0)

// build page + background smoke
renderPage()
const smoke = createSmoke(document.getElementById('smoke'))

// buttery smooth scrolling, wired into ScrollTrigger
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1.1 })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((t) => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)
lenis.stop() // locked until the intro finishes

initCursor()

// everything that enters during the reveal starts hidden
const hidden = ['.rig', '.ring', '.nav > *', '.hero-copy > *', '.view', '.hero-foot > *', '.hint', '.term', '.pipe', '.glow', '.floor-wrap', '.coderain', '.hud', '.vtick', '.slab-frame']

function reveal() {
  const tl = gsap.timeline()
  tl.fromTo('.rig', { scale: 1.6, opacity: 0, filter: 'blur(24px) brightness(3)' }, { scale: 1, opacity: 1, filter: 'blur(0px) brightness(1)', duration: 1.4, ease: 'power3.out' }, 0)
    .fromTo('.ring', { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power2.out' }, 0.1)
    .fromTo('.nav > *', { y: -30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.8, ease: 'power3.out' }, 0.5)
    .fromTo('.hero-copy > *', { y: 26, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.09, duration: 0.8, ease: 'power3.out' }, 0.7)
    .fromTo('.view, .hero-foot > *', { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.8, ease: 'power3.out' }, 0.8)
    .set('.rig', { clearProps: 'filter' }, 1.45) // a leftover filter would force re-compositing every frame
    .fromTo('.hint', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 1.3)
    .fromTo('.slab', { opacity: 0, yPercent: 14 }, { opacity: 1, yPercent: 0, duration: 1.3, ease: 'power3.out' }, 0.1)
    .fromTo('.glow', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' }, 0)
    .fromTo('.floor-wrap', { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 1.6, ease: 'power3.out' }, 0.3)
    .fromTo('.coderain, .vtick', { opacity: 0 }, { opacity: 1, duration: 1.6, ease: 'power2.out' }, 0.8)
    .fromTo('.hud', { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 1.2, ease: 'expo.out' }, 0.6)
    .fromTo('.slab-frame', { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power2.out' }, 0.4)
    .fromTo('.term', { opacity: 0, x: -80, rotationY: 40 }, { opacity: 1, x: 0, rotationY: 0, duration: 1.1, ease: 'expo.out' }, 0.9)
    .fromTo('.pipe', { opacity: 0, x: 80, rotationY: -40 }, { opacity: 1, x: 0, rotationY: 0, duration: 1.1, ease: 'expo.out' }, 1.0)
    .add(() => {
      document.body.classList.remove('is-loading')
      lenis.start()
    }, 1.1)
  smoke.burst(1.2)
  setTimeout(() => smoke.arm(), 4000)
}

const params = new URLSearchParams(location.search)
const skip = params.has('skip') || matchMedia('(prefers-reduced-motion: reduce)').matches

;(async () => {
  // hero first, so its pin is registered before the sections below it
  const dev = initDevops()
  await initHero(smoke, { onProgress: dev.onProgress })
  initHeroFx(smoke)
  const afterSections = initSections(lenis)
  afterSections(smoke)
  initNav(lenis)
  gsap.set(hidden, { opacity: 0 })
  await document.fonts.ready
  ScrollTrigger.refresh()
  if (skip) {
    document.getElementById('intro').style.display = 'none'
    reveal()
  } else {
    playIntro({ onReveal: reveal, onDone: () => {} })
  }
})()
