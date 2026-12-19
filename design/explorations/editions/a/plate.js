(()=>{
// An explanatory drawing. Only the plate addresses are drawn from the run.
// The height function is illustrative, never used for plotting measurements.
const $ = s => document.querySelector(s)
const repeat = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('')
const xy = p => p.map(n=>+n.toFixed(2)).join(',')
const line = (d,w=1,alpha=1,extras='') => '<path d="'+d+'" stroke-width="'+w+'" opacity="'+alpha+'" '+extras+'/>'
const circle = (p,r,fill,stroke='none',w=1) => '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const path = points => 'M'+points.map(xy).join('L')
const along = (n,f) => path(Array.from({length:n+1},(_,i)=>f(i/n)))
const ink='var(--plate-ink)', rust='var(--plate-point)', paper='var(--plate-paper)'
const project=(u,v,h=0)=>[400+1.23*u-.96*v,404+.34*u+.58*v-h]
const plane=(drawing,h=0)=>'<g transform="matrix(1.23 .34 -.96 .58 400 '+(404+h)+')">'+drawing+'</g>'
const site=(i,j)=>[(i-5.5)*32,(j-3.5)*32]
const abc='ABCDEFGH'
function hypothesis(u,v){
 const peak=(i,j,r,s)=>Math.exp(-(((u-i)/r)**2+((v-j)/s)**2))
 const z=152+185*peak(34,-6,67,70)+88*peak(-120,46,64,65)
     +39*peak(172,70,55,57)-42*peak(-40,90,60,48)
     -40*peak(129,-33,50,78)+17*Math.sin(.033*u+.022*v)
 return project(u,v,z-36*peak(132,102,63,66))
}
function microplate(){
 const rim='M-197 -118L-181 -134H188Q197 -134 197 -125V125Q197 134 188 134H-188Q-197 134 -197 125Z'
 const edge=(z,fill)=>plane(line(rim,.97,1,'fill="'+fill+'"'),z)
 const walls=[[-196,126],[191,131],[196,-126]].map(p=>project(...p))
 const face=edge(0,paper)+plane('<rect x="-186" y="-123" width="372" height="246" rx="8" stroke-width=".64"/>'+
 repeat(8,j=>repeat(12,i=>{
   const [x,y]=site(i,j)
   return '<g transform="translate('+x+' '+y+')">'+
     '<circle r="11.6" stroke-width=".8"/><circle r="9.6" stroke-width=".53"/>'+
     line('M-9.4 -1A9.5 9.5 0 0 1 9.3 -2Q-3 -14 -9.4 -1Z',.3,.7,'fill="'+ink+'"')+'</g>'
 })))
 const hatch= repeat(189,k=>line('M'+xy(k<113?project(-186+3.31*k,134):project(197,124-(k-113)*3.3))+'v21',k<113?.48:1.05,.6))
 const text=(u,v,s)=>'<text x="'+project(u,v)[0]+'" y="'+(project(u,v)[1]+40)+'">'+s+'</text>'
 return '<g stroke="'+ink+'" fill="none" stroke-linejoin="round">'+edge(26,'var(--plate-side)')+
   line(path(walls.concat(walls.slice().reverse().map(([x,y])=>[x,y+23])))+'Z',0,1,'fill="var(--plate-side)"')+
   edge(22,'var(--plate-edge)')+hatch+edge(3,paper)+face+'</g>'+
   '<g class="coords" fill="'+ink+'" text-anchor="middle">'+repeat(12,i=>text(site(i,0)[0],146,i+1))+
   repeat(8,j=>text(211,site(0,j)[1],abc[j]))+'</g>'
}
function surface(){
 // Lay down successive strips of ink, hiding the portions behind each fold.
 const row = v => along(144,t=>hypothesis(-176+352*t,v))
 const step=224/68
 let back=row(-112)
 const strips=repeat(68,i=>{
   const v=-112+(i+1)*step
   const front=row(v)
   const wash=front+'L'+back.slice(1).split('L').reverse().join('L')+'Z'
   const ruling=repeat(49,j=>along(2,t=>hypothesis(-176+j*352/48,v-step*(1-t))))
   back=front
   const boundary=row(v-step)
   return '<path d="'+wash+'" fill="'+paper+'" stroke="none"/>'+
     line(ruling,.82,.94)+line(boundary,i%4===0?1.36:1.02)+ (i===67?line(front,1.25):'')
 })
 return '<g stroke="var(--plate-mesh)" stroke-linejoin="round" fill="none">'+strips+
 line(along(90,t=>hypothesis(-176,224*t-112))+along(90,t=>hypothesis(176,224*t-112)),1.25)+'</g>'
}
// Project an illustrative search in the surface's own coordinates. The three
// registered samples link to their matching wells, not to a fitted error graph.
const samples=[[6,4,3],[3,5,6],[9,6,12]].map(([i,j,round])=>{
 const p=site(i,j)
 return {p,round,well:abc[j]+(i+1),base:project(...p),top:hypothesis(...p)}
})
function trajectory(){
 const [first,turn,last]=samples.map(s=>s.p)
 const segments=[
   [first,[-2,40],[-167,-8],turn],
   [turn,[-32,79],[-6,50],[40,64]],
   [[40,64],[86,78],[113,20],[128,51]],
   [[128,51],[138,72],[119,69],last]
 ]
 const points=[samples[0].top]
 let turnIndex
 for(const [a,b,c,d] of segments){
   for(let j=1;j<=64;j++){
     const t=j/64,s=1-t
     const p=a.map((x,k)=>s**3*x+3*s*s*t*b[k]+3*s*t*t*c[k]+t**3*d[k])
     points.push(hypothesis(...p))
   }
   if(d===turn)turnIndex=points.length-1
 }
 const lengths=[0]
 for(let i=1;i<points.length;i++){
   const [x,y]=points[i], [u,v]=points[i-1]
   lengths.push(lengths[i-1]+Math.hypot(x-u,y-v))
 }
 return {d:path(points),turn:lengths[turnIndex]/lengths.at(-1)}
}
function celestialChart(){
 const ticks=repeat(144,i=>'<path d="M0 -306v'+(i%12===0?12:i%3===0?6:3)+'" transform="rotate('+i*2.5+')" opacity="'+(i%12===0?.68:.29)+'"/>')
 return `<defs>
   <linearGradient id="mesh" gradientUnits="userSpaceOnUse" x1="0" y1="68" x2="0" y2="385">
   <stop stop-color="#ecf6fb"/><stop offset=".37" stop-color="#a6cce0"/><stop offset="1" stop-color="#547997"/>
   </linearGradient>
   <radialGradient id="slate" cx="31%" cy="22%" r="77%">
   <stop stop-color="#e9e9db"/><stop offset=".43" stop-color="#9ea8ab"/><stop offset=".73" stop-color="#37424d"/><stop offset="1" stop-color="#0a1017"/>
   </radialGradient>
   <pattern id="hatching" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><path stroke="#13191e" stroke-width=".78" d="M0 0H2"/></pattern>
  </defs>
  <g class="sky-chart" aria-hidden="true" transform="translate(401 309)" fill="none" stroke="#7e9cb2" stroke-width=".86" pointer-events="none">
   <circle r="293" opacity=".23" stroke-dasharray="1 4"/>
   ${ticks}
   <g transform="rotate(-26)">
    <ellipse rx="415" ry="171" opacity=".44"/>
    <ellipse rx="436" ry="190" opacity=".33" stroke-dasharray="4 7"/>
    <ellipse rx="364" ry="143" opacity=".22"/>
    <circle cx="-350" cy="-92" r="3.3" fill="#d9eff6" stroke="none"/>
    <circle cx="358" cy="-86.6" r="5.3" fill="url(#slate)" stroke="none"/>
   </g>
   <g transform="rotate(21)">
    <ellipse rx="345" ry="201" opacity=".2"/>
    <circle cx="-261" cy="-131.44" r="17" stroke-width=".5" fill="url(#slate)"/>
    <circle cx="-261" cy="-131.44" r="17" stroke="none" fill="url(#hatching)"/>
   </g>
  </g>`
}
function drawPlate(){
 const corners=[[-195,132],[195,132],[195,-132],[-195,-132]]
 const guides=corners.map(([u,v])=>{
   const top=project(u,v,171)
   return line(path([project(u,v),top]),.8,.7,'stroke-dasharray="3 5"')+line('M'+xy(top)+'m-4 0h8m-4 -4v8',1)
 }).join('')
 const spots=samples.map(({p,base,top,well,round})=>{
   const tag='Round '+round+' · '+well
   return '<a class="well-source" href="tasks.html?round='+round+'" aria-label="Inspect '+tag+'"><title>'+tag+'</title>'+
    '<g class="projection">'+line(path([base,top]),3,.9,'stroke="'+paper+'"')+
    line(path([base,top]),1.45,1,'stroke-dasharray="4 5"')+'</g>'+
    circle(top,5.6,ink,paper,1.7)+plane(circle(p,11.4,paper,rust,1.5))+
    plane('<circle class="sample-fill" cx="'+p[0]+'" cy="'+p[1]+'" r="9" fill="'+rust+'" stroke="none"/>')+
    circle(base,3.6,rust)+circle(base,20,'transparent')+circle(top,20,'transparent')+
    '<g class="well-legend" transform="translate('+xy(top)+')">'+circle([0,0],11,'none',rust,1.4)+
    '<rect x="-49" y="-45" width="98" height="26" rx="2" fill="'+ink+'"/><text text-anchor="middle" y="-26" font-size="16" fill="white" stroke="none">R'+String(round).padStart(2,'0')+' · '+well+'</text></g></a>'
 }).join('')
 const upper=hypothesis(55,-8),lower=project(-191,134)
 const notes='<g class="annotations">'+line(path([upper,[609,48],[755,48]]),.95)+
   circle(upper,3,rust)+ '<text x="755" y="36" text-anchor="end">Hypothesis</text>'+
   line(path([lower,[8,467],[8,521],[104,521]]),.95)+circle(lower,2.8,ink)+
   '<text x="8" y="550">Evidence</text></g>'
 const route=trajectory()
 const trace='<g class="search-path" stroke-linecap="round" stroke-linejoin="round" pointer-events="none">'+
   '<defs><path id="route" d="'+route.d+'" pathLength="1"/></defs>'+
   '<use href="#route" stroke="'+paper+'" stroke-width="5.8" opacity=".7"/>'+
   '<use href="#route" stroke="'+ink+'" stroke-width="1.8" stroke-dasharray=".002 .010"/>'+
   '<g id="trail" stroke-dasharray="1 1"><use href="#route" stroke="'+paper+'" stroke-width="6.4"/>'+
   '<use href="#route" stroke="'+ink+'" stroke-width="3.2"/></g></g>'
 const marker='<g id="probe" pointer-events="none">'+circle([0,0],11,'none',rust,1.35)+circle([0,0],7,rust,paper,2.6)+'</g>'
 $('#plate').innerHTML=celestialChart()+'<g stroke="'+ink+'" fill="none">'+guides+'</g>'+microplate()+surface()+
  '<g stroke="'+ink+'" fill="none">'+trace+spots+notes+marker+'</g>'
 animate(route.turn)
}
function animate(turn){
 const svg=$('#plate'), route=$('#route'), trail=$('#trail'), probe=$('#probe')
 const anchors=Array.from(svg.querySelectorAll('.well-source'))
 const total=route.getTotalLength()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const duration=10800
 let elapsed=0,frame=0,previous=0,visible=true
 let current=-1,previousPosition
 function paint(position,opacity=1,highlight=-1){
   if(position!==previousPosition){
     previousPosition=position
     trail.setAttribute('stroke-dashoffset',1-position)
     const p=route.getPointAtLength(position*total)
     probe.setAttribute('transform','translate('+p.x+' '+p.y+')')
   }
   trail.style.opacity=opacity
   probe.style.opacity=opacity
   if(current!==highlight){
     current=highlight
     anchors.forEach((a,k)=>a.classList.toggle('sampling',k===current))
   }
 }
 const smooth=x=>x*x*(3-2*x)
 function draw(){
   if(elapsed<700)paint(0,1,0)
   else if(elapsed<3450)paint(turn*smooth((elapsed-700)/2750))
   else if(elapsed<4400)paint(turn,1,1)
   else if(elapsed<8000)paint(turn+(1-turn)*smooth((elapsed-4400)/3600))
   else if(elapsed<10000)paint(1,1,2)
   else paint(1,1-smooth((elapsed-10000)/800))
 }
 function tick(now){
   if(previous)elapsed=(elapsed+Math.min(100,now-previous))%duration
   previous=now
   draw()
   frame=requestAnimationFrame(tick)
 }
 function sync(){
   cancelAnimationFrame(frame)
   previous=0
   if(reduced.matches){paint(1,1,2);return}
   draw()
   if(visible&&!document.hidden)frame=requestAnimationFrame(tick)
 }
 reduced.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(svg)
 sync()
}
drawPlate()
})()
