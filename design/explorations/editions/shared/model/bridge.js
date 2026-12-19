// This adapter runs inside the published player's closure. All scene changes
// go through its existing timeline, camera selector and play/pause methods.
// The arm uses its native camera. Match the bench to its poster angle.
Fa.atelierBench = [[12,-483,-150],[-1360,1580,1230],1800]
// Keep the full tabletop in shot as the task viewport gets narrower.
Fa.atelierBench[2] = Na(Fa.atelierBench[0]).distanceTo(Na(Fa.atelierBench[1]))
  * 2 * Math.tan(17 * Math.PI / 180) * 1.6
// Keep the top of the arm in view as the bench fills extra horizontal space.
// Move both ends of the sight line along camera-up to preserve perspective.
function atelierFrame(target, eye, aspect, fov) {
  const zoom = Math.max(1, Math.min(aspect / 1.66, 1.13))
  if (zoom === 1) return zoom
  const height = 2 * eye.distanceTo(target) * Math.tan(fov * Math.PI / 360)
  const direction = eye.clone().sub(target).normalize()
  const up = Na([0, 0, 1]).addScaledVector(direction, -direction.z).normalize()
  const shift = up.multiplyScalar(height * .4 * (1 - 1 / zoom))
  eye.add(shift)
  target.add(shift)
  return zoom
}
const atelierViews = Object.freeze({
  bench: 'atelierBench',
  full: 'overview',
  rack: 'storage',
  pipetting: 'handler',
  pump: 'pump',
  arm: 'arm',
  top: 'top',
  wrist: 'wrist',
  reader: 'reader',
  auto: null
})
const atelierRates = [0.1, 0.5, 1, 4, 8, 16, 32, 64]
let atelierLastPreset = 'bench'
let atelierPrevious = '', atelierActive = false, atelierLens = 'bench'
let showDetails = false, lastProgress = -1
let atelierTrace, sentLines, traceVersion = 0, lastStep = ''
function atelierPost(type, details) {
  if (parent !== window) parent.postMessage({type, ...details}, '*')
}
function atelierRound() {
  for (let i = Ds.length - 1; i >= 0; i--) {
    if (Dn >= Ds[i].start) return i + 1
  }
  return 1
}
function atelierCurrent() {
  return {
    task: Yi.task,
    model: Yi.model,
    rounds: Ds.length,
    round: atelierRound(),
    well: Ds[atelierRound() - 1].r.well,
    play: Dr,
    view: atelierLens,
    rate: parseFloat(ge('speed').value)
  }
}
// Use the same frame as the seek button. Reference wells, stock order and
// shared tips for mixing are defined by the rendered plan, not the UI.
function atelierLine(line) {
  const frame = Em(cn, line.focus)
  const row = {
    time: Ba(line.focus - Xt), device: line.device,
    label: line.description, detail: line.detail,
    stage: frame.loading ? 'setup' : frame.prep ? 'reference' : 'sample',
    returning: frame.read, well: frame.wellName
  }
  if (frame.loading) row.cargo = frame.loading.cargo
  if (frame.phase === 0 && line.device === 'Pipette' && line.cam !== 'handler') {
    const {channel, volume, tip} = frame.dose
    const stock = cn.run.base_colors[channel]
    const volumeAtWell = (sum,d) => (d.well || frame.round.r.well) === row.well ? sum + d.volume : sum
    row.dose = {
      name: Ki(stock, true), tube: stock.tube_position, ph: stock.ph,
      tip: Uu[tip], volume, requested: frame.round.r.nominal?.[stock.name],
      filled: frame.round.doses.slice(0,frame.k+1).reduce(volumeAtWell,0),
      total: frame.round.doses.reduce(volumeAtWell,0)
    }
  }
  return row
}
function atelierNotify() {
  if (!atelierActive) return
  if (atelierLens === 'auto' && !ge('auto').checked) {
    atelierLens = atelierLastPreset
    atelierPost('aisle-manual')
  }
  const state = atelierCurrent()
  if (atelierTrace) {
    const {lines, current, text, title, end, final} = atelierTrace
    if (sentLines !== lines) {
      sentLines = lines
      traceVersion++
      atelierPost('aisle-steps', {
        task:state.task, model:state.model, round:state.round, version:traceVersion,
        heading:ge('eventTitle').textContent, final,
        rows:lines.map(atelierLine)
      })
    }
    const stepKey = [traceVersion,current,text,title,end].join('|')
    if (stepKey !== lastStep) {
      lastStep = stepKey
      atelierPost('aisle-step', {
        task:state.task, model:state.model, round:state.round,
        version:traceVersion, current, text, title, end
      })
    }
  }
  if (showDetails && (lastProgress !== Dn || !atelierPrevious)) {
    lastProgress = Dn
    atelierPost('aisle-progress', {
      task: Yi.task, model: Yi.model, position: Dn-Xt, length: cn.total,
      elapsed: Ba(Dn-Xt), duration: Ba(cn.total),
      label: ge('step').textContent, description: ge('action').textContent
    })
  }
  const key = JSON.stringify(state)
  if (key === atelierPrevious) return
  atelierPrevious = key
  atelierPost('aisle-state', state)
}
function atelierSelect(view, snap) {
  if (view !== 'auto') atelierLastPreset = view
  atelierLens = view
  ge('auto').checked = view === 'auto'
  if (view === 'auto') Ln(Dn, true)
  else fl(atelierViews[view], snap)
}
function atelierCommand(event) {
  if (!atelierActive || event.source !== parent || event.data?.type !== 'aisle') return
  const {bg, task, model, view, round, play, rate} = event.data
  if (Number.isInteger(event.data.step)) {
    // A stale selection must not seek into another well after a round change.
    if (event.data.version !== traceVersion || sentLines !== atelierTrace?.lines) return
    const row = ge('eventList').children[event.data.step]
    if (row?.tagName === 'BUTTON') {
      row.click()
      atelierNotify()
    }
    return
  }
  if (typeof event.data.details === 'boolean') showDetails = event.data.details
  if (event.data.review === 'waste') {
    const clip = Ga.findIndex(([key])=>key==='waste')
    if (clip >= 0) {
      atelierLens = 'auto'
      Qm(clip, true)
      atelierNotify()
      return
    }
  }
  if (Number.isFinite(event.data.position)) {
    yn(false)
    Wa()
    Ln(Xt + Math.min(cn.total, Math.max(0,event.data.position)), true)
    atelierNotify()
    return
  }
  if (typeof bg === 'string' && /^(?:#[a-f\d]{6}|transparent)$/i.test(bg)) {
    document.documentElement.style.background = bg
  }
  const nextView = typeof view === 'string' && Object.hasOwn(atelierViews, view)
  // The native player indexes the displayed attempts, not the experiment's
  // iteration field. Safety runs can stop early and pKa can have retries.
  const candidates = Wu.filter(r => r.task === (task ?? Yi.task))
  const run = candidates.find(r => r.model === model)
    ?? candidates.find(r => r.model === Yi.model)
    ?? candidates.find(r => r.model === 'gpt-5.5')
    ?? candidates[0] ?? Yi
  const changed = run !== Yi
  const seek = Number.isInteger(round)
  const index = Math.min(run.rounds.length, Math.max(1, seek ? round : atelierRound()))
  const playing = typeof play === 'boolean' ? play : Dr
  if (changed || seek || atelierRates.includes(rate)) Wa()
  if (atelierRates.includes(rate)) ge('speed').value = rate + '\u00d7'
  if (changed) {
    // ll rebuilds the scene's timeline and stock tubes without reloading
    // the original meshes or WebGL context. It also pauses playback.
    vn.set('round', String(index))
    ll(run.task, run.model, true)
  } else if (seek) {
    Ln(Ds[index - 1].start, true)
  } else if (playing && !Dr && Dn >= Ls) {
    Ln(Ds[0].start, true)
  }
  if (nextView || changed) atelierSelect(nextView ? view : atelierLens, changed)
  if (playing !== Dr) yn(playing)
  // Always acknowledge the parent, even when it selected the default run.
  atelierPrevious = ''
  atelierNotify()
}
function atelierError() {
  atelierActive = false
  atelierPost('aisle-error')
}
function atelierReady() {
  const canvas = ge('scene').querySelector('canvas')
  canvas.tabIndex = 0
  canvas.setAttribute('aria-label', '3D lab replay. Drag to orbit, scroll to zoom, double-click to reset.')
  canvas.addEventListener('dblclick', () => {
    atelierSelect(atelierLens, true)
    atelierPost('aisle-reset')
  })
  canvas.addEventListener('webglcontextlost', atelierError)
  window.addEventListener('message', atelierCommand)
  atelierActive = true
  const initial = atelierCurrent()
  atelierPrevious = JSON.stringify(initial)
  atelierPost('aisle-ready', initial)
}
