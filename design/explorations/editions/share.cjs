// Build the small online edition without overwriting the folder or offline exports.
const fs = require('node:fs')
const {execFileSync} = require('node:child_process')
const {gzipSync,gunzipSync} = require('node:zlib')
const {createHash} = require('node:crypto')
const path = require('node:path')

// Keep the eight-second loop and its still frame within the single-file budget.
exports.teamLoop = file => execFileSync('ffmpeg', ['-loglevel','error','-i',file,'-an',
  '-vf','fps=16,scale=384:-2:flags=lanczos','-c:v','libx264','-crf','30','-preset','slow',
  '-movflags','frag_keyframe+empty_moov','-f','mp4','pipe:1'])

const thumbnails = new Map()
// The Home strip and the author directory use the same set of institution marks.
const institutions = {}
exports.thumbnail = (file, bounds = file.includes('/workcell/') ? '1120:820' : '450:196') => {
  if (!thumbnails.has(file)) {
    const bytes = execFileSync('ffmpeg', ['-loglevel','error','-i',file,'-vf',
      'scale='+bounds+':force_original_aspect_ratio=decrease:flags=lanczos',
      '-frames:v','1','-c:v','libwebp','-quality','86','-f','webp','pipe:1'])
    thumbnails.set(file,'data:image/webp;base64,'+bytes.toString('base64'))
  }
  if (file.includes('/institutions/')) {
    const name = path.basename(file)
    institutions[name] = thumbnails.get(file)
    return 'institution:'+name
  }
  return thumbnails.get(file)
}

// Only geometry comes from the remote HTML. Check it before use.
async function hydrateViewer(template, geometryHash, runs) {
  const response = await fetch('https://aisle.science/task-cards/replay/aisle-embed.html',
    {credentials:'omit',referrerPolicy:'no-referrer'})
  if (!response.ok) throw Error('Replay archive unavailable')
  const text = await response.text()
  const data = text.split('id="geom">')[1]?.split('<',1)[0]
  if (!data || /[^A-Za-z0-9+/=]/.test(data)) throw Error('Missing replay geometry')
  const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data))
  if (btoa(String.fromCharCode(...new Uint8Array(digest))) !== geometryHash) throw Error('Replay geometry changed')
  return template.replace('@@geom@@',data).replace('@@runs@@',()=>JSON.stringify(runs).replaceAll('<','\\u003c'))
}

exports.replay = (source,viewer) => {
  let template = JSON.parse(viewer.trim().replace(/;$/,''))
  const block = id => template.split('id="'+id+'">')[1].split('<',1)[0]
  const geom = block('geom'), archive = block('run')
  const hash = createHash('sha256').update(geom).digest('base64')
  // Reuse the card data instead of downloading an older run from the live site.
  const {bases} = JSON.parse(gunzipSync(Buffer.from(archive,'base64')))
  if (!template.includes('Ym("run")')) throw Error('Cannot locate viewer archive')
  template = template.replace(geom,'@@geom@@').replace(archive,'@@runs@@')
    .replace('Ym("run")',()=> '({runs:JSON.parse(ge("run").textContent),bases:'+JSON.stringify(bases)+'})')
  const loader = /const script=document\.createElement\('script'\)[\s\S]*?document\.head\.append\(script\)/
  if (!loader.test(source)) throw Error('Cannot locate viewer loader')
  const json = JSON.stringify(template).replaceAll('<','\\u003c')
  return source.replace(loader,()=> ';('+hydrateViewer+')('+json+','+JSON.stringify(hash)+',runs).then(html=>{'+
    'if(viewer!==frame)return;viewerCode=html;mount()'+
    '}).catch(()=>{if(viewer===frame)failViewer()})')
}

// In a sandboxed srcdoc, relative URLs resolve against the outer share URL.
// Route page changes in memory, retaining the round selected on the plate.
function routeLinks() {
  document.addEventListener('click', e => {
    const href = e.target.closest('a')?.getAttribute('href')
    if (href?.startsWith('?page=')) {
      e.preventDefault()
      parent.postMessage({aislePage:href.slice(1),aisleTheme:document.documentElement.dataset.theme},'*')
    } else if (href?.startsWith('#') && e.target.closest('.ea-skip')) {
      e.preventDefault()
      document.getElementById(href.slice(1))?.focus()
    }
  })
}

