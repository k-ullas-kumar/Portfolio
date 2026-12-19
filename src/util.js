export const IMG = import.meta.env.BASE_URL + 'img/'

// Split text into <span class="ch"> letters and return them.
export function splitChars(el, text) {
  el.textContent = ''
  for (const c of text) {
    const s = document.createElement('span')
    s.className = 'ch'
    s.textContent = c === ' ' ? ' ' : c
    el.appendChild(s)
  }
  return [...el.children]
}

// Wrap each word in <span class="w"> and return them.
export function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/)
  el.textContent = ''
  return words.map((w) => {
    const s = document.createElement('span')
    s.className = 'w'
    s.textContent = w + ' '
    el.appendChild(s)
    return s
  })
}
