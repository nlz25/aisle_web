function createTaskPicker(){
 const toggle=$('#task-picker'),options=$('#task-options')
 options.innerHTML=variants.map(({id,label},i)=>
   '<div id="experiment-'+i+'" role="option" data-variant="'+id+'">'+esc(label)+pickerCheck+'</div>'
 ).join('')
 bindPicker(toggle,options,216,option=>{
   const task=option.dataset.variant
   if(run.task!==task)useRun(task,run.model)
 })
 return variant=>{
   toggle.title=variant.label
   toggle.setAttribute('aria-description',variant.label)
   for(const option of options.children){
     option.setAttribute('aria-selected',String(option.dataset.variant===variant.id))
   }
 }
}