function preview(pages,video,institutions) {
  let generation = 0
  let frame
  const status = document.getElementById('status')
  async function render(target,theme) {
    const current = ++generation
    const params = new URLSearchParams(target)
    const name = params.get('page')
    const key = Object.hasOwn(pages,name) ? name : 'index'
    const compressed = Uint8Array.from(atob(pages[key]), c=>c.charCodeAt(0))
    const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))
    let html = await new Response(stream).text()
    if (current !== generation) return
    document.title = html.match(/<title>(.*?)<\/title>/)[1]
    const query = params.toString().replaceAll('&','&amp;')
    // A sandboxed share may have no access to storage between page frames.
    const palette = theme === 'dark' || theme === 'light' ? 'data-theme="'+theme+'" ' : ''
    html = html.replace('<html ',()=> '<html '+palette+'data-query="'+query+'" ')
    html = html.replace(/src="institution:([\w.-]+)"/g,(_,file)=>'src="'+institutions[file]+'"')
    if (key === 'index') html = html.replace('embedded-intro.mp4','data:video/mp4;base64,'+video)
    const next = document.createElement('iframe')
    next.title = 'AISLE'
    next.srcdoc = '<!doctype html>'+html
    ;(frame || status).replaceWith(next)
    frame = next
  }
  function show(target,theme) {
    render(target,theme).catch(error=>{
      console.error(error)
      status.textContent = 'This preview needs a browser with gzip support. Please update your browser and reload.'
      if (frame) frame.replaceWith(status)
    })
  }
  window.addEventListener('message',event=>{
    if (!frame || event.source !== frame.contentWindow) return
    const target = event.data?.aislePage
    if (typeof target !== 'string' || !/^page=(index|tasks|leaderboard|network|team)(&round=\d+)?$/.test(target)) return
    show(target,event.data.aisleTheme)
  })
  show(location.hash.slice(1))
}

function encodeVideo(input) {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'aisle-share-'))
  const out = path.join(dir,'intro.mp4')
  try {
    for (const pass of ['1','2']) {
      execFileSync('ffmpeg',['-loglevel','error','-y','-i',input,'-vf','fps=24,scale=960:-2:flags=lanczos',
        // Reserve room for the three full M51 images in the 10 MiB share.
        '-threads','5','-c:v','libx264','-pix_fmt','yuv420p','-b:v','410k','-preset','slow',
        '-pass',pass,'-passlogfile',path.join(dir,'pass'),'-c:a','aac','-b:a','64k','-ar','44100',
        '-movflags','+faststart','-f','mp4',out])
    }
    return fs.readFileSync(out)
  } finally {
    fs.rmSync(dir,{recursive:true,force:true})
  }
}

exports.write = (pages,input,encoded) => {
  const packed = {}
  for (const [key,page] of Object.entries(pages)) {
    if (key==='contribute') continue // The proposal dialog lives on every page.
    const html = page.replace('</body>',()=>'<script>('+routeLinks+')()</script></body>')
    for (const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/gi)) new (require('node:vm').Script)(script)
    packed[key] = gzipSync(html,{level:9}).toString('base64')
  }
  const video = encoded ? fs.readFileSync(encoded) : encodeVideo(input)
  const output = '<!doctype html><html lang="en"><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width,initial-scale=1">'+
    pages.index.match(/<title>.*?<\/title>/)[0]+pages.index.match(/<link rel="icon"[^>]*>/)[0]+
    '<style>body{margin:0;display:grid;place-items:center;height:100dvh;background:#080b10;color:#eceae2}'+
    'iframe{width:100%;height:100%;border:0;position:fixed;inset:0}</style>'+
    '<body><div id="status" role="status">Loading AISLE…</div>'+
    '<script>('+preview+')('+JSON.stringify(packed)+',"'+video.toString('base64')+'",'+JSON.stringify(institutions)+')</script></body></html>'
  const bytes = Buffer.byteLength(output)
  const name = 'AISLE-A-share.html'
  console.log(name,bytes)
  if (bytes > 10*1024*1024) throw Error('Preview exceeds 10 MiB')
  fs.writeFileSync(name,output)
}
