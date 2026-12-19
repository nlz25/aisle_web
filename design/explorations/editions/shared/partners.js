(() => {
 const viewport = document.querySelector('.partners-window')
 const track = viewport.querySelector('.partners-track')
 if (!track.animate) return
 const list = track.firstElementChild
 const reduced = matchMedia('(prefers-reduced-motion: reduce)')
 const period = Math.max(50000, list.children.length * 3000)
 let motion, drag, hovering = false

 function sync() {
   if (!motion) return
   if (hovering || drag || viewport.matches(':focus-visible')) motion.pause()
   else motion.play()
 }
 function configure() {
   if (reduced.matches) {
     motion?.cancel()
     motion = drag = null
     track.querySelector(':scope > ul[aria-hidden="true"]')?.remove()
     viewport.classList.remove('is-rolling')
     return
   }
   const copy = list.cloneNode(true)
   copy.setAttribute('aria-hidden', 'true')
   track.append(copy)
   viewport.scrollLeft = 0
   viewport.classList.add('is-rolling')
   motion = track.animate([{transform:'translateX(0)'}, {transform:'translateX(-50%)'}],
                          {duration:period, iterations:Infinity})
   sync()
 }
 function seek(time) {
   motion.currentTime = (time % period + period) % period
 }
 viewport.addEventListener('pointerenter', event => {
   hovering = event.pointerType === 'mouse'
   sync()
 })
 viewport.addEventListener('pointerleave', () => { hovering = false; sync() })
 viewport.addEventListener('focus', sync)
 viewport.addEventListener('blur', sync)
 viewport.addEventListener('keydown', event => {
   if (!motion || !['ArrowLeft','ArrowRight'].includes(event.key)) return
   event.preventDefault()
   motion.pause()
   seek(motion.currentTime + (event.key === 'ArrowRight' ? 1 : -1) * period / list.children.length)
 })
 viewport.addEventListener('pointerdown', event => {
   if (!motion || !event.isPrimary || event.button !== 0) return
   drag = {id:event.pointerId, x:event.clientX, time:motion.currentTime}
   viewport.setPointerCapture(event.pointerId)
   sync()
 })
 viewport.addEventListener('pointermove', event => {
   if (drag?.id === event.pointerId) seek(drag.time + (drag.x - event.clientX) * period / list.offsetWidth)
 })
 viewport.addEventListener('lostpointercapture', event => {
   if (drag?.id === event.pointerId) { drag = null; sync() }
 })
 reduced.addEventListener('change', configure)
 configure()
})()
