
const replayButton=$('#liveLink')||$('#expand')
let tipPending=false
function focusReadings(){
 const d=run.rounds[idx]
 const variant=byId(run.task)
 $('#focus-title').textContent=variant.group+' / '+variant.name
 $('#focus-agent').textContent=names[run.model]+'   /   '+$('#source').textContent
 $('#focus-readout').innerHTML=`Round ${num(idx+1)} of ${num(run.rounds.length)}　·　${esc(d.well)}　·　${visibleUnit()} ${fmt(d)}`
}
function focusRun(on){
 if(fullSession===on)return
 fullSession=on
 updateLocation()
 $('#task').classList.toggle('full-session',on)
 $('#focus-top').hidden=$('#transport').hidden=!on
 document.body.classList.toggle('task-expanded',on)
 for(const e of [...$$('#switcher,#library'),...document.querySelectorAll('body>header,body>footer')])e.inert=on
 if(on){
   focusReadings()
   $('#returnCard').focus({preventScroll:true})
 }else{
   tipPending=false
   replayButton.focus({preventScroll:true})
 }
 selectView(camera,auto)
 positionSteps()
 send({details:on})
}
function showProgress(m){
 $('#elapsed').textContent=m.elapsed
 $('#duration').textContent='/ '+m.duration
 $('#operation').textContent=m.label
 $('#operation-detail').textContent=m.description
 $('#operation-detail').title=m.description
 $('#scrub').max=m.length
 $('#scrub').value=m.position
 $('#scrub').setAttribute('aria-valuetext',m.elapsed+' of '+m.duration)
}
function inspectTip(){
 focusRun(true)
 if(!ready){tipPending=true;loadViewer();return}
 tipPending=false
 selectView(camera,true)
 send({review:'waste'})
}
$('#scrub').oninput=e=>{stop();send({position:+e.target.value})}
$('#inspectTip').onclick=inspectTip
$('#returnCard').onclick=()=>focusRun(false)
if(replayButton!==$('#expand'))$('#expand').onclick=expandWorkcell
replayButton.onclick=()=>focusRun(true)
if(params.get('replay')==='full'&&!$('#task').hidden)focusRun(true)
if(params.get('review')==='waste'&&!$('#task').hidden)inspectTip()
