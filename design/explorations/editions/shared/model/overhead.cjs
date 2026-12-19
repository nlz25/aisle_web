// Still for the Tasks opening. From editions/, run after building A:
// node shared/model/overhead.cjs > proofs/overhead.html
// Capture at 1920 x 1080 and export as assets/workcell/sim-overhead.webp.
// Match the 16:9 daylight photograph (实验台_白天.jpeg) before CSS cropping.
// All pose and fixture adjustments below apply to this standalone render only.
const fs = require('node:fs')
const path = require('node:path')
const payload = fs.readFileSync(path.join(__dirname, '../../a/workcell.js'), 'utf8')
let html = JSON.parse(payload.split('document.currentScript.viewerHTML=')[1].trim().slice(0, -1))
function replace(from, to) {
  if (!html.includes(from) || html.indexOf(from) !== html.lastIndexOf(from)) {
    throw Error('Review overhead render hook ' + from)
  }
  html = html.replace(from, () => to)
}

// Fit perspective and roll to the corners of the tabletop.
replace('task=color_matching_drift&model=claude-sonnet-4-6&round=6', 'task=color_matching&model=claude-sonnet-4-6&round=1')
replace('atelierSelect("bench",true),qa.render', 'qa.select("photo",true),qa.render')
replace('Me=ae==="atelierBench"?', 'Me=ae==="photo"?0.4560749:ae==="atelierBench"?')
replace('Fa.atelierBench =', 'Fa.photo = [[-16.27,-368.19,0],[29.81,-602.65,1483.91],0]\nFa.atelierBench =')
replace('</style>\n<body>', 'html:root{background:#faf8f2}</style>\n<body>')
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
process.stdout.write(html)
