import gsap from 'gsap'
import { profile } from './config.js'
import { splitChars } from './util.js'

/**
 * Opening sequence:
 *  1. red ball falls from the top, bounces, grows into an exclamation mark
 *  2. "!" leans LEFT  → ULLAS pops up (bouncy)
 *  3. "!" leans RIGHT → KUMAR pops up (bouncy)
 *  4. "!" flies off, letters spin away and become PORTFOLIO
 *  5. red flash fills the whole screen → onReveal() shows the hero
 */
export function playIntro({ onReveal, onDone }) {
  const $ = (id) => document.getElementById(id)
  const intro = $('intro'),
    stage = $('stage'),
    mark = $('mark'),
    flash = $('flash')
  const dot = mark.querySelector('.dot'),
    bar = mark.querySelector('.bar')

  const L = splitChars($('wl'), profile.name[0])
  const R = splitChars($('wr'), profile.name[1])
  const C = splitChars($('wc'), 'PORTFOLIO')
  const fs = parseFloat(getComputedStyle(stage).fontSize)
  const H = window.innerHeight

  gsap.set([...L, ...R, ...C], { opacity: 0 })
  gsap.set(bar, { scaleY: 0, transformOrigin: '50% 100%' })
  gsap.set(mark, { transformOrigin: '50% 100%' })
  gsap.set(dot, { transformOrigin: '50% 100%', opacity: 0 })

  const pop = (letters) => ({
    from: { y: fs * 0.95, opacity: 0, rotation: () => gsap.utils.random(-28, 28), scale: 0.6 },
    to: {
      y: 0,
      opacity: 1,
      rotation: 0,
      scale: 1,
      duration: 0.75,
      ease: 'back.out(2.6)',
      stagger: 0.08
    }
  })

  const tl = gsap.timeline({ onComplete: onDone })

  // 1 ── ball falls, squashes, bounces twice, becomes "!"
  tl.set(dot, { opacity: 1 }, 0.25)
    .fromTo(dot, { y: -H * 0.62, scaleY: 1.5, scaleX: 0.75 }, { y: 0, scaleY: 1, scaleX: 1, duration: 0.8, ease: 'power2.in' }, 0.25)
    .to(dot, { scaleY: 0.5, scaleX: 1.7, duration: 0.07, ease: 'power1.out' })
    .to(dot, { y: -fs * 1.0, scaleY: 1.15, scaleX: 0.88, duration: 0.34, ease: 'power2.out' })
    .to(dot, { y: 0, scaleY: 1, scaleX: 1, duration: 0.28, ease: 'power2.in' })
    .to(dot, { scaleY: 0.72, scaleX: 1.3, duration: 0.06 })
    .to(dot, { scaleY: 1, scaleX: 1, duration: 0.35, ease: 'elastic.out(1,0.35)' })
    .to(bar, { scaleY: 1, duration: 0.6, ease: 'back.out(2.4)' }, '-=0.25')

  // 2 ── lean left, ULLAS types up
  tl.to(mark, { rotation: -17, duration: 0.8, ease: 'elastic.out(1,0.42)' }, '+=0.2')
  const a = pop(L)
  tl.fromTo(L, a.from, a.to, '<0.12')

  // 3 ── lean right, KUMAR types up
  tl.to(mark, { rotation: 17, duration: 0.9, ease: 'elastic.out(1,0.42)' }, '+=0.45')
  const b = pop(R)
  tl.fromTo(R, b.from, b.to, '<0.12')

  // 4 ── "!" goes off, letters rotate into PORTFOLIO
  tl.to(mark, { y: -H * 0.85, x: fs * 3, rotation: 260, opacity: 0, duration: 0.75, ease: 'power3.in' }, '+=0.5')
  tl.to([...L, ...R], { rotation: 360, scale: 0, opacity: 0, duration: 0.65, ease: 'back.in(1.8)', stagger: { each: 0.045, from: 'center' } }, '-=0.3')
  tl.fromTo(C, { rotation: -360, scale: 0, opacity: 0 }, { rotation: 0, scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.8)', stagger: 0.06 }, '-=0.25')

  // 5 ── red flash spreads over the screen
  tl.to(C, { scale: 1.06, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1, stagger: 0.02 }, '+=0.1')
  tl.to(flash, { clipPath: 'circle(150% at 50% 50%)', duration: 0.75, ease: 'power4.in' }, '-=0.35')
  tl.to(flash, { backgroundColor: '#ffe1e1', duration: 0.07 })
    .to(flash, { backgroundColor: '#d20000', duration: 0.12 })
  tl.set(stage, { autoAlpha: 0 }).set(intro, { backgroundColor: 'transparent' })
  tl.add(() => onReveal())
  tl.to(flash, { opacity: 0, duration: 1.0, ease: 'power2.out' })
  tl.set(intro, { display: 'none' })

  $('skip').addEventListener('click', () => tl.timeScale(6))
  return tl
}
