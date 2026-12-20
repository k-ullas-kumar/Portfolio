import gsap from 'gsap'

const GLYPHS = '!<>-_\\/[]{}=+*^?#01'

const PORT_FINAL = 'PORTFOLIO'

/** Match the reference PORTFOLIO: letter ink about 89% of the width and 86% of the height. Size stays locked. */
export function fitPortWords() {
  document.querySelectorAll('.portword').forEach((el) => {
    const letters = [...el.querySelectorAll('.pl b')]
    const saved = letters.map((b) => b.textContent)
    if (letters.length === PORT_FINAL.length) {
      letters.forEach((b, i) => { b.textContent = PORT_FINAL[i] })
    }
    el.querySelectorAll('.pl').forEach((pl) => { pl.style.width = '' })
    el.style.transform = 'translate(-50%, -50%)'
    el.style.fontSize = '100px'
    const naturalW = el.scrollWidth
    const naturalH = el.getBoundingClientRect().height
    if (letters.length === PORT_FINAL.length) {
      el.querySelectorAll('.pl').forEach((pl) => {
        pl.style.width = `${pl.getBoundingClientRect().width}px`
        pl.style.textAlign = 'center'
      })
    }
    letters.forEach((b, i) => { b.textContent = saved[i] })
    if (!naturalW || !naturalH) return
    // Element box is larger than the painted letters. These factors put the ink on the reference size.
    const sx = (window.innerWidth * 0.896) / naturalW
    const sy = (window.innerHeight * 1.308) / naturalH
    el.style.transform = `translate(-50%, -50%) scale(${sx}, ${sy})`
  })
}

/**
 * Opening title card:
 *  1. black screen
 *  2. every PORTFOLIO letter rises and decodes on its own beat
 *  3. the finished word holds long enough to read
 *  4. onReveal() brings the red glow, then the character
 */
export function playIntro({ onReveal, onDone, onSkip }) {
  const intro = document.getElementById('intro')
  const word = document.getElementById('portIntro')
  const final = 'PORTFOLIO'
  word.innerHTML = ''
  const letters = [...final].map((ch) => {
    const s = document.createElement('span')
    s.className = 'pl'
    s.innerHTML = `<b>${ch}</b>`
    word.appendChild(s)
    return s.querySelector('b')
  })

  const wraps = letters.map((b) => b.parentElement)
  letters.forEach((b, i) => {
    b.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0]
    letters[i] = b
  })
  gsap.set(wraps, { opacity: 0, y: 42 })
  fitPortWords()

  // Each letter keeps cycling until its own lock time, so the first letters animate too.
  const lockAt = letters.map((_, i) => 0.72 + i * 0.2)
  const decodeEnd = lockAt[lockAt.length - 1] + 0.28
  const hold = 1.85
  const clock = { t: 0 }

  const tl = gsap.timeline({ onComplete: onDone })
  tl.to(wraps, { opacity: 1, y: 0, duration: 0.62, stagger: 0.07, ease: 'power3.out' }, 0.12)
  tl.to(clock, {
    t: decodeEnd,
    duration: decodeEnd,
    ease: 'none',
    onUpdate: () => {
      letters.forEach((b, i) => {
        b.textContent = clock.t >= lockAt[i] ? final[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0]
      })
    },
    onComplete: () => {
      letters.forEach((b, i) => { b.textContent = final[i] })
    }
  }, 0)

  tl.to({}, { duration: hold })
  tl.add(() => onReveal())
  tl.set(intro, { display: 'none' }, '+=4.2')

  document.getElementById('skip').addEventListener('click', () => {
    tl.timeScale(6)
    onSkip && onSkip()
  })
  window.addEventListener('resize', fitPortWords)
  return tl
}
