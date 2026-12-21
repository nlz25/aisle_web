// Apply the same replay optimization as the A preview to the built files only.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const z = require('node:zlib')
const {createHash} = require('node:crypto')
process.chdir(process.argv[2])
const read = file => fs.readFileSync(file,'utf8')
const write = (file, data) => fs.writeFileSync(file, data)
const hash = data => createHash('sha256').update(data).digest('hex').slice(0,12)
const once = (text, from, to) => {
  assert(text.includes(from) && text.indexOf(from) === text.lastIndexOf(from), 'Expected one occurrence of '+from.slice(0,52))
  return text.replace(from, () => to)
}

// Use the measured rounds already loaded by the task card. The srcdoc frame is
// same-origin and gets its own copy of the records so playback cannot edit the card.
let instrument = read('instrument.js')
const runs = JSON.parse(JSON.parse(instrument.match(/const runs=JSON\.parse\((.+)\),images=\{/)[1]))
const prefix = 'document.currentScript.viewerHTML='
let html = JSON.parse(read('workcell.js').split(prefix)[1].trim().replace(/;$/,''))
const block = id => html.split('id="'+id+'">')[1].split('<')[0]
const archive = block('run')
const {runs:original, bases} = JSON.parse(z.gunzipSync(Buffer.from(archive,'base64')))
function replayData(runs) {
  return runs.map(({finalNote,rounds,...header})=>({...header,rounds:rounds.map(({note,...row})=>row)}))
}
assert.deepEqual(replayData(runs),original)
const originalBytes = z.gzipSync(read('workcell.js')).length
html = once(html, archive, '')
html = once(html, 'Ym("run")', '({runs:window.frameElement.aisleRuns,bases:'+JSON.stringify(bases)+'})')
const viewer = prefix + JSON.stringify(html).replaceAll('<','\\u003c')+';\n'
const viewerURL = 'workcell.js?v='+hash(viewer)
instrument = once(instrument, 'frame.srcdoc=viewerCode', 'frame.aisleRuns=('+replayData+')(structuredClone(runs))\n   frame.srcdoc=viewerCode')
instrument = once(instrument, "script.src='workcell.js'", "script.src='"+viewerURL+"'")
instrument = once(instrument, 'if(!ready)failViewer()},25000)', 'if(!ready)failViewer()},90000)')
write('workcell.js',viewer)
write('instrument.js',instrument)
console.log('Runs:',runs.length,'gzip bytes before/after:',originalBytes,z.gzipSync(viewer).length)
