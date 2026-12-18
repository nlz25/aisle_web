// Both page scripts render synchronously on defer. If either fails, keep the
// page usable, including the current run parameters, instead of losing main.
document.addEventListener('DOMContentLoaded', () => {
 const main = document.querySelector('main[aria-busy="true"]')
 if (!main) return
 const notice = document.createElement('div')
 notice.className = 'page-start'
 notice.setAttribute('role','alert')
 notice.textContent = main.id === 'tasks' ? 'Experiment could not load.' : 'Leaderboard could not load.'
 const retry = document.createElement('button')
 retry.type = 'button'
 retry.onclick = () => location.reload()
 retry.textContent = 'Reload'
 notice.append(retry)
 if (main.shadowRoot) main.shadowRoot.replaceChildren(document.createElement('slot'))
 main.replaceChildren(notice)
 main.removeAttribute('aria-busy')
})
