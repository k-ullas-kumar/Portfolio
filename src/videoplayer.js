import gsap from 'gsap'

const BASE = import.meta.env.BASE_URL

const ICON = {
  play: '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
  full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
}

export function videoMarkup() {
  return `
    <div class="vslot" id="vslot">
      <div class="vp paused" id="vp">
        <video id="vpVideo" src="${BASE}video/intro.mp4" poster="${BASE}video/intro-poster.webp" preload="none" playsinline data-cursor="PLAY"></video>
        <div class="vp-ctl">
          <button type="button" class="vp-btn" id="vpPlay" aria-label="Play video">${ICON.play}${ICON.pause}</button>
          <button type="button" class="vp-btn" id="vpFull" aria-label="Full screen">${ICON.full}</button>
        </div>
      </div>
    </div>`
}

/** docked under profile.yaml → click to play big in the centre → scroll to send it back */
export function initVideo(lenis) {
  const slot = document.getElementById('vslot')
  const player = document.getElementById('vp')
  const video = document.getElementById('vpVideo')
  const playBtn = document.getElementById('vpPlay')
  const shade = document.createElement('div')
  shade.className = 'vp-shade'
  document.body.append(shade)

  let big = false
  let startY = 0
  let touchY = 0

  // move the player between parents, then animate from where it was
  const move = (parent, isBig) => {
    const a = player.getBoundingClientRect()
    gsap.killTweensOf(player)
    gsap.set(player, { clearProps: 'transform' })
    parent.append(player)
    player.classList.toggle('big', isBig)
    const b = player.getBoundingClientRect()
    gsap.fromTo(player, { x: a.left - b.left, y: a.top - b.top, scale: a.width / b.width, transformOrigin: '0 0' }, { x: 0, y: 0, scale: 1, duration: 0.55, ease: 'power3.out', clearProps: 'transform' })
    shade.classList.toggle('on', isBig)
    big = isBig
  }

  const open = () => {
    lenis.scrollTo(lenis.scroll, { immediate: true }) // stop any glide so it doesn't close at once
    startY = window.scrollY
    move(document.body, true)
    video.play()
  }
  const dock = () => {
    if (big && !document.fullscreenElement) move(slot, false)
  }
  const toggle = () => (video.paused ? video.play() : video.pause())

  video.addEventListener('click', () => (big || document.fullscreenElement ? toggle() : open()))
  playBtn.addEventListener('click', () => (!big && !document.fullscreenElement && video.paused ? open() : toggle()))

  const sync = () => {
    player.classList.toggle('paused', video.paused)
    playBtn.setAttribute('aria-label', video.paused ? 'Play video' : 'Pause video')
  }
  video.addEventListener('play', sync)
  video.addEventListener('pause', sync)

  document.getElementById('vpFull').addEventListener('click', () => {
    if (document.fullscreenElement) return document.exitFullscreen()
    video.play()
    if (player.requestFullscreen) player.requestFullscreen()
    else video.webkitEnterFullscreen?.() // iPhone only allows the video element
  })
  document.addEventListener('fullscreenchange', () => {
    // leaving full screen can nudge the page: don't count that as a scroll
    if (!document.fullscreenElement) setTimeout(() => (startY = window.scrollY), 300)
    startY = NaN
  })

  // any scroll sends it back to its space
  window.addEventListener('wheel', dock, { passive: true })
  window.addEventListener('scroll', () => Math.abs(window.scrollY - startY) > 10 && dock(), { passive: true })
  window.addEventListener('touchstart', (e) => (touchY = e.touches[0].clientY), { passive: true })
  window.addEventListener('touchmove', (e) => Math.abs(e.touches[0].clientY - touchY) > 10 && dock(), { passive: true })
  window.addEventListener('keydown', (e) => e.key === 'Escape' && dock())
  shade.addEventListener('click', dock)

  // no sound from a video nobody can see
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting && !big && !document.fullscreenElement) video.pause()
  }).observe(slot)
}
