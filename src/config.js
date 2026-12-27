// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE — all your text lives here.
//  Anything marked PLACEHOLDER is sample content: replace it with your real details.
// ─────────────────────────────────────────────────────────────
export const profile = {
  name: ['ULLAS', 'KUMAR'],
  role: 'DevOps Engineer',                         // PLACEHOLDER – your title
  tagline: ['AUTOMATE. DEPLOY.', 'SCALE. REPEAT.'],
  email: 'contact.ullaskumar@gmail.com',
  location: 'Bengaluru, India',
  year: 2026,

  socials: [
    { label: 'GITHUB', href: 'https://github.com/k-ullas-kumar' },
    { label: 'LINKEDIN', href: 'https://www.linkedin.com/in/k-ullas-kumar' },
    { label: 'EMAIL', href: 'mailto:contact.ullaskumar@gmail.com' }
  ],

  // ABOUT
  about:
    'I am a DevOps Engineer at Upstars Softech in Bengaluru. I deploy production applications on AWS, automate releases with GitHub Actions and Docker, and keep Linux servers, databases, and cloud delivery stable. I also write infrastructure with Terraform and scan container images before a release goes live, so teams can ship with a clear, repeatable path.',
  metrics: [
    { n: 10, suffix: '+', label: 'Projects deployed', bar: 0.95 },
    { n: 8, suffix: '+', label: 'Production apps run', bar: 0.8 },
    { n: 5, suffix: '+', label: 'DevOps roles', bar: 0.55 },
    { n: 7, suffix: '+', label: 'Core skill areas', bar: 0.72 }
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

  // WORK — shown as "deployments". Screenshots live in public/img/work/
  projects: [
    {
      slug: 'terraform-aws',
      title: 'AWS Infrastructure Automation using Terraform',
      desc: 'I built this AWS environment as code. Terraform creates the VPC, security groups, and EC2 with variables, outputs, and state, and I finish the Linux hosts over SSH and the AWS CLI so the setup can be repeated without console clicks.',
      stack: ['Terraform', 'AWS', 'Linux'],
      m: ['IaC', 'end to end'],
      img: 'work/terraform-aws.webp'
    },
    {
      slug: 'cicd-docker',
      title: 'CI/CD Pipeline for Docker Application',
      desc: 'A push is enough to release. GitHub Actions tests, builds, and deploys a Dockerized Python app to AWS EC2. I own the Dockerfile, the Linux release path, and the troubleshooting when a deploy fails.',
      stack: ['GitHub Actions', 'Docker', 'AWS'],
      m: ['on push', 'EC2'],
      img: 'work/cicd-docker.webp'
    },
    {
      slug: 'devsecops-trivy',
      title: 'DevSecOps Pipeline with Container Security Scanning',
      desc: 'Security is part of the release. GitHub Actions builds the container image, Trivy scans it, and only a clean build moves forward. Credentials stay out of the repository, and IAM is handled as part of the deploy.',
      stack: ['GitHub Actions', 'Docker', 'Trivy'],
      m: ['image scan', 'IAM'],
      img: 'work/devsecops-trivy.webp'
    },
    {
      slug: 'hrms-aws',
      title: 'HRMS – Human Resource Management System',
      desc: 'I deployed this production HRMS on AWS and continue to run it. The database moved from SQLite to PostgreSQL, releases go through GitHub Actions, SSM, and Docker, and CloudFront with AWS WAF sits in front of the application.',
      stack: ['AWS', 'Docker', 'PostgreSQL', 'CloudFront', 'WAF'],
      m: ['production', 'WAF'],
      img: 'work/hrms-aws.webp'
    },
    {
      slug: 'recruitment-crm',
      title: 'Recruitment CRM – Customer Relationship Management System',
      desc: 'This production CRM runs on EC2 behind Nginx, with a Node.js service on PM2 and Amazon RDS PostgreSQL. I set up the GitHub Actions deploys, domain, S3 file storage, SMTP, and the monitoring that keeps the service steady.',
      stack: ['AWS EC2', 'RDS', 'Nginx', 'PM2', 'GitHub Actions'],
      m: ['production', 'RDS'],
      img: 'work/recruitment-crm.webp'
    },
    {
      slug: 'lms-cloud',
      title: 'LMS – Learning Management System',
      desc: 'I deployed and maintained this LMS, including application infrastructure, database connectivity, and the Linux servers underneath. Docker releases, environment configuration, and deploy troubleshooting keep the platform available.',
      stack: ['AWS', 'Docker', 'Linux', 'PostgreSQL', 'CI/CD'],
      m: ['Docker', 'Linux'],
      img: 'work/lms-cloud.webp'
    },
    {
      slug: 'job-portal',
      title: 'Job Portal – Job Application Platform',
      desc: 'I deployed and maintained this production Job Portal, covering the frontend, backend, server configuration, and application connectivity. Production fixes included API routing, HTTP 404s, and rate-limit failures.',
      stack: ['AWS', 'Linux', 'Docker', 'Nginx', 'CI/CD'],
      m: ['production', 'Nginx'],
      img: 'work/job-portal.webp'
    },
    {
      slug: 'company-websites',
      title: 'Company Websites – Multi-Application Cloud Deployment',
      desc: 'I deployed and maintained several company websites on Lightsail, EC2, S3, and CloudFront. The work covered Linux, Nginx, DNS, SSL, server security, file storage, cost-aware hosting, and production troubleshooting.',
      stack: ['Lightsail', 'EC2', 'S3', 'CloudFront', 'Nginx'],
      m: ['SSL', 'CloudFront'],
      img: 'work/company-websites.webp'
    }
  ],

  // EXPERIENCE — newest first, shown like a git log
  experience: [
    { hash: 'a3f9c21', tag: 'HEAD', when: 'Oct 2026 — Present', role: 'DevOps Engineer', org: 'Upstars Softech Private Limited', note: 'On-site in Bengaluru. I deploy and operate production applications on AWS, with CI/CD, Docker, Linux, and cloud delivery.' },
    { hash: '7c2d9aa', tag: 'freelance', when: 'May 2026 — Oct 2026', role: 'DevOps Freelance', org: 'Self-Employed', note: 'Remote from Bengaluru. I delivered cloud deployments for client applications, including servers, domains, SSL, storage, and release pipelines.' },
    { hash: '1f60b3e', tag: 'intern', when: 'Feb 2026 — May 2026', role: 'DevOps Intern', org: 'Rooman Technologies Pvt Ltd', note: 'Remote internship. I built hands-on foundations in Linux, Git, Docker, and cloud deployment workflows.' }
  ],

  // SERVICES
  services: [
    ['01', 'CI/CD Pipelines', 'I build GitHub Actions pipelines that test, package, and deploy applications so releases stay repeatable.'],
    ['02', 'Cloud Deployment', 'I deploy and run applications on AWS, including EC2, S3, CloudFront, DNS, SSL, and Linux servers.'],
    ['03', 'Containers', 'I package services with Docker and keep the release path, host setup, and runtime configuration consistent.'],
    ['04', 'DevSecOps', 'I add image scanning and safer release checks so security is handled before software reaches production.']
  ]
}
