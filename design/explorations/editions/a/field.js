// One orbit per institution, one marked position per contributor.
(() => {
  const plot=document.querySelector('#team-orbits')
  const rows=[...document.querySelectorAll('.team-group')]
  function svg(parent, name, attrs={}) {
    const child=document.createElementNS(plot.namespaceURI,name)
    for (const [key,val] of Object.entries(attrs)) child.setAttribute(key,val)
    parent.append(child)
    return child
  }
  const ink=svg(plot,'g',{fill:'none'}), marks=svg(plot,'g')
  let pinned=null
  function highlight(group, member) {
    plot.classList.toggle('is-active',!!group)
    rows.forEach((row,i)=>{
      const on=group===row
      row.classList.toggle('selected',on)
      row.querySelector('button').setAttribute('aria-pressed',String(row===pinned))
      ink.children[i].classList.toggle('selected',on)
      marks.children[i].classList.toggle('selected',on)
      row.querySelectorAll('.team-members li').forEach((name,n)=>{
        marks.children[i].children[n].classList.toggle('target',name===member)
        name.classList.toggle('target',name===member)
      })
    })
  }
  rows.forEach((row,index)=>{
    const angle=-79+index*360/rows.length
    const transform='rotate('+angle+')'
    const family=svg(ink,'g',{transform}), markers=svg(marks,'g',{transform})
    for(let band=-6;band<=6;band++){
      svg(family,'ellipse',{rx:185+band*2.9,ry:73-band*3.5,transform:'rotate('+band*1.62+')',class:band?'thread':'axis'})
    }
    const people=[...row.querySelectorAll('.team-members li')]
    people.forEach((name,i)=>{
      const t=(i-(people.length-1)/2)*.49+.12
      const dot=svg(markers,'circle',{cx:185*Math.cos(t),cy:73*Math.sin(t),r:5.4})
      svg(dot,'title').textContent=name.textContent
      dot.addEventListener('pointerenter',()=>highlight(row,name))
      dot.addEventListener('pointerleave',()=>highlight(pinned))
    })
    const toggle=row.querySelector('button')
    row.addEventListener('click',event=>{
      if(!event.target.closest('button') && !getSelection().isCollapsed)return
      pinned=pinned===row?null:row
      highlight(pinned)
    })
    toggle.addEventListener('focus',()=>{if(toggle.matches(':focus-visible'))highlight(row)})
    toggle.addEventListener('blur',()=>highlight(pinned))
    row.addEventListener('pointerover',e=>{
      if(e.pointerType!=='touch')highlight(row,e.target.closest('.team-members li'))
    })
  })
  document.querySelector('.team-directory').addEventListener('pointerleave',()=>highlight(pinned))
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!document.querySelector('dialog[open]')){
      pinned=null
      highlight(null)
    }
  })
})()
