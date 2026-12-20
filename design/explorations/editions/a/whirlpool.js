// M51. Keep the original files intact for the source viewer.
;(() => {
 const by=id=>document.getElementById(id)
 const host=by('sky-art'), source=by('sources')
 const sheet=by('manuscript-source').dataset.src
 const choices=Array.from(by('choices').querySelectorAll('button'))
 const hubbleSource=by('hubble-source')
 const hubble=hubbleSource.dataset.src

 function initNight(){
  let rand=2718
  const unit=()=>((rand=Math.imul(1664525,rand)+1013904223>>>0)/4294967296)
  by('dust').innerHTML='<svg viewBox="0 0 1650 1000" preserveAspectRatio="xMidYMid slice" fill="var(--sky-mid)">'+
   Array.from({length:1150},()=>{
    const x=unit()*1650,y=unit()*1000,r=.34+unit()**5*1.1
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" opacity="${(.2+.53*unit()).toFixed(2)}"/>`
   }).join('')+'</svg>'

  // Landmarks in the drawing and in the 800 × 600 Hubble view (including its vertical inset).
  const sketch=[[327,276],[635,264]], photo=[[309.4,291.8],[668.2,210]]
  function difference([[a,b],[c,d]]){return [c-a,d-b]}
  const [dx,dy]=difference(photo), [u,v]=difference(sketch)
  const s=(u*dx+v*dy)/(dx*dx+dy*dy), t=(v*dx-u*dy)/(dx*dx+dy*dy)
  // One rotation, one uniform scale and a translation. Neither arm is redrawn.
  const tx=sketch[0][0]-s*photo[0][0]+t*photo[0][1]
  const ty=sketch[0][1]-t*photo[0][0]-s*photo[0][1]
  const transform=`matrix(${s} ${t} ${-t} ${s} ${tx} ${ty})`
  const scene=by('scene')
  scene.innerHTML=`<span id="paper-side">
   <svg class="rosse-art" viewBox="0 0 800 600" aria-hidden="true">
    <defs>
     <clipPath id="page-boundary"><path d="M23 52L767 33L770 557H30Z"/></clipPath>
     <!-- Use the scan's inverted sRGB luminance as opacity, keeping the original
          contrast (1.36) and brightness (1.29) while letting stars show through. -->
     <filter id="paper-ink" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
      <feColorMatrix values="0 0 0 0 1
                             0 0 0 0 .985
                             0 0 0 0 .955
                             -.373 -1.255 -.127 1.522 0"/>
     </filter>
     <radialGradient id="paper-falloff">
      <stop offset=".67" stop-color="white"/>
      <stop offset=".82" stop-color="white" stop-opacity=".78"/>
      <stop offset=".94" stop-color="white" stop-opacity=".13"/>
      <stop offset="1" stop-color="white" stop-opacity="0"/>
     </radialGradient>
     <!-- At the margins keep strong pencil strokes, without the grain of the paper. -->
     <clipPath id="paper-notes">
      <path d="M26 51H148V113H81L66 178H27Z M610 361L768 339V503L758 557H564Z"/>
     </clipPath>
     <filter id="note-ink" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
      <feComponentTransfer>
       <feFuncA type="gamma" amplitude="1.28" exponent="1.45" offset="-.065"/>
      </feComponentTransfer>
     </filter>
     <mask id="paper-sky" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="600" mask-type="alpha">
      <g fill="url(#paper-falloff)">
       <ellipse cx="356" cy="285" rx="323" ry="267"/>
       <ellipse cx="341" cy="137" rx="225" ry="100"/>
       <ellipse cx="297" cy="408" rx="246" ry="112" transform="rotate(-16 297 408)"/>
       <ellipse cx="583" cy="244" rx="181" ry="176"/>
      </g>
     </mask>
    </defs>
    <g clip-path="url(#page-boundary)">
     <g mask="url(#paper-sky)">
      <g id="paper-scan" class="rosse-print">
       <image width="800" height="600" href="${sheet}"/>
      </g>
     </g>
     <use href="#paper-scan" clip-path="url(#paper-notes)" filter="url(#note-ink)"/>
    </g>
   </svg>
  </span>
  <span id="photo-side">
   <svg class="rosse-art" viewBox="0 0 800 600" aria-hidden="true">
   <defs>
    <!-- Let the page's star field show through around the two galaxies and their bridge. -->
    <radialGradient id="m51-falloff">
     <stop offset=".54" stop-color="white"/>
     <stop offset=".68" stop-color="white" stop-opacity=".93"/>
     <stop offset=".82" stop-color="white" stop-opacity=".5"/>
     <stop offset=".93" stop-color="white" stop-opacity=".1"/>
     <stop offset="1" stop-color="white" stop-opacity="0"/>
    </radialGradient>
    <mask id="m51-sky" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="600" mask-type="alpha">
     <g fill="url(#m51-falloff)">
      <ellipse cx="350" cy="300" rx="347" ry="274"/>
      <!-- Follow the outer arm and its red knots into the lower left corner. -->
      <ellipse cx="169" cy="338" rx="166" ry="180"/>
      <ellipse cx="100" cy="458" rx="99" ry="78" transform="rotate(17 100 458)"/>
      <ellipse cx="205" cy="475" rx="190" ry="90" transform="rotate(7 205 475)"/>
      <ellipse cx="515" cy="185" rx="234" ry="159"/>
      <ellipse cx="645" cy="208" rx="152" ry="178"/>
     </g>
    </mask>
   </defs>
   <g class="full-photo" transform="${transform}" mask="url(#m51-sky)">
    <image href="${hubble}" width="800" height="600"/>
   </g>
   </svg>
  </span>
  <svg class="rosse-art" viewBox="0 0 800 600" aria-hidden="true">
   <g clip-path="url(#page-boundary)">
    <g id="m51-seam">
     <path class="m51-divider" d="M-3 0L3 600" stroke-opacity=".82"/>
     <path class="m51-divider m51-grip" d="M-8 294l-6 6 6 6M8 294l6 6-6 6"/>
    </g>
   </g>
  </svg>`
  // Keep the screen-size photograph visible until the publication JPEG is decoded.
  const highRes=new Image()
  highRes.onload=()=>{
   hubbleSource.dataset.src=highRes.src
   scene.querySelector('.full-photo image').setAttribute('href',highRes.src)
   if(hubbleSource.hasAttribute('aria-current'))by('scan').src=highRes.src
  }
  highRes.src=hubbleSource.dataset.hd
  initComparison(scene)
 }

 function initComparison(scene){
  // The crease runs from (454, 41) to (459, 557) in the 800 × 600 scan.
  const fold=456.5, width=800
  const seam=by('m51-seam'), note=by('source-open')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let position=0, frame=0, drag=null, interacted=false
  function reveal(x){
   position=Math.max(0,Math.min(width,x))
   const shift='translate('+position+' 0)'
   seam.setAttribute('transform',shift)
   seam.setAttribute('opacity',Math.max(0,Math.min(1,(position-42)/32,(752-position)/32)))
   scene.style.setProperty('--split',position/width*100+'%')
   const percent=Math.round(position/width*100)
   host.setAttribute('aria-valuenow',percent)
   host.setAttribute('aria-valuetext',percent+'% Hubble, '+(100-percent)+'% manuscript')
   note.style.setProperty('--split',position/width*100+'%')
   note.hidden=position>=710
  }
  function takeControl(){
   interacted=true
   cancelAnimationFrame(frame)
  }
  function open(){
   if(interacted)return
   if(reduced.matches){reveal(fold);return}
   // A slow first paint (especially on 4K image decode) must not skip the start of the wipe.
   let elapsed=0,previous
   function sweep(now){
    if(previous!==undefined)elapsed+=Math.min(48,now-previous)
    previous=now
    const t=Math.min(1,(elapsed-850)/2100)
    if(t>0)reveal(fold*t*t*(3-2*t))
    if(t<1)frame=requestAnimationFrame(sweep)
   }
   frame=requestAnimationFrame(sweep)
  }
  reveal(0)
  if(document.readyState==='complete')open()
  else window.addEventListener('load',open,{once:true})
  reduced.addEventListener('change',()=>{
   if(reduced.matches&&!interacted){cancelAnimationFrame(frame);reveal(fold)}
  })

  function positionAt(e){
   const rect=host.getBoundingClientRect()
   return (e.clientX-rect.left)*width/rect.width
  }
  host.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||drag)return
   takeControl()
   host.setPointerCapture(e.pointerId)
   const offset=position-positionAt(e)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,offset:Math.abs(offset)<22?offset:0,moved:false}
   if(e.pointerType!=='touch')reveal(positionAt(e)+drag.offset)
  })
  host.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return
   if(!drag.moved&&e.pointerType==='touch'&&Math.abs(e.clientX-drag.x)<Math.max(4,Math.abs(e.clientY-drag.y)))return
   drag.moved=true
   reveal(positionAt(e)+drag.offset)
  })
  host.addEventListener('pointerup',e=>{
   if(drag?.id!==e.pointerId)return
   const x=positionAt(e)+drag.offset
   reveal(x<24?0:x>width-24?width:Math.abs(x-fold)<8?fold:x)
   drag=null
  })
  host.addEventListener('lostpointercapture',()=>{drag=null})
  host.addEventListener('keydown',e=>{
   const step=e.shiftKey?80:8
   const keys={Home:0,End:width,ArrowLeft:position-step,ArrowRight:position+step,
    ArrowDown:position-step,ArrowUp:position+step,PageDown:position-80,PageUp:position+80}
   if(!Object.hasOwn(keys,e.key))return
   e.preventDefault()
   takeControl()
   reveal(keys[e.key])
  })
 }
 // Preserve the single line when Times is unavailable. Allow wrapping at large text sizes.
 const headline=by('headline')
 let lastWidth
 function fitHeadline(){
  headline.style.removeProperty('--headline-scale')
  headline.style.whiteSpace='nowrap'
  const available=headline.clientWidth, needed=headline.scrollWidth
  headline.style.removeProperty('white-space')
  if(available && needed>available){
   headline.style.setProperty('--headline-scale',Math.max(.76,(available-2)/needed))
  }
 }
 new ResizeObserver(([entry])=>{
  if(entry.contentRect.width===lastWidth)return
  lastWidth=entry.contentRect.width
  fitHeadline()
 }).observe(headline.parentElement)
 document.fonts.ready.then(fitHeadline)
 initNight()

 const box=by('scan-window'), zoom=by('scan-zoom')
 function zoomScan(enlarged,e){
  const r=box.getBoundingClientRect()
  const x=e?.detail?(e.clientX-r.left)/r.width:.5, y=e?.detail?(e.clientY-r.top)/r.height:.5
  box.classList.toggle('enlarged',enlarged)
  zoom.setAttribute('aria-pressed',String(enlarged))
  zoom.setAttribute('aria-label',enlarged?'Fit source image':'Enlarge source image')
  box.scrollLeft=(box.scrollWidth-box.clientWidth)*x
  box.scrollTop=(box.scrollHeight-box.clientHeight)*y
 }
 zoom.onclick=e=>zoomScan(!box.classList.contains('enlarged'),e)
 const scan=by('scan'), credit=by('credit')
 choices.forEach(button=>{
  button.onclick=()=>{
   zoomScan(false)
   scan.src=button.dataset.src
   scan.alt=by('source-name').textContent+' · '+button.textContent
   credit.textContent=button.dataset.credit+' ↗'
   credit.href=button.dataset.url
   by('choices').querySelector('[aria-current]')?.removeAttribute('aria-current')
   button.setAttribute('aria-current','true')
  }
 })
 function showOriginal(){
  if(source.open)return
  by('manuscript-source').click()
  source.showModal()
 }
 by('source-open').onclick=showOriginal
 by('source-close').onclick=()=>source.close()
 source.addEventListener('click',e=>{const r=source.getBoundingClientRect();if(e.target===source&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))source.close()})
 function followHash(){
  if(location.hash==='#original')showOriginal()
 }
 source.onclose=()=>{
  if(location.hash==='#original')try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
 }
 window.addEventListener('hashchange',followHash)
 followHash()
})()
