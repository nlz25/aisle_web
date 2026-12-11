import * as THREE from '../interactive/spectral/src/vendor/three.module.js';

const element = id => document.getElementById(id);
const stage = element('stage');
const seek = element('seek');
const play = element('play');
const status = element('render-status');
const presets = {
  overview: [[535, -5, 135], -.30, .37, 2770],
  flex: [[232, 98, 65], -.19, .57, 1140],
  gripper: [[330, -179, 85], -.45, .38, 1360],
  electrode: [[690, -300, 15], .30, .32, 1130]
};
const focus = new THREE.Vector3();
let camera, renderer, scene, yaw, pitch, distance, activeView;
let run, nodes, frames, roundStarts, selected = -1, cursor = 0, playing = false;
let lastTime = 0, scheduled = false;
const liquids = new Map();
let rackTips, tipPositions, displayedTips;
const deckSurfaces = new Map();
const leads = [];
let lastElectrodePose = '';
const vector = a => new THREE.Vector3(...a);
const limit = (x, min, max) => Math.max(min, Math.min(max, x));

async function fetchAsset(name) {
  const response = await fetch(name);
  if (!response.ok) throw new Error('Unable to load ' + name);
  return response;
}
async function readGeometry() {
  const bytes = new Uint8Array(await (await fetchAsset('workcell.json.gz?v=2')).arrayBuffer());
  // Some static hosts apply Content-Encoding to .gz files; fetch then returns decoded JSON.
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return JSON.parse(new TextDecoder().decode(bytes));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).json();
}
function typedArray(text, Type) {
  const bytes = Uint8Array.from(atob(text), letter => letter.charCodeAt(0));
  return new Type(bytes.buffer);
}
function buildScene(data) {
  renderer = new THREE.WebGLRenderer({antialias: true, alpha: false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('aria-label', '3D lab. Left-drag to rotate, right-drag to pan, or scroll to zoom. Arrow keys rotate. Plus and minus zoom.');
  stage.prepend(renderer.domElement);
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe1e8ec);
  camera = new THREE.PerspectiveCamera(35, 1, 5, 14000);
  camera.up.set(0, 0, 1);
  const sky = new THREE.HemisphereLight(0xf7fbff, 0xc3c1b8, 1.75);
  sky.position.set(0, 0, 2000);
  scene.add(sky);
  for (const [x, y, z, power] of [[-1200,-2100,3500,2.45],[1400,500,2100,1.3]]) {
    const light = new THREE.DirectionalLight(0xfffbf3, power);
    light.position.set(x,y,z);
    scene.add(light);
  }
  const groups = [];
  nodes = new Map();
  for (const entry of data.groups) {
    const origin = new THREE.Group();
    origin.matrix.fromArray(entry.m);
    origin.matrixAutoUpdate = false;
    (groups[entry.parent] || scene).add(origin);
    const moving = new THREE.Group();
    origin.add(moving);
    nodes.set(entry.name, moving);
    groups.push(moving);
  }
  const materials = data.materials.map(m => new THREE.MeshStandardMaterial({
    color: new THREE.Color(...m.color), metalness: m.metal * .45, roughness: Math.max(.26, m.rough),
    opacity: m.alpha, transparent: m.alpha < 1, depthWrite: m.alpha >= 1, side: THREE.DoubleSide
  }));
  for (const [group, material, wide, vertices, indices, normals] of data.meshes) {
    let mesh = new THREE.BufferGeometry();
    mesh.setAttribute('position', new THREE.BufferAttribute(typedArray(vertices, Float32Array), 3));
    mesh.setIndex(new THREE.BufferAttribute(typedArray(indices, wide ? Uint32Array : Uint16Array), 1));
    // Keep the top of each shallow liquid slab flat at its edges.
    if (data.groups[group].name in data.deckSurfaces) mesh = mesh.toNonIndexed();
    if (normals) mesh.setAttribute('normal', new THREE.BufferAttribute(typedArray(normals, Float32Array), 3));
    else mesh.computeVertexNormals();
    groups[group].add(new THREE.Mesh(mesh, materials[material]));
  }
  const tip = nodes.get('flexTip').children[0];
  tipPositions = Object.entries(data.tipSites).map(([id, xyz]) => [id, new THREE.Matrix4().makeTranslation(...xyz)]);
  rackTips = new THREE.InstancedMesh(tip.geometry, tip.material, tipPositions.length);
  scene.add(rackTips);
  for (const [site, surface] of Object.entries(data.deckSurfaces)) {
    deckSurfaces.set(site, {node: nodes.get(site), ...surface});
  }
  const water = new THREE.MeshStandardMaterial({color:0x529fbd, roughness:.28});
  const fill = new THREE.CylinderGeometry(6.9,6.9,1,24).rotateX(Math.PI / 2);
  for (const id of Object.keys(initialVials())) {
    const model = new THREE.Mesh(fill, water);
    nodes.get(id).add(model);
    liquids.set(id, model);
  }
  for (const color of [0x9c3528, 0x242b34]) {
    const lead = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({color, roughness:.7}));
    scene.add(lead);
    leads.push(lead);
  }
  new ResizeObserver(resize).observe(stage);
  setView('overview');
  enableOrbit();
}
function resize() {
  const width = stage.clientWidth, height = stage.clientHeight;
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  draw();
}
function setView(name) {
  const [center, h, v, d] = presets[name];
  activeView = name;
  focus.fromArray(center);
  yaw = h; pitch = v; distance = d;
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === name)));
  draw();
}
function draw() {
  if (!renderer) return;
  const fit = Math.max(1, 1.55 / Math.max(.5, camera.aspect));
  const d = distance * fit;
  camera.position.set(Math.sin(yaw)*Math.cos(pitch), -Math.cos(yaw)*Math.cos(pitch), Math.sin(pitch)).multiplyScalar(d).add(focus);
  camera.lookAt(focus);
  renderer.render(scene, camera);
}
function enableOrbit() {
  const canvas = renderer.domElement;
  const axis = new THREE.Vector3();
  let drag = null;
  function rotate(dx,dy) {
    yaw -= dx * .007;
    pitch = limit(pitch + dy * .006, .025, 1.53);
    draw();
  }
  function zoom(factor) { distance = limit(distance * factor, 140, 6500); draw(); }
  function pan(dx, dy) {
    const depth = camera.position.distanceTo(focus);
    const unitsPerPixel = 2 * depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / canvas.clientHeight;
    focus.addScaledVector(axis.setFromMatrixColumn(camera.matrixWorld, 0), -dx * unitsPerPixel);
    focus.addScaledVector(axis.setFromMatrixColumn(camera.matrixWorld, 1), dy * unitsPerPixel);
    draw();
  }
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('pointerdown', e => {
    if (drag || !e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = {id: e.pointerId, move: e.button === 2 ? pan : rotate, x: e.clientX, y: e.clientY};
  });
  canvas.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    drag.move(e.clientX - drag.x, e.clientY - drag.y);
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  canvas.addEventListener('lostpointercapture', e => {
    if (drag?.id === e.pointerId) drag = null;
  });
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(limit(e.deltaY, -160, 160) * .0015)); }, {passive:false});
  canvas.addEventListener('keydown', e => {
    const arrows = {ArrowLeft:[-8,0], ArrowRight:[8,0], ArrowUp:[0,8], ArrowDown:[0,-8]};
    if (arrows[e.key]) { e.preventDefault(); rotate(...arrows[e.key]); }
    if (e.key === '+' || e.key === '=') zoom(.88);
    if (e.key === '-') zoom(1.12);
  });
  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
    element('auto').checked = false;
    setView(button.dataset.view);
  }));
}
function initialVials() {
  const sites = Object.keys(run.sites).filter(k => k.startsWith('VR1:')).sort();
  return Object.fromEntries(sites.map((site, i) => ['V' + String(i + 1).padStart(3,'0'), site]));
}
function prepareEvents() {
  const home = initialVials();
  let state = {sites:home, amounts:{}, deck:run.initialDeckVolumes, attached:false, tips:[], wells:[], flex:run.home.flex, ...run.homeJoints, recovery:null};
  frames = [];
  roundStarts = [0];
  for (const [index, e] of run.events.entries()) {
    const points = (e.points || []).map(vector);
    const lengths = [0];
    for (let i=1; i<points.length; i++) lengths.push(lengths[i-1] + points[i-1].distanceTo(points[i]));
    const duration = lengths.at(-1);
    function stationDistance(key) {
      const site = vector(run.sites[key]);
      return lengths[points.findIndex(p => p.distanceTo(site) < .01)];
    }
    const frame = {state, points, lengths, length:duration, round:roundStarts.length};
    if (e.action === 'move_vial') {
      frame.pick = stationDistance(e.source);
      frame.drop = stationDistance(e.destination);
    }
    frames.push(frame);
    state = {...state};
    if (e.deckTransfers) {
      state.deck = {...state.deck};
      frame.deckChanges = e.deckTransfers.map(({point, site, delta_uL}) => {
        state.deck[site] += delta_uL;
        return {at: lengths[point], site, volume: state.deck[site]};
      });
    }
    if (e.joints) state[e.arm] = e.joints.at(-1).slice(1);
    if (e.arm === 'flex') state.flex = e.points.at(-1).slice();
    if (e.action === 'pick_tip') {
      state.tips = [...state.tips,e.tip]; state.attached = true;
      state.flex[2] -= 47.85;
    }
    if (e.action === 'discard_tip') {state.attached = false; state.flex[2] += 47.85;}
    if (e.action === 'move_vial') state.sites = {...state.sites,[e.vial_id]:e.destination};
    if (e.action === 'transfer') {
      state.amounts = {...state.amounts};
      for (const [id,site] of Object.entries(state.sites)) {
        const delta = (e.destination === site ? e.volume_uL : 0) - (e.source === site ? e.volume_uL : 0);
        if (delta) state.amounts[id] = Math.max(0, (state.amounts[id] || 0) + delta);
      }
      if (e.destination.startsWith('P') && !state.wells.includes(e.destination)) state.wells = [...state.wells,e.destination];
    }
    if (e.action === 'measure_zn_cu') state.recovery = run.rounds.find(s => s.id === e.sample_id);
    if (e.action === 'close_round' && index + 1 < run.events.length) roundStarts.push(index+1);
  }
  frames.push({state});
}
function moveFlex(tcp, attached) {
  const [x,y,z] = tcp, [hx,hy,hz] = run.home.flex;
  nodes.get('flexX').position.x = x - hx;
  nodes.get('flexY').position.y = y - hy;
  nodes.get('flexZ').position.z = z + (attached ? 47.85 : 0) - hz;
  nodes.get('flexTip').visible = attached;
}
function setJoints(arm,q) {
  q.forEach((angle,i) => {nodes.get(arm + (i+1)).rotation.z = angle;});
  if (arm === 'electrode' && q.join() !== lastElectrodePose) {
    lastElectrodePose = q.join();
    const elbow = nodes.get('electrode3').getWorldPosition(new THREE.Vector3());
    const wrist = nodes.get('electrode4').getWorldPosition(new THREE.Vector3());
    const flange = nodes.get('electrode6');
    leads.forEach((lead,i) => {
      const side = i === 0 ? 1 : -1;
      const point = flange.localToWorld(vector([i === 0 ? 10 : -4.2, 0, i === 0 ? 23.672 : 47.672]));
      const knots = [[1238+2*side,-312,-90],[1238+2*side,-342,-105],[984+6*side,-445,-142],
        [880+5*side,-482,-92],[875+5*side,-478,85]].map(vector);
      knots.push(elbow.clone().add(vector([8*side,-55,18])),wrist.clone().add(vector([7*side,-52,30])),
        flange.localToWorld(vector([0,0,-.328])).add(vector([25*side,-46,23])),
        point.clone().add(vector([10*side,-15,16])),point);
      lead.geometry.dispose();
      lead.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(knots),48,2.2,5,false);
    });
  }
}
function positionVial(id, point) {
  const original = run.sites[frames[0].state.sites[id]];
  nodes.get(id).position.copy(point).sub(vector(original));
}
function restore(state) {
  moveFlex(state.flex,state.attached);
  for (const arm of ['gripper','electrode']) setJoints(arm,state[arm]);
  if (displayedTips !== state.tips) {
    const used = new Set(state.tips);
    let count = 0;
    for (const [id, matrix] of tipPositions) {
      if (!used.has(id)) rackTips.setMatrixAt(count++, matrix);
    }
    rackTips.count = count;
    rackTips.instanceMatrix.needsUpdate = true;
    rackTips.computeBoundingSphere();
    displayedTips = state.tips;
  }
  for (const [name, mesh] of nodes) {
    if (/^P\d:/.test(name)) mesh.visible = state.wells.includes(name);
  }
  for (const [site, volume] of Object.entries(state.deck)) setDeckVolume(site, volume);
  for (const [id,site] of Object.entries(state.sites)) {
    positionVial(id,vector(run.sites[site]));
    const mesh=liquids.get(id), height = (state.amounts[id] || 0) / (Math.PI*7.2**2);
    mesh.visible = height > 0;
    mesh.scale.z = height || 1;
    mesh.position.z = 2 + height/2;
  }
  nodes.get('jaw-1').position.x = 0;
  nodes.get('jaw1').position.x = 0;
}
function setDeckVolume(site, volume) {
  const {node, travel, capacity} = deckSurfaces.get(site);
  node.visible = volume > 1e-6;
  node.position.z = travel * limit(volume / capacity, 0, 1);
}
function segment(stops,length) {
  let i = 1;
  while (i < stops.length-1 && stops[i] < length) i++;
  return [i,limit((length - stops[i-1]) / (stops[i]-stops[i-1] || 1),0,1)];
}
function animateEvent(e,f,fraction) {
  if (!f.points.length) return;
  const length = fraction * f.length;
  // Reapply the event's starting level even when seeking backwards within a stroke.
  for (const change of f.deckChanges || []) setDeckVolume(change.site, f.state.deck[change.site]);
  for (const change of f.deckChanges || []) {
    if (change.at > length) break;
    setDeckVolume(change.site, change.volume);
  }
  const [i,t] = segment(f.lengths,length);
  const point = f.points[i-1].clone().lerp(f.points[i],t);
  if (e.arm === 'flex') moveFlex(point.toArray(),f.state.attached);
  if (e.joints) {
    const [j,u] = segment(e.joints.map(k => k[0]),length);
    const angles = e.joints[j-1].slice(1).map((angle,n) => angle + u * (e.joints[j][n+1] - angle));
    setJoints(e.arm,angles);
  }
  if (e.action === 'move_vial') {
    const held = length >= f.pick && length < f.drop;
    nodes.get('jaw-1').position.x = held ? 1.45 : 0;
    nodes.get('jaw1').position.x = held ? -1.45 : 0;
    positionVial(e.vial_id, held ? point : vector(run.sites[length < f.pick ? e.source : e.destination]));
  }
}
function caption(e) {
  const end = e.destination, vial = e.vial_id;
  switch(e.action) {
    case 'pick_tip': return 'Flex picks up tip ' + e.tip;
    case 'discard_tip': return 'Flex discards the used tip';
    case 'transfer': return 'Transfer ' + e.volume_uL.toFixed(1) + ' µL · ' + e.source + ' → ' + end;
    case 'move_vial': return 'Carry ' + vial + ' · ' + e.source + ' → ' + end;
    case 'insert_electrodes': return 'Lower the Zn/Cu probe into ' + vial;
    case 'retract_electrodes': return 'Withdraw the probe from ' + vial;
    case 'measure_zn_cu': return 'Record 200 plating and stripping cycles · ' + e.sample_id;
    case 'heater_shaker': return 'Condition at ' + e.temperature_C + ' °C and ' + e.rpm + ' rpm';
    case 'residue_evaporation': return 'Update residual volume · ' + e.source;
    case 'park': return 'Return the Flex carriage to its home position';
    case 'close_round': return 'Close the round · ' + e.sample_id;
    default: return e.action.replaceAll('_',' ');
  }
}
function show(value) {
  cursor = limit(value,0,run.events.length);
  const complete = cursor === run.events.length;
  const index = Math.min(Math.floor(cursor),run.events.length-1);
  const e = run.events[index], frame = frames[index], fraction = complete ? 1 : cursor-index;
  const stamp = complete ? index + 1 : index;
  if (stamp !== selected) {
    selected = stamp;
    const current = frames[stamp].state;
    if (renderer) restore(current);
    element('caption').textContent = caption(e);
    element('result').textContent = current.recovery ? current.recovery.id + ' · ' + current.recovery.efficiency.toFixed(4) + '% recovered' : 'Awaiting first cycling result';
    element('round').value = String(frame.round);
    if (element('auto').checked && renderer) {
      const view = presets[e.arm] ? e.arm : (e.arm === 'thermal' ? 'flex' : activeView);
      if (activeView !== view) setView(view);
    }
  }
  if (renderer && !complete) animateEvent(e,frame,fraction);
  const prior = index ? run.events[index-1].time_s : 0;
  const simulated = (prior+(e.time_s-prior)*fraction)/3600;
  const time = 'Event ' + (index+1) + ' / ' + run.events.length + ' · ' + simulated.toFixed(2) + ' lab h';
  element('clock').textContent = time;
  seek.value = cursor;
  seek.setAttribute('aria-valuetext',time + ' · ' + caption(e));
  draw();
}
function setPlaying(on) {
  playing = on;
  play.textContent = on ? 'Pause' : 'Play';
  lastTime = 0;
  if (on && !scheduled) {scheduled = true; requestAnimationFrame(tick);}
}
function tick(now) {
  scheduled = false;
  if (!playing) return;
  if (lastTime) show(cursor + Math.min(.2,(now-lastTime)/1000) * Number(element('speed').value) / 2);
  lastTime = now;
  if (cursor >= run.events.length) setPlaying(false);
  else {scheduled = true; requestAnimationFrame(tick);}
}
async function init() {
  run = await (await fetchAsset('run.json?v=2')).json();
  prepareEvents();
  roundStarts.forEach((_, i) => element('round').add(new Option(String(i+1) + ' of ' + roundStarts.length, String(i+1))));
  seek.max = run.events.length;
  seek.disabled = play.disabled = element('round').disabled = false;
  play.addEventListener('click', () => {if (cursor === run.events.length) show(0); setPlaying(!playing);});
  seek.addEventListener('input', () => {setPlaying(false); show(Number(seek.value));});
  element('round').addEventListener('change', event => {setPlaying(false); show(roundStarts[Number(event.target.value)-1]);});
  document.addEventListener('visibilitychange', () => {if (document.hidden) setPlaying(false);});
  element('expand').addEventListener('click', async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.fullscreenEnabled) await document.documentElement.requestFullscreen();
    else window.open(location.href, '_blank', 'noopener');
  });
  document.addEventListener('fullscreenchange', () => {element('expand').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';});
  show(0);
  try {
    buildScene(await readGeometry());
    selected = -1;
    element('poster').hidden = true;
    status.hidden = true;
    resize(); show(cursor);
  } catch (error) {
    console.error(error);
    renderer?.domElement.remove();
    renderer = null;
    status.textContent = '3D unavailable. The recorded event timeline is still playable.';
    stage.querySelector('nav').hidden = true;
  }
}
init().catch(error => {console.error(error); status.textContent = 'The archived run could not be loaded. Reload to try again.';});
