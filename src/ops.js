import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { profile as P } from './config.js'
import { IMG, splitWords } from './util.js'
import { initVideo, videoMarkup } from './videoplayer.js'

/* ════════════════════════════════════════════════════════════════════
   Everything between the hero and the footer.
   Motion rule: transforms / opacity / stroke-dashoffset only, and every
   looping effect pauses while its section is off-screen.
   ════════════════════════════════════════════════════════════════════ */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const pad2 = (n) => String(n).padStart(2, '0')

const ICON = {
  cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.2 4.5 4.5 0 0 0 7 18Z"/>',
  box: '<path d="M12 2 3 7v10l9 5 9-5V7Z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  flow: '<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M7.5 6h9M6.3 8.2l4.4 7.6M17.7 8.2l-4.4 7.6"/>',
  shield: '<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  pulse: '<path d="M2 12h4l3-8 6 16 3-8h4"/>',
  git: '<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="9" r="2.5"/><path d="M6 7.5v9M18 11.5c0 4-6 3-11.2 5.6"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3v6.5M12 14.5V21M3.5 9l6.2 2M14.3 13l6.2 2M6.5 19.5l4-4.6M13.5 9.1l4-4.6"/>',
  term: '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="m6.5 9 3 3-3 3M12 15h5"/>'
}
const icon = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ''}</svg>`

/* ───────────────────────── markup ───────────────────────── */

const head = (idx, path, title, sub = '') => `
  <header class="sh">
    <div class="sh-top"><span class="sh-idx">${idx}</span><span class="sh-path">${path}</span><i class="sh-line"></i></div>
    <h2 class="sh-title" data-scramble="${esc(title)}">${esc(title)}</h2>
    ${sub ? `<p class="sh-sub">${sub}</p>` : ''}
  </header>`

const STAGES = [
  { k: 'code', t: 'Commit', d: 'Every change starts as code, reviewed in a pull request.', c: 'git commit -m "feat: checkout v2"' },
  { k: 'git', t: 'Source', d: 'Pushed to the main branch. A webhook wakes the pipeline.', c: 'git push origin main' },
  { k: 'gear', t: 'Build & Test', d: 'The application is built into a Docker image and checked before release.', c: 'docker build -t app:release .' },
  { k: 'shield', t: 'Security Gate', d: 'Trivy scans the image, and a failed scan stops the release.', c: 'trivy image --exit-code 1 app:release' },
  { k: 'db', t: 'Artifact', d: 'A versioned image is ready for the server that will run it.', c: 'docker tag app:release app:1.4.2' },
  { k: 'wheel', t: 'Deploy', d: 'GitHub Actions ships the release to the AWS host.', c: 'docker compose up -d' },
  { k: 'cloud', t: 'Run', d: 'The service runs on Linux, with Nginx, DNS, and cloud delivery in front.', c: 'terraform apply' },
  { k: 'pulse', t: 'Observe', d: 'Logs, health checks, and production fixes keep the service steady.', c: 'systemctl status app' }
]

function infraSVG(vertical) {
  // node centres: horizontal = snake (4 top → 4 bottom, right-to-left); vertical = one column
  const pts = vertical
    ? STAGES.map((_, i) => [200, 90 + i * 165])
    : STAGES.map((_, i) => (i < 4 ? [130 + i * 300, 120] : [1030 - (i - 4) * 300, 400]))
  const vb = vertical ? '0 0 400 1340' : '0 0 1160 520'
  const d = vertical
    ? `M200 90 V${90 + 7 * 165}`
    : 'M130 120 H970 Q1030 120 1030 180 V340 Q1030 400 970 400 H130'
  const W = vertical ? 240 : 224,
    H = vertical ? 104 : 112
  const nodes = STAGES.map(
    (s, i) => `
    <g class="nd" data-i="${i}" transform="translate(${pts[i][0]} ${pts[i][1]})">
      <rect class="nd-b" x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="14"/>
      <g transform="translate(${-W / 2 + 22} -18) scale(1.5)" class="nd-i">${ICON[s.k]}</g>
      <text class="nd-n" x="${-W / 2 + 66}" y="-6">${pad2(i + 1)}</text>
      <text class="nd-t" x="${-W / 2 + 66}" y="18">${s.t.toUpperCase()}</text>
      <circle class="nd-led" cx="${W / 2 - 18}" cy="${-H / 2 + 18}" r="5"/>
    </g>`
  )
  return `<svg class="infra-svg" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" aria-label="CI/CD and cloud delivery flow">
    <path class="pipe-bg" d="${d}"/>
    <path class="pipe-fg" d="${d}"/>
    <g class="pk">${'<circle r="5"/>'.repeat(4)}</g>
    ${nodes.join('')}
  </svg>`
}

const LOGOS = [
  ['aws.svg', 'AWS'],
  ['microsoft-azure.svg', 'Azure'],
  ['google-cloud.svg', 'GCP'],
  ['docker-icon.svg', 'Docker'],
  ['kubernetes.svg', 'Kubernetes'],
  ['helm.svg', 'Helm'],
  ['terraform-icon.svg', 'Terraform'],
  ['ansible.svg', 'Ansible'],
  ['github-actions.svg', 'GitHub Actions'],
  ['jenkins.svg', 'Jenkins'],
  ['gitlab-icon.svg', 'GitLab'],
  ['argo-icon.svg', 'Argo CD'],
  ['trivy.svg', 'Trivy'],
  ['sonarqube.svg', 'SonarQube'],
  ['snyk.svg', 'Snyk'],
  ['vault-icon.svg', 'Vault'],
  ['prometheus.svg', 'Prometheus'],
  ['grafana.svg', 'Grafana'],
  ['loki.png', 'Loki'],
  ['datadog-icon.svg', 'Datadog'],
  ['linux-tux.svg', 'Linux'],
  ['nginx.svg', 'Nginx']
]

function logoMarks(list) {
  return list.map(([file, name]) => `<span class="logo-mark"><img src="${IMG}logos/${file}" alt="${esc(name)}" /></span>`).join('')
}

export function opsMarkup() {
  const tools = P.stack.flatMap((s) => s.tools)
  const half = Math.ceil(tools.length / 2)
  const band = (list) => list.map((t) => `<span>${esc(t)}</span><em>✕</em>`).join('')
  const vertical = matchMedia('(max-width: 800px)').matches

  return `
    <!-- ───── STACK BAND ───── -->
    <section class="band" aria-label="Tools">
      <div class="band-row a"><div class="band-t">${band(tools.slice(0, half)).repeat(2)}</div></div>
      <div class="band-row b"><div class="band-t">${band(tools.slice(half)).repeat(2)}</div></div>
    </section>

    <!-- ───── rolling tool logos ───── -->
    <section class="logo-roll" aria-label="DevOps and cloud tool logos">
      <div class="logo-row"><div class="logo-track">${logoMarks(LOGOS).repeat(2)}</div></div>
    </section>

    <!-- ───── ABOUT / whoami ───── -->
    <section class="about pad" id="about">
      ${head('01', '~/whoami', 'WHOAMI.')}
      <div class="about-grid">
        <p class="big" id="aboutText">${esc(P.about)}</p>
        <div class="about-side">
          <div class="yaml win" aria-label="profile.yaml">
            <div class="bar"><i></i><i></i><i></i><span>profile.yaml</span></div>
            <pre class="code" id="yaml"></pre>
          </div>
          ${videoMarkup()}
        </div>
      </div>
      <div class="metrics">
        ${P.metrics
          .map(
            (m) => `<div class="metric">
              <small>${esc(m.label)}</small>
              <b data-n="${m.n}" data-s="${esc(m.suffix)}" data-d="${m.dec || 0}">0${esc(m.suffix)}</b>
              <i class="mbar"><i style="--v:${m.bar}"></i></i>
            </div>`
          )
          .join('')}
      </div>
    </section>

    <!-- ───── INFRA FLOW (pinned) ───── -->
    <section class="infra" id="infra">
      <div class="infra-in">
        <div class="infra-side">
          ${head('02', '~/pipeline', 'HOW I SHIP.', 'From commit to production, with build, scan, and deploy on one path.')}
          <div class="stage-card">
            <div class="sc-top"><span id="scIdx">01</span><span>/ ${pad2(STAGES.length)}</span><i id="scBar"></i></div>
            <h3 id="scT">${STAGES[0].t}</h3>
            <p id="scD">${STAGES[0].d}</p>
            <code id="scC"><b>$</b> ${esc(STAGES[0].c)}</code>
          </div>
        </div>
        <div class="infra-map">${infraSVG(vertical)}</div>
      </div>
    </section>

    <!-- ───── TOOLCHAIN ───── -->
    <section class="stack pad" id="stack">
      ${head('03', '~/toolchain', 'TOOLCHAIN.', 'Cloud, containers, pipelines, security, and monitoring tools I use to ship and run software.')}
      <div class="stack-grid">
        ${P.stack
          .map(
            (s, i) => `<article class="tool" data-cursor="">
              <div class="tool-glow"></div>
              <div class="tool-h">${icon(s.icon)}<span>${pad2(i + 1)}</span></div>
              <h3>${esc(s.title)}</h3>
              <ul>${s.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
              <div class="lvl"><small>proficiency</small><i><i style="--v:${s.level}"></i></i><b>${Math.round(s.level * 100)}%</b></div>
            </article>`
          )
          .join('')}
      </div>
    </section>

    <!-- ───── WORK / deployments (horizontal) ───── -->
    <section class="work" id="work">
      <div class="work-head">
        ${head('04', '~/deployments', 'DEPLOYMENTS.')}
        <div class="work-count"><b>${pad2(P.projects.length)}</b><span>services running</span><i class="live"></i></div>
      </div>
      <div class="work-track">
        <p class="film-cap" id="filmCap">${esc(P.projects[0].title)}</p>
        ${P.projects
          .map(
            (p, i) => `<article class="dep" data-cursor="VIEW" data-title="${esc(p.title)}" style="--i:${i}">
              <i class="film-holes" aria-hidden="true"></i>
              <div class="dep-bar"><i></i><code>deploy/${esc(p.slug)}</code><b>RUNNING</b></div>
              <div class="dep-art">
                ${p.img ? `<img src="${IMG}${esc(p.img)}" alt="${esc(p.title)}" loading="lazy" />` : `<div class="dep-grid"></div><div class="dep-bars">${Array.from({ length: 14 }, (_, k) => `<i style="--h:${(0.25 + (((k * 37 + i * 53) % 71) / 71) * 0.75).toFixed(2)};--k:${k}"></i>`).join('')}</div>`}
                <span class="dep-num">${pad2(i + 1)}</span>
              </div>
              <div class="dep-body">
                <h3>${esc(p.title)}</h3>
                <p>${esc(p.desc)}</p>
                <div class="chips">${p.stack.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
                <div class="dep-m">${p.m.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
              </div>
            </article>`
          )
          .join('')}
        <div class="dep-end"><span>$ kubectl get deploy</span><b>All ${P.projects.length}+ healthy.</b></div>
      </div>
    </section>

    <!-- ───── DEVSECOPS ───── -->
    <section class="sec pad" id="secops">
      ${head('05', '~/devsecops', 'SHIFT LEFT. SHIP SAFE.', 'Image scans and release checks belong in the pipeline, before software goes live.')}
      <div class="sec-grid">
        <div class="radar" aria-hidden="true">
          <i class="rg r1"></i><i class="rg r2"></i><i class="rg r3"></i><i class="ax x"></i><i class="ax y"></i>
          <div class="sweep2"></div>
          ${[[28, 30], [66, 22], [74, 64], [36, 70], [55, 44], [20, 54]].map(([x, y], k) => `<i class="blip" style="left:${x}%;top:${y}%;--k:${k}"></i>`).join('')}
          <div class="radar-c">${icon('shield')}<b id="secState">SCANNING</b></div>
        </div>
        <div class="sec-panel win">
          <div class="bar"><i></i><i></i><i></i><span>security-scan · main@a3f9c21</span></div>
          <div class="sec-body">
            <div class="sec-prog"><span>scan progress</span><b id="secPct">0%</b><i><i id="secFill"></i></i></div>
            <div class="sev">
              <div><small>CRITICAL</small><b data-from="7">7</b></div>
              <div><small>HIGH</small><b data-from="23">23</b></div>
              <div><small>MEDIUM</small><b data-from="41">41</b></div>
            </div>
            <ul class="checks">
              ${['SAST — code analysis', 'SCA — dependencies', 'Secrets detection', 'IaC misconfig scan', 'Container image scan', 'DAST — live app', 'SBOM generated', 'Policy as code']
                .map((c) => `<li><i></i>${c}<em>queued</em></li>`)
                .join('')}
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- ───── EXPERIENCE / git log ───── -->
    <section class="xp pad" id="experience">
      ${head('06', '~/git log --oneline', 'EXPERIENCE.')}
      <div class="log">
        <i class="log-line"><i></i></i>
        ${P.experience
          .map(
            (e) => `<div class="commit">
              <i class="node"></i>
              <div class="c-meta"><code>${esc(e.hash)}</code><span class="tag">${esc(e.tag)}</span><time>${esc(e.when)}</time></div>
              <h3>${esc(e.role)} <span>@ ${esc(e.org)}</span></h3>
              <p>${esc(e.note)}</p>
            </div>`
          )
          .join('')}
      </div>
    </section>

    <!-- ───── SERVICES ───── -->
    <section class="services pad" id="services">
      ${head('07', '~/services', 'WHAT I SHIP.')}
      <div class="svc-grid">
        ${P.services
          .map(
            (s) => `<article class="svc" data-cursor="">
              <span class="svc-n">${s[0]}</span>
              <h3>${esc(s[1])}</h3>
              <p>${esc(s[2])}</p>
              <i class="svc-a">↗</i>
            </article>`
          )
          .join('')}
      </div>
    </section>

    <!-- ───── CONTACT / interactive terminal ───── -->
    <section class="contact pad" id="contact">
      ${head('08', '~/contact', "LET'S TALK.")}
      <div class="contact-grid">
        <div class="contact-l">
          <p class="contact-p">Hiring a DevOps engineer who can deploy, secure, and run production systems? Write to me and I will reply.</p>
          <a class="mail" href="mailto:${esc(P.email)}" data-cursor="MAIL">${esc(P.email)}</a>
          <button class="copy-btn" id="copyMail" type="button"><span>Copy email</span></button>
          <div class="c-soc">${P.socials.map((s) => `<a href="${esc(s.href)}"${s.href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(s.label)} ↗</a>`).join('')}</div>
          <div class="c-loc"><i class="live"></i>${esc(P.location)} · open to remote</div>
        </div>
        <div class="tty win" id="tty">
          <div class="bar"><i></i><i></i><i></i><span>guest@${P.name[0].toLowerCase()}: ~</span></div>
          <div class="tty-out" id="ttyOut" data-lenis-prevent></div>
          <form class="tty-in" id="ttyForm" autocomplete="off">
            <label for="ttyIn"><b>guest@${P.name[0].toLowerCase()}</b>:~$</label>
            <input id="ttyIn" type="text" spellcheck="false" autocapitalize="off" aria-label="Terminal command" />
          </form>
          <div class="tty-sug">${['help', 'whoami', 'skills', 'projects', 'sudo hire-ullas'].map((c) => `<button type="button" data-cmd="${c}">${c}</button>`).join('')}</div>
        </div>
      </div>
    </section>`
}

/* ───────────────────────── behaviour ───────────────────────── */

/** run fn every frame only while el is on screen */
function whileVisible(el, fn) {
  let on = false
  new IntersectionObserver((e) => (on = e[0].isIntersecting), { rootMargin: '60px' }).observe(el)
  gsap.ticker.add((t, dt) => on && !document.hidden && fn(t, dt))
}

/** decoding-style text reveal for section titles (runs once) */
function scramble(el) {
  const final = el.dataset.scramble
  const G = '!<>-_\\/[]{}=+*^?#01'
  const chars = [...final]
  // Every character keeps decoding until its own lock, including the first words.
  const lockAt = chars.map((ch, i) => (ch === ' ' ? 0 : 0.28 + i * 0.055))
  const duration = Math.max(1.45, lockAt[lockAt.length - 1] + 0.2)
  const clock = { t: 0 }
  gsap.to(clock, {
    t: duration,
    duration,
    ease: 'none',
    scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    onUpdate: () => {
      el.textContent = chars.map((ch, i) => {
        if (ch === ' ') return ' '
        return clock.t >= lockAt[i] ? ch : G[(Math.random() * G.length) | 0]
      }).join('')
    },
    onComplete: () => (el.textContent = final)
  })
}

function initLogoRoll() {
  const el = document.querySelector('.logo-roll')
  if (!el) return
  new IntersectionObserver((e) => el.classList.toggle('off', !e[0].isIntersecting), { rootMargin: '80px' }).observe(el)
}

function initBand(lenis) {
  const rows = [...document.querySelectorAll('.band-t')]
  if (!rows.length) return
  const x = [0, 0]
  let vel = 0
  lenis.on('scroll', (e) => (vel = e.velocity || 0))
  const band = document.querySelector('.band')
  whileVisible(band, (_, dt) => {
    const boost = Math.min(Math.abs(vel) * 0.9, 18)
    rows.forEach((r, i) => {
      const w = r.scrollWidth / 2 || 1
      x[i] = (x[i] + (i ? 1 : -1) * (0.6 + boost) * (dt / 16.7)) % w
      const tx = i ? x[i] - w : x[i]
      r.style.transform = `translate3d(${tx.toFixed(1)}px,0,0) skewX(${(-gsap.utils.clamp(-10, 10, vel * 0.5)).toFixed(2)}deg)`
    })
    vel *= 0.9
  })
}

function initAbout() {
  const words = splitWords(document.getElementById('aboutText'))
  gsap.fromTo(words, { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '#aboutText', start: 'top 80%', end: 'bottom 50%', scrub: true } })

  // profile.yaml types itself in, with syntax colours
  const lines = [
    ['k', 'name', 's', `${P.name.join(' ')}`],
    ['k', 'role', 's', P.role],
    ['k', 'location', 's', P.location],
    ['k', 'email', 's', P.email],
    ['k', 'focus', 'l', ''],
    ['i', 'aws production deployments'],
    ['i', 'ci/cd with github actions'],
    ['i', 'docker and linux operations'],
    ['i', 'devsecops image scanning'],
    ['k', 'status', 's', 'open_to_work']
  ]
  const html = lines
    .map((l) =>
      l[0] === 'i'
        ? `<span class="ln">  <u>-</u> <em>${esc(l[1])}</em></span>`
        : `<span class="ln"><i>${esc(l[1])}</i>:${l[2] === 'l' ? '' : ' '}${l[2] === 's' ? `<em>"${esc(l[3])}"</em>` : l[2] === 'b' || l[2] === 'n' ? `<b>${esc(l[3])}</b>` : ''}</span>`
    )
    .join('')
  const pre = document.getElementById('yaml')
  pre.innerHTML = html + '<span class="cur"></span>'
  gsap.from(pre.querySelectorAll('.ln'), { opacity: 0, x: -14, stagger: 0.09, duration: 0.45, ease: 'power2.out', scrollTrigger: { trigger: pre, start: 'top 80%', once: true } })

  // metrics count up + bars fill
  document.querySelectorAll('.metric').forEach((m) => {
    const b = m.querySelector('b'),
      bar = m.querySelector('.mbar > i')
    const o = { v: 0 },
      d = +b.dataset.d
    const tl = gsap.timeline({ scrollTrigger: { trigger: m, start: 'top 90%', once: true } })
    tl.to(o, { v: +b.dataset.n, duration: 1.8, ease: 'power3.out', onUpdate: () => (b.textContent = o.v.toFixed(d) + b.dataset.s) }, 0)
    tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: 'power3.out' }, 0)
  })
}

function initInfra() {
  const sec = document.getElementById('infra')
  const svg = sec.querySelector('.infra-svg')
  const fg = svg.querySelector('.pipe-fg')
  const len = fg.getTotalLength()
  fg.style.strokeDasharray = len
  fg.style.strokeDashoffset = len

  // where along the path each node sits (0..1)
  const nodes = [...svg.querySelectorAll('.nd')]
  const at = nodes.map((n) => {
    const m = n.transform.baseVal.consolidate().matrix
    let best = 0,
      bd = 1e9
    for (let s = 0; s <= 400; s++) {
      const p = fg.getPointAtLength((s / 400) * len)
      const dd = (p.x - m.e) ** 2 + (p.y - m.f) ** 2
      if (dd < bd) (bd = dd), (best = s / 400)
    }
    return best
  })

  const $ = (id) => document.getElementById(id)
  const card = sec.querySelector('.stage-card')
  let cur = -1
  const show = (k) => {
    if (k === cur) return
    cur = k
    const s = STAGES[k]
    nodes.forEach((n, i) => (n.classList.toggle('on', i <= k), n.classList.toggle('now', i === k)))
    $('scIdx').textContent = pad2(k + 1)
    $('scBar').style.transform = `scaleX(${(k + 1) / STAGES.length})`
    gsap.fromTo(card.querySelectorAll('h3, p, code'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.04, overwrite: true })
    $('scT').textContent = s.t
    $('scD').textContent = s.d
    $('scC').innerHTML = `<b>$</b> ${esc(s.c)}`
  }
  show(0)

  const prog = { p: 0 }
  const update = () => {
    fg.style.strokeDashoffset = (len * (1 - prog.p)).toFixed(1)
    let k = 0
    at.forEach((a, i) => prog.p >= a - 0.004 && (k = i))
    show(k)
  }
  const mm = gsap.matchMedia()
  mm.add('(min-width: 801px)', () => {
    gsap.to(prog, { p: 1, ease: 'none', onUpdate: update, scrollTrigger: { trigger: sec, start: 'top top', end: '+=170%', pin: true, scrub: true, anticipatePin: 0 } })
  })
  mm.add('(max-width: 800px)', () => {
    gsap.to(prog, { p: 1, ease: 'none', onUpdate: update, scrollTrigger: { trigger: svg, start: 'top 75%', end: 'bottom 60%', scrub: 0.6 } })
  })

  // data packets ride the drawn part of the pipe
  const pk = [...svg.querySelectorAll('.pk circle')]
  whileVisible(sec, (t) => {
    const drawn = prog.p * len
    pk.forEach((c, i) => {
      if (drawn < 30) return (c.style.opacity = 0)
      const p = fg.getPointAtLength((((t * 0.11 + i / pk.length) % 1) * drawn) | 0)
      c.setAttribute('cx', p.x.toFixed(1))
      c.setAttribute('cy', p.y.toFixed(1))
      c.style.opacity = 1
    })
  })
}

function initStack() {
  const cards = gsap.utils.toArray('.tool')
  gsap.from(cards, { opacity: 0, y: 60, rotateX: -12, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.stack-grid', start: 'top 80%', once: true } })
  cards.forEach((c) => {
    const bar = c.querySelector('.lvl i i')
    gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 85%', once: true } })
    if (!matchMedia('(pointer:fine)').matches) return
    const rx = gsap.quickTo(c, 'rotationX', { duration: 0.5, ease: 'power3' })
    const ry = gsap.quickTo(c, 'rotationY', { duration: 0.5, ease: 'power3' })
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height
      c.style.setProperty('--x', (x * 100).toFixed(1) + '%')
      c.style.setProperty('--y', (y * 100).toFixed(1) + '%')
      rx((0.5 - y) * 8)
      ry((x - 0.5) * 10)
    })
    c.addEventListener('pointerleave', () => (rx(0), ry(0)))
  })
}

function initWork() {
  const section = document.querySelector('#work')
  const cards = gsap.utils.toArray('.dep')
  const end = document.querySelector('.dep-end')
  const cap = document.getElementById('filmCap')
  const mm = gsap.matchMedia()

  mm.add('(min-width: 801px)', () => {
    const state = { p: 0 }
    // Film path: upcoming cards wait on the upper left, the centre card stays
    // flat, and cards that have passed slide down toward the lower right.
    let spacing = 520
    let drop = 40
    const measure = () => {
      const cardW = cards[0]?.offsetWidth || 520
      spacing = cardW + Math.min(window.innerWidth * 0.06, 90)
      drop = Math.min(window.innerHeight * 0.055, 52)
    }
    const layout = () => {
      const active = state.p * cards.length
      const place = (el, index) => {
        const d = index - active
        const x = -d * spacing
        const y = -d * drop
        const turn = gsap.utils.clamp(-1.4, 1.4, d)
        const scale = 1 - Math.min(Math.abs(d), 1.6) * 0.07
        el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotateZ(${(-d * 6).toFixed(2)}deg) rotateY(${(turn * 38).toFixed(2)}deg) scale(${scale.toFixed(3)})`
        el.style.zIndex = String(Math.round(30 - Math.abs(d) * 6))
        el.style.opacity = String(Math.abs(d) > 2.15 ? 0 : 1 - Math.max(0, Math.abs(d) - 1.4) * 0.7)
      }
      cards.forEach((card, i) => place(card, i))
      if (end) place(end, cards.length)
      const shown = cards[Math.min(cards.length - 1, Math.round(active))]
      if (cap && shown && cap.textContent !== shown.dataset.title) cap.textContent = shown.dataset.title
    }
    measure()
    layout()
    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => '+=' + window.innerHeight * (cards.length + 0.6),
      pin: true,
      scrub: true,
      anticipatePin: 0,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        state.p = self.progress
        layout()
      },
      onRefresh: () => {
        measure()
        layout()
      }
    })
    const onResize = () => {
      measure()
      layout()
    }
    window.addEventListener('resize', onResize)
    return () => {
      st.kill()
      window.removeEventListener('resize', onResize)
      gsap.set([...cards, end].filter(Boolean), { clearProps: 'all' })
    }
  })

  mm.add('(max-width: 800px)', () => {
    gsap.utils.toArray('.dep').forEach((d) => gsap.from(d, { opacity: 0, y: 50, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: d, start: 'top 88%', once: true } }))
  })
}

