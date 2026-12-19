import gsap from 'gsap'

export function initCursor() {
  if (!matchMedia('(pointer:fine)').matches) return
  const el = document.getElementById('cursor')
  const dot = el.querySelector('.c-dot'),
    ring = el.querySelector('.c-ring')
  const dx = gsap.quickTo(dot, 'x', { duration: 0.05 }),
    dy = gsap.quickTo(dot, 'y', { duration: 0.05 })
  const rx = gsap.quickTo(ring, 'x', { duration: 0.4, ease: 'power3' }),
    ry = gsap.quickTo(ring, 'y', { duration: 0.4, ease: 'power3' })

  window.addEventListener('pointermove', (e) => {
    el.style.opacity = 1
    dx(e.clientX)
    dy(e.clientY)
    rx(e.clientX)
    ry(e.clientY)
  })
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('a, button, [data-cursor]')
    document.body.classList.toggle('cur-hover', !!t)
    ring.dataset.label = t?.dataset.cursor || ''
  })
  document.addEventListener('pointerleave', () => (el.style.opacity = 0))
}
