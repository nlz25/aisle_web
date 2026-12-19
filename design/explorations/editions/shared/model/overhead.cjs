// Transparent stills for Tasks. From editions/, run after building A:
// node shared/model/overhead.cjs [overhead|top|wrist] > proofs/render.html
// Save via the page's download link to a/assets/workcell. Screenshots
// would bake the browser background into the simulated image.
// Match the 16:9 daylight photograph (实验台_白天.jpeg) before CSS cropping.
// All pose and fixture adjustments below apply to this standalone render only.
const fs = require('node:fs')
const path = require('node:path')
const view = process.argv[2] || 'overhead'
if (!['overhead', 'top', 'wrist'].includes(view)) throw Error('Unknown still: ' + view)
const overhead = view === 'overhead'
const [width,height] = overhead ? [1920,1080] : [640,440]
const payload = fs.readFileSync(path.join(__dirname, '../../a/workcell.js'), 'utf8')
let html = JSON.parse(payload.split('document.currentScript.viewerHTML=')[1].trim().slice(0, -1))
function replace(from, to) {
  if (!html.includes(from) || html.indexOf(from) !== html.lastIndexOf(from)) {
    throw Error('Review overhead render hook ' + from)
  }
  html = html.replace(from, () => to)
}

if (overhead) {
  // Fit perspective and roll to the corners of the tabletop.
  replace('task=color_matching_drift&model=claude-sonnet-4-6&round=6', 'task=color_matching&model=claude-sonnet-4-6&round=1')
  replace('atelierSelect("bench",true),qa.render', 'qa.select("photo",true),qa.render')
  replace('Me=ae==="atelierBench"?', 'Me=ae==="photo"?0.4560749:ae==="atelierBench"?')
  replace('Fa.atelierBench =', 'Fa.photo = [[-16.27,-368.19,0],[29.81,-602.65,1483.91],0]\nFa.atelierBench =')
  replace('o.update(),v?(G===', 'o.update(),a.rotateZ(-0.20589717),v?(G===')

  // Match the parked arm, gripper opening and carriage in the still.
  replace('Ri=[195,-555,367,1.5*Math.PI,1]', 'Ri=[265,-617,453,4.816,1]')
  replace('Nu=[-705,-277,310]', 'Nu=[-690,-163,310]')
  replace('Rm(d,ae),he!==L',
    'Rm(d,{...ae,angles:[.206887,-.243,-.171,1.930,-1.681966,-1.64154]}),d.JawL.position.y=-1.4,d.JawR.position.y=1.4,he!==L')

  // Place the equipment and the separate reader display in the photographed layout.
  const reader = [-26,-3,0]
  replace('r.add(g),Ip(g,d);', `r.add(g),Ip(g,d);
  const moveParts=(names,offset)=>{
   const group=new g.constructor()
   for(const id of names)group.add(g.getObjectByName(id))
   group.position.set(...offset)
   g.add(group)
  };
  moveParts(['Bridge'],[10,-94,0]);moveParts(['Handler','Plate','TubeHolder'],[20,-94,0])
  for(const m of g.getObjectByName('Table').children)if(!m.name.includes('surface'))m.position.y+=12
  const storage=g.getObjectByName("Storage")
  storage.children.forEach(mesh=>{
   if (/^Storage_(?:blackplate|indigo|tip|graphite|black_42|rubber)/.test(mesh.name))mesh.visible=false
  })
  g.getObjectByName('StockTube0').parent.children.forEach(mesh=>{
   if(/^StockTube/.test(mesh.name))mesh.position.x-=21
  })
  moveParts(['Storage'],[1,-2,0])
  moveParts(['Door','Tray','Reader'],[${reader}])
  `)
  replace('M.position.set(94,-758,309.7),M.rotation', `M.position.set(94,-758,309.7).add(Na([${reader}])),M.rotation`)
} else {
  replace('atelierSelect("bench",true),qa.render', `atelierSelect("${view}",true),qa.render`)
}

// Read the first WebGL frame while the drawing buffer is still valid. Keep
// the viewer's supersampling, resolving it at the intended poster size.
replace('</style>\n<body>', `
html:root body main{width:${width}px!important;height:${height}px!important}
html:root body #poster{display:block!important;position:fixed;top:12px;left:12px;background:white;color:black;padding:8px;z-index:100}
</style>\n<body>`)
replace('qa.render(performance.now()),ge("loading")', `qa.render(performance.now()),(()=>{
  const canvas=document.createElement('canvas')
  canvas.width=${width}
  canvas.height=${height}
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(ge('scene').querySelector('canvas'),0,0,canvas.width,canvas.height)
  const link=document.createElement('a')
  link.id='poster'
  link.download='${overhead?'sim-overhead.webp':view+'.png'}'
  link.textContent='Save '+link.download
  link.href=canvas.toDataURL('${overhead?'image/webp':'image/png'}',.96)
  document.body.append(link)
})(),ge("loading")`)
process.stdout.write(html)