function initSec() {
  const sec = document.getElementById('secops')
  const fill = document.getElementById('secFill'),
    pct = document.getElementById('secPct'),
    state = document.getElementById('secState')
  const items = [...sec.querySelectorAll('.checks li')]
  const sev = [...sec.querySelectorAll('.sev b')]
  const o = { p: 0 }
  const tl = gsap.timeline({ paused: true })
  tl.to(o, {
    p: 1,
    duration: 4.2,
    ease: 'power1.inOut',
    onUpdate: () => {
      pct.textContent = Math.round(o.p * 100) + '%'
      fill.style.transform = `scaleX(${o.p})`
      items.forEach((li, i) => {
        const a = i / items.length,
          b = (i + 1) / items.length
        const st = o.p >= b ? 'pass' : o.p >= a ? 'run' : ''
        if (li.dataset.st !== st) {
          li.dataset.st = st
          li.className = st
          li.querySelector('em').textContent = st === 'pass' ? 'passed' : st === 'run' ? 'running…' : 'queued'
        }
      })
      sev.forEach((b) => (b.textContent = Math.round(+b.dataset.from * (1 - gsap.parseEase('power2.in')(o.p)))))
    }
  }).add(() => {
    sec.classList.add('clean')
    state.textContent = 'SECURE'
  })
  ScrollTrigger.create({ trigger: sec, start: 'top 60%', once: true, onEnter: () => tl.play() })
  // radar only spins while visible
  new IntersectionObserver((e) => sec.classList.toggle('off', !e[0].isIntersecting)).observe(sec)
}

