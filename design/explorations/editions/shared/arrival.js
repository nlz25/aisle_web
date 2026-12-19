// Reuse the loading image while the interactive scene initializes underneath.
// The wipe never seeks the replay or changes the user's camera.
function showLabIntro(){
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const direct=['variant','task','model','round','camera','replay','review','view','q']
 const photo=host.querySelector('.page-start img')
 if(!photo||motion.matches||direct.some(key=>params.has(key)))return

 const intro=document.createElement('div')
 intro.className='lab-intro'
 intro.setAttribute('aria-hidden','true')
 const frame=document.createElement('div')
 const reveal=document.createElement('div')
 reveal.className='lab-reveal'
 const sim=new Image()
 sim.alt=''
 sim.src='assets/workcell/sim-overhead.webp'
 reveal.append(sim)
 frame.append(photo,reveal)
 intro.append(frame)
 $('#studio').append(intro)

 const listeners=new AbortController()
 const options={capture:true,passive:true,signal:listeners.signal}
 let fallback,deadline=setTimeout(finish,3500)
 function finish(){
   clearTimeout(fallback)
   clearTimeout(deadline)
   listeners.abort()
   intro.remove()
 }
 function skipOnInput(doc){
   for(const type of ['pointerdown','keydown','wheel','click'])doc?.addEventListener(type,finish,options)
 }
 skipOnInput(document)
 // Let WebGL finish its first heavy draw before moving the divider. The
 // lightweight export can still play the wipe while it downloads the meshes.
 const firstFrame=new Promise(resolve=>{
   fallback=setTimeout(resolve,1800)
   window.addEventListener('message',event=>{
     if(event.source!==viewer?.contentWindow)return
     const m=event.data
     if(m?.type==='aisle-ready')skipOnInput(viewer.contentDocument)
     if(m?.type==='aisle-error')finish()
     if(m?.type==='aisle-state'&&m.task===run.task&&m.model===run.model)resolve()
   },options)
 })
 window.addEventListener('pagehide',finish,options)
 motion.addEventListener('change',finish,options)
 intro.addEventListener('animationend',event=>{
   if(event.target===intro)finish()
 },options)
 Promise.all([sim.decode(),photo.decode(),firstFrame]).then(()=>{
   if(!intro.isConnected)return
   clearTimeout(fallback)
   clearTimeout(deadline)
   deadline=setTimeout(finish,4000)
   intro.classList.add('playing')
 },finish)
}
showLabIntro()
