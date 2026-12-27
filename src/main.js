import './style.css'
import './ops.css'
import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/800.css'
import '@fontsource/unbounded/900.css'
import '@fontsource/archivo-black/400.css'
import '@fontsource/manrope/500.css'
import '@fontsource/manrope/600.css'
import '@fontsource/manrope/700.css'
import '@fontsource/manrope/800.css'

import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

import { renderPage, initSections, initNav } from './sections.js'
import { initHero } from './hero.js'
import { initDevops } from './devops.js'
import { initHeroFx } from './herofx.js'
import { playIntro, fitPortWords } from './intro.js'
import { createSmoke } from './smoke.js'
import { initCursor } from './cursor.js'

gsap.registerPlugin(ScrollTrigger)
// every refresh starts at the top. ScrollTrigger must be told too, or it turns the browser's restore back on
ScrollTrigger.clearScrollMemory('manual')
window.scrollTo(0, 0)

// build page + background smoke
renderPage()
const smoke = createSmoke(document.getElementById('smoke'))

// buttery smooth scrolling, wired into ScrollTrigger
const lenis = new Lenis({ lerp: 0.16, smoothWheel: true, wheelMultiplier: 1, syncTouch: false, touchMultiplier: 1.2 })
lenis.on('scroll', ScrollTrigger.update)
const toTop = document.getElementById('toTop')
const syncTopBtn = () => toTop.classList.toggle('on', lenis.scroll > 420)
lenis.on('scroll', syncTopBtn)
toTop.addEventListener('click', () => lenis.scrollTo(0, { duration: 1.15 }))
gsap.ticker.add((t) => lenis.raf(t * 1000))
gsap.ticker.lagSmoothing(0)
ScrollTrigger.config({ ignoreMobileResize: true })
lenis.stop() // locked until the intro finishes

initCursor()

// everything that enters during the reveal starts hidden
const hidden = ['.rig', '.ring', '.nav > *', '.hero-copy > *', '.view', '.hero-foot > *', '.hint', '.term', '.pipe', '.rail', '.glow', '.floor-wrap', '.coderain', '.hud', '.vtick', '.slab-frame', '#portHero']

function paintSilhouette() {
  const src = document.getElementById('personCv')
  const dst = document.getElementById('silCv')
  if (!src || !dst || !src.width) return
  if (dst.width !== src.width || dst.height !== src.height) {
    dst.width = src.width
    dst.height = src.height
  }
  const ctx = dst.getContext('2d')
  ctx.clearRect(0, 0, dst.width, dst.height)
  ctx.globalCompositeOperation = 'source-over'
  ctx.drawImage(src, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, dst.width, dst.height)
  ctx.globalCompositeOperation = 'source-over'
}

function showFigure(mode) {
  const person = document.getElementById('personCv')
  const sil = document.getElementById('silCv')
  if (mode === 'sil') paintSilhouette()
  person.style.opacity = mode === 'color' ? '1' : '0'
  sil.style.opacity = mode === 'sil' ? '1' : '0'
}

let revealTl = null
let skipReveal = false

function reveal() {
  const intro = document.getElementById('intro')
  const flash = document.getElementById('flash')
  const heroWord = document.getElementById('portHero')
  intro.style.pointerEvents = 'none'

  const tl = gsap.timeline()
  revealTl = tl
  if (skipReveal) tl.timeScale(6)
  // PORTFOLIO has been read. Red opens like an iris, the character rises and blinks white twice, then the frame fills in.
  tl.to(flash, { clipPath: 'circle(150% at 50% 50%)', duration: 1.05, ease: 'power3.inOut' }, 0)
    .add(() => {
      intro.style.background = 'transparent'
      heroWord.classList.add('on-red')
      gsap.set(heroWord, { opacity: 1 })
      gsap.set('#portIntro', { opacity: 0 })
      fitPortWords()
    }, 0.92)
    .to(flash, { opacity: 0, duration: 0.85, ease: 'power2.out' }, 0.98)
    .set('.rig', { opacity: 1, y: 56 }, 1.08)
    .to('.rig', { y: 0, duration: 0.85, ease: 'power3.out' }, 1.08)
    .add(() => showFigure('color'), 1.12)
    .add(() => showFigure('sil'), 1.38)
    .add(() => showFigure('color'), 1.54)
    .add(() => showFigure('sil'), 1.72)
    .add(() => showFigure('color'), 1.88)
    .fromTo('.port-sweep', { xPercent: -120, opacity: 0 }, { xPercent: 140, opacity: 1, duration: 0.9, ease: 'power2.inOut' }, 2.02)
    .to('.port-sweep', { opacity: 0, duration: 0.25 }, 2.86)
    .fromTo('.nav > *', { y: -24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.07, duration: 0.7, ease: 'power3.out' }, 2.18)
    .fromTo('.hero-eyebrow', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 2.32)
    .fromTo('.hero-hello', { opacity: 0, x: -18 }, { opacity: 1, x: 0, duration: 0.55, ease: 'power2.out' }, 2.46)
    .set('.hero-title', { opacity: 1 }, 2.58)
    .fromTo('.hero-title i', { yPercent: 115 }, { yPercent: 0, duration: 0.72, stagger: 0.12, ease: 'power4.out', onComplete: () => document.querySelector('.hero-title')?.classList.add('glitch-ready') }, 2.58)
    .fromTo('.hero-role, .hero-line, .hero-cta, .hero-copy .prompt', { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.52, ease: 'power2.out' }, 2.92)
    .fromTo('.hero-foot > *, .hint', { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.55, ease: 'power2.out' }, 3.12)
    .fromTo('.term', { opacity: 0, x: -56 }, { opacity: 1, x: 0, duration: 0.85, ease: 'expo.out' }, 3.02)
    .fromTo('.pipe', { opacity: 0, x: 56 }, { opacity: 1, x: 0, duration: 0.85, ease: 'expo.out' }, 3.14)
    .fromTo('.rail-l', { opacity: 0, x: -28 }, { opacity: 1, x: 0, duration: 0.75, ease: 'power3.out' }, 3.22)
    .fromTo('.rail-r', { opacity: 0, x: 28 }, { opacity: 1, x: 0, duration: 0.75, ease: 'power3.out' }, 3.22)
    .add(() => {
      document.body.classList.remove('is-loading')
      lenis.start()
    }, 3.2)
    .add(() => { intro.style.display = 'none' }, 3.7)
  smoke.burst(1.1)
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
  showFigure('off')
  await document.fonts.ready
  fitPortWords()
  window.addEventListener('resize', fitPortWords)
  ScrollTrigger.refresh()
  if (skip) {
    document.getElementById('intro').style.display = 'none'
    document.getElementById('portHero').classList.add('on-red')
    gsap.set('#portHero', { opacity: 1 })
    showFigure('color')
    reveal()
  } else {
    playIntro({
      onReveal: reveal,
      onDone: () => {},
      onSkip: () => {
        skipReveal = true
        if (revealTl) revealTl.timeScale(6)
      }
    })
  }
})()
