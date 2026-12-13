# Survival Island 3D — Expanded Build

Android-ready Three.js + Capacitor project. Upload this complete folder to GitHub and run the included **Build APK** workflow.

## Included gameplay systems
- Four explorable islands, ocean, beaches, forest and rocky terrain.
- Boat boarding, steering and floating/bobbing on the water.
- Swimming state when away from land.
- Procedural wildlife (deer, boar and turtles) that wander around their home areas. No human NPCs are included.
- Three walk-in cave tunnels with stone portal, interior floor/walls/roof, lighting and a collectible-looking crystal landmark.
- Waterfall scenery and pools on two islands.
- Clear/rain/storm weather cycle with falling rain particles and storm lighting changes.
- Objective-driven missions, gathering, basic crafting, survival meters, camera toggle and local save/load.
- Touch joystick and mobile action buttons.

## Controls
- Left joystick: move / steer the boat.
- Drag on the right side: rotate camera.
- CAMERA: switch first/third person.
- JUMP: jump on land.
- INTERACT: gather resources; near a cave entrance, enter/exit the cave.
- BOAT: board or leave the nearby boat.
- CRAFT: craft a healing item (3 wood + 2 stone).
- SAVE: save progress locally on the device.

## Build
The GitHub Actions workflow installs Node 20 and Java 17, builds the Vite web app, syncs Capacitor Android and creates a debug APK artifact.

## Important scope note
This is an expanded, procedurally generated mobile game build. Wildlife, cave tunnels, waterfalls, weather, boat and mission systems are implemented with lightweight geometry and simple AI/effects to keep performance suitable for phones. It is not a professionally art-produced AAA game; test the APK on the target phone before client delivery. The game has no human NPCs.
