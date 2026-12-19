import gsap from 'gsap'

/* ───────── content (edit freely) ───────── */
export const STAGES = ['COMMIT', 'BUILD', 'TEST', 'SCAN', 'DEPLOY', 'LIVE']
export const TERM = [
  ['git push origin main', '[ok] 3 commits pushed'],
  ['docker build -t ullas/app .', '[ok] image built · 142 MB'],
  ['pytest && npm test', '[ok] 128 tests passed'],
  ['trivy image ullas/app', '[ok] 0 critical vulnerabilities'],
  ['terraform apply -auto-approve', '[ok] 12 resources created'],
  ['kubectl rollout status deploy/app', '[ok] 3/3 pods ready  • LIVE']
]
export const TOOLS = ['DOCKER', 'KUBERNETES', 'TERRAFORM', 'AWS', 'JENKINS', 'LINUX', 'GIT', 'ANSIBLE']
export const PROMPTS = ['kubectl get pods -A', 'terraform plan -out=tfplan', 'docker compose up -d', 'ansible-playbook site.yml', 'helm upgrade --install app ./chart', 'git commit -m "ship it"']
const THRESH = [0, 0.17, 0.36, 0.55, 0.74, 0.93]

/** markup for the DevOps layer (placed inside #scene by sections.js) */
export const devopsMarkup = () => `
  <div class="floor-wrap" aria-hidden="true"><div class="floor"><div class="fgrid"></div></div></div>
  <canvas class="coderain" id="coderain" aria-hidden="true"></canvas>
  <div class="center-wrap"><div class="glow"></div></div>`

export const devopsOverlay = () => `

  <aside class="term" id="term"><div class="win">
    <div class="bar"><i></i><i></i><i></i><span>ullas@prod: ~/pipeline</span></div>
    <div class="body">${TERM.map((t, i) => `<div class="tl" data-i="${i}"><div class="cmd"><b>$</b><span></span></div><div class="out">${t[1]}</div></div>`).join('')}</div>
  </div></aside>

  <aside class="pipe" id="pipe"><div class="win">
    <div class="ph"><span>CI/CD PIPELINE</span><b>#1842</b></div>
    <div class="git">
      <div class="gb"><span class="br">main</span><span class="hash">a3f9c21</span><span class="ok">passing</span></div>
      <div class="gm">feat: ship portfolio v2 — pipeline, k8s, IaC</div>
      <div class="gs"><span>ullas</span><span>6 files</span><span class="add">+128</span><span class="del">−34</span></div>
      <ul class="gl">
        <li><i></i><code>e81b04d</code> fix: tune HPA limits</li>
        <li><i></i><code>7c2d9aa</code> ci: add trivy image scan</li>
        <li><i></i><code>1f60b3e</code> chore: bump terraform 1.9</li>
      </ul>
    </div>
    <ol>${STAGES.map((s, i) => `<li data-i="${i}"><i class="dot"></i><span>${s}</span><em>—</em></li>`).join('')}</ol>
    <div class="met">
      <div><small>UPTIME</small><b>99.99%</b></div>
      <div><small>LATENCY</small><b id="mLat">12 ms</b></div>
      <div><small>REQ/S</small><b id="mReq">1.4k</b></div>
    </div>
    <svg class="spark" viewBox="0 0 120 28" preserveAspectRatio="none"><polyline id="spark" fill="none" /></svg>
  </div></aside>`

