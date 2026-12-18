(() => {
  'use strict'
  const letter = document.querySelector('#letter')
  if (!letter) return
  const sample = document.querySelector('#sample')
  const feedback = document.querySelector('#draft-guidance')
  const copy = document.querySelector('#copy-letter')
  const dialog = document.querySelector('#contribute')
  const trigger = document.querySelector('.propose')
  const example = 'I study materials for batteries. Could an AI scientist find a coating that slows capacity loss?\n\nI\'d like to give it ten trials to choose which coatings to test, then compare its best result with an uncoated cell.'
  let draft = letter.value
  function edit() {
    copy.disabled = !letter.value.trim() || letter.readOnly
    feedback.textContent = ''
  }
  letter.addEventListener('input',edit)
  sample.onclick = () => {
    if (!letter.readOnly) draft = letter.value
    letter.readOnly = !letter.readOnly
    letter.value = letter.readOnly ? example : draft
    letter.scrollTop = 0
    sample.textContent = letter.readOnly ? 'My draft' : 'See example'
    sample.setAttribute('aria-pressed',String(letter.readOnly))
    edit()
    if (!letter.readOnly) letter.focus()
  }
  copy.onclick = async () => {
    const message = 'Hi Xu,\n\n' + letter.value.trim()
    let copied = false
    try {
      await navigator.clipboard.writeText(message)
      copied = true
    } catch {
      const buffer = document.createElement('textarea')
      buffer.value = message
      buffer.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
      dialog.append(buffer)
      buffer.select()
      try { copied = document.execCommand('copy') } catch {}
      buffer.remove()
      if (copied) copy.focus()
      else {letter.focus();letter.select()}
    }
    feedback.textContent = copied ? 'Copied. Paste the message into a Slack chat with Xu Huang.' : 'Draft selected. Use your device\'s Copy command.'
  }
  edit()

  function syncDialog() {
    if (location.hash === '#contribute') {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) dialog.close()
  }
  document.querySelector('#close-proposal').onclick = () => dialog.close()
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close()
  })
  dialog.addEventListener('close', () => {
    if (location.hash === '#contribute') history.replaceState(null,'',location.pathname + location.search)
    trigger.focus({preventScroll:true})
  })
  window.addEventListener('hashchange', syncDialog)
  syncDialog()
})()
