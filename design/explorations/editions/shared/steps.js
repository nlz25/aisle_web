// The embedded player owns the operation trace. Each well has its own list.
const stepPanel=$('#stepPanel'),stepButton=$('#stepButton'),stepList=$('#stepList')
const hasLog=typeof describeOperation==='function'
const wideTrace=matchMedia('(min-width:950px)')
let trace,activeStep=-1,openOnReady=params.get('steps')==='1'
function positionSteps(){
 const side=wideTrace.matches&&!$('#scene').classList.contains('expanded')
 const right=$('#right')
 right.hidden=side&&!stepPanel.hidden
 if(side)right.before(stepPanel)
 else $('#scene').append(stepPanel)
 if(stepPanel.hidden)requestAnimationFrame(fitSummary)
 else followStep()
}
function followStep(){
 const row=stepList.querySelector('[aria-current="step"]')
 if(!row||stepPanel.hidden)return
 const top=row.offsetTop-stepList.scrollTop
 if(top<0||top+row.offsetHeight>stepList.clientHeight){
   stepList.scrollTop=row.offsetTop-Math.min(64,stepList.clientHeight/3)
 }
}
function toggleSteps(on,moveFocus=true){
 stepPanel.hidden=!on
 stepButton.setAttribute('aria-expanded',String(on))
 positionSteps()
 if(moveFocus){
   const target=on?(stepList.querySelector('[aria-current]')||$('#closeSteps')):stepButton
   target.focus({preventScroll:true})
 }
 if(!on)requestAnimationFrame(fitSummary)
 const url=new URL(location.href)
 if(on)url.searchParams.set('steps','1')
 else url.searchParams.delete('steps')
 try{history.replaceState(null,'',url)}catch{}
}
function clearSteps(){
 if(!stepPanel.hidden)toggleSteps(false,false)
 stepButton.hidden=true
 $('#modeLabel').hidden=false
 stepList.replaceChildren()
 trace=null
}
function renderSteps(message){
 trace=message
 activeStep=-1
 stepButton.hidden=false
 $('#modeLabel').hidden=true
 $('#stepHeading').textContent=trace.final?'Final result':hasLog?'Operation log':'Instrument steps'
 $('#stepContext').textContent=trace.heading
 stepList.replaceChildren()
 for(const [index,row] of trace.rows.entries()){
   const button=document.createElement('button')
   button.type='button'
   button.dataset.step=index
   if(hasLog){
     renderOperation(button,row,index,run.rounds[trace.round-1])
     stepList.append(button)
     continue
   }
   button.innerHTML='<span class="step-no"></span><span><strong></strong><small></small></span><time></time>'
   button.querySelector('.step-no').textContent=num(index+1)
   button.querySelector('strong').textContent=row.label
   button.querySelector('small').textContent=[row.device,row.detail].filter(Boolean).join(' · ')
   button.querySelector('time').textContent=row.time
   stepList.append(button)
 }
 stepList.scrollTop=0
}
function markStep(message){
 if(message.version!==trace?.version)return
 const {current,text,title,end}=message
 const row=trace.rows[current]
 if(current!==activeStep){
   const previous=trace.rows[activeStep]?.operation
   if(previous?.scan)stepList.children[activeStep].querySelector('small').textContent=previous.detail
   stepList.children[activeStep]?.removeAttribute('aria-current')
   stepList.children[current]?.setAttribute('aria-current','step')
   activeStep=current
   followStep()
 }
 $('#stepCount').textContent=trace.final?'Final':num(current+1)+' / '+num(trace.rows.length)
 $('#stepContext').textContent=title
 const description=hasLog&&row&&!end
   ?operationText(row,run.rounds[trace.round-1],text,stepList.children[current])
   :(!end&&row?row.device+' · ':'')+(text||row?.label||title)
 $('#stepNow').textContent=description
 stepButton.title=description
 if(trace.final){
   const submission=run.submission
   stepList.textContent=hasLog&&submission
     ?'Submitted pKₐ '+submission.prediction.join(' / ')+' · Reference '+submission.reference.join(' / ')+' · Absolute error '+submission.score.toFixed(3)
     :text
 }
 if(openOnReady){openOnReady=false;toggleSteps(true,false)}
}
stepButton.onclick=()=>toggleSteps(stepPanel.hidden)
$('#closeSteps').onclick=()=>toggleSteps(false)
stepList.addEventListener('click',e=>{
 const row=e.target.closest('button[data-step]')
 if(!row||!trace)return
 stop()
 send({version:trace.version,step:Number(row.dataset.step)})
})
wideTrace.addEventListener('change',positionSteps)