export function initDevops() {
  const scene = document.getElementById('scene')
  const $ = (s) => scene.querySelector(s)
  const $$ = (s) => [...scene.querySelectorAll(s)]

  /* ───────── code rain (side columns only, 2D, ~15 fps, paused off-screen) ───────── */
  const cv = document.getElementById('coderain')
  const cx = cv.getContext('2d')
  const SC = 0.6,
    FS = 11
  let cols = [],
    W = 0,
    H = 0
  const GLYPH = '01{}[]<>/\;=$#%&*+-_~|:'
  const fit = () => {
    W = cv.width = Math.round(innerWidth * SC)
    H = cv.height = Math.round(innerHeight * SC)
    const n = Math.floor(W / FS)
    cols = []
    for (let i = 0; i < n; i++) {
      const x = i * FS
      if (x > W * 0.27 && x < W * 0.73) continue // keep the centre clear for him
      cols.push({ x, y: Math.random() * H, v: 0.5 + Math.random() * 1.1 })
    }
    cx.font = `700 ${FS}px "JetBrains Mono", Consolas, monospace`
  }
  fit()
  addEventListener('resize', fit)
  let visible = true,
    acc = 0
  new IntersectionObserver((e) => (visible = e[0].isIntersecting)).observe(scene)
  gsap.ticker.add((_, dt) => {
    if (!visible || document.hidden) return
    acc += dt
    if (acc < 66) return
    acc = 0
    cx.globalCompositeOperation = 'destination-out'
    cx.fillStyle = 'rgba(0,0,0,0.16)'
    cx.fillRect(0, 0, W, H)
    cx.globalCompositeOperation = 'source-over'
    for (const c of cols) {
      cx.fillStyle = Math.random() < 0.06 ? 'rgba(255,120,120,.95)' : 'rgba(210,0,0,.95)'
      cx.fillText(GLYPH[(Math.random() * GLYPH.length) | 0], c.x, c.y)
      c.y += FS * c.v
      if (c.y > H + 20 && Math.random() > 0.96) c.y = -10
    }
  })

  /* ───────── terminal + pipeline, driven by scroll progress ───────── */
  const tls = $$('.term .tl')
  const tweens = []
  const showLine = (i) => {
    const el = tls[i],
      span = el.querySelector('.cmd span')
    el.classList.add('on')
    tweens[i]?.kill()
    const o = { n: 0 },
      txt = TERM[i][0]
    tweens[i] = gsap.to(o, {
      n: txt.length,
      duration: Math.min(0.7, txt.length * 0.025),
      ease: 'none',
      onUpdate: () => (span.textContent = txt.slice(0, Math.round(o.n))),
      onComplete: () => el.classList.add('done')
    })
  }
  const hideLine = (i) => {
    tweens[i]?.kill()
    tls[i].classList.remove('on', 'done')
    tls[i].querySelector('.cmd span').textContent = ''
  }
  const lis = $$('.pipe ol li')
  let cur = -1
  const setStage = (k) => {
    cur = k
    tls.forEach((_, i) => (i <= k ? !tls[i].classList.contains('on') && showLine(i) : hideLine(i)))
    lis.forEach((li, i) => {
      const last = STAGES.length - 1
      const run = k + 1 // COMMIT is already passed on load; the next stage is the one running
      const done = i < run || k === last
      li.classList.toggle('done', done)
      li.classList.toggle('run', i === run && !done)
      li.querySelector('em').textContent = done ? (i === last ? '• UP' : `${3 + ((i * 7) % 11)}s`) : i === run ? '…' : '—'
    })
  }
  setStage(0)

  /* ───────── live metrics ───────── */
  const lat = document.getElementById('mLat'),
    req = document.getElementById('mReq'),
    spark = document.getElementById('spark')
  const pts = Array.from({ length: 24 }, () => 14)
  setInterval(() => {
    if (!visible || document.hidden) return
    const v = 8 + Math.random() * 10
    lat.textContent = `${Math.round(v)} ms`
    req.textContent = `${(1.2 + Math.random() * 0.7).toFixed(1)}k`
    pts.push(28 - (v - 6) * 1.3)
    pts.shift()
    spark.setAttribute('points', pts.map((y, i) => `${(i * 120) / 23},${y.toFixed(1)}`).join(' '))
  }, 900)

  /* ───────── typed prompt (hero copy) ───────── */
  const typed = scene.querySelector('.typed')
  if (typed) {
    let pi = 0,
      ci = 0,
      del = false
    const tick = () => {
      const s = PROMPTS[pi]
      if (!del) {
        typed.textContent = s.slice(0, ++ci)
        if (ci === s.length) return (del = true), setTimeout(tick, 1700)
        setTimeout(tick, 55 + Math.random() * 60)
      } else {
        typed.textContent = s.slice(0, --ci)
        if (ci === 0) (del = false), (pi = (pi + 1) % PROMPTS.length)
        setTimeout(tick, ci === 0 ? 350 : 22)
      }
    }
    tick()
  }

  return {
    onProgress(p) {
      let k = 0
      THRESH.forEach((t, i) => p >= t && (k = i))
      if (k !== cur) setStage(k)
    }
  }
}
