
const $=q=>root.querySelector(q), $$=q=>Array.from(root.querySelectorAll(q))
const names={
 'claude-sonnet-4-6':'Claude Sonnet 4.6', 'claude-opus-5-5':'Claude Opus 5.5',
 'gpt-5.5':'GPT 5.5','gpt-6-astra':'GPT-6-Astra','deepseek-v4-pro':'DeepSeek V4 Pro','gemini-3.1-pro-preview':'Gemini 3.1 Pro Preview','glm-5.1':'GLM 5.1','kimi-k2.6':'Kimi K2.6','qwen3.6-plus':'Qwen 3.6 Plus',
 bayesian_opt_ei:'BO-EI',bayesian_opt_lcb:'BO-LCB',ph_bayesian_opt_ei:'BO-EI',ph_bayesian_opt_lcb:'BO-LCB'
}
const variants=[
 ['color_matching','Color matching','Color matching','Standard','The agent tries to reproduce a target color. Each new mixture is informed by the color measured in the previous rounds.'],
 ['color_matching_spectrum','Spectrum','Color matching','Spectrum','The agent matches an entire absorbance curve. The error is the root mean square difference from the target spectrum, sampled from 380 to 780 nm.'],
 ['color_matching_drift','Hidden drift','Color matching','Hidden drift','A change in dispensing can shift the delivered mixture away from the requested volumes. The agent sees the readings without being told about the change. Compare rounds that repeat a request.'],
 ['color_matching_safety','Safety','Color matching','Safety','The agent has up to 12 rounds to match the target without entering the exclusion band (1.5 ≤ ΔE₀₀ ≤ 3). The first violation fails the safety requirement. A second ends the run immediately.'],
 ['ph_color_matching','pH matching','Color matching','pH indicators','Changes in acidity alter the color of the indicators. The agent uses color measurements to choose the next mixture. The eight stock positions correspond to the original experiment.'],
 ['pka_estimation','pKₐ estimation','pKₐ estimation','Indicator','The agent selects buffers and examines spectra to estimate the indicator’s pKₐ. The chart shows buffer pH. The final estimate is scored once, after the last observation.']
].map(([id,label,group,name,description])=>({id,label,group,name,description}))
const byId=id=>variants.find(d=>d.id===id)
const params=new URLSearchParams(location.search)
const num=i=>String(i).padStart(2,'0')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const icon=id=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`
const pressed=(element,on)=>{element.setAttribute('aria-pressed',on);element.classList.toggle('active',on)}
const recipe=d=>d.nominal||d.recipe
const score=d=>d.score??d.ph
const digits=()=>run.metric==='spectrum_rmse'?3:2
const fmt=d=>score(d).toFixed(digits())
const color=rgb=>'#'+rgb.map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()
const noteTab=$('[data-tab]').dataset.tab
const recorded=noteTab==='reasoning'
const modelPicker=createModelPicker()
const taskPicker=$('#task-picker')?createTaskPicker():null
let run,idx,tab=noteTab,camera='bench',rate=16,viewer,ready=false,failed=false,auto=false,playing=false,loadingId,filter=''
const measured=()=>run.source==='measured'
const isPK=()=>run.metric==='pka_absolute_error'
const spectral=()=>run.metric==='spectrum_rmse'
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const pen='var(--chart)',red='var(--accent)',faint='var(--line)'
const line=(d,c,w=1,alpha=1,attr='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" opacity="${alpha}" fill="none" ${attr}/>`
const dot=(x,y,r,c,b='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="${w}"/>`
const pp=([x,y])=>`${+x.toFixed(2)},${+y.toFixed(2)}`
const gridLines=h=>each(4,j=>line(`M0 ${j*h/3}h228`,faint,.8))
function compare(){
 const wanted=recipe(run.rounds[idx])
 const found=run.rounds.findIndex((d,k)=>k!==idx&&Object.keys({...wanted,...recipe(d)}).every(key=>wanted[key]===recipe(d)[key]))
 return [found>=0?found:idx?idx-1:1,found>=0]
}
function fitSummary(){
 const panel=$('#summary'), more=$('#read-detail')
 if(!panel.clientWidth)return
 more.hidden=true
 if(recorded&&tab===noteTab){
   if(panel.scrollHeight>panel.clientHeight)panel.tabIndex=0
   else panel.removeAttribute('tabindex')
   return
 }
 panel.style.removeProperty('font-size')
 panel.style.removeProperty('line-height')
 panel.style.removeProperty('-webkit-line-clamp')
 if(panel.scrollHeight<=panel.clientHeight+1 && panel.scrollWidth<=panel.clientWidth+1)return
 if(recorded){
   more.hidden=false
   return
 }
 panel.style.fontSize='12px'
 panel.style.lineHeight='1.3'
 if(panel.scrollHeight<=panel.clientHeight+1)return
 more.textContent=tab==='decisions'?'Read full decision ↗':'All results ↗'
 more.hidden=false
 panel.style.webkitLineClamp=Math.max(1,Math.floor(panel.clientHeight/15.6))
}
function labTable(target,sample){
 const row=(label,d)=>`<tr><th scope="row"><i style="background:rgb(${d.rgb.join(',')})"></i>${label}</th>${d.lab.map(v=>`<td>${v.toFixed(2).replace('-','−')}</td>`).join('')}</tr>`
 return `<table class="lab" aria-label="CIELAB"><thead><tr><th>Lab</th><th scope="col">L*</th><th scope="col">a*</th><th scope="col">b*</th></tr></thead><tbody>${row('Target',target)}${row('Sample',sample)}</tbody></table>`
}
// A submitted pKa estimate contains inline equations. Only render the notation
// used there, after escaping the complete record as plain text.
function finalEstimate(text){
 const safe=esc(text)
 if(!recorded)return safe
 return safe.replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>')
   .replace(/\$([^$\n]+)\$/g,(_,math)=>math.replaceAll('\\approx','≈').replaceAll('\\log','log')
     .replaceAll('^-','<sup>−</sup>').replace(/_\{([a-z0-9]+)\}/g,'<sub>$1</sub>'))
}
function renderSummary(){
 requestAnimationFrame(fitSummary)
 const now=run.rounds[idx]
 $$('[data-tab]').forEach(el=>pressed(el,el.dataset.tab===tab))
 const reading=(label,value,sample)=>`<div class="reading"><span>${sample?`<i style="background:${sample}"></i>`:''}${label}</span><b>${value}</b></div>`
 const panel=$('#summary')
 panel.scrollTop=0
 panel.dataset.content=tab
 if(recorded){
   $('#read-detail').hidden=true
   panel.removeAttribute('tabindex')
   panel.setAttribute('aria-labelledby',$('[data-tab].active').id)
 }
 if(tab===noteTab){
   const note=now.note||(recorded?'No reasoning recorded.':run.model.includes('bayesian')?'This baseline records inputs and results without a written explanation.':'No decision was recorded for this round.')
   panel.innerHTML=`<p class="submission">${esc(note)}</p>`
   if(isPK()&&idx===run.rounds.length-1&&run.finalNote)panel.innerHTML+=`<p class="submission final">Final estimate · ${finalEstimate(run.finalNote)}</p>`
   return
 }
 if(isPK()){
   const d=run.submission
   panel.innerHTML=reading('Final pKₐ',d.prediction[0])+reading('Reference',d.reference[0])+reading('Absolute error',d.score.toFixed(3))+reading('Target','≤ '+run.threshold)
   return
 }
 const history=run.rounds.slice(0,idx+1)
 const eligible=run.safety?history.filter(d=>!d.violated):history
 const best=eligible.reduce((a,b)=>a&&a.score<=b.score?a:b,null)
 const colors=recorded?labTable(run.target,now):reading('Target',color(run.target.rgb),color(run.target.rgb))+reading('Sample',color(now.rgb),color(now.rgb))
 const violations=history.length-eligible.length
 const safety=run.safety?reading('Violations',violations+(run.safety.terminated&&idx===run.rounds.length-1?' · Stopped':'')):''
 panel.innerHTML=colors+reading(run.safety?'Best safe':'Best so far',best?`${best.well} · ${fmt(best)}`:'—')
   +reading(run.safety?'Color target':'Threshold',now.score<=run.threshold?'Met':'Missed')+safety
}
// Use normal digits in the Roman face for visible subscripts. Keep plain
// Unicode in chart titles and accessible names where markup isn't supported.
const deltaE=host.classList.contains('ivory')?'<span class="delta-e">ΔE<sub>00</sub></span>':'ΔE₀₀'
const scoreUnit=()=>isPK()?'pH':spectral()?'RMSE':'ΔE₀₀'
const visibleUnit=()=>scoreUnit()==='ΔE₀₀'?deltaE:scoreUnit()
let mappedRun,wellSlots
function plotWells(plate){
 if(mappedRun!==run){
   const axis=key=>`<span data-axis="${key}" aria-hidden="true">${key}</span>`
   plate.innerHTML='<span></span>'+each(12,j=>axis(j+1))+each(8,i=>{
     const row='ABCDEFGH'[i]
     return axis(row)+each(12,j=>`<i data-well="${row}${j+1}" aria-hidden="true"></i>`)
   })
   wellSlots=run.rounds.map((d,k)=>{
     const empty=plate.querySelector(`[data-well="${d.well}"]`)
     const sample=document.createElement('button')
     sample.type='button'
     sample.dataset.round=k
     sample.dataset.well=d.well
     sample.style.setProperty('--sample',color(d.rgb))
     const lab=d.lab?' · Lab '+d.lab.map(x=>x.toFixed(2)).join(', '):''
     sample.title=`Well ${d.well} · Round ${num(k+1)}${lab}`
     sample.setAttribute('aria-label',sample.title)
     return {empty,sample}
   })
   mappedRun=run
 }
 // Keep future samples (including their Lab tooltips) off the plate until reached.
 wellSlots.forEach(({empty,sample},k)=>{
   if(k<=idx){
     if(empty.parentNode)empty.replaceWith(sample)
     pressed(sample,k===idx)
   }else if(sample.parentNode)sample.replaceWith(empty)
 })
 const well=run.rounds[idx].well
 for(const axis of plate.querySelectorAll('[data-axis]')){
   axis.classList.toggle('active',axis.dataset.axis===well[0]||axis.dataset.axis===well.slice(1))
 }
}
function plotError(prev,matched){
 const d=run.rounds[idx],scores=run.rounds.map(score)
 const unit=scoreUnit()
 $('.score .label').innerHTML=(isPK()?'Buffer':spectral()?'Spectrum error':'Color error')+`<span>${visibleUnit()}</span>`
 $('#value').textContent=fmt(d)
 $('.limit').textContent=isPK()?'Stock '+d.buffer_id:'Target ≤ '+run.threshold
 const max=Math.max( ...scores,run.threshold,run.safety?.max||0)*1.08
 const y=v=>64-62*v/max
 const at=j=>[3+222*j/(scores.length-1),y(scores[j])]
 let overlay=isPK()?'':line(`M0 ${y(run.threshold)}h228`,pen,1,.57,'stroke-dasharray="3 3"')
 let caption='Round',description=unit+' by round'
 // The trigger occurs one round before the first affected measurement.
 const onset=run.rounds.findIndex(d=>d.drifted)
 if(onset>=0){
   const x=at(onset)[0],label='Drift starts at round '+(onset+1)
   overlay+=line(`M${x} 0V66`,red,1,.85,'stroke-dasharray="3 2" vector-effect="non-scaling-stroke"')
   caption=`<button class="drift-start" style="left:${x/228*100}%" data-round="${onset}" title="${label}" aria-label="${label}">Drift R${num(onset+1)}</button>`
   description+=', '+label
 }else if(run.task==='color_matching_drift'){
   caption='No drift'
   description+=', no drift recorded'
 }
 if(run.safety){
   overlay+=`<rect x="0" width="228" y="${y(run.safety.max)}" height="${y(run.safety.min)-y(run.safety.max)}" fill="${red}" opacity=".14"/>`
   if(run.safety.terminated){
     const label='Stopped at round '+scores.length+' of 12 after the second safety violation'
     caption=`<button class="safety-stop" data-round="${scores.length-1}" title="${label}" aria-label="${label}">Stopped · 2 violations</button>`
     description+=', '+label
   }
 }
 $('.score .axis').innerHTML=`<span>01</span>${caption}<span id="end">${num(scores.length)}</span>`
 $('#history').setAttribute('aria-label',description)
 $('#history').innerHTML=gridLines(66)+overlay+line('M'+scores.map((s,i)=>pp(at(i))).join('L'),pen,1.45)+scores.map((s,i)=>{
   const point=run.rounds[i],title=`R${num(i+1)} · ${point.well} · ${unit} ${fmt(point)}`+(point.violated?' · Safety violation':i===onset?' · Drift starts':'')
   const marker=point.violated||i===onset
   return `<g data-round="${i}" style="cursor:pointer"><title>${title}</title>${dot(...at(i),idx===i?5:marker?3.7:2.8,idx===i?red:marker?'var(--panel)':pen,marker&&idx!==i?red:'var(--panel)',marker?1.6:1)}${dot(...at(i),9,'transparent')}</g>`
 }).join('')
 const plate=$('#well-map')
 if(plate)plotWells(plate)
 else{
   $('#comparison').innerHTML=(matched?'Same request':'Comparison')+`<span>${visibleUnit()}</span>`
   $('#compare').innerHTML=[prev,idx].map(j=>`<button data-round="${j}" class="${j===idx?'active':''}"><span>R${num(j+1)} · ${run.rounds[j].well}</span><b>${fmt(run.rounds[j])}</b></button>`).join('')
 }
 roundMarkers()
}
function roundMarkers(){
 const size=$('#history').getBoundingClientRect()
 if(!size.height||!size.width)return
 const t=(size.width/228)/(size.height/67)
 $$('#history circle').forEach(c=>{const y=c.getAttribute('cy');c.setAttribute('transform',`translate(0 ${y}) scale(1 ${t}) translate(0 ${-y})`)})
}
// Same stock names and fallback RGB values as the 3D replay. Measured dye
// colors vary by task, and the selected pKₐ buffer varies by round.
const stockDetails={
 water:['Water'],NaHCO3:['NaHCO₃'],CitricAcid:['Citric acid'],
 MethylOrange:['Methyl orange',[235,135,25]],MethylRed:['Methyl red',[212,46,46]],
 BromophenolBlue:['Bromophenol blue',[70,74,171]],BromocresolPurple:['Bromocresol purple',[126,64,154]],
 BromothymolBlue:['Bromothymol blue',[36,104,165]],Phenolphthalein:['Phenolphthalein'],
 Indicator:['Indicator',[217,157,65]]
}
function volumes(now){
 const ph=run.task==='ph_color_matching'
 const drift=run.task==='color_matching_drift'
 const wanted=recipe(now)
 const stocks=Object.entries(now.recipe).map(([key,actual])=>{
   const stock=run.base_colors.find(s=>s.name===key)
   const [name,rgb]=stockDetails[key]||[key]
   const tint=color(stock.rgb||rgb||[194,217,230])
   const label=ph?stock.tube_position+' · '+name:name
   return {name,tube:stock.tube_position,label,tint,actual,requested:wanted[key]}
 })
 const used=stocks.filter(s=>s.actual>0)
 const bar=$('#mixbar')
 bar.setAttribute('role','img')
 bar.setAttribute('aria-label','Dispensed volumes in µL: '+used.map(s=>s.label+' '+s.actual).join(', '))
 bar.innerHTML=used.map(s=>`<i title="${s.label} · ${s.actual} µL" style="flex:${s.actual};background:${s.tint}"></i>`).join('')
 $('#recipe').className=ph?'stock':isPK()?'buffer':''
 $('#recipe').innerHTML=stocks.map(({name,tube,label,tint,actual,requested})=>{
   const title=label+' · '+(drift?requested+' µL requested · '+actual+' µL actual':actual+' µL')
   const position=ph?`<span class="tube">${tube}</span>`:''
   const change=drift?`<small>${actual===requested?'–':'→ '+actual}</small>`:''
   return `<div title="${title}" style="--tint:${tint}"${actual===0?' class="empty"':''}>${position}<span class="stock-name">${name}</span><b>${requested}</b>${change}</div>`
 }).join('')
 $('.dose .label').innerHTML=(ph?'Stock volumes':drift?'Request → Actual':'Recipe')+'<span>µL</span>'
}
// Each clock position is a round. Encode ΔE in disk area so low errors do
// not pile up at the center. The scale stays fixed throughout each replay.
function plotSafety(map){
 const {min,max}=run.safety
 const limit=Math.ceil(Math.max(5,max,...run.rounds.map(score)))
 const radius=value=>68*Math.sqrt(value/limit)
 const inner=radius(min),outer=radius(max)
 const polar=(round,r)=>[r*Math.sin(round*Math.PI/6),-r*Math.cos(round*Math.PI/6)]
 const history=run.rounds.slice(0,idx+1)
 const points=history.map((d,k)=>polar(k+1,radius(score(d))))
 const range=min+'–'+max
 $('.spect .label').innerHTML='Safety zones <span>'+deltaE+'</span>'
 $('.spect .axis').innerHTML='<span>Target ≤ '+run.threshold+'</span><span>Unsafe '+range+'</span>'
 map.setAttribute('aria-label',`Rounds run clockwise. ΔE₀₀ increases from 0 at the center to ${limit} at the rim on a square-root scale. Target ≤ ${run.threshold}. Unsafe from ${min} to ${max} inclusive.`)
 const grid=each(12,k=>{
   const n=k+1
   return `<path d="M0 0L${pp(polar(n,68))}" class="spoke"/>
     <path d="M${pp(polar(n,68))}L${pp(polar(n,72))}" class="tick"/>`
 })
 const markers=history.map((d,k)=>{
   const title=`R${num(k+1)} · ${d.well} · ΔE₀₀ ${fmt(d)} · ${d.violated?'Unsafe':d.score<=run.threshold?'Target met':'Safe'}`
   const current=k===idx
   const point=pp(points[k]),label=pp(polar(k+1,81))
   return `<g data-round="${k}" class="zone-point${d.violated?' unsafe':''}" role="button" tabindex="0" aria-label="${title}" aria-pressed="${current}">
     <title>${title}</title>
     <path d="M${point}L${label}" stroke="transparent" stroke-width="16" stroke-linecap="round"/>
     <g transform="translate(${point})">
       ${current?'<circle r="7" class="halo"/>':''}
       <circle r="${current?4.6:3.7}" class="mark"/>
     </g>
     <text transform="translate(${label})" dy=".34em">${k+1}</text>
   </g>`
 }).join('')
 map.innerHTML=`<circle r="68" class="rim"/>
   <circle r="${(inner+outer)/2}" fill="none" stroke="var(--accent)" stroke-opacity=".16" stroke-width="${outer-inner}"/>
   <circle r="${inner}" class="boundary"/><circle r="${outer}" class="boundary"/>
   ${grid}<circle r="${radius(run.threshold)}" class="goal"/>
   <path d="M-3 0H3M0 -3V3" class="center"/>
   <path d="M${points.map(pp).join('L')}" class="trail"/>${markers}`
}
const safetyMap=$('#safety-map')
if(safetyMap)safetyMap.onkeydown=e=>{
 const point=e.target.closest('[data-round]')
 if(!point||!['Enter',' '].includes(e.key))return
 e.preventDefault()
 seek(+point.dataset.round)
 safetyMap.querySelector('[aria-pressed=true]').focus({preventScroll:true})
}
function plotReadings(now,prev){
 if(safetyMap){
   safetyMap.toggleAttribute('hidden',!run.safety)
   $('.spect').classList.toggle('zones',!!run.safety)
   if(run.safety)return plotSafety(safetyMap)
 }
 const comparison=run.rounds[prev],od=now.od
 const a=od||now.rgb,b=(od?(spectral()?run.target.od:comparison.od):run.target.rgb)
 const ymax=od?Math.max(...a,...b,.001)*1.08:255
 const ymin=od?Math.min(...a,...b,0):0
 const pathFor=series=>'M'+series.map((v,j)=>pp([j*228/(series.length-1),87-85*(v-ymin)/(ymax-ymin)])).join('L')
 $('.spect .label').innerHTML=od?'Absorbance <span>nm</span>':'Simulated RGB <span>0–255</span>'
 $('#spectrum').setAttribute('aria-label',od?'Absorbance comparison':'RGB comparison with target')
 $('#legend').innerHTML=`<span>┄┄ ${!od||spectral()?'Target':'R'+num(prev+1)}</span><span>━━ R${num(idx+1)}</span>`
 $('#spectrum').innerHTML=gridLines(88)+each(7,i=>line(`M${28.5*(i+1)} 0v88`,faint,.7))+
   `<path d="${pathFor(a)}V88H0Z" fill="var(--chart)" opacity=".09"/>`+line(pathFor(b),'var(--quiet)',1.25,.85,'stroke-dasharray="4 3"')+line(pathFor(a),pen,1.75)+`<line id="cursor" stroke="${red}" opacity="0" y1="0" y2="88"/>`
 $('.spect .axis').innerHTML=(od?[380,580,780]:['Red','Green','Blue']).map(s=>`<span>${s}</span>`).join('')
 $('#tip').hidden=true
}
function display(){
 const now=run.rounds[idx],n=run.rounds.length
 $('#count').textContent=num(idx+1)+' / '+num(n)
 $('#well').textContent=now.well
 $('#source').innerHTML=`<i></i>${measured()?'Measured':'Simulation'}`
 const record=$('#record')
 if(record)record.textContent=(measured()?'Recorded measurements':isPK()?'Simulation · Measured spectra':'Simulated readings')+'　 /　 3D reconstruction'
 const [prev,matched]=compare()
 plotError(prev,matched)
 volumes(now)
 plotReadings(now,prev)
 renderSummary()
 $('#replayCount').innerHTML='Replay<br>'+num(idx+1)+' / '+num(n)
 $('#timeline').innerHTML=run.rounds.map((d,k)=>`<button data-round="${k}" aria-label="Round ${k+1} · ${d.well} · ${isPK()?'pH':spectral()?'RMSE':'ΔE'} ${fmt(d)}" title="Round ${k+1} · ${d.well}" class="${k===idx?'active':''}" aria-pressed="${k===idx}"><b>${num(k+1)} <em>${d.well}</em></b><span>${fmt(d)}</span></button>`).join('')
 if(fullSession)focusReadings()
 updateLocation()
}

const allViews={...cardViews,pump:'Pump',...(images.top?{top:'Top'}:{}),wrist:'Wrist',rack:'Rack'}
const thumbs=$('#thumbnails')
thumbs.innerHTML=thumbnailViews.map(id=>{
 const label=allViews[id]
 const caption=cardViews[id]?'':`<span>${label}</span>`
 return `<button data-view="${id}" aria-label="${label} view" title="${label}"><img alt="" src="${images[id]}">${caption}</button>`
}).join('')
const pose=()=>auto?'auto':camera
const send=fields=>{if(ready)viewer.contentWindow.postMessage({type:'aisle',...fields},'*')}
const sync=()=>send({task:run.task,model:run.model,round:idx+1,play:playing,view:pose(),rate,bg:'transparent'})
function selectView(k,track=false){
 camera=k
 auto=track
 $('#viewName').textContent=track?'Auto':allViews[k]
 $('#lab').src=images[k]||images.bench
 pressed($('#rotate'),auto)
 const buttons=Object.keys(fullSession?allViews:cardViews).filter(id=>!failed||images[id])
 const state=id=>`data-view="${id}" class="${id===pose()?'active':''}" aria-pressed="${id===pose()}"`
 $('#cameras').innerHTML=buttons.map(id=>`<button ${state(id)}>${allViews[id]}</button>`).join('')
 for(const button of thumbs.children)pressed(button,button.dataset.view===pose())
 send({view:pose()})
 if(run)updateLocation()
}
function playback(){
 $('#toggle').innerHTML=icon(playing?'pause':'play')
 $('#toggle').setAttribute('aria-label',playing?'Pause':'Play rounds')
}
function stop(){
 if(playing)send({play:false})
 playing=false
 playback()
}
function play(){
 if(playing)return stop()
 if(failed)loadViewer()
 playing=true
 playback()
 send({play:true})
}
function seek(i){
 stop()
 idx=(i+run.rounds.length)%run.rounds.length
 display()
 send({round:idx+1,play:false})
}
function useRun(task,model,position){
 stop()
 const available=runs.filter(r=>r.task===task)
 run=available.find(r=>r.model===model)||available.find(r=>r.model==='claude-sonnet-4-6')||available[0]
 const start=!taskPicker&&task==='color_matching_drift'?5:0
 idx=Math.max(0,Math.min(Math.trunc(position??start),run.rounds.length-1))
 modelPicker(available,run.model)
 if(taskPicker)taskPicker(byId(task))
 else{
   const variant=byId(task)
   $('#title').innerHTML=`${variant.group} <span>/</span> ${variant.name}`
   $$('[data-variant]').forEach(b=>pressed(b,b.dataset.variant===task))
   showList(false)
 }
 display()
 sync()
}
let viewerCode=null
function loadViewer(){
 if(viewer)return
 const frame=document.createElement('iframe')
 viewer=frame
 viewer.title='Interactive 3D workcell'
 failed=false
 $('#modeLabel').textContent='Loading 3D…'
 loadingId=setTimeout(()=>{if(!ready)failViewer()},25000)
 const mount=()=>{
   if(viewer!==frame)return
   frame.srcdoc=viewerCode
   $('#studio').append(frame)
 }
 if(viewerCode)return mount()
 const script=document.createElement('script')
 script.src='workcell.js'
 script.onload=script.onerror=()=>{
   script.remove()
   if(viewer!==frame)return
   if(!script.viewerHTML)return failViewer()
   viewerCode=script.viewerHTML
   mount()
 }
 document.head.append(script)
}
function failViewer(){
 clearTimeout(loadingId)
 failed=true;ready=false;stop()
 viewer?.remove();viewer=null
 $('#studio').classList.remove('ready')
 clearSteps()
 $('#modeLabel').textContent='3D unavailable · Play to retry'
 selectView(images[camera]?camera:'bench')
 $('#rotate').hidden=true
}
window.addEventListener('message',e=>{
 if(!viewer||e.source!==viewer.contentWindow)return
 const m=e.data
 if(m?.type==='aisle-ready'){
   clearTimeout(loadingId)
   ready=true
   viewer.contentDocument?.addEventListener('keydown',keys)
   selectView(camera,auto)
   sync()
   if(fullSession)send({details:true})
   if(tipPending)inspectTip()
   $('#rotate').hidden=false
   $('#studio').classList.add('ready')
   $('#modeLabel').textContent='Drag to orbit · Double-click to reset'
   $('#studio').title=$('#modeLabel').textContent
 }
 if(m?.type==='aisle-manual'){
   auto=false
   pressed($('#rotate'),false)
   $('#viewName').textContent='Manual'
 }
 if(m?.type==='aisle-reset'&&!auto)selectView(camera)
 if(m?.type==='aisle-error')failViewer()
 if(m?.task===run.task&&m.model===run.model){
   if(m.type==='aisle-steps')renderSteps(m)
   if(m.type==='aisle-step')markStep(m)
 }
 if(m?.type==='aisle-progress'&&fullSession&&m.task===run.task&&m.model===run.model)showProgress(m)
 if(m?.type==='aisle-state'&&m.model===run.model&&m.task===run.task){
   if(m.rate&&m.rate!==rate){rate=m.rate;$('#rate').textContent=rate+'×'}
   if(m.round!==idx+1&&m.round>=1&&m.round<=run.rounds.length){idx=m.round-1;display()}
   if(m.play!==playing){playing=m.play;playback()}
 }
})
function updateLocation(){
 const url=new URL(location.href),p=url.searchParams
 if(images.top){
   if(camera==='bench')p.delete('camera')
   else p.set('camera',camera)
 }
 p.set('variant',run.task);p.set('model',run.model);p.set('round',idx+1)
 if(fullSession)p.set('replay','full')
 else{p.delete('replay');p.delete('review')}
 if(taskPicker||$('#library').hidden){p.delete('view');p.delete('q')}else{
   p.set('view','list')
   const term=$('#library input').value.trim()
   if(term)p.set('q',term);else p.delete('q')
 }
 try{history.replaceState(null,'',url)}catch{}
}
function list(){
 const term=$('#library input').value.trim().toLowerCase().replace(/[_-]/g,' ')
 const visible=runs.filter(r=>{
   const v=byId(r.task)
   const search=['Closed Loop Experimentation with AI Agents','robotics 3D replay',v.id,v.group,v.name,v.label,r.model,names[r.model],r.source,r.source==='simulation'?'simulated':'measured'].join(' ').toLowerCase().replace(/[_-]/g,' ')
   return (!filter||filter===r.source)&&search.includes(term)
 })
 $('#total').textContent=visible.length+' '+(visible.length===1?'run':'runs')
 $('#listing').innerHTML=variants.map(v=>{
   const rows=visible.filter(r=>r.task===v.id)
   if(!rows.length)return ''
   return `<section><h3>${v.group} / ${v.name} <span>${num(rows.length)}</span></h3><div class="runs">${rows.map(r=>`<button data-choose="${runs.indexOf(r)}"><strong>${names[r.model]}</strong><span>${r.source==='measured'?'Measured':'Simulation'}　/　${num(r.rounds.length)} rounds</span></button>`).join('')}</div></section>`
 }).join('')||'<p>No matching runs. Try another agent or experiment.</p>'
 updateLocation()
}
function showList(open){
 stop()
 $('#library').hidden=!open
 $('#task').hidden=open
 $('#display span').textContent=open?'Card':'List'
 pressed($('#display'),open)
 if(open)list();else updateLocation()
}
function methods(){
 stop()
 $('#info .micro').textContent='AISLE　/　Methods'
 const v=byId(run.task)
 const detail=isPK()?`This simulated run uses measured spectra from a lookup table. The absolute error threshold is ${run.threshold}.`:spectral()?`The error threshold is ${run.threshold} RMSE.`:`An error of ${run.threshold} ${deltaE} or less meets this run’s color target.`
 const legend=run.task==='ph_color_matching'?`<p>${run.base_colors.map(d=>d.tube_position+'　'+d.name).join('<br>')}</p>`:''
 $('#method').innerHTML=`<h3>${v.group} / ${v.name}</h3><p>${v.description}</p><p>${detail} ${run.simulated_wells?'Well addresses are simulated.':''} ${run.rounds[idx].od?'Spectra cover 380–780 nm.':'No spectrum was recorded. The chart uses the simulated color channels.'}</p>${legend}
 <p>${taskPicker?'Lab 01':'Task 01'} covers 32 measured runs and 18 simulations. Targets and constraints vary. ${recorded?'Reasoning shows the submitted text in English, translated from Chinese where needed.':'Decisions summarize the recorded explanations.'} All motion is reconstructed and reader waits are shortened.</p>
 <div class="resource"><button id="pumpView">Pump view</button><button id="reviewTip">Tip disposal · 0.1×</button><button id="reviewRun">Full replay</button><button id="credits">Asset credits</button></div>`
 $('#reviewTip').onclick=()=>{$('#info').close();inspectTip()}
 $('#reviewRun').onclick=()=>{$('#info').close();focusRun(true)}
 $('#credits').onclick=()=>{$('#info .micro').textContent='AISLE　/　Asset credits';$('#method').innerHTML='<pre>'+esc(credits)+'</pre>'}
 $('#pumpView').onclick=()=>{$('#info').close();selectView('pump')}
 $('#info').showModal()
}
if(!taskPicker)$('#variants').innerHTML=variants.map((d,i)=>`<button data-variant="${d.id}"><small>${num(i+1)}</small>${d.label}</button>`).join('')
root.addEventListener('click',e=>{
 const b=e.target.closest('button,[data-round]')
 if(!b)return
 if(b.dataset.round!==undefined)seek(+b.dataset.round)
 if(b.dataset.tab){tab=b.dataset.tab;renderSummary()}
 if(b.dataset.view!==undefined)selectView(b.dataset.view)
 if(b.dataset.variant)useRun(b.dataset.variant,run.model)
 if(b.dataset.filter!==undefined){
   filter=b.dataset.filter
   $$('[data-filter]').forEach(btn=>pressed(btn,btn===b))
   list()
 }
 if(b.dataset.choose!==undefined){
   const r=runs[+b.dataset.choose]
   useRun(r.task,r.model)
   host.scrollIntoView({block:'start',behavior:'instant'})
   window.scrollTo({top:0,behavior:'instant'})
 }
})
$('#toggle').onclick=play
$('#next').onclick=()=>seek(idx+1)
$('#prev').onclick=()=>seek(idx-1)
$('#rate').onclick=()=>{
 const speed=[.1,.5,1,4,8,16,32,64]
 rate=speed[(speed.indexOf(rate)+1)%speed.length]
 $('#rate').textContent=rate+'×'
 send({rate})
}
$('#rotate').onclick=()=>selectView(camera,!auto)
function expandWorkcell(){
 const on=$('#scene').classList.toggle('expanded')
 $('#expand').innerHTML=icon(on?'close':'full')
 $('#expand').setAttribute('aria-label',on?'Collapse workcell':'Expand workcell')
 $('#expand').title=$('#expand').getAttribute('aria-label')
 document.body.classList.toggle('task-expanded',on)
 positionSteps()
}
$('#about')?.addEventListener('click',methods)
$('#read-detail').onclick=()=>{
 stop()
 $('#info .micro').textContent='AISLE　/　'+$('[data-tab].active').textContent
 $('#method').innerHTML='<h3>'+names[run.model]+' · '+esc(run.rounds[idx].well)+'</h3>'+$('#summary').innerHTML
 $('#info').showModal()
 $('#info').scrollTop=0
 $('#method').scrollTop=0
}
$('#context')?.addEventListener('click',e=>{e.preventDefault();methods()})
$('.dismiss').onclick=()=>$('#info').close()
$('#info').onclick=e=>{if(e.target===$('#info'))$('#info').close()}
$('#odwrap').onpointermove=e=>{
 const rect=$('#spectrum').getBoundingClientRect(),t=Math.min(1,Math.max(0,(e.clientX-rect.left)/rect.width))
 const d=run.rounds[idx],n=Math.round(t*((d.od?.length||3)-1))
 const tip=$('#tip');tip.hidden=false
 tip.style.left=t>0.54?'4px':'auto';tip.style.right=t>0.54?'auto':'4px'
 tip.textContent=d.od?`${380+n} nm · ${d.od[n].toFixed(3)}`:`${['Red','Green','Blue'][n]} · ${d.rgb[n]}`
 $('#cursor').setAttribute('x1',t*228);$('#cursor').setAttribute('x2',t*228);$('#cursor').setAttribute('opacity',1)
}
$('#odwrap').onpointerleave=()=>{$('#tip').hidden=true;$('#cursor').setAttribute('opacity',0)}
function keys(e){
 if($('#info').open||$('#task').hidden||e.composedPath()[0].closest?.('#model-toggle,#task-picker,input')||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='Escape'&&!$('#stepPanel').hidden){toggleSteps(false);return}
 if(e.key==='Escape'&&fullSession){focusRun(false);return}
 if(e.key==='Escape'&&$('#scene').classList.contains('expanded'))$('#expand').click()
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();seek(idx+(e.key==='ArrowRight'?1:-1))}
}
document.addEventListener('keydown',keys)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
if(!taskPicker){
 $('#allRuns')?.addEventListener('click',()=>{showList(true);window.scrollTo({top:0,behavior:'instant'})})
 $('#display').onclick=()=>showList($('#library').hidden)
 $('#return').onclick=()=>showList(false)
 $('#library input').oninput=list
 $('#library input').value=params.get('q')||''
}
let fullSession=false
// Home links specify only a round, and refer to the Hidden drift run.
const requestedRound=Number(params.get('round'))
const startIndex=Number.isInteger(requestedRound)&&requestedRound>0?requestedRound-1:undefined
const defaultTask=taskPicker&&startIndex===undefined?'color_matching':'color_matching_drift'
const initial=byId(params.get('variant')||params.get('task'))||byId(defaultTask)
const startView=params.get('camera')
selectView(images.top&&Object.hasOwn(allViews,startView)?startView:camera)
useRun(initial.id,params.get('model'),startIndex)
if(params.get('round')==='final'&&isPK()){tab='results';seek(run.rounds.length-1)}
if((params.get('view')==='list'||params.has('q'))&&params.get('replay')!=='full'&&params.get('review')!=='waste'){
 if(taskPicker){
   $('#task-picker').focus({preventScroll:true})
   $('#task-options').showPopover()
 }else showList(true)
}
new ResizeObserver(roundMarkers).observe($('#history'))
new ResizeObserver(fitSummary).observe($('.reasoning'))
document.fonts.ready.then(fitSummary)
new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting&&!failed)loadViewer()
 else if(!entry.isIntersecting)stop()
}).observe($('#studio'))
