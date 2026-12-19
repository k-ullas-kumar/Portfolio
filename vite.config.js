import { defineConfig } from 'vite'

// base './' lets the built site work on Netlify, Vercel, GitHub Pages sub-paths, etc.
export default defineConfig({
  base: './',
  server: { host: true }
})
