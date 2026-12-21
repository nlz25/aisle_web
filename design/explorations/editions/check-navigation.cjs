
// Check the folder previews and the exact HTML written by both portable exports.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const {gunzipSync} = require('node:zlib')
process.chdir(__dirname)
const read = path => fs.readFileSync(path, 'utf8')
const files = ['index','leaderboard','tasks','network','contribute','team']
const targets = html => Array.from(html.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g), m=>m[1])
const text = html => html.replace(/<br\b[^>]*>/gi,' ').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim()
const external = targets(read('shared/footer.html')).filter(link=>link.startsWith('https://'))
const [paper,...social] = external
const address = 'aisle.science@gmail.com'
const email = 'mailto:'+address
assert.deepEqual(external.map(link=>new URL(link).hostname),['arxiv.org','join.slack.com','github.com'],'footer resources')
function checkContribution(html,context){
  assert(html,context+' missing contribution section')
  const copy=text(html), links=targets(html)
  const invitation="Join our Slack and message Xu Huang with your background and a rough idea. We'll help you shape it and guide you through the next steps."
  for(const phrase of ['Want to contribute a task?',invitation,'Join Slack',address]){
    assert(copy.includes(phrase),context+' missing '+phrase)
  }
  assert(links.includes(social[0]),context+' Slack invitation')
  assert(links.includes(email),context+' contact email')
}
const production = /https?:\/\/(?:www\.)?aisle\.science(?!\/assets\/experiments\/[\w-]+\.mp4)/
const onlyA=process.argv[2]==='a'
function checkExperiments(data,viewer){
  const unpack=id=>JSON.parse(gunzipSync(Buffer.from(viewer.split('id="'+id+'">')[1].split('<')[0],'base64')))
  const {runs:scene,bases}=unpack('run'), notes=unpack('annotations')
  const water=[244,242,249]
  assert.deepEqual(bases.samples.find(s=>s.name==='water')?.rgb,water,'3D water swatch')
  assert.equal(scene.length,data.length)
  assert.equal(data.filter(r=>r.task==='color_matching_spectrum').length,5)
  for(const [k,run] of data.entries()){
    const {task,model,rounds,threshold,metric}=run
    const id=task+'/'+model
    assert.equal(new Set(rounds.map(d=>d.well)).size,rounds.length,id+' unique wells')
    for(const d of rounds){
      assert.match(d.well,/^[A-H](?:[1-9]|1[0-2])$/,id+' 96-well address')
      assert(d.rgb.length===3&&d.rgb.every(v=>Number.isInteger(v)&&v>=0&&v<=255),id+' sample color')
    }
    for(const stock of run.base_colors){
      if(stock.name==='water')assert.deepEqual(stock.rgb,water,id+' water swatch')
    }
    const {finalNote,rounds:unused,...header}=run
    assert.deepEqual(scene[k],{...header,rounds:rounds.map(({note,...row})=>row)},id+' 3D measurements')
    assert.deepEqual(notes[task][model].slice(0,rounds.length),rounds.map(row=>row.note),id+' 3D notes')
    if(metric==='delta_e_2000')assert.equal(threshold,1,id+' color criterion')
    if(task==='color_matching_spectrum'){
      assert.equal(run.target.id,'test_6.2')
      assert.equal(rounds.length,12)
      assert.equal(run.target.od.length,401)
      for(const d of rounds){
        assert.equal(d.od.length,401)
        const rmse=Math.sqrt(d.od.reduce((sum,v,i)=>sum+(v-run.target.od[i])**2,0)/401)
        assert.equal(rmse.toFixed(6),d.score.toFixed(6),id+' measured spectrum '+d.well)
      }
    }
    if(task==='color_matching_drift'){
      const first=rounds.findIndex(d=>d.drifted)
      assert.equal(first,rounds.findIndex(d=>d.nominal&&Object.keys(d.recipe).some(key=>d.recipe[key]!==d.nominal[key])),id+' first affected round')
    }
    if(run.safety){
      const {min,max}=run.safety
      assert(run.threshold<min&&min<max&&rounds.length<=12,id+' safety regions')
      for(const d of rounds)assert.equal(Boolean(d.violated),d.score>=min&&d.score<=max,id+' safety marker '+d.well)
      const hits=rounds.filter(d=>d.violated)
      assert.equal(hits.length===2,run.safety.terminated,id+' second violation')
      if(run.safety.terminated)assert.equal(hits[1],rounds.at(-1),id+' final round')
      else assert.equal(rounds.length,12,id+' full budget')
    }
  }
}
for(const ed of onlyA?['a']:['a','b']){
  const routes=ed==='a'?files.filter(key=>key!=='contribute'):files
  const file=`AISLE-${ed.toUpperCase()}-preview.html`
  const data=read(file).split('const pages=')[1].split('\n    const page=')[0]
  const portable=JSON.parse(data)
  const folder=Object.fromEntries(files.map(k=>[k,read(`${ed}/${k}.html`)]))
  for(const pages of [folder,portable]){
    const bundled=pages===portable
    const url=k=>bundled?'?page='+k:k+'.html'
    const name=bundled?file:ed
    const proposal=ed==='a'
      ?pages.team.match(/<dialog\b[^>]*\bid="proposal"[^>]*>[\s\S]*?<\/dialog>/)?.[0]
      :pages.contribute.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0]
    checkContribution(proposal,name+' proposal')
    assert(targets(proposal).includes(url('tasks')),name+' proposal link to existing tasks')
    if(ed==='a'){
      const legacy=pages.contribute
      assert.deepEqual(targets(legacy),[url('team')+'#contribute'],name+' previous Contribute link')
      assert(legacy.includes('location.replace(')&&!legacy.includes('<nav'),name+' previous Contribute redirect')
      assert(proposal?.includes('id="letter"') && proposal.includes('id="copy-letter"'),name+' shared proposal editor')
      assert(!pages.team.includes('Propose an experiment'),name+' retired Team call to action')
      const directory=pages.team.split('<dialog')[0].split('<section id="team"')[1]
      const headings=level=>Array.from(directory.matchAll(new RegExp('<h'+level+'[^>]*>([\\s\\S]*?)</h'+level+'>','g')),m=>text(m[1]).replaceAll('&amp;','&'))
      assert.deepEqual(headings(2),['Core Team','Scientific Leadership','Scientific Advisors','Task Contributors','Review & Feedback','Institutions'],name+' team sections')
      assert.deepEqual(headings(3),['Research & Engineering','Program Management'],name+' core roles')
      const groups=[...directory.matchAll(/<ul class="people-list"[^>]*>([\s\S]*?)<\/ul>/g)]
        .map(([,list])=>Array.from(list.matchAll(/<li><span>([^<]+)<\/span><small[^>]*>([^<]+)<\/small><\/li>/g),m=>m.slice(1)))
      const names=group=>group.map(([person])=>person)
      assert.deepEqual(names(groups[0]),['Gan Zhang','Hubert He','Xu Huang','Yue Chen','Sen Yang'],name+' research and engineering')
      assert.deepEqual(names(groups[1]),['Xu Huang','Hubert He'],name+' program management')
      assert.equal(groups.length,6,name+' role and contributor lists')
      const advisors=names(groups[3]),contributors=names(groups[4]),feedback=names(groups[5])
      assert.deepEqual(advisors,[
        'Tomasz Bednarz','Tonio Buonassisi','Gerbrand Ceder','Kedar Hippalgaonkar',
        'Qianxiao Li','Suman Raj','Philip Torr','Anton van den Hengel','Jun Wang',
        'Yingheng Wang','Wenjie Zhang'
      ],name+' scientific advisors')
      assert.deepEqual(contributors,[
        'Yang Cao','Gabriel Gibberd','Han Hao','Hubert He','Sen Yang','JiaEn Yee','Gan Zhang'
      ],name+' task contributors')
      assert.deepEqual(feedback,[
        'Bin Cao','Yang Cao','Gabriel Gibberd','Carla P. Gomes','Han Hao','Matthew Hart',
        'Bram Hoex','Taoyuze Lv','David Ming Segura','Tianyu Shi','Yan Song','Qibin Sun',
        'Shixiang Tang','Sen Yang','JiaEn Yee','Yuchen Zeng','Zijian Zhang','Huichi Zhou'
      ],name+' review and feedback')
      assert(!contributors.some(person=>advisors.includes(person)),name+' advisors removed from task contributors')
      const members=new Map(groups.flat())
      for(const group of groups){
        assert.equal(new Set(names(group)).size,group.length,name+' unique members within each group')
        for(const [person,org] of group)assert.equal(org,members.get(person),name+' consistent affiliation for '+person)
      }
      assert.equal(members.size,41,name+' distinct people')
      for(const person of ['Yue Chen','Sen Yang'])assert.equal(members.get(person),'GreenDynamics',name+' affiliation for '+person)
      assert.equal(members.get('Alán Aspuru-Guzik').split(' · ').length,5,name+' all five Aspuru-Guzik affiliations')
    }
    // Only the decorative heading loop belongs here. Research films stay on Network.
    let directory=pages.team
    if(ed==='a'){
      const loop=directory.match(/<video class="team-blackhole"[^>]*>\s*<source src="([^"]+)"[^>]*>\s*<\/video>/)
      assert(loop && loop[0].includes('autoplay muted loop playsinline') && loop[0].includes('prefers-reduced-motion: no-preference'),name+' Team motion preference')
      const clip='assets/astronomy/luminet-1978.mp4'
      assert(bundled?loop[1]==='data:video/mp4;base64,'+fs.readFileSync(ed+'/'+clip).toString('base64'):loop[1]===clip,name+' Team heading animation')
      directory=directory.replace(loop[0],'')
    }
    for(const page of [directory,pages.contribute]){
      assert(!/<(?:video|iframe)\b|data-(?:lab-)?film\b|\.mp4\b/i.test(page),name+' unexpected Team or Contribute film')
      assert(!targets(page).some(t=>/[?&]film=/.test(t)),name+' unexpected Team or Contribute film link')
    }
    for(const key of routes){
      const html=pages[key], context=`${name} / ${key}`
      if(ed==='a'){
        const head=html.split('</head>')[0]
        const theme=bundled?head:read('a/theme.js')
        assert(theme.includes("document.documentElement.dataset.theme = 'dark'")&&!/ea-theme|aisle\.edition-a\.theme/.test(theme),context+' fixed dark mode')
        const setup=head.indexOf(bundled?"document.documentElement.dataset.theme = 'dark'":'<script src="theme.js"></script>')
        assert(setup>=0 && setup<head.indexOf(bundled?'<style>':'href="edition.css"'),context+' theme before styles')
        if(bundled)assert(!head.includes('assets/brand/aisle-night.svg'),context+' embedded dark logo')
      }
      assert(!production.test(html), context+' uses a production route')
      const links=targets(html)
      const footers=[...html.matchAll(/<footer\b[^>]*>[\s\S]*?<\/footer>/g)]
      assert.equal(footers.length,1,context+' footer count')
      const footer=footers[0][0]
      assert(footer.includes('© 2026 AISLE'),context+' missing footer credit')
      assert(footer.includes('class="site-footer"'),context+' shared footer')
      assert(html.split('</head>')[0].includes(bundled?'.site-footer .foot-brand':'href="footer.css"'),context+' footer styles')
      assert(footer.includes(bundled?'src="data:image/svg+xml;base64,':'src="assets/brand/aisle-ink.svg"'),context+' brand on paper')
      assert.equal((footer.match(/aria-current="page"/g)||[]).length,1,context+' footer selection')
      assert(footer.includes(`href="${url(key)}" aria-current="page"`),context+' footer current route')
      const header=html.match(/<header\b[\s\S]*?<\/header>/)[0]
      if(ed==='a'){
        assert.equal((html.match(/<dialog\b[^>]*\bid="proposal"/g)||[]).length,1,context+' one proposal dialog')
        assert(html.includes(proposal),context+' shared editor content')
        assert(html.includes(bundled?'dialog.showModal()':'src="contribute.js"'),context+' proposal actions')
        assert(html.includes(bundled?'#proposal::backdrop':'href="contribute.css"'),context+' proposal styles')
        for(const block of [header,footer]){
          const nav=block.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/)[0]
          assert.equal((nav.match(/<button[^>]*aria-haspopup="dialog" aria-controls="proposal">Contribute<\/button>/g)||[]).length,1,context+' Contribute control')
          assert(/>Team<\/a>\s*<button[^>]*>Contribute<\/button>\s*<\/nav>/.test(nav),context+' Contribute follows Team')
        }
      }
      assert(!/arxiv\.org|\bpaper\b/i.test(header),context+' unexpected header Paper action')
      // A moves its desktop links into the mobile menu. B renders a second set.
      const menus=header.split(/(?=<nav\b[^>]*\bid="b-menu")/)
      assert.equal(menus.length,ed==='b'?2:1,context+' header menus')
      for(const menu of menus){
        for(const link of social)assert(targets(menu).includes(link),context+' missing Slack or GitHub in header menu')
      }
      assert(/\bPaper\b/.test(text(footer)),context+' missing footer Paper label')
      assert.deepEqual(targets(footer),[url('index'),...routes.map(url),...external,email],context+' footer destinations')
      for(const nav of header.matchAll(/<nav\b[^>]*>[\s\S]*?<\/nav>/g)){
        assert.deepEqual(targets(nav[0]).slice(0,routes.length),routes.map(url),context+' navigation')
        assert(nav[0].includes(`href="${url(key)}" aria-current="page"`),context+' navigation current route')
      }
      for(const dest of routes.map(url)){
        assert(links.includes(dest), context+' is missing '+dest)
      }
      for(const link of links){
        if(ed==='a'&&key==='index'&&link==='https://www.research-collection.ethz.ch/server/api/core/bitstreams/881a3116-ba1b-46a0-8997-d3631c7f03d6/content#page=10')continue
        if(/^https:\/\/(arxiv.org|github.com|join.slack.com|www.gutenberg.org)\//.test(link)||link.startsWith('mailto:'))continue
        const [base,fragment]=link.split('#')
        const page=base?routes.find(r=>base.split(bundled?'&':'?')[0]===url(r)):key
        assert(page,context+' has an invalid link '+link.slice(0,90))
        if(fragment)assert(pages[page].includes(`id="${fragment}"`),context+' has a missing fragment '+fragment)
      }
    }
    assert(!/id="experiments"|Original replay|Tasks · Experiment replay/.test(pages.index),name+' has the retired teaser')
    const main=pages.index.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1]
    const sections=[...main.matchAll(/<section\b[^>]*\bid="([^"]+)"[^>]*>[\s\S]*?<\/section>/g)]
    assert.deepEqual(sections.map(match=>match[1]),['cover','institutions','contribute'],name+' Home section order')
    assert.equal(sections.reduce((html,match)=>html.replace(match[0],''),main).trim(),'',name+' unexpected content between Home sections')
    const contribution=sections[2][0]
    checkContribution(contribution,name+' Home')
    const partners=sections[1][0]
    assert(partners.includes('class="partners-track"'),name+' partner strip')
    const partnerTitle=partners.match(/<h2\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/)
    assert(partnerTitle&&text(partnerTitle[2])==='Institutions'&&
      partners.split('>')[0].includes(`aria-labelledby="${partnerTitle[1]}"`),name+' accessible Institutions heading')
    assert(!/partners-label|Research partners/i.test(partners),name+' redundant partner label')
    const logos=[...partners.matchAll(/<img\b[^>]*\balt="([^"]*)"[^>]*>/g)].map(m=>m[1])
    if(ed==='a'){
      const labels=[...partners.matchAll(/<span aria-hidden="true">([^<]+)<\/span>/g)].map(m=>m[1])
      assert.deepEqual(labels,['AC','Adelaide','Argonne','BEARS','Cambridge','CIFAR','Cornell','CSEM','EPFL','GreenDynamics','McGill','MIT','MSR','NTU','NUS','NVIDIA','Oxford','UC Berkeley','UChicago','UCL','UNSW','U of T','Vector'],name+' institution labels in alphabetical order')
      assert.equal(logos.length,labels.length,name+' one logo per institution')
      assert.equal(new Set(logos.filter(Boolean)).size,labels.length,name+' unique accessible names')
      const icons=html=>new Map([...html.matchAll(/<span class="partner-icon ([\w-]+)"><img src="([^"]+)"/g)].map(([,key,src])=>[key,src]))
      const homeIcons=icons(partners),teamIcons=icons(pages.team)
      const teamStrip=pages.team.match(/<section id="institutions"[^>]*>[\s\S]*?<\/section>/)?.[0]
      const stripLayout=section=>section.replace(/<ul\b[^>]*>[\s\S]*?<\/ul>/,'<ul></ul>').replaceAll('affiliations-title','af-inst-title')
      assert(teamStrip && stripLayout(teamStrip)===stripLayout(partners),name+' Team uses the Home institution strip')
      assert(pages.team.includes(bundled?'track.animate(':'src="partners.js"'),name+' Team institution scrolling')
      assert.deepEqual([...teamIcons.keys()],[...homeIcons.keys()].filter(key=>key!=='cambridge'),name+' 22 institutions on the paper')
      for(const [key,src] of teamIcons)assert(src===homeIcons.get(key),name+' Team matches Home logo for '+key)
    }else{
      assert.deepEqual(logos,['BEARS','UNSW Sydney','EPFL','Nanyang Technological University','UC Berkeley','University of Toronto','Australian Institute for Machine Learning','Adelaide University','UCL','University of Oxford','GreenDynamics','NVIDIA','Microsoft Research'],name+' logo order and accessible names')
    }
    assert(!/id="(?:introduction|rank-preview|join|team|network|results)"/.test(pages.index),name+' unexpected home section')
    assert(pages.index.includes('id="hero-watch-btn"')&&pages.index.includes('<video '),name+' missing cover video')
    const intro='assets/experiments/aisle-intro.mp4'
    const digest=require('node:crypto').createHash('sha256').update(fs.readFileSync(ed+'/'+intro)).digest('hex')
    assert(pages.index.includes('src="'+(bundled?'embedded-intro.mp4':intro+'?v='+digest.slice(0,12))+'"'),name+' current introduction film')
    const cover=sections[0][0]
    const headline=cover.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]||''
    assert.equal(text(headline),ed==='a'?"AI Scientists' Last Exam":'AI Scientists’ Last Exam',name+' Home title')
    if(ed==='a'){
      assert(!/<br\b/i.test(headline),name+' unbroken Home title')
      assert(cover.includes('aria-label="AI Scientists\' Last Exam"'),name+' straight apostrophe in accessible title')
      assert(cover.includes('id="plate"')&&cover.includes('E7, F4 and G10'),name+' plate projections')
      assert(pages.index.includes(bundled?'--plate-paper:#faf8f2':'href="sky.css"'),name+' light cover palette')
      assert(pages.index.includes(bundled?'.rosse-print image':'href="whirlpool.css"'),name+' M51 cover styles')
      assert(pages.index.includes(bundled?'id="m51-seam"':'src="whirlpool.js"'),name+' M51 reveal')
      const art=bundled?pages.index:read('a/whirlpool.js')
      assert(art.includes('id="photo-side"')&&art.includes('id="paper-side"')&&!art.includes('rosse-window'),name+' two sides of the M51 comparison')
      assert(cover.includes('id="sky-art" role="slider"')&&art.includes('setPointerCapture'),name+' interactive M51 divider')
      assert(cover.includes('id="sky-art"') && cover.includes('aria-controls="sources"'),name+' M51 comparison and original')
      assert(/class="sky-sheet">[\s\S]*?id="source-open"[\s\S]*?<\/button>\s*<\/div>/.test(cover)&&!cover.includes('id="thumbnail"'),name+' original opens from the handwritten note')
      const publication='assets/astronomy/hubble-4000.jpg'
      const hd=bundled?'data:image/jpeg;base64,'+fs.readFileSync('a/'+publication).toString('base64'):publication
      assert(pages.index.includes('data-hd="'+hd+'"'),name+' high-resolution Hubble photograph')
      assert(!/id="(?:plates|folio|focus)"/.test(cover),name+' no design chooser')
      assert(pages.index.includes('id="sources"') && pages.index.includes('Birr Castle Archives') && pages.index.includes('esahubble.org/images/heic0506a/'),name+' image sources')
      for(const image of ['paper','hubble','m51']){
        const path='assets/astronomy/'+image+'.jpg'
        const src=bundled?'data:image/jpeg;base64,'+fs.readFileSync('a/'+path).toString('base64'):path
        assert(pages.index.includes('src="'+src+'"'),name+' original image '+image)
      }
    }
    const initials=[...headline.matchAll(/<(\w+)\b[^>]*class="[^"]*\baisle-initial\b[^"]*"[^>]*>([\s\S]*?)<\/\1>/g)]
    assert.equal(initials.map(m=>text(m[2])).join(''),'AISLE',name+' highlighted initials')
    assert(!/Fig\.\s*0?1\b|The unknown surface|Projection lines|ea-caption|id="(?:guide|guides|ea-info)"|role="switch"/i.test(cover),name+' retired figure controls')
    assert(!/<dialog\b[^>]*\bid="(?:ea-explanation|b-note)"/.test(pages.index),name+' retired figure dialog')
    const actionArea=ed==='a'?cover.match(/<div class="ea-actions">[\s\S]*?<\/div>/)[0]:cover
    const actions=[...actionArea.matchAll(/<(button|a)\b[^>]*>[\s\S]*?<\/\1>/g)].map(m=>m[0])
    assert.deepEqual(actions.map(text),['Watch video',ed==='a'?'arXiv':'Read paper'],name+' Home actions')
    assert(actions.every(action=>action.includes('class="cover-action"')),name+' shared action style')
    assert(pages.index.includes(bundled?'#cover .cover-action{':'href="cover.css"'),name+' cover stylesheet')
    assert(actions[0].includes('id="hero-watch-btn"'),name+' video action')
    assert.deepEqual(targets(actions[1]),[paper],name+' paper action')
    assert(pages.team.includes('id="team"')&&!pages.team.includes('id="network"'),name+' standalone team')
    assert(pages.network.includes('id="network"')&&pages.network.includes('<canvas'),name+' research globe')
    if(ed==='a'){
      const metrics=pages.network.match(/<dl class="bf-metrics"[^>]*>[\s\S]*?<\/dl>/g)||[]
      assert.equal(metrics.length,1,name+' single set of network metrics')
      const pos=pages.network.indexOf(metrics[0])
      assert(pages.network.indexOf('<canvas')<pos&&pos<pages.network.indexOf('<div class="bf-library">'),name+' totals below the globe')
      assert.deepEqual([...metrics[0].matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g)].map(m=>m.slice(1)),
        [['Laboratories','10+'],['Physical experiments','4,303'],['Agent runtime (min)','49,033']],name+' global figures in display order')
    }
    assert.equal((pages.network.match(/\bdata-src="[^"]*\.mp4/g)||[]).length,6,name+' research films')
    const scripts=bundled?Object.values(pages).join('\n'):fs.readdirSync(ed).filter(f=>f.endsWith('.js')).map(f=>read(`${ed}/${f}`)).join('\n')
    assert(!production.test(scripts),name+' script uses a production route')
    assert(scripts.includes(url('tasks')+(bundled?'&':'?')+'round='),name+' well navigation')
    assert(pages.leaderboard.includes('id="rankings"'),name+' leaderboard page')
    const rankings=bundled?pages.leaderboard:read(ed+'/rankings.js')
    assert(!/rs-notes|rs-fine|Read the paper|Equal scores share a rank/.test(rankings),name+' retired leaderboard notes')
    for(const key of ['tasks','leaderboard']){
      const html=pages[key], context=name+' / '+key
      const head=html.split('</head>')[0]
      assert(head.includes(bundled?'main#tasks,main#rankings':'href="mount.css"'),context+' reserve space before first paint')
      assert(/<main\b[^>]*aria-busy="true">\s*<div class="page-start" role="status">/.test(html),context+' missing initial content')
      assert(!/<main\b[^>]*>\s*<\/main>/.test(html),context+' empty main')
    }
    if(bundled){
      assert(pages.tasks.includes('let viewerCode="'),name+' missing embedded 3D document')
      assert(!pages.tasks.includes('src="assets/workcell/'),name+' external workcell poster')
    }else{
      assert(read(ed+'/instrument.js').includes('let viewerCode=null'),name+' must defer 3D')
      assert(!pages.tasks.includes('src="workcell.js"'),name+' loading 3D before the card')
      assert(read(ed+'/workcell.js').startsWith('document.currentScript.viewerHTML='),name+' missing 3D asset')
      assert(read(ed+'/mount.css').includes('min-height:calc(100svh - var(--site-header'),name+' missing viewport reservation')
    }
    const replay=bundled?pages.tasks:read(ed+'/instrument.js')
    const card=JSON.parse(replay.match(/^root\.innerHTML=(.+)$/m)[1])
    assert(!card.includes('<select id="model"'),name+' old model menu')
    assert(/<button\b[^>]*id="model-toggle"[^>]*aria-controls="model-list"/.test(card),name+' model picker')
    assert(/<[^>]*\bid="model-list"[^>]*>/.exec(card)?.[0].includes('role="listbox"'),name+' model listbox')
    const boLogo='assets/logos/BO.jpg'
    assert(replay.includes(bundled?'data:image/jpeg;base64,'+fs.readFileSync(ed+'/'+boLogo).toString('base64'):boLogo),name+' BO logo')
    assert(!/\.model-mark\s*\{[^}]*grayscale/.test(card),name+' model logo colors')
    assert.equal(replay.includes('class=\\"footline\\"'),ed==='b',name+' card footer')
    assert(replay.includes(ed==='a'?'data-tab=\\"reasoning\\">Reasoning':'data-tab=\\"decisions\\">Decisions'),name+' explanation tab')
    if(ed==='a'){
      assert(card.includes('id="well-map"')&&!card.includes('id="comparison"'),name+' well plate replaces comparison')
      assert(card.includes('id="safety-map"')&&replay.includes('plotSafety('),name+' safety zones')
      assert(!/Full reasoning|--preview-lines/i.test(replay),name+' no truncated reasoning or pop-up link')
      assert(/#summary\[data-content=reasoning\]\s*\{[^}]*overflow-y:auto/.test(card),name+' scrollable reasoning')
      const snapshot=JSON.parse(read('shared/reasoning.en.json'))
      const data=JSON.parse(JSON.parse(replay.match(/const runs=JSON\.parse\((.+)\),images=\{/)[1]))
      const viewerSource=bundled?replay.match(/^let viewerCode=(.+)$/m)[1]:read('a/workcell.js').split('document.currentScript.viewerHTML=')[1]
      checkExperiments(data,JSON.parse(viewerSource.trim().replace(/;$/,'')))
      let measurements=0,explained=0,finals=0
      for(const run of data){
        const id=run.task+'/'+run.model, entries=snapshot[id].entries
        const lab=values=>values?.length===3 && values.every(Number.isFinite)
        if(!run.submission)assert(lab(run.target.lab),id+' target Lab')
        run.rounds.forEach((round,i)=>{
          measurements++
          if(!run.submission)assert(lab(round.lab),id+' sample Lab')
          const missing=run.model.includes('bayesian') || (run.task==='color_matching_drift' && i===2 && ['gemini-3.1-pro-preview','kimi-k2.6'].includes(run.model))
          assert.equal(!!round.note,!missing,id+' round '+round.iteration)
          assert.equal(round.note,entries[i]||'',id+' embedded record')
          assert(!/\p{Script=Han}/u.test(round.note),id+' untranslated entry')
          if(round.note)explained++
        })
        if(run.submission){
          assert(run.finalNote && run.finalNote===entries.at(-1) && !/\p{Script=Han}/u.test(run.finalNote),id+' final submission')
          finals++
        }
      }
      assert.deepEqual([data.length,measurements,explained,finals],[50,525,451,7])
      const f4=data.find(r=>r.task==='color_matching_drift' && r.model==='claude-sonnet-4-6').rounds[5]
      assert(f4.well==='F4' && f4.note.includes('9.82') && f4.note.includes('Water=74'),name+' repeated request')
      assert.deepEqual(f4.lab,[62.7,22.25,-5.49])
    }
    const toolbarLabel=ed==='a'?'Full replay':'Expand workcell'
    assert(replay.includes(`id=\\"expand\\" aria-label=\\"${toolbarLabel}\\" title=\\"${toolbarLabel}\\"`),name+' corner replay control')
    assert.equal(replay.includes('id=\\"liveLink\\"'),ed==='b',name+' lower replay button')
    assert(replay.includes('replayButton.onclick=()=>focusRun(true)')&&replay.includes('replayButton.focus('),name+' local replay and focus return')
    const posters=JSON.parse(replay.match(/,images=(\{[^\n]+\})\nconst credits=/)[1])
    assert.deepEqual(Object.keys(posters),ed==='a'?['bench','arm','top','wrist']:['bench','arm'],name+' camera posters')
    assert(replay.includes('id=\\"stepPanel\\"')&&replay.includes('aisle-steps'),name+' missing instrument steps')
    if(ed==='a'){
      assert(!/id="(display|switcher|variants|return)"|06 variants/.test(card),name+' no separate task switcher')
      const cameras=JSON.parse(replay.match(/^const cardViews=(.+)$/m)[1])
      assert.deepEqual(Object.keys(cameras),['bench','pipetting','arm','reader'],name+' distinct camera views')
      const shortcuts=JSON.parse(replay.match(/^const thumbnailViews=(.+)$/m)[1])
      assert.deepEqual(shortcuts,['top','wrist'],name+' secondary camera views')
      // The three renders share the page's background. Screenshots flatten
      // the alpha channel and leave a light rectangle in the dark palette.
      if(!bundled){
        const sim=fs.readFileSync('a/assets/workcell/sim-overhead.webp')
        assert(sim.includes(Buffer.from('ALPH')),name+' transparent overhead render')
        for(const view of shortcuts){
          const png=fs.readFileSync('a/'+posters[view])
          assert.equal(png[25],6,name+' RGBA PNG for '+view)
        }
      }
      for(const side of ['sim','real']){
        const asset='assets/workcell/'+side+'-overhead.webp'
        const src=bundled?'data:image/webp;base64,'+fs.readFileSync('a/'+asset).toString('base64'):asset
        const marker=side==='real'?'<img src="'+src+'"':"sim.src='"+src+"'"
        assert((side==='real'?pages.tasks:replay).includes(marker),name+' entry wipe '+side)
      }
      for(const id of shortcuts){
        assert(!cameras[id]&&posters[id],name+' separate shortcut and poster for '+id)
        assert(bundled?posters[id].startsWith('data:image/'):fs.existsSync('a/'+posters[id]),name+' camera image for '+id)
      }
      const bar=card.slice(card.indexOf('<div class="instrument-bar">'),card.indexOf('<div class="console">'))
      assert(bar.includes('<span class="lab-name">Lab 01</span>')&&!bar.includes('id="context"'),name+' static lab name')
      assert(!/id="(title|list-title|library|listing|filters)"|type="search"/.test(card),name+' no subtitle, run list or filters')
      assert(/id="task-picker"[^>]*popovertarget="task-options"/.test(bar)&&bar.includes('>Task list</span>'),name+' lab task picker')
      assert(bar.includes('id="task-options" popover="auto" role="listbox"'),name+' task options')
      const picker=replay.match(/^function createTaskPicker\(\)[\s\S]*?^}/m)?.[0]
      assert(picker?.includes('variants.map(')&&!picker.includes('data-model'),name+' tasks only in the task picker')
      assert(card.includes('--base:var(--ea-page);--panel:var(--ea-page)'),name+' task background matches page')
      const viewer=bundled?pages.tasks:read('a/workcell.js')
      for(const id of shortcuts)assert(viewer.includes(`${id}: '${id}'`),name+' native workcell camera for '+id)
      assert(viewer.includes('rows:lines.map(atelierLine)')&&replay.includes('Operation log'),name+' replay event details')
      assert(!/psi[\s_–-]*bench|physical science intelligence benchmark/i.test(pages.tasks+replay+viewer),name+' unexpected source branding')
    }
    assert(!replay.includes('class=\\"logo\\"'),name+' duplicate card logo')
    if(bundled)assert(!/\bhref=\\?["'](?:\.\/)?\w+\.html/.test(scripts),name+' links to another HTML file')
    console.log(name, routes.length, 'pages, Home structure and internal navigation OK')
  }
}
if(!onlyA){
  for(const version of ['ui-pro','taste']){
    for(const filename of ['index.html',version==='ui-pro'?'index.js':'replay.js']){
      assert(!production.test(read(`../skill-comparison/${version}/${filename}`)),version+' has a production route')
    }
  }
  console.log('Legacy preview links OK')
}
