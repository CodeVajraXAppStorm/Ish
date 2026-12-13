import * as THREE from 'three';
import { CONFIG } from './config.js';

export function createPlayer(scene) {
  const root = new THREE.Group();
  scene.add(root);
  root.position.set(0, 0, 40);

  const material = color => new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.43, 0.9, 4, 8), material(0x315c55));
  body.position.y = 1.25;
  body.castShadow = true;
  root.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 12, 10), material(0xc58d68));
  head.position.y = 2.15;
  head.castShadow = true;
  root.add(head);

  for (const x of [-0.2, 0.2]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.65, 4, 6), material(0x303a43));
    leg.position.set(x, 0.45, 0);
    root.add(leg);
  }
  return { root, onBoat: false, swimming: false };
}

export function updatePlayer(player, move, cameraYaw, dt, world) {
  const direction = new THREE.Vector3(move.x, 0, move.y);
  if (direction.lengthSq() > 1) direction.normalize();
  direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraYaw);

  if (player.onBoat) {
    world.boat.position.addScaledVector(direction, CONFIG.player.speed * 1.35 * dt);
    if (direction.lengthSq() > 0.001) world.boat.rotation.y = Math.atan2(direction.x, direction.z) + Math.PI;
    player.root.position.copy(world.boat.position).add(new THREE.Vector3(0, 0.8, 0));
    player.swimming = false;
    return;
  }

  player.root.position.addScaledVector(direction, (player.swimming ? CONFIG.player.speed * 0.62 : CONFIG.player.speed) * dt);
  if (direction.lengthSq() > 0.001) player.root.rotation.y = Math.atan2(direction.x, direction.z) + Math.PI;

  // The player can leave the main island and reach all satellite islands.
  player.swimming = player.root.position.y < -0.4;
  const p = player.root.position;
  const nearestIsland = world.positions.reduce((best, item) => {
    const d = Math.hypot(p.x - item[0], p.z - item[1]);
    return d < best ? d : best;
  }, Infinity);
  if (nearestIsland > 0) {
    const nearLand = world.positions.some(([x, z, radius]) => Math.hypot(p.x - x, p.z - z) < radius * 0.9);
    player.swimming = !nearLand;
  }
  player.root.position.y = player.swimming ? -0.72 + Math.sin(performance.now()*0.004)*0.08 : 0;
  player.root.rotation.x = player.swimming ? Math.sin(performance.now()*0.003)*0.035 : 0;
}
