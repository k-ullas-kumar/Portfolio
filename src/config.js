// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE — all your text lives here.
//  Anything marked PLACEHOLDER is sample content: replace it with your real details.
// ─────────────────────────────────────────────────────────────
export const profile = {
  name: ['ULLAS', 'KUMAR'],
  role: 'DevOps Engineer',                         // PLACEHOLDER – your title
  tagline: ['AUTOMATE. DEPLOY.', 'SCALE. REPEAT.'],
  email: 'hello@ullaskumar.com',                   // PLACEHOLDER
  location: 'Bengaluru, India',                    // PLACEHOLDER
  year: 2026,

  socials: [
    { label: 'GITHUB', href: '#' },                // PLACEHOLDER links
    { label: 'LINKEDIN', href: '#' },
    { label: 'INSTAGRAM', href: '#' }
  ],

  // ABOUT
  about:
    'I build the roads software travels on — pipelines that ship in minutes, clusters that heal themselves, and security that is baked in from the very first commit.',
  metrics: [                                       // PLACEHOLDER numbers
    { n: 120, suffix: '+', label: 'Pipelines built', bar: 0.86 },
    { n: 99.99, suffix: '%', label: 'Uptime kept', dec: 2, bar: 0.99 },
    { n: 40, suffix: '%', label: 'Cloud cost cut', bar: 0.4 },
    { n: 5, suffix: ' min', label: 'Commit → prod', bar: 0.7 }
  ],

  // TOOLCHAIN — one card per group
  stack: [
    { icon: 'cloud', title: 'Cloud', level: 0.9, tools: ['AWS', 'Azure', 'GCP', 'CloudFront', 'Route 53'] },
    { icon: 'box', title: 'Containers', level: 0.92, tools: ['Docker', 'Kubernetes', 'Helm', 'EKS', 'Karpenter'] },
    { icon: 'code', title: 'Infra as Code', level: 0.88, tools: ['Terraform', 'Ansible', 'Pulumi', 'CloudFormation'] },
    { icon: 'flow', title: 'CI / CD', level: 0.9, tools: ['GitHub Actions', 'Jenkins', 'GitLab CI', 'Argo CD'] },
    { icon: 'shield', title: 'DevSecOps', level: 0.82, tools: ['Trivy', 'SonarQube', 'Snyk', 'OWASP ZAP', 'Vault'] },
    { icon: 'pulse', title: 'Observability', level: 0.85, tools: ['Prometheus', 'Grafana', 'Loki', 'ELK', 'Datadog'] }
  ],

  // WORK — shown as "deployments". Add a screenshot with img: 'work/name.webp' (put it in public/img/work/)
  projects: [                                      // PLACEHOLDER projects
    { slug: 'zero-downtime-k8s', title: 'Zero-Downtime K8s Platform', desc: 'Blue/green deploys on EKS with Argo CD and automatic rollback.', stack: ['EKS', 'Argo CD', 'Helm'], m: ['0s downtime', '40 svc'], img: '' },
    { slug: 'terraform-landing-zone', title: 'Multi-Account Landing Zone', desc: 'Reusable Terraform modules for 12 AWS accounts with guardrails.', stack: ['Terraform', 'AWS Org', 'SCP'], m: ['12 accounts', '-35% cost'], img: '' },
    { slug: 'devsecops-pipeline', title: 'Secure CI Pipeline', desc: 'SAST, SCA, secrets and image scanning gating every merge.', stack: ['GitHub Actions', 'Trivy', 'Snyk'], m: ['0 criticals', '6 gates'], img: '' },
    { slug: 'observability-stack', title: 'Observability Stack', desc: 'Metrics, logs and traces with SLO alerts that page the right person.', stack: ['Prometheus', 'Grafana', 'Loki'], m: ['-60% MTTR', '200 alerts'], img: '' },
    { slug: 'gitops-autoscale', title: 'GitOps Autoscaling', desc: 'Event-driven scaling that handles 10x traffic spikes on its own.', stack: ['KEDA', 'Karpenter', 'Kafka'], m: ['10x spikes', 'auto'], img: '' }
  ],

  // EXPERIENCE — newest first, shown like a git log
  experience: [                                    // PLACEHOLDER history
    { hash: 'a3f9c21', tag: 'HEAD', when: '2025 — now', role: 'DevOps Engineer', org: 'Company Name', note: 'Own the CI/CD platform and Kubernetes clusters for 40+ services.' },
    { hash: '7c2d9aa', tag: 'v2', when: '2024 — 2025', role: 'Cloud Engineer', org: 'Company Name', note: 'Moved workloads to AWS with Terraform and cut infra cost by a third.' },
    { hash: '1f60b3e', tag: 'v1', when: '2023 — 2024', role: 'DevOps Intern', org: 'Company Name', note: 'Built my first pipelines, Dockerised legacy apps and learned on-call.' },
    { hash: '0000001', tag: 'init', when: '2022', role: 'git init', org: 'Started the journey', note: 'Linux, networking, Bash, and a lot of broken builds.' }
  ],

  // SERVICES
  services: [
    ['01', 'CI/CD Pipelines', 'From commit to production in minutes, with tests and approvals built in.'],
    ['02', 'Cloud Architecture', 'Secure, scalable AWS / Azure foundations written as code.'],
    ['03', 'Kubernetes', 'Cluster design, GitOps, autoscaling and day-2 operations.'],
    ['04', 'DevSecOps', 'Security gates, secrets management and compliance, shifted left.']
  ]
}