function initXp() {
  gsap.fromTo('.log-line > i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.log', start: 'top 70%', end: 'bottom 60%', scrub: true } })
  gsap.utils.toArray('.commit').forEach((c) =>
    gsap.from(c, { opacity: 0, x: 40, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 82%', once: true, onEnter: () => c.classList.add('on') } })
  )
}

function initServices() {
  gsap.from('.svc', { opacity: 0, y: 50, stagger: 0.1, duration: 0.85, ease: 'power3.out', scrollTrigger: { trigger: '.svc-grid', start: 'top 80%', once: true } })
}

/* ── the interactive terminal ── */
function initTerminal() {
  const out = document.getElementById('ttyOut'),
    form = document.getElementById('ttyForm'),
    input = document.getElementById('ttyIn')
  const hist = []
  let hi = 0
  const print = (html, cls = '') => {
    const d = document.createElement('div')
    d.className = 'tl2 ' + cls
    d.innerHTML = html
    out.appendChild(d)
    out.scrollTop = out.scrollHeight
  }
  const list = (arr) => arr.map((t) => `  <em>›</em> ${esc(t)}`).join('<br>')
  const CMDS = {
    help: () =>
      print(
        ['help', 'whoami', 'skills', 'projects', 'experience', 'contact', 'social', 'date', 'clear', 'sudo hire-ullas']
          .map((c) => `<u>${c}</u>`)
          .join('  ')
      ),
    whoami: () => print(`${esc(P.name.join(' '))} — ${esc(P.role)} in ${esc(P.location)}.<br>${esc(P.about)}`),
    skills: () => print(P.stack.map((s) => `<b>${esc(s.title.padEnd(14, ' '))}</b> ${esc(s.tools.join(', '))}`).join('<br>')),
    projects: () => print(list(P.projects.map((p) => `${p.title} — ${p.m.join(' · ')}`))),
    experience: () => print(P.experience.map((e) => `<code>${esc(e.hash)}</code> ${esc(e.role)} @ ${esc(e.org)} <i>(${esc(e.when)})</i>`).join('<br>')),
    contact: () => print(`mail → <a href="mailto:${esc(P.email)}">${esc(P.email)}</a>`),
    social: () => print(P.socials.map((s) => `<a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join('  ')),
    date: () => print(esc(new Date().toString())),
    ls: () => print('about.md  projects/  resume.pdf  secrets.env <i>(nice try)</i>'),
    'cat secrets.env': () => print('permission denied: secrets live in Vault 🔒', 'err'),
    clear: () => (out.innerHTML = ''),
    'sudo hire-ullas': () => {
      print('[sudo] verifying permissions… <b>granted</b>')
      setTimeout(() => print(`Opening a hiring pipeline… <a href="mailto:${esc(P.email)}?subject=Let%27s%20work%20together">click to send the mail ↗</a>`, 'ok'), 500)
    },
    exit: () => print('There is no exit. Only deploys.')
  }
  const run = (raw) => {
    const cmd = raw.trim().replace(/\s+/g, ' ')
    print(`<b>guest@${esc(P.name[0].toLowerCase())}</b>:~$ ${esc(cmd)}`, 'cmd')
    if (!cmd) return
    hist.push(cmd)
    hi = hist.length
    const key = cmd.toLowerCase()
    if (CMDS[key]) CMDS[key]()
    else if (key.startsWith('sudo')) print('nice try. only <u>sudo hire-ullas</u> is allowed here.', 'err')
    else print(`command not found: ${esc(cmd)} — try <u>help</u>`, 'err')
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    run(input.value)
    input.value = ''
  })
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && hist.length) (hi = Math.max(0, hi - 1)), (input.value = hist[hi]), e.preventDefault()
    if (e.key === 'ArrowDown' && hist.length) (hi = Math.min(hist.length, hi + 1)), (input.value = hist[hi] || ''), e.preventDefault()
    if (e.key === 'Tab') {
      e.preventDefault()
      const m = Object.keys(CMDS).find((k) => k.startsWith(input.value.toLowerCase()) && input.value)
      if (m) input.value = m
    }
  })
  document.querySelectorAll('.tty-sug button').forEach((b) => b.addEventListener('click', () => run(b.dataset.cmd)))
  document.getElementById('tty').addEventListener('click', (e) => {
    if (!e.target.closest('a, button') && matchMedia('(pointer:fine)').matches) input.focus({ preventScroll: true })
  })

  // boot text once the section is seen
  ScrollTrigger.create({
    trigger: '#tty',
    start: 'top 85%',
    once: true,
    onEnter: () => {
      const boot = ['ssh guest@' + P.name[0].toLowerCase() + '.dev', 'connected · TLS 1.3 · ap-south-1', `Welcome. Type <u>help</u> or tap a command below.`]
      boot.forEach((l, i) => setTimeout(() => print(l, i ? '' : 'cmd'), 260 * i))
    }
  })

  // copy email
  const btn = document.getElementById('copyMail')
  btn.addEventListener('click', async () => {
    let ok = false
    try {
      await navigator.clipboard.writeText(P.email)
      ok = true
    } catch {
      const t = document.createElement('textarea')
      t.value = P.email
      document.body.appendChild(t)
      t.select()
      try {
        ok = document.execCommand('copy')
      } catch {}
      t.remove()
    }
    btn.querySelector('span').textContent = ok ? 'Copied ✓' : 'Press Ctrl+C'
    setTimeout(() => (btn.querySelector('span').textContent = 'Copy email'), 1800)
  })
  gsap.from('.contact-l > *', { opacity: 0, y: 30, stagger: 0.08, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.contact-grid', start: 'top 80%', once: true } })
}

/** create triggers in DOM order (pinned sections first-to-last) */
export function initOps(lenis) {
  const bar = document.getElementById('progress')
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => (bar.style.transform = `scaleX(${self.progress.toFixed(4)})`) })
  document.querySelectorAll('[data-scramble]').forEach(scramble)
  gsap.utils.toArray('.sh-line').forEach((l) => gsap.from(l, { scaleX: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: l, start: 'top 90%', once: true } }))
  initBand(lenis)
  initLogoRoll()
  initAbout()
  initVideo(lenis)
  initInfra()
  initStack()
  initWork()
  initSec()
  initXp()
  initServices()
  initTerminal()
}
