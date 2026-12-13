import * as THREE from 'three';
import './styles.css';
import { createWorld } from './world.js';
import { createPlayer, updatePlayer } from './player.js';
import { createControls } from './controls.js';
import { createSurvival, updateSurvival, renderSurvival } from './survival.js';
import { createMissions, currentMission, updateMissionProgress } from './missions.js';
import { CONFIG } from './config.js';

const $ = selector => document.querySelector(selector);
const mount = $('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bd5e5);
scene.fog = new THREE.Fog(0x9bd5e5, 180, 900);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 2200);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, CONFIG.graphics.pixelRatioCap));
renderer.shadowMap.enabled = CONFIG.graphics.shadows;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
mount.appendChild(renderer.domElement);

const world = createWorld(scene);
const player = createPlayer(scene);
const controls = createControls();
const survival = createSurvival();
const missions = createMissions();
const inventory = { wood: 0, stone: 0, food: 0 };
let yaw = 0, pitch = 0.22, firstPerson = false;
let weather = 'Clear', weatherClock = 0, stormSurvived = false, inCave = false;
let previousTime = performance.now(), elapsed = 0, messageTimer = 0;

function notify(text) {
  $('#message').textContent = text;
  $('#message').style.opacity = 1;
  messageTimer = 2.5;
}
function renderInventory() {
  $('#inventory').textContent = `Wood ${inventory.wood} · Stone ${inventory.stone} · Food ${inventory.food}`;
}
function saveGame() {
  const data = {
    position: player.root.position.toArray(),
    inventory,
    survival,
    missionIndex: missions.index
  };
  try {
    localStorage.setItem('survival-island-3d-save', JSON.stringify(data));
    notify('Game saved on this device.');
  } catch {
    notify('Save is not available on this device.');
  }
}
function loadGame() {
  try {
    const data = JSON.parse(localStorage.getItem('survival-island-3d-save'));
    if (!data) return;
    if (Array.isArray(data.position)) player.root.position.fromArray(data.position);
    Object.assign(inventory, data.inventory || {});
    Object.assign(survival, data.survival || {});
    missions.index = Math.min(data.missionIndex || 0, missions.tasks.length);
    $('#mission').textContent = `Mission: ${currentMission(missions)}`;
    renderInventory();
  } catch { /* Ignore an invalid local save. */ }
}
function getNearestLandmark() {
  const p = player.root.position;
  const landmarks = [
    { x: -82, z: 42, name: 'Cave marker' },
    { x: 76, z: 70, name: 'Cave marker' },
    { x: 95, z: -35, name: 'Cave marker' },
    { x: 0, z: -18, name: 'Village' }
  ];
  let nearest = null, distance = Infinity;
  for (const item of landmarks) {
    const d = Math.hypot(p.x - item.x, p.z - item.z);
    if (d < distance) { distance = d; nearest = item; }
  }
  return distance < 16 ? nearest : null;
}
function interact() {
  if (player.onBoat) {
    player.onBoat = false;
    player.root.position.copy(world.boat.position).add(new THREE.Vector3(2, 0, 0));
    notify('You left the boat.');
    return;
  }
  if (player.swimming) {
    notify('You are swimming. Head towards an island or board the boat.');
    return;
  }
  const landmark = getNearestLandmark();
  const cave = world.caves.find(c => Math.hypot(player.root.position.x-c.x,player.root.position.z-c.z)<10);
  if(cave){ inCave=!inCave; player.root.position.y= inCave ? 0 : 0; notify(inCave?'Entered cave tunnel. Explore the glowing crystal.':'Exited the cave.'); return; }
  if (landmark?.name === 'Village') {
    inventory.food += 1;
    notify('Village supplies collected: +1 food.');
  } else if (landmark) {
    inventory.stone += 2;
    notify('Rock collected near cave marker: +2 stone.');
  } else {
    if(inventory.wood>=2 && inventory.stone<8){inventory.stone+=1;notify('Stone gathered: +1.');}
    else {inventory.wood+=1;if(Math.random()<0.35)inventory.food+=1;notify('Wood gathered: +1.');}
  }
  renderInventory();
}
function toggleBoat() {
  if (player.onBoat) {
    player.onBoat = false;
    player.root.position.copy(world.boat.position).add(new THREE.Vector3(2, 0, 0));
    notify('Boat left.');
    return;
  }
  if (player.root.position.distanceTo(world.boat.position) < 13) {
    player.onBoat = true;
    notify('Boat boarded. Use the joystick to steer.');
  } else {
    notify('Move close to the boat to board it.');
  }
}
function updateCamera() {
  const target = player.root.position.clone().add(new THREE.Vector3(0, firstPerson ? 1.65 : 1.5, 0));
  if (firstPerson) {
    camera.position.copy(target);
  } else {
    const offset = new THREE.Vector3(0, 3.6, 8)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
      .applyAxisAngle(new THREE.Vector3(1, 0, 0), pitch);
    camera.position.copy(target).add(offset);
  }
  camera.lookAt(target);
}

