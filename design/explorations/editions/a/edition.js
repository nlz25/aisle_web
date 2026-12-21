(() => {
  'use strict'
  const find = s => document.querySelector(s)
  const all = s => Array.from(document.querySelectorAll(s))
  // Preserve bookmarks from the old single-page homepage.
  if (document.body.classList.contains('ea-index')) {
    const destinations = new Map([
      ['#team', 'team.html'], ['#network', 'network.html'],
      ['#results', 'leaderboard.html'], ['#experiments', 'tasks.html'],
      ['#join', '#contribute']
    ])
    function followBookmark() {
      const target = destinations.get(location.hash)
      if (target) location.replace(target)
    }
    window.addEventListener('hashchange', followBookmark)
    followBookmark()
  }
  // The mobile toggle opens the same navigation used on desktop.
  const header=find('.ea-top')
  const nav=header.querySelector('nav')
  const links=document.createElement('div')
  links.id='ea-menu'
  links.className='ea-links'
  const quick=document.createElement('div')
  quick.className='ea-quick'
  const toggle=document.createElement('button')
  toggle.type='button'
  toggle.setAttribute('aria-controls',links.id)
  toggle.innerHTML='<span aria-hidden="true"></span>'
  quick.append(toggle)
  links.append(nav,header.querySelector('.ea-external'))
  header.append(quick,links)
  function setMenu(open){
    links.classList.toggle('open',open)
    toggle.setAttribute('aria-expanded',String(open))
    toggle.setAttribute('aria-label',open?'Close menu':'Menu')
  }
  setMenu(false)
  toggle.onclick=()=>setMenu(!links.classList.contains('open'))
  document.addEventListener('click',e=>{
    if(links.classList.contains('open')&&!toggle.contains(e.target))setMenu(false)
  })
  document.addEventListener('focusin',e=>{
    if(links.classList.contains('open')&&!header.contains(e.target))setMenu(false)
  })
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&links.classList.contains('open')){setMenu(false);toggle.focus()}
  })
  matchMedia('(min-width:801px)').addEventListener('change',()=>setMenu(false))
  for (const group of all('.ea-email')) {
    const email = group.querySelector('a')
    const copy = group.querySelector('[data-copy]')
    const status = group.querySelector('[role=status]')
    if (!copy) continue
    let timer
    email.addEventListener('click', () => {
      status.textContent = 'No email app? Use the copy icon.'
      clearTimeout(timer)
      timer = setTimeout(() => { status.textContent = '' }, 4200)
    })
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email.textContent)
        status.textContent = 'Copied'
      } catch {
        const range = document.createRange()
        range.selectNodeContents(email)
        const selection = getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        let ok = false
        try { ok = document.execCommand('copy') } catch {}
        if (ok) selection.removeAllRanges()
        status.textContent = ok ? 'Copied' : 'Address selected for copying'
      }
      clearTimeout(timer)
      timer = setTimeout(() => { status.textContent = '' }, 2800)
    })
  }

  const dialog = find('.ea-cinema')
  if (!dialog) return
  const video = dialog.querySelector('video')
  const intro = video.getAttribute('src')
  const fileLink = find('#ea-file')
  fileLink.hidden = !(video.requestFullscreen || video.webkitEnterFullscreen)
  fileLink.onclick = () => {
    if (video.requestFullscreen) video.requestFullscreen().catch(()=>video.webkitEnterFullscreen?.())
    else video.webkitEnterFullscreen?.()
  }
  function screen(path, name, description, poster) {
    video.pause()
    video.poster = poster
    video.setAttribute('src', path)
    video.setAttribute('aria-label', name)

    find('#ea-now').textContent = name
    find('#ea-film-caption').textContent = description
    dialog.showModal()
    video.play().catch(() => {}) // Native play control remains available.
  }
  for (const b of all('[data-intro]')) b.onclick = () =>
    screen(intro, 'AISLE · Introduction', "AI Scientists' Last Exam", 'assets/aisle/intro-drawing.svg')
  dialog.querySelector('button').onclick = () => dialog.close()
  dialog.onclose = () => video.pause()
  dialog.onclick = e => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close()
  }
})()
