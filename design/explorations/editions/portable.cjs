
// Produce one transportable file per design. No in-site links depend on the
// production host. Only the six research network films use its media URLs.
const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const sharing=process.argv[2]==='--share'
const share=sharing?require('./share.cjs'):null
const mime={'.ttf':'font/ttf','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml'}
for(const ed of (sharing?['a']:process.argv.length>2?process.argv.slice(2):['a','b'])){
  const read=file=>fs.readFileSync(path.join(ed,file),'utf8')
  const intro='assets/experiments/aisle-intro.mp4'
  function inline(file){
    const [name,hash]=file.split('#')
    if(name.split('?')[0]===intro)return 'embedded-intro.mp4'
    if(name==='assets/astronomy/luminet-1978.mp4'){
      const clip=path.join(ed,name)
      const bytes=sharing?share.teamLoop(clip):fs.readFileSync(clip)
      return 'data:video/mp4;base64,'+bytes.toString('base64')
    }
    if(name.endsWith('.mp4'))return 'https://aisle.science/'+name
    // The 10 MiB share embeds the screen JPEG and loads the 4K file from ESA.
    if(sharing && name==='assets/astronomy/hubble-4000.jpg')return 'https://cdn.esahubble.org/archives/images/publicationjpg/heic0506a.jpg'
    if(sharing && name==='assets/astronomy/luminet-1978.webp')return share.thumbnail(path.join(ed,name),'384:196')
    if(sharing && /^assets\/(institutions|workcell)\//.test(name))return share.thumbnail(path.join(ed,name))
    const type=mime[path.extname(name)]
    if(!type)throw new Error(`Unrecognized asset ${name}`)
    return 'data:'+type+';base64,'+fs.readFileSync(path.join(ed,name)).toString('base64')+(hash?'#'+hash:'')
  }
  const logos=Object.fromEntries(fs.readdirSync(`${ed}/assets/logos`).filter(f=>f.endsWith('.webp')).map(f=>[f.split('.')[0],inline('assets/logos/'+f)]))
  const pages={}
  function resources(s){
    return s.replace(/(?:\.\/)?(?:assets|edition-fonts)\/[\w./-]+\.(?:woff2|ttf|webp|png|svg|mp4|jpg)(?:\?v=[\da-f]+)?(?:#[\w-]+)?/g,inline)
  }
  function internalLinks(s){
    return s.replace(/(\bhref=\\?["'])(?:\.\/)?(index|tasks|leaderboard|network|contribute|team)\.html(\??)/g,(_,href,file,query)=>href+'?page='+file+(query?'&':''))
  }
  for(const key of ['index','tasks','leaderboard','network','contribute','team']){
    const scripts=[]
    let html=read(key+'.html')
     .replace(/<!doctype html>\s*/i,'')
     .replace(/<link rel="canonical".*?>/g,'')
     .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>{
       // Edition A uses system Times. Omit the older font bundles in the small export.
       const css=read(file)
       return '<style>'+(sharing?css.replace(/@font-face\s*{[^}]+}/g,''):css)+'</style>'
     })
     .replace(/<script [^>]*src="([^"]+)"[^>]*><\/script>/g,(_,file)=>{
        let js=read(file)
        // Resolve the theme before the first paint, as in the folder edition.
        if(file==='theme.js')return '<script>'+js.replaceAll(/<\/script/gi,'<\\/script')+'</script>'
        if(sharing)js=js.replaceAll('new URLSearchParams(location.search)','new URLSearchParams(document.documentElement.dataset.query)')
        if(file==='rankings.js'){
          js='const embeddedLogos='+JSON.stringify(logos)+';\n'+js.replaceAll('assets/logos/${model.logo}.webp','${embeddedLogos[model.logo]}')
        }
        let source=resources(js)
        if(file==='instrument.js'){
          // Inline only in the standalone export. The folder version loads this on demand.
          const viewer=read('workcell.js').split('document.currentScript.viewerHTML=')[1]
          if(!viewer||!source.includes('let viewerCode=null'))throw Error('Missing 3D viewer')
          source=sharing?share.replay(source,viewer):source.replace('let viewerCode=null',()=> 'let viewerCode='+viewer)
        }
        scripts.push('<script>'+internalLinks(source).replaceAll(/<\/script/gi,'<\\/script')+'</script>')
        return ''
     })
    html=resources(internalLinks(html))
    if(/<a [^>]*href="https:\/\/aisle\.science\//.test(html))throw Error('Production page link found')
    pages[key]=html.replace('</body>',()=>scripts.join('\n')+'\n</body>')
  }
  if(sharing){
    share.write(pages,path.join(ed,intro),process.argv[3])
    continue
  }
  const output=`<!doctype html><meta charset="utf-8"><script>
  (()=>{
    const pages=${JSON.stringify(pages).replaceAll('<','\\u003c')}
    const page=new URLSearchParams(location.search).get("page")
    const html=Object.hasOwn(pages,page)?pages[page]:pages.index
    if(html===pages.index){
      // Keep the video bytes out of the page markup and the other pages' DOM.
      const base64='${fs.readFileSync(path.join(ed,intro)).toString('base64')}'
      const src=Uint8Array.fromBase64
        ? URL.createObjectURL(new Blob([Uint8Array.fromBase64(base64)],{type:'video/mp4'}))
        : 'data:video/mp4;base64,'+base64
      document.write(html.replace('embedded-intro.mp4',src))
    }else document.write(html)
  })()
  </script>`
  const name='AISLE-'+ed.toUpperCase()+'-preview.html'
  fs.writeFileSync(name,output)
  console.log(name,Buffer.byteLength(output))
}
