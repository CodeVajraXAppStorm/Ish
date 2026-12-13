import * as THREE from 'three';
import { CONFIG } from './config.js';

const rand = (a, b) => a + Math.random() * (b - a);

function addTree(parent, x, z, scale = 1) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.35, 3.8, 7),
    new THREE.MeshStandardMaterial({ color: 0x65472e, roughness: 1 })
  );
  trunk.position.y = 1.9;
  trunk.castShadow = true;
  tree.add(trunk);
  for (let i = 0; i < 3; i++) {
    const crown = new THREE.Mesh(
      new THREE.ConeGeometry(2.2 - i * 0.3, 3.1, 7),
      new THREE.MeshStandardMaterial({ color: [0x1d5935, 0x287443, 0x397f49][i], roughness: 1 })
    );
    crown.position.y = 3.5 + i * 1.05;
    crown.castShadow = true;
    tree.add(crown);
  }
  parent.add(tree);
}

function addRock(parent, x, y, z, size) {
  const mesh = new THREE.Mesh(
    new THREE.DodecahedronGeometry(size, 1),
    new THREE.MeshStandardMaterial({ color: 0x777d79, roughness: 1 })
  );
  mesh.position.set(x, y, z);
  mesh.scale.set(1, 0.8, 1.25);
  mesh.castShadow = true;
  parent.add(mesh);
}

function addHouse(parent, x, z) {
  const house = new THREE.Group();
  house.position.set(x, 0, z);
  const base = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 7), new THREE.MeshStandardMaterial({ color: 0x9b7650 }));
  base.position.y = 2;
  base.castShadow = true;
  house.add(base);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.3, 3.4, 4), new THREE.MeshStandardMaterial({ color: 0x503a2a }));
  roof.position.y = 5.5;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  house.add(roof);
  parent.add(house);
}

function makeIsland(scene, x, z, radius, seed, index) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);

  const geometry = new THREE.PlaneGeometry(radius * 2, radius * 2, 80, 80);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const px = positions.getX(i);
    const pz = positions.getY(i);
    const distance = Math.hypot(px, pz) / radius;
    const edge = Math.max(0, 1 - Math.pow(distance, 3));
    const hills = Math.sin(px * 0.035 + seed) * Math.cos(pz * 0.03 - seed) * 5
      + Math.sin(px * 0.09 + pz * 0.05) * 1.5;
    positions.setZ(i, Math.max(-2, edge * (index === 0 ? 25 : 14) + hills * edge - 2));
  }
  geometry.computeVertexNormals();

  const land = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: index === 0 ? 0x557d43 : 0x4d7544, roughness: 1 })
  );
  land.rotation.x = -Math.PI / 2;
  land.receiveShadow = true;
  group.add(land);

  const beach = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.98, radius * 0.92, 2, 64),
    new THREE.MeshStandardMaterial({ color: 0xc8b77e, roughness: 1 })
  );
  beach.position.y = -2.2;
  group.add(beach);

  const treeCount = index === 0 ? CONFIG.graphics.foliageCount : 190;
  for (let i = 0; i < treeCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.sqrt(Math.random()) * radius * 0.86;
    if (index === 0 && distance < 24) continue;
    addTree(group, Math.cos(angle) * distance, Math.sin(angle) * distance, rand(0.7, 1.25));
  }

  if (index === 0) {
    [[-28, -18], [-12, -22], [8, -18], [26, -22], [0, 5]].forEach(([hx, hz]) => addHouse(group, hx, hz));
    for (let i = 0; i < 32; i++) {
      const angle = rand(-2.6, -0.3);
      const distance = rand(75, 115);
      addRock(group, Math.cos(angle) * distance, rand(5, 13), Math.sin(angle) * distance, rand(4, 9));
    }
    // Cave-mouth markers: dark openings at three marked exploration locations.
    for (const [cx, cz] of [[-82, 42], [76, 70], [95, -35]]) {
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(3.5, 0.8, 8, 20),
        new THREE.MeshStandardMaterial({ color: 0x555b55, roughness: 1 })
      );
      rim.position.set(cx, 3, cz);
      group.add(rim);
      const opening = new THREE.Mesh(
        new THREE.CircleGeometry(3.1, 20),
        new THREE.MeshBasicMaterial({ color: 0x101513, side: THREE.DoubleSide })
      );
      opening.position.set(cx, 3, cz);
      opening.rotation.x = -Math.PI / 2;
      group.add(opening);
    }
  } else {
    for (let i = 0; i < 12; i++) {
      addRock(group, rand(-radius * 0.6, radius * 0.6), rand(1, 5), rand(-radius * 0.6, radius * 0.6), rand(2, 5));
    }
  }
  return group;
}