loadGame();
$('#mission').textContent = `Mission: ${currentMission(missions)}`;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - previousTime) / 1000, 0.04);
  previousTime = now;
  elapsed += dt;

  yaw -= controls.lookX * 0.004;
  pitch = Math.max(-0.2, Math.min(0.8, pitch + controls.lookY * 0.003));
  controls.lookX = controls.lookY = 0;

  if (controls.cameraToggle) {
    firstPerson = !firstPerson;
    controls.cameraToggle = false;
    notify(firstPerson ? 'First-person camera' : 'Third-person camera');
  }
  updatePlayer(player, controls.move, yaw, dt, world);

  if (controls.jump) {
    if (!player.swimming && !player.onBoat) {
      player.root.position.y = 0.8;
      setTimeout(() => { if (!player.swimming && !player.onBoat) player.root.position.y = 0; }, 260);
    }
    controls.jump = false;
  }
  if (controls.interact) { controls.interact = false; interact(); }
  if (controls.boat) { controls.boat = false; toggleBoat(); }

  if (controls.craft) {
    controls.craft = false;
    if (inventory.wood >= 3 && inventory.stone >= 2) {
      inventory.wood -= 3;
      inventory.stone -= 2;
      survival.health = Math.min(100, survival.health + 20);
      renderInventory();
      notify('Basic healing item crafted: +20 health.');
    } else {
      notify('Crafting requires 3 wood and 2 stone.');
    }
  }
  if (controls.save) { controls.save = false; saveGame(); }

  updateSurvival(survival, dt, player.swimming);
  renderSurvival(survival);

  world.water.position.y = -2.8 + Math.sin(now * 0.0004) * 0.13;
  if(!player.onBoat){world.boat.position.y=-2.4+Math.sin(now*.0015)*.16;}else{world.boat.position.y=-1.9+Math.sin(now*.0015)*.16;}
  // Wildlife wanders in a small home range and turns naturally while moving.
  for(const animal of world.animals){const u=animal.userData;u.phase+=dt*.45;animal.position.x=u.homeX+Math.sin(u.phase)*5;animal.position.z=u.homeZ+Math.cos(u.phase*.7)*4;animal.rotation.y=Math.atan2(Math.cos(u.phase)*5,-Math.sin(u.phase*.7)*2.8);}
  // Weather rotates between clear, rain and storms; rain particles fall around the player.
  weatherClock+=dt;
  if(weatherClock>85){weatherClock=0;weather=weather==='Clear'?'Rain':weather==='Rain'?'Storm':'Clear';notify(`Weather changed: ${weather}`);if(weather==='Storm')stormSurvived=false;}
  const rainy=weather!=='Clear';world.rain.visible=rainy;
  const rp=world.rain.geometry.attributes.position;
  for(let i=0;i<rp.count;i++){let y=rp.getY(i)-dt*(weather==='Storm'?48:30);if(y<0){y=70+Math.random()*25;rp.setX(i,player.root.position.x+(Math.random()-.5)*180);rp.setZ(i,player.root.position.z+(Math.random()-.5)*180);}rp.setY(i,y);}rp.needsUpdate=true;
  if(weather==='Storm'){world.sun.intensity=.45+(Math.sin(now*.017)>0.995?2.8:0);world.hemisphere.intensity=.65;scene.fog.density=.0018;}else{world.hemisphere.intensity=1.8;scene.fog.density=0;}
  if(weather==='Storm'&&weatherClock>50)stormSurvived=true;
  for(const fall of world.waterfalls)fall.material.opacity=.65+Math.sin(now*.004)*.12;
  const daylight = (Math.sin(elapsed * 0.025) + 1) / 2;
  world.sun.intensity = 0.55 + daylight * 2.1;
  const sky = new THREE.Color().setHSL(0.53, 0.38, 0.34 + daylight * 0.25);
  scene.background.copy(sky);
  scene.fog.color.copy(sky);

  const islandIndex = world.positions.findIndex(([x, z, radius]) =>
    Math.hypot(player.root.position.x - x, player.root.position.z - z) < radius
  );
  $('#location').textContent = `${islandIndex < 0 ? 'Open Ocean' : `Island ${islandIndex + 1}`} · ${weather}${inCave?' · Cave':''}`;
  const nearAnimal=world.animals.some(a=>a.position.distanceTo(player.root.position)<12);
  const nearWaterfall=world.waterfalls.some(w=>Math.hypot(player.root.position.x-w.position.x,player.root.position.z-w.position.z)<16);
  const missionState={mainIsland:islandIndex===0,inventory,inCave,nearAnimal,nearWaterfall,visitedOtherIsland:islandIndex>0,stormSurvived};
  if(updateMissionProgress(missions,missionState)){ $('#mission').textContent=`Mission: ${currentMission(missions)}`;notify('Mission completed!'); }
  if(nearAnimal && !player.onBoat) $('#hint').textContent='Wildlife nearby · INTERACT to gather resources';else $('#hint').textContent='Joystick: move · Drag right side: look · INTERACT: gather / enter cave';

  if (messageTimer > 0 && (messageTimer -= dt) <= 0) $('#message').style.opacity = 0;
  updateCamera();
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, CONFIG.graphics.pixelRatioCap));
});
setTimeout(() => { $('#loading').style.display = 'none'; }, 1300);
notify('Welcome! Explore the islands, gather supplies and sail.');
