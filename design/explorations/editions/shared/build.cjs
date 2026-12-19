
// Build two self-contained task components from the official replay and the silver instrument design.
const fs = require('node:fs'), path=require('node:path'), zlib=require('node:zlib')
process.chdir(__dirname)
const read=p=>fs.readFileSync(p,'utf8'), write=(p,d)=>fs.writeFileSync(p,d)
const atelier=p=>read('../../atelier/'+p)
const json=o=>JSON.stringify(o).replaceAll('<','\\u003c')
const master=read('../../../../public/task-cards/replay/aisle-embed.html')
const decode=id=>JSON.parse(zlib.gunzipSync(Buffer.from(master.split('id="'+id+'">')[1].split('<')[0],'base64')))
const {runs,bases}=decode('run')
const notes=decode('annotations')
const records=JSON.parse(read('reasoning.en.json'))
// Display swatch from base_water.png. Preserve measured spectra and sample colors.
const stockDisplay=s=>s.name==='water'?{...s,rgb:[244,242,249]}:s
// The third measured repeat uses the same target as test_6.1. Keep all five
// models on one repeat, including wells and the full 380–780 nm readings.
const spectrum=JSON.parse(read('spectrum-test-6.2.json'))
const selected=runs.map(original=>{
 if(original.task!=='color_matching_spectrum')return original
 const r=spectrum.find(d=>d.model===original.model&&d.task===original.task)
 if(r?.target.id!=='test_6.2'||r.source!=='measured'||r.rounds.length!==12)
   throw Error('Incomplete Spectrum repeat for '+original.model)
 return r
})
function annotate(r,edition){
 const {task,model,rounds,submission}=r
 let entries=notes[task]?.[model]||[]
 if(edition==='a'){
   const record=records[task+'/'+model]
   // Reject stale translations even when a new experiment has the same number of rounds.
   const digest=require('node:crypto').createHash('sha256').update(JSON.stringify(r)).digest('hex')
   if(record?.digest!==digest || record.entries.length!==rounds.length+Number(!!submission))
     throw Error('Check experiment records for '+task+'/'+model)
   entries=record.entries
   // Apply the current color criterion only after checking the archived run.
   if(r.metric==='delta_e_2000')r={...r,threshold:1}
   r={...r,base_colors:r.base_colors.map(stockDisplay)}
 }
 return {...r,finalNote:entries[rounds.length],rounds:rounds.map((d,i)=>({...d,note:entries[i]||''}))}
}
const icons=atelier('layout.html').match(/<svg aria-hidden="true" class="defs"[\s\S]*?<\/svg>/)[0]
const instrument=atelier('layout.html').match(/<section id="task">[\s\S]*?<\/section>/)[0]
 .replace(/<a class="logo".*?<\/a>/,'')
 .replace(/<div class="meta agent">.*?<\/div><\/div>/,()=>read('agent-menu.html'))
 .replace(/<h2>.*?<\/h2>/,'<h2 id="title"></h2>')
 .replace('<div id="summary"></div>','<div id="summary"></div><button id="read-detail" hidden>Read full decision ↗</button>')
 .replace('href="https://aisle.science/task-cards/lab-replay.html#replay" target="_blank" rel="noopener"','href="#methods" id="context"').replace('experimentation ↗','experimentation')
 .replace('<strong><i></i>Measured</strong>','<strong id="source"></strong>')
 .replace('<span>12</span>','<span id="end"></span>')
 .replace(/<button id="reshow".*?<\/a>/,'<button id="allRuns">All 50 runs　↗</button>')
 .replace('<span>Recorded measurements','<span id="record">Recorded measurements')
 .replace('<div id="instrument">',()=>'<div id="instrument">'+read('theatre.html'))
 .replace('<div id="scenefoot">',()=>read('steps.html'))
 .replace(/<a id="liveLink"[^>]*>(.*?)<\/a>/,'<button id="liveLink" type="button" class="external">$1</button>')
 .replace('class="player"','class="player" aria-label="Experiment replay"')
