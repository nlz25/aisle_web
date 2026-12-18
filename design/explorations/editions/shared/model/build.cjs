// Preserve the deployed replay engine, all mesh streams, animations, lights,
// labels and instrument data. Adapt only the page chrome and its controls.
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const local = file => path.join(__dirname, file)
const original = fs.readFileSync(local('../../../../../public/task-cards/replay/aisle-embed.html'), 'utf8')
const fingerprint = createHash('sha1').update(original).digest('hex')
if (fingerprint !== '41a0595a6317e6cc2aca4aace9d8e67c12d14746') {
  throw new Error('The deployed replay changed. Review the viewer adapter before rebuilding.')
}
let output = original
function replaceOnce(needle, value) {
  if (output.indexOf(needle) < 0 || output.indexOf(needle) !== output.lastIndexOf(needle)) {
    throw new Error('Expected one replay hook at ' + needle)
  }
  output = output.replace(needle, () => value)
}
const chrome = fs.readFileSync(local('viewport.css'), 'utf8')
const adapter = fs.readFileSync(local('bridge.js'), 'utf8')
const typeface = fs.readFileSync(local('../../../../../public/assets/fonts/dm-sans-400.woff2'))
replaceOnce('../../assets/fonts/dm-sans-400.woff2', 'data:font/woff2;base64,' + typeface.toString('base64'))
// Supersample the small embedded canvas on standard-density screens.
// The original workcell keeps its own overall render budget (2.7 MP).
replaceOnce('Math.min(2,window.devicePixelRatio,Math.sqrt((n.pixels||41e5)',
  'Math.min(2,Math.sqrt((n.pixels||41e5)')
replaceOnce('</style>\n<body>', '\n' + chrome + '</style>\n<body>')
// about:srcdoc does not inherit the query of the original lab-replay URL.
replaceOnce('vn=new URLSearchParams(location.search)',
  'vn=new URLSearchParams("lang=en&task=color_matching_drift&model=claude-sonnet-4-6&round=6&v=6&auto=0")')
replaceOnce('qa.render(performance.now()),ge("loading")',
  'atelierSelect("bench",true),qa.render(performance.now()),ge("loading")')
// Match the poster's 8:5 framing, including on narrower displays. Leave
// the official camera presets and their aspect handling untouched.
replaceOnce('Math.min(re,1.28),ct=Math.max(rt',
  'Math.min(re,ae==="atelierBench"?1.6:1.28),ct=Math.max(rt')
// On a wide, short canvas, frame the apparatus rather than the cabinet base.
replaceOnce('Me=Oe?rt/ct:1;he||matchMedia(',
  'Me=ae==="atelierBench"?atelierFrame(be,Le,re,a.fov):Oe?rt/ct:1;he||matchMedia(')
// Increase depth precision on distant shots to avoid flickering screen pixels.
replaceOnce('v.draw(ae,c),c=!1',
  'G==="atelierBench"&&a.position.distanceTo(o.target)>2300' +
  '?(a.near=100,a.updateProjectionMatrix(),v.draw(ae,c),a.near=2,a.updateProjectionMatrix())' +
  ':v.draw(ae,c),c=!1')
// Reuse the official trace computed for the rendered frame, including setup,
// retries and terminal states. Do not derive a second timeline from the recipe.
replaceOnce('US(cn,n),NS(cn,n,s)', 'US(cn,n),NS(cn,n,s),atelierTrace=s')
replaceOnce('qa.render(i)}ul=i,Xu()', 'qa.render(i)}ul=i,atelierNotify(),Xu()')
replaceOnce('kS().catch(i=>{ge("loading")',
  '\n' + adapter + '\nkS().then(atelierReady).catch(i=>{atelierError();ge("loading")')
fs.writeFileSync(local('viewer.html'), output)
console.log('Built native replay iframe (' + Buffer.byteLength(output) + ' bytes)')
