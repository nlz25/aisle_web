const pickerCheck='<svg aria-hidden="true" class="model-check" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m2 8 4 4 8-8"/></svg>'
function bindPicker(toggle,list,widthLimit,onSelect){
 let cursor,query='',typedAt=0
 const open=()=>list.matches(':popover-open')
 function position(){
   const box=toggle.getBoundingClientRect(),gap=10
   const width=Math.min(widthLimit,document.documentElement.clientWidth-24)
   list.style.width=width+'px'
   const above=box.top>innerHeight-box.bottom && innerHeight-box.bottom<300
   list.style.left=Math.max(12,Math.min(box.left,document.documentElement.clientWidth-width-12))+'px'
   list.style.top=above?'auto':(box.bottom+gap)+'px'
   list.style.bottom=above?(innerHeight-box.top+gap)+'px':'auto'
   list.style.maxHeight=Math.max(0,(above?box.top:innerHeight-box.bottom)-gap-12)+'px'
 }
 function highlight(i,keyboard){
   cursor=Math.max(0,Math.min(list.children.length-1,i))
   const option=list.children[cursor]
   list.querySelector('[data-focus]')?.removeAttribute('data-focus')
   if(keyboard)option.setAttribute('data-focus','')
   toggle.setAttribute('aria-activedescendant',option.id)
   if(open())option.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 function choose(option){
   list.hidePopover()
   toggle.focus({preventScroll:true})
   onSelect(option)
 }
 list.onbeforetoggle=e=>{
   const expanding=e.newState==='open'
   toggle.setAttribute('aria-expanded',String(expanding))
   if(expanding){
     position()
     cursor=Array.from(list.children).findIndex(x=>x.getAttribute('aria-selected')==='true')
     highlight(cursor,false)
     requestAnimationFrame(()=>{if(open())list.children[cursor].scrollIntoView({block:'nearest',behavior:'instant'})})
   }else{
     toggle.removeAttribute('aria-activedescendant')
     query=''
   }
 }
 list.onclick=e=>{
   const option=e.target.closest('[role=option]')
   if(option)choose(option)
 }
 window.addEventListener('resize',()=>{if(open())position()})
 window.addEventListener('scroll',()=>{if(open())list.hidePopover()},{passive:true})
 window.addEventListener('blur',()=>{if(open())list.hidePopover()})
 toggle.onkeydown=e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return
   const k=e.key
   if(k==='Tab'){if(open())list.hidePopover();return}
   if(k==='Escape'||k===' '||k==='Enter'){
     if(!open())return
     e.preventDefault()
     if(k==='Escape')list.hidePopover()
     else choose(list.children[cursor])
     return
   }
   if(!['ArrowDown','ArrowUp','Home','End'].includes(k)&&k.length!==1)return
   e.preventDefault()
   if(!open())list.showPopover()
   if(k==='Home'||k==='End')highlight(k==='Home'?0:list.children.length-1,true)
   else if(k==='ArrowDown'||k==='ArrowUp')highlight(cursor+(k==='ArrowDown'?1:-1),true)
   else{
     const now=performance.now()
     query=(now-typedAt<700?query:'')+k.toLowerCase()
     typedAt=now
     const index=Array.from(list.children).findIndex(n=>n.textContent.toLowerCase().startsWith(query))
     if(index>=0)highlight(index,true)
   }
 }
}

function createModelPicker(){
 const toggle=$('#model-toggle'),list=$('#model-list'),label=$('#model-name')
 const logos={
   gpt:'assets/logos/GPT.webp',claude:'assets/logos/Claude.webp',deepseek:'assets/logos/DeepSeek.webp',
   gemini:'assets/logos/Gemini.webp',glm:'assets/logos/GLM.webp',kimi:'assets/logos/Kimi.webp',qwen:'assets/logos/Qwen.webp'
 }
 const isBaseline=model=>model.includes('bayesian_opt_')
 function identity(model){
   const src=isBaseline(model)?'assets/logos/BO.jpg':logos[model.match(/^[a-z]+/)[0]]
   const mark=src?'<img class="model-mark" alt="" src="'+src+'">':''
   return mark+'<span>'+esc(names[model])+'</span>'
 }
 bindPicker(toggle,list,264,option=>{
   const model=option.dataset.model
   if(run.model!==model)useRun(run.task,model,idx)
 })
 return (available,selected)=>{
   if(list.matches(':popover-open'))list.hidePopover()
   toggle.value=selected
   label.innerHTML=identity(selected)
   list.innerHTML=available.map(({model},i)=>
     '<div id="agent-'+i+'" role="option" data-model="'+model+'" aria-selected="'+(model===selected)+'"'+
     (isBaseline(model)?' class="baseline"':'')+'>'+identity(model)+pickerCheck+'</div>').join('')
 }
}
