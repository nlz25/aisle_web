// Older local and standalone previews used the same Team page for both views.
(() => {
  function redirectNetwork() {
    const link = document.querySelector('header a[href="network.html"]')
    if (location.hash === '#network' && link) location.replace(link.href)
  }
  window.addEventListener('hashchange', redirectNetwork)
  redirectNetwork()
})()