const dialog=atelier('layout.html').match(/<dialog id="info".*?<\/dialog>/)[0]
const heading='<h1 class="visually-hidden">Scientific tasks</h1>'
const layout=icons+read('deck.html')+instrument+dialog
// A has separate task and agent selectors in the workcell header.
const layoutA=(icons+heading+instrument+dialog)
 .replace('<div class="label">View <span id="viewName"></span></div>','<span class="visually-hidden" id="viewName" aria-live="polite"></span>')
 .replace('<div id="odwrap">','<svg id="safety-map" viewBox="-90 -90 180 180" role="group" hidden></svg><div id="odwrap">')
 .replace(/<div class="panel">\s*<div id="comparison".*?\n<\/div>/,
   '<div class="panel wells"><div id="well-map" role="group" aria-label="96-well plate"></div></div>')
 .replace('Target ≤ 2','Target ≤ 1')
 .replace(/<div class="task-title">[\s\S]*?<\/div>/,()=>read('task-list.html'))
 .replace(/<button id="liveLink".*?<\/button>/,'')
 .replace(/<div class="footline">.*?<\/div>/,'')
 .replace('3D reconstruction</div>','Replay time · 3D reconstruction</div>')
 .replace('data-tab="decisions">Decisions','id="reasoning-tab" data-tab="reasoning">Reasoning')
 .replace('data-tab="results"','id="results-tab" data-tab="results"')
 .replace('<div id="summary">','<div id="summary" role="region">')
 .replace('Read full decision','All results')
 .replaceAll('Expand workcell','Full replay')
