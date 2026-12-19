// Resolve the palette before the first paint, even on a direct link to a run.
(() => {
  'use strict'
  const root = document.documentElement
  const media = matchMedia('(prefers-color-scheme: dark)')
  const key = 'aisle.edition-a.theme'
  const icon = document.querySelector('link[rel="icon"]')
  const ink = icon.getAttribute('href')
  const night = 'assets/brand/aisle-night.svg'
  const bar = document.querySelector('meta[name="theme-color"]')
  const choice = value => value === 'dark' || value === 'light' ? value : null
  // The single-file share can pass a choice between sandboxed pages.
  let preference = choice(root.dataset.theme)
  function readPreference() {
    try { preference = choice(localStorage.getItem(key)) } catch {}
  }
  const current = () => preference || (media.matches ? 'dark' : 'light')
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'ea-theme'
  button.innerHTML = `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
    <path class="moon" d="M20.9 14.1A9.2 9.2 0 0 1 9.9 3.1a9.2 9.2 0 1 0 11 11Z"/>
    <g class="sun"><circle cx="12" cy="12" r="4.25"/><path d="M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8m0-14.8-1.8 1.8M6.4 17.6l-1.8 1.8"/></g>
  </svg>`
  function apply() {
    const theme = current()
    const dark = theme === 'dark'
    root.dataset.theme = theme
    bar.content = dark ? '#080b10' : '#faf8f2'
    icon.href = dark ? night : ink
    button.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
    button.setAttribute('aria-label', button.title)
    window.dispatchEvent(new Event('aisle-themechange'))
  }
  readPreference()
  apply()
  button.onclick = () => {
    preference = current() === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem(key, preference) } catch {}
    apply()
  }
  media.addEventListener('change', () => { if (!preference) apply() })
  window.addEventListener('storage', e => {
    if (e.key !== key && e.key !== null) return
    preference = choice(e.newValue)
    apply()
  })
  window.addEventListener('pageshow', e => {
    if (!e.persisted) return
    readPreference()
    if (current() !== root.dataset.theme) apply()
  })
  document.addEventListener('DOMContentLoaded', () => {
    const compact = matchMedia('(max-width: 800px)')
    const menu = document.querySelector('.ea-quick button[aria-controls]')
    const external = document.querySelector('.ea-external')
    function place() {
      if (compact.matches) menu.before(button)
      else external.append(button)
    }
    place()
    compact.addEventListener('change', place)
  })
})()