function addAnimal(scene, type, x, z, color) {
  const animal = new THREE.Group(); animal.position.set(x, 0, z); animal.userData = { type, phase: Math.random()*6.28, speed: 1.2 + Math.random()*1.1, homeX:x, homeZ:z };
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(type==='deer'?0.8:0.65,12,9),mat); body.scale.set(1.35,.85,.8); body.position.y=1.05; animal.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.34,10,8),mat); head.position.set(0,1.45,.82); animal.add(head);
  for (const sx of [-.42,.42]) for (const sz of [-.42,.42]) { const leg=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.72,7),mat); leg.position.set(sx,.42,sz); animal.add(leg); }
  if(type==='deer') for(const sx of [-.18,.18]) { const antler=new THREE.Mesh(new THREE.CylinderGeometry(.035,.055,.55,5),new THREE.MeshStandardMaterial({color:0x60452c})); antler.position.set(sx,1.95,.8); animal.add(antler); }
  animal.traverse(o=>{if(o.isMesh)o.castShadow=true;}); scene.add(animal); return animal;
}
function addCave(scene,x,z) {
  const cave=new THREE.Group(); cave.position.set(x,0,z);
  const rockMat=new THREE.MeshStandardMaterial({color:0x555b58,roughness:1});
  // A real walk-in tunnel: stone portal, floor, side walls, ceiling and warm interior lights.
  for(const side of [-1,1]) { const pillar=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.7,7,9),rockMat); pillar.position.set(side*4,3.5,0); cave.add(pillar); }
  const lintel=new THREE.Mesh(new THREE.BoxGeometry(10,2.2,3),rockMat); lintel.position.set(0,7,0); cave.add(lintel);
  const floor=new THREE.Mesh(new THREE.BoxGeometry(7,0.5,42),new THREE.MeshStandardMaterial({color:0x393d3a})); floor.position.set(0,-.15,-20); cave.add(floor);
  for(const side of [-1,1]) { const wall=new THREE.Mesh(new THREE.BoxGeometry(1,5,42),rockMat); wall.position.set(side*3.5,2.4,-20); cave.add(wall); }
  const roof=new THREE.Mesh(new THREE.BoxGeometry(7,1,42),rockMat); roof.position.set(0,5,-20); cave.add(roof);
  const glow=new THREE.PointLight(0xffb45e,2.4,28); glow.position.set(0,2.5,-12); cave.add(glow);
  const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.8),new THREE.MeshStandardMaterial({color:0x64c9cf,emissive:0x174d55})); crystal.position.set(0,1,-34); cave.add(crystal);
  scene.add(cave); return {group:cave,x,z,radius:8};
}
function addWaterfall(scene,x,z,height=16) {
  const cliff=new THREE.Mesh(new THREE.BoxGeometry(13,height+4,7),new THREE.MeshStandardMaterial({color:0x666f69,roughness:1})); cliff.position.set(x,height/2-1,z-4); scene.add(cliff);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(5,height),new THREE.MeshBasicMaterial({color:0x70d9e8,transparent:true,opacity:.78,side:THREE.DoubleSide})); water.position.set(x,height/2-1,z); scene.add(water);
  const pool=new THREE.Mesh(new THREE.CircleGeometry(7,24),new THREE.MeshStandardMaterial({color:0x268da0,transparent:true,opacity:.8})); pool.rotation.x=-Math.PI/2; pool.position.set(x,-1.8,z+5); scene.add(pool);
  return water;
}

export function createWorld(scene) {
  const positions = [
    [0, 0, 145],
    [245, -65, 76],
    [-245, -90, 76],
    [35, 255, 80]
  ];
  const islands = positions.map((p, i) => makeIsland(scene, p[0], p[1], p[2], i * 3 + 1, i));

  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(CONFIG.world.oceanSize, CONFIG.world.oceanSize),
    new THREE.MeshStandardMaterial({ color: 0x167d91, roughness: 0.22, metalness: 0.12, transparent: true, opacity: 0.96 })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -2.8;
  scene.add(water);

  const hemisphere = new THREE.HemisphereLight(0xc6eaff, 0x394b32, 1.8);
  scene.add(hemisphere);
  const sun = new THREE.DirectionalLight(0xffe2b5, 2.6);
  sun.position.set(-120, 190, 90);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);

  const boat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 7), new THREE.MeshStandardMaterial({ color: 0x75452b, roughness: 0.8 }));
  hull.position.y = 0.1;
  boat.add(hull);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.25, 0.7), new THREE.MeshStandardMaterial({ color: 0xc59b62 }));
  seat.position.set(0, 0.55, 0.3);
  boat.add(seat);
  boat.position.set(5, -2.4, 25);
  scene.add(boat);

  const animals=[];
  // Wildlife spread over the main island and two satellite islands.
  for (const [x,z,t,c] of [[42,62,'deer',0x98734e],[-48,75,'boar',0x51443a],[72,-62,'deer',0x98734e],[-105,-25,'turtle',0x4e7950],[225,-50,'boar',0x51443a],[-255,-95,'deer',0x98734e],[40,280,'turtle',0x4e7950]]) animals.push(addAnimal(scene,t,x,z,c));
  const caves=[addCave(scene,-82,42),addCave(scene,76,70),addCave(scene,95,-35)];
  const waterfalls=[addWaterfall(scene,-28,-92,18),addWaterfall(scene,270,-70,13)];
  const rainGeometry=new THREE.BufferGeometry(); const rainCount=420; const rainPositions=new Float32Array(rainCount*3);
  for(let i=0;i<rainCount;i++){rainPositions[i*3]=rand(-180,180);rainPositions[i*3+1]=rand(8,95);rainPositions[i*3+2]=rand(-180,180);}
  rainGeometry.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));
  const rain=new THREE.Points(rainGeometry,new THREE.PointsMaterial({color:0xb9e8ff,size:.22,transparent:true,opacity:.65})); rain.visible=false; scene.add(rain);
  return { islands, water, sun, hemisphere, boat, positions, animals, caves, waterfalls, rain, rainPositions };
}