const css=atelier('style.css').split('\n').filter(s=>/^\*\{|^button,|^a,button|^:focus-visible|^button svg|^\.defs|^\.logo,|^\.logo\{|^\.round-btn|^\.flip|^dialog|^\.dhead|^#method/.test(s)).join('\n')+'\n'+atelier('console.css')+'\n'+read('deck.css')+'\n'+read('theatre.css')
const fonts=read('../../plates/frame.css').split('*{box-sizing')[0].split('\n').filter(s=>/family:(DM|Mono);/.test(s)).join('\n').replaceAll('../../../public/assets','assets')
const mainCss=fonts+`\nmain#tasks{margin:0 auto;padding:0;max-width:none;width:100%;position:relative;isolation:isolate}\nbody.task-expanded {overflow:hidden}\nbody.task-expanded main#tasks{z-index:10000}`
const images={bench:'assets/workcell/full.webp',arm:'assets/workcell/arm.webp'}
const cameraShortcuts={top:'assets/workcell/top.png',wrist:'assets/workcell/wrist.png'}
const cameras=edition=>({
 bench:'Bench',...(edition==='b'?{full:'Full lab'}:{}),
 pipetting:'Pipetting',arm:'Arm',reader:'Reader'
})
// A separate classic script also works from file://, where fetch is restricted.
// Keep srcdoc so keyboard controls in the lab can reach the parent card.
function workcell(edition,cardRuns){
 let html=read('model/viewer.html')
 if(edition==='a'){
   // Keep both players on identical measurements and annotations. Only
   // the geometry comes from the deployed workcell in the small export.
   const measurements=cardRuns.map(({finalNote,rounds,...r})=>({...r,rounds:rounds.map(({note,...d})=>d)}))
   const annotations={}
   for(const r of cardRuns){
     const entries=r.rounds.map(d=>d.note)
     if(r.submission)entries.push(r.finalNote)
     ;(annotations[r.task]??={})[r.model]=entries
   }
   const reference={...bases,samples:bases.samples.map(stockDisplay)}
   for(const [id,data] of Object.entries({run:{runs:measurements,bases:reference},annotations})){
     const original=master.split('id="'+id+'">')[1].split('<')[0]
     if(!html.includes(original))throw Error('Stale workcell '+id)
     html=html.replace(original,zlib.gzipSync(JSON.stringify(data)).toString('base64'))
   }
 }
 return 'document.currentScript.viewerHTML='+json(html)+';\n'
}
const taskScript=(edition,cardRuns,markup,extraCSS='')=>`(()=>{\n'use strict'\nconst runs=JSON.parse(${json(JSON.stringify(cardRuns))}),images=${json(edition==='a'?{...images,...cameraShortcuts}:images)}
const credits=${json(read('../../../../public/task-cards/replay/LICENSES.txt'))}
const cardViews=${json(cameras(edition))}
const thumbnailViews=${json(Object.keys(edition==='a'?cameraShortcuts:images))}
const host=document.getElementById('tasks')
if(document.body.classList.contains('edition-a')){
 host.classList.add('ivory')
 const syncTheme=()=>host.classList.toggle('dark',document.documentElement.dataset.theme==='dark')
 syncTheme()
 window.addEventListener('aisle-themechange',syncTheme)
}
const root=host.attachShadow({mode:'open'})
root.innerHTML=${json('<style>'+css+read('steps.css')+extraCSS+read('agent-menu.css')+'</style>'+markup)}
${read('agent-menu.js')}
${edition==='a'?read('task-list.js'):''}
${read('replay.js')}
${edition==='a'?read('operation-log.js'):''}
${read('steps.js')}
${read('theatre.js')}
${edition==='a'?read('arrival.js'):''}
host.replaceChildren()
host.removeAttribute('aria-busy')
})()`
// All three navigation surfaces share the same ordered list of destinations.
const outbound='<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 13 13 3M3.5 3H13v9.5"/></svg>'
const footer=read('footer.html').trim().replaceAll('{{outbound}}',outbound)
const slack=footer.match(/href="(https:\/\/join\.slack\.com\/[^"]+)"/)[1]
const invitation=read('invitation.html').trim().replace('{{outbound}}',outbound).replace('{{slack}}',slack)
const proposal=read('proposal.html').trim().replace('{{slack}}',slack)
for(const key of process.argv[2]==='a'?['a']:['a','b']){
 // A opens the editor in place. Keep contribute.html for old links.
 const template=key==='a'?footer.replace(/<a href="contribute\.html">Contribute<\/a>(\s*)(<a href="team\.html">Team<\/a>)/,
   '$2$1<button type="button" aria-haspopup="dialog" aria-controls="proposal">Contribute</button>'):footer
 for(const file of ['footer.css','cover.css'])fs.copyFileSync(file,'../'+key+'/'+file)
 for(const page of ['index','tasks','leaderboard','network','contribute','team']){
   if(key==='a' && page==='contribute')continue
   const file='../'+key+'/'+page+'.html'
   const previous=read(file)
   const markup=template.replace('{{wrap}}',key==='a'?'ea-wrap':'b-wrap')
     .replace('Scientists’',key==='a'?"Scientists'":'Scientists’')
     .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/,nav=>nav.replace('href="'+page+'.html"','$& aria-current="page"'))
   const links=markup.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1].trim()
   const source=page==='index' ? previous.replace(/<section id="contribute" class="invitation"[^>]*>[\s\S]*?<\/section>\s*/,'')
     .replace('</main>',()=>invitation.replace('{{wrap}}',key==='a'?'ea-wrap':'b-wrap')+'\n</main>') : previous
   const html=source.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>(?:\s*<dialog class="ea-ui" id="proposal"[^>]*>[\s\S]*?<\/dialog>)?/,
       ()=>key==='a'?markup+'\n'+proposal:markup)
     .replace(/<header\b[^>]*>[\s\S]*?<\/header>/,header=>header.replace(
       /(<nav\b[^>]*>(?:<div class="b-wrap">)?\s*)<a href="index\.html"[\s\S]*?>Team<\/a>(?:\s*<button[^>]*>Contribute<\/button>)?/g,
       (_,start)=>start+links))
   if(!html.includes(markup)||!html.includes('href="footer.css"'))throw Error('Missing footer in '+file)
   if(html!==previous)write(file,html)
 }
 fs.mkdirSync('../'+key+'/assets/workcell',{recursive:true})
 for(const image of Object.values(images))fs.copyFileSync('../../atelier/posters/'+path.basename(image),'../'+key+'/'+image)
 const cardRuns=(key==='a'?selected:runs).map(r=>annotate(r,key))
 write('../'+key+'/workcell.js',workcell(key,cardRuns))
 write('../'+key+'/instrument.js',key==='a'?taskScript(key,cardRuns,layoutA,read('instrument-a.css')):taskScript(key,cardRuns,layout))
 write('../'+key+'/instrument.css',mainCss)
 for(const part of ['rankings','team','network','partners','mount'])for(const ext of ['js','css']){
   fs.copyFileSync(part+'.'+ext,'../'+key+'/'+part+'.'+ext)
 }
 fs.copyFileSync('../../../../public/task-cards/replay/LICENSES.txt','../'+key+'/LICENSES.txt')
}
console.log(runs.length,'runs /',runs.reduce((s,r)=>s+r.rounds.length,0),'rounds')
