import * as THREE from "three";
import { createCharacterRig, setCharacterState } from "./characters-3d.js";

function stdMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.78,
    metalness: opts.metalness ?? 0.06,
    map: opts.map || null,
    side: opts.side || THREE.FrontSide
  });
}

function addBox(parent, w, h, d, mat, x = 0, y = 0, z = 0, shadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addTree(parent, x, z, scale = 1, trunkMat, leafMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.24 * scale, 2.2 * scale, 8), trunkMat);
  trunk.position.y = 1.1 * scale;
  trunk.castShadow = true;
  g.add(trunk);
  const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 * scale, 1), leafMat);
  crown1.position.set(0, 2.75 * scale, 0);
  crown1.castShadow = true;
  const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85 * scale, 1), leafMat);
  crown2.position.set(0.45 * scale, 2.35 * scale, 0.3 * scale);
  crown2.castShadow = true;
  g.add(crown1, crown2);
  parent.add(g);
}

function addHoop(parent, x, z, rotY = 0, poleMat, boardMat, rimMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  addBox(g, 0.16, 3.25, 0.16, poleMat, 0, 1.62, -0.55);
  addBox(g, 0.14, 0.14, 0.85, poleMat, 0, 3.12, -0.15);
  const board = addBox(g, 1.82, 1.08, 0.06, boardMat, 0, 3.28, 0.24);
  board.castShadow = false;
  addBox(g, 0.62, 0.45, 0.02, rimMat, 0, 3.16, 0.27, false);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 20), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 3.05, 0.54);
  g.add(rim);
  const net = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.14, 0.36, 12, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xefefef, wireframe: true, roughness: 0.9 })
  );
  net.position.set(0, 2.86, 0.54);
  g.add(net);
  parent.add(g);
  return new THREE.Vector3(x, 3.05, z + (rotY === 0 ? 0.54 : -0.54));
}

function addLampPost(parent, x, z, metalMat, bulbMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.4, 8), metalMat);
  pole.position.y = 1.7;
  pole.castShadow = true;
  g.add(pole);
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bulbMat);
  lantern.position.y = 3.45;
  g.add(lantern);
  parent.add(g);
}

function addDesk(parent, x, z, woodMat, metalMat) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addBox(g, 0.9, 0.05, 0.6, woodMat, 0, 0.74, 0);
  addBox(g, 0.05, 0.72, 0.05, metalMat, -0.38, 0.36, -0.24);
  addBox(g, 0.05, 0.72, 0.05, metalMat, 0.38, 0.36, -0.24);
  addBox(g, 0.05, 0.72, 0.05, metalMat, -0.38, 0.36, 0.24);
  addBox(g, 0.05, 0.72, 0.05, metalMat, 0.38, 0.36, 0.24);
  // Chair
  addBox(g, 0.44, 0.05, 0.44, woodMat, 0, 0.44, -0.52);
  addBox(g, 0.44, 0.42, 0.05, woodMat, 0, 0.68, -0.72);
  parent.add(g);
}

function addWindowWall(parent, w, h, x, y, z, rotY, wallMat, glassMat, frameMat) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addBox(g, w, h * 0.35, 0.35, wallMat, 0, -h * 0.325, 0);
  addBox(g, w, h * 0.16, 0.35, wallMat, 0, h * 0.42, 0);
  addBox(g, w * 0.14, h * 0.5, 0.35, wallMat, -w * 0.43, 0.09, 0);
  addBox(g, w * 0.14, h * 0.5, 0.35, wallMat, w * 0.43, 0.09, 0);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, h * 0.48, 0.06), glassMat);
  glass.position.set(0, 0.09, 0);
  g.add(glass);
  addBox(g, w * 0.74, 0.06, 0.16, frameMat, 0, -0.15, 0);
  parent.add(g);
}

function spawnAmbientActors(group, specs) {
  const list = [];
  for (const s of specs) {
    const rig = createCharacterRig(s.id, s.look || {});
    rig.root.position.set(s.x, 0, s.z);
    rig.root.rotation.y = s.rotY ?? 0;
    setCharacterState(rig, s.state || "idle");
    group.add(rig.root);
    list.push({
      rig,
      baseX: s.x,
      baseZ: s.z,
      walkRadius: s.walkRadius || 0,
      walkSpeed: s.walkSpeed || 0.75,
      walkAxis: s.walkAxis || "x",
      phase: Math.random() * 6.28
    });
  }
  return list;
}

export function buildEnvironment(envKey, textures, options = {}) {
  const route = options.route || "westbridge";
  const group = new THREE.Group();
  group.name = `env_${envKey}`;

  const brickHex = route === "spain" ? "#a66446" : route === "home_route" ? "#7e5842" : "#6c3e32";
  const brickTex = textures.brick(brickHex, "#aba093", 6, 3);
  const woodTex = textures.wood("#be8954", "#8e5f34", 3, 3);
  const stoneTex = textures.stone("#7c8480", 8, 8);
  const grassTex = textures.grass(14, 14);

  const brickMat = stdMat(0xffffff, { map: brickTex, roughness: 0.88 });
  const plasterMat = stdMat(route === "spain" ? 0xd9cbb8 : 0xcfcfc8, { roughness: 0.85 });
  const woodMat = stdMat(0xffffff, { map: woodTex, roughness: 0.56 });
  const darkWoodMat = stdMat(0x4b3322, { roughness: 0.65 });
  const stoneMat = stdMat(0xffffff, { map: stoneTex, roughness: 0.84 });
  const grassMat = stdMat(0xffffff, { map: grassTex, roughness: 0.94 });
  const metalMat = stdMat(0x28313b, { roughness: 0.36, metalness: 0.68 });
  const trimMat = stdMat(route === "spain" ? 0x8f2d24 : 0x1e354d, { roughness: 0.55 });
  const goldMat = stdMat(0xdca854, { roughness: 0.34, metalness: 0.5 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x8ab8d6, roughness: 0.14, metalness: 0.25, transparent: true, opacity: 0.52 });
  const trunkMat = stdMat(0x4d382a, { roughness: 0.9 });
  const leafMat = stdMat(route === "spain" ? 0x4b6e3c : 0x3b5c3a, { roughness: 0.88 });
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffcf82, emissiveIntensity: 0.9 });

  const anchors = {
    a: { x: -1.15, y: 0, z: 1.4, rotY: Math.PI * 0.36 },
    b: { x: 1.15, y: 0, z: 1.4, rotY: -Math.PI * 0.36 },
    c: { x: 0.15, y: 0, z: -0.9, rotY: 0 },
    solo: { x: 0, y: 0, z: 1.2, rotY: 0 }
  };
  let bounds = {
    establishingPos: [0, 5.2, 16.0],
    establishingTarget: [0, 1.8, -1.0],
    widePos: [5.5, 3.2, 9.5],
    wideTarget: [0, 1.45, 0.5]
  };
  let mood = "day";
  let ambient = [];
  let courtInfo = null;

  if (envKey === "campus_exterior" || envKey === "main_entrance") {
    mood = options.mood || "afternoon";
    // Extended campus ground & lawn so there is never an abrupt void
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), grassMat);
    lawn.rotation.x = -Math.PI / 2;
    lawn.receiveShadow = true;
    group.add(lawn);

    // Stone walkway & plaza
    addBox(group, 7.2, 0.08, 28, stoneMat, 0, 0.04, 6, false);
    addBox(group, 14, 0.09, 9, stoneMat, 0, 0.045, -2.5, false);

    // Main Prep Academic Hall / Academy Facade
    addBox(group, 22, 7.6, 8, brickMat, 0, 3.8, -11);
    addBox(group, 23, 0.45, 8.6, stoneMat, 0, 7.8, -11);
    addBox(group, 7.4, 2.2, 1.4, trimMat, 0, 8.9, -7.8);
    // Classical entrance portico & steps
    addBox(group, 8.2, 0.45, 3.4, stoneMat, 0, 0.22, -6.6);
    for (const cx of [-3.2, -1.6, 1.6, 3.2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.6, 12), plasterMat);
      col.position.set(cx, 2.6, -5.8);
      col.castShadow = true;
      group.add(col);
    }
    addBox(group, 8.4, 0.65, 2.8, plasterMat, 0, 5.15, -6.2);
    addBox(group, 2.4, 3.4, 0.25, darkWoodMat, 0, 2.0, -7.05);
    addBox(group, 3.8, 0.72, 0.22, goldMat, 0, 5.8, -6.95);
    // Flanking campus wings & iron fence backdrop
    addBox(group, 12, 6.2, 7, brickMat, -18, 3.1, -8);
    addBox(group, 12, 6.2, 7, brickMat, 18, 3.1, -8);
    for (const wx of [-8.2, -5.6, 5.6, 8.2]) {
      addBox(group, 1.4, 2.1, 0.14, glassMat, wx, 2.8, -6.95, false);
      addBox(group, 1.4, 1.8, 0.14, glassMat, wx, 5.5, -6.95, false);
    }

    // Benches, lamp posts & trees
    for (const bx of [-4.6, 4.6]) {
      addBox(group, 2.0, 0.12, 0.65, woodMat, bx, 0.48, 2.2);
      addBox(group, 2.0, 0.45, 0.1, woodMat, bx, 0.76, 1.92);
      addLampPost(group, bx * 1.15, 5.8, metalMat, bulbMat);
    }
    for (const [tx, tz, sc] of [[-10, 4, 1.2], [10.5, 3, 1.15], [-13, -1, 1.35], [13.5, -1.5, 1.25], [-8.5, 12, 1.1], [9, 11, 1.1]]) {
      addTree(group, tx, tz, sc, trunkMat, leafMat);
    }

    anchors.a = { x: -1.1, y: 0, z: 1.5, rotY: 0.9 };
    anchors.b = { x: 1.1, y: 0, z: 1.5, rotY: -0.9 };
    anchors.c = { x: 0, y: 0, z: -1.4, rotY: 0.1 };
    bounds = {
      establishingPos: [0, 5.4, 15.8],
      establishingTarget: [0, 2.4, -5.5],
      widePos: [4.8, 2.6, 8.8],
      wideTarget: [0, 1.5, 1.0]
    };
    ambient = spawnAmbientActors(group, [
      { id: "amb_ext_1", x: -4.2, z: -1.6, state: "walk", walkRadius: 2.2, walkAxis: "x" },
      { id: "amb_ext_2", x: 4.5, z: 2.2, rotY: Math.PI, state: "sit" },
      { id: "amb_ext_3", x: 3.1, z: -4.2, rotY: -0.6, state: "talk" }
    ]);
  } else if (envKey === "hallway") {
    mood = options.mood || "indoor_warm";
    addBox(group, 8, 0.2, 26, stoneMat, 0, -0.1, 0, false);
    addBox(group, 8, 0.25, 26, plasterMat, 0, 4.1, 0, false);
    addBox(group, 0.3, 4.2, 26, plasterMat, -4.1, 2.0, 0);
    addWindowWall(group, 26, 4.2, 4.1, 2.0, 0, Math.PI / 2, plasterMat, glassMat, darkWoodMat);
    addBox(group, 8.2, 4.2, 0.35, brickMat, 0, 2.0, -13);
    // Lockers along left wall
    for (let z = -10; z <= 8; z += 1.4) {
      addBox(group, 0.55, 2.1, 1.25, trimMat, -3.65, 1.05, z);
      addBox(group, 0.04, 0.3, 0.12, goldMat, -3.35, 1.2, z + 0.35, false);
    }
    // Trophy case & notice board
    addBox(group, 0.45, 2.2, 3.0, darkWoodMat, -3.68, 1.25, -1.2);
    addBox(group, 0.08, 1.5, 2.6, glassMat, -3.42, 1.35, -1.2, false);
    addBox(group, 0.2, 0.45, 0.2, goldMat, -3.55, 1.05, -1.6);
    addBox(group, 0.2, 0.55, 0.2, goldMat, -3.55, 1.05, -0.8);

    anchors.a = { x: -0.95, y: 0, z: 1.4, rotY: 1.1 };
    anchors.b = { x: 0.95, y: 0, z: 1.4, rotY: -1.1 };
    bounds = {
      establishingPos: [0.4, 2.2, 10.5],
      establishingTarget: [0, 1.45, -4],
      widePos: [2.4, 1.9, 6.2],
      wideTarget: [0, 1.4, 1.0]
    };
    ambient = spawnAmbientActors(group, [
      { id: "amb_hall_1", x: -1.8, z: -5.5, state: "walk", walkRadius: 2.5, walkAxis: "z" },
      { id: "amb_hall_2", x: 1.9, z: -3.0, rotY: -1.8, state: "talk" }
    ]);
  } else if (envKey === "classroom") {
    mood = options.mood || "indoor_warm";
    addBox(group, 13, 0.2, 13, woodMat, 0, -0.1, 0, false);
    addBox(group, 13, 0.25, 13, plasterMat, 0, 4.1, 0, false);
    addBox(group, 13, 4.2, 0.3, plasterMat, 0, 2.0, -6.5);
    addBox(group, 0.3, 4.2, 13, plasterMat, -6.5, 2.0, 0);
    addWindowWall(group, 13, 4.2, 6.5, 2.0, 0, Math.PI / 2, plasterMat, glassMat, darkWoodMat);
    // Chalkboard & lectern
    addBox(group, 5.2, 1.9, 0.14, stdMat(0x213b2d, { roughness: 0.9 }), 0, 2.1, -6.28);
    addBox(group, 5.4, 0.12, 0.24, woodMat, 0, 1.1, -6.22);
    addBox(group, 0.9, 1.1, 0.65, darkWoodMat, -3.2, 0.55, -4.6);
    // Desks grid
    for (const dx of [-3.0, 0, 3.0]) {
      for (const dz of [-1.8, 0.9, 3.5]) {
        addDesk(group, dx, dz, woodMat, metalMat);
      }
    }
    anchors.a = { x: 0, y: 0, z: 0.4, rotY: Math.PI };
    anchors.b = { x: 2.8, y: 0, z: 0.4, rotY: Math.PI };
    anchors.c = { x: -2.4, y: 0, z: -4.2, rotY: 0.25 };
    bounds = {
      establishingPos: [4.6, 2.8, 5.4],
      establishingTarget: [-0.4, 1.4, -2.2],
      widePos: [-3.6, 2.1, 4.8],
      wideTarget: [0.4, 1.2, 0]
    };
    ambient = spawnAmbientActors(group, [
      { id: "amb_cls_1", x: -3.0, z: 0.4, rotY: Math.PI, state: "sit" },
      { id: "amb_cls_2", x: 3.0, z: 3.0, rotY: Math.PI, state: "sit" }
    ]);
  } else if (envKey === "dorm" || envKey === "home_living") {
    mood = envKey === "home_living" ? "indoor_warm" : options.mood || "evening";
    addBox(group, 10.5, 0.2, 10.5, woodMat, 0, -0.1, 0, false);
    addBox(group, 10.5, 0.25, 10.5, plasterMat, 0, 3.8, 0, false);
    addBox(group, 10.5, 3.8, 0.3, plasterMat, 0, 1.85, -5.2);
    addBox(group, 0.3, 3.8, 10.5, plasterMat, -5.2, 1.85, 0);
    addWindowWall(group, 10.5, 3.8, 5.2, 1.85, 0, Math.PI / 2, plasterMat, glassMat, darkWoodMat);

    // Rug
    addBox(group, 4.4, 0.03, 3.2, stdMat(envKey === "home_living" ? 0x6e3a33 : 0x263f54, { roughness: 0.95 }), 0, 0.02, 0.4, false);

    if (envKey === "dorm") {
      // Twin beds, study desks, hoop poster
      for (const bx of [-3.4, 3.4]) {
        addBox(group, 1.85, 0.42, 2.6, darkWoodMat, bx, 0.22, -3.2);
        addBox(group, 1.72, 0.22, 2.45, stdMat(bx < 0 ? 0x274764 : 0x455a49, { roughness: 0.9 }), bx, 0.52, -3.2);
        addBox(group, 1.3, 0.14, 0.55, stdMat(0xece6da), bx, 0.68, -4.1);
      }
      addDesk(group, -3.4, 1.6, woodMat, metalMat);
      addBox(group, 1.6, 1.1, 0.06, trimMat, 0, 2.1, -5.0);
    } else {
      // Warm family living room sofa, table, family framed photo
      addBox(group, 3.4, 0.5, 1.15, stdMat(0x524039, { roughness: 0.88 }), 0, 0.32, -2.8);
      addBox(group, 3.4, 0.65, 0.28, stdMat(0x524039, { roughness: 0.88 }), 0, 0.8, -3.25);
      addBox(group, 1.9, 0.12, 1.0, woodMat, 0, 0.46, -0.5);
      addBox(group, 1.6, 2.2, 0.7, darkWoodMat, -3.8, 1.1, -3.8);
    }

    anchors.a = { x: -1.0, y: 0, z: 1.0, rotY: 1.0 };
    anchors.b = { x: 1.05, y: 0, z: 1.0, rotY: -1.0 };
    bounds = {
      establishingPos: [0, 2.6, 6.2],
      establishingTarget: [0, 1.2, -1.5],
      widePos: [3.2, 2.1, 5.2],
      wideTarget: [0, 1.25, 0.2]
    };
  } else if (envKey === "cafeteria") {
    mood = options.mood || "indoor_warm";
    addBox(group, 16, 0.2, 14, stoneMat, 0, -0.1, 0, false);
    addBox(group, 16, 0.25, 14, plasterMat, 0, 4.4, 0, false);
    addBox(group, 16, 4.4, 0.3, brickMat, 0, 2.15, -7);
    addWindowWall(group, 14, 4.4, 8, 2.15, 0, Math.PI / 2, plasterMat, glassMat, metalMat);
    addWindowWall(group, 14, 4.4, -8, 2.15, 0, Math.PI / 2, plasterMat, glassMat, metalMat);
    // Serving counter
    addBox(group, 8.5, 1.05, 1.3, metalMat, 0, 0.52, -5.2);
    addBox(group, 8.5, 0.08, 1.4, woodMat, 0, 1.08, -5.2);
    // Dining tables
    for (const tx of [-3.4, 3.4]) {
      for (const tz of [-1.2, 2.5]) {
        addBox(group, 2.8, 0.08, 1.2, woodMat, tx, 0.76, tz);
        addBox(group, 2.8, 0.08, 0.45, trimMat, tx, 0.44, tz - 0.9);
        addBox(group, 2.8, 0.08, 0.45, trimMat, tx, 0.44, tz + 0.9);
      }
    }
    anchors.a = { x: -1.1, y: 0, z: 0.7, rotY: 1.1 };
    anchors.b = { x: 1.1, y: 0, z: 0.7, rotY: -1.1 };
    bounds = {
      establishingPos: [0, 3.2, 8.4],
      establishingTarget: [0, 1.3, -1.6],
      widePos: [4.6, 2.3, 6.2],
      wideTarget: [0, 1.2, 0.2]
    };
    ambient = spawnAmbientActors(group, [
      { id: "amb_caf_1", x: -3.4, z: -2.1, rotY: 0, state: "sit" },
      { id: "amb_caf_2", x: 3.4, z: 3.4, rotY: Math.PI, state: "sit" },
      { id: "amb_caf_3", x: -0.6, z: -3.9, rotY: Math.PI, state: "talk" }
    ]);
  } else if (envKey === "gym" || envKey === "home_arena") {
    mood = "indoor_gym";
    const courtTex = textures.courtMarkings("gym");
    const courtMat = stdMat(0xffffff, { map: courtTex, roughness: 0.36, metalness: 0.04 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 22), stdMat(0x1f2832, { roughness: 0.75 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    group.add(floor);

    const court = new THREE.Mesh(new THREE.PlaneGeometry(24, 13.5), courtMat);
    court.rotation.x = -Math.PI / 2;
    court.position.y = 0.015;
    court.receiveShadow = true;
    group.add(court);

    // Arena walls & roof trusses
    addBox(group, 36, 9.5, 0.4, brickMat, 0, 4.75, -11);
    addBox(group, 0.4, 9.5, 24, brickMat, -17.5, 4.75, 0);
    addBox(group, 0.4, 9.5, 24, brickMat, 17.5, 4.75, 0);
    for (let x = -12; x <= 12; x += 6) {
      addBox(group, 0.28, 0.35, 22, metalMat, x, 8.8, 0, false);
    }
    // Bleachers along far baseline
    for (let step = 0; step < 4; step++) {
      addBox(group, 22, 0.42, 1.0, step % 2 === 0 ? trimMat : woodMat, 0, 0.24 + step * 0.45, -7.8 - step * 0.8);
    }
    // Scoreboard & championship banners
    addBox(group, 4.8, 1.6, 0.3, metalMat, 0, 6.2, -10.65);
    addBox(group, 4.3, 1.2, 0.06, stdMat(0x111820), 0, 6.2, -10.46, false);
    for (const bx of [-7.5, -4.5, 4.5, 7.5]) {
      addBox(group, 1.2, 2.2, 0.05, trimMat, bx, 6.3, -10.7, false);
    }

    const hoopLeft = addHoop(group, -10.5, 0, Math.PI / 2, metalMat, glassMat, stdMat(0xe55d2b, { roughness: 0.35 }));
    const hoopRight = addHoop(group, 10.5, 0, -Math.PI / 2, metalMat, glassMat, stdMat(0xe55d2b, { roughness: 0.35 }));
    courtInfo = { type: "gym", halfW: 11.2, halfD: 6.1, hoopLeft: new THREE.Vector3(-10.0, 3.05, 0), hoopRight: new THREE.Vector3(10.0, 3.05, 0) };
    void hoopLeft;
    void hoopRight;

    anchors.a = { x: -1.4, y: 0, z: 1.5, rotY: 1.2 };
    anchors.b = { x: 1.4, y: 0, z: 1.5, rotY: -1.2 };
    bounds = {
      establishingPos: [0, 8.4, 17.2],
      establishingTarget: [0, 1.2, 0],
      widePos: [4.2, 3.4, 10.4],
      wideTarget: [0, 1.4, 0]
    };
  } else if (envKey === "outdoor_court") {
    mood = options.mood || "afternoon";
    const outer = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), grassMat);
    outer.rotation.x = -Math.PI / 2;
    outer.receiveShadow = true;
    group.add(outer);

    const courtTex = textures.courtMarkings("outdoor");
    const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), stdMat(0xffffff, { map: courtTex, roughness: 0.88 }));
    asphalt.rotation.x = -Math.PI / 2;
    asphalt.position.y = 0.02;
    asphalt.receiveShadow = true;
    group.add(asphalt);

    // Chainlink posts & perimeter curb
    for (const fx of [-12.2, -6, 0, 6, 12.2]) {
      addBox(group, 0.1, 2.8, 0.1, metalMat, fx, 1.4, -7.2);
    }
    addBox(group, 24.5, 0.16, 0.25, stoneMat, 0, 0.08, -7.2);
    addBox(group, 24.5, 0.16, 0.25, stoneMat, 0, 0.08, 7.2);
    // Surrounding campus skyline blocks & trees
    addBox(group, 14, 6.2, 7, brickMat, -18, 3.1, -15);
    addBox(group, 12, 5.4, 7, brickMat, 17, 2.7, -14);
    for (const [tx, tz, sc] of [[-15, -4, 1.2], [15, -3, 1.15], [-14, 6, 1.1], [15, 7, 1.25], [-5, -13, 1.3], [7, -12, 1.2]]) {
      addTree(group, tx, tz, sc, trunkMat, leafMat);
    }

    addHoop(group, -10.4, 0, Math.PI / 2, metalMat, plasterMat, stdMat(0xe25b2d, { roughness: 0.4 }));
    addHoop(group, 10.4, 0, -Math.PI / 2, metalMat, plasterMat, stdMat(0xe25b2d, { roughness: 0.4 }));
    courtInfo = { type: "outdoor", halfW: 11.0, halfD: 6.0, hoopLeft: new THREE.Vector3(-9.9, 3.05, 0), hoopRight: new THREE.Vector3(9.9, 3.05, 0) };

    anchors.a = { x: -1.3, y: 0, z: 1.4, rotY: 1.1 };
    anchors.b = { x: 1.3, y: 0, z: 1.4, rotY: -1.1 };
    bounds = {
      establishingPos: [0, 7.6, 16.4],
      establishingTarget: [0, 1.3, 0],
      widePos: [4.8, 3.2, 10.2],
      wideTarget: [0, 1.35, 0]
    };
  } else if (envKey === "training_facility") {
    mood = options.mood || "indoor_gym";
    addBox(group, 16, 0.2, 14, stdMat(0x21272e, { roughness: 0.85 }), 0, -0.1, 0, false);
    addBox(group, 16, 0.25, 14, plasterMat, 0, 4.6, 0, false);
    addBox(group, 16, 4.6, 0.3, brickMat, 0, 2.25, -7);
    addWindowWall(group, 14, 4.6, 8, 2.25, 0, Math.PI / 2, plasterMat, glassMat, metalMat);
    // Turf sprint strip
    addBox(group, 12, 0.03, 2.6, grassMat, 0, 0.02, 2.6, false);
    // Squat racks & dumbbell rack
    for (const rx of [-4.2, 0, 4.2]) {
      addBox(group, 0.12, 2.35, 0.12, metalMat, rx - 0.65, 1.18, -4.4);
      addBox(group, 0.12, 2.35, 0.12, metalMat, rx + 0.65, 1.18, -4.4);
      addBox(group, 1.5, 0.1, 0.1, metalMat, rx, 2.32, -4.4);
      addBox(group, 2.1, 0.06, 0.06, stdMat(0xb8c2cc, { metalness: 0.75, roughness: 0.28 }), rx, 1.25, -4.2);
    }
    anchors.a = { x: -1.2, y: 0, z: 0.8, rotY: 0.9 };
    anchors.b = { x: 1.2, y: 0, z: 0.8, rotY: -0.9 };
    bounds = {
      establishingPos: [0, 3.4, 9.2],
      establishingTarget: [0, 1.3, -2.0],
      widePos: [4.2, 2.4, 6.6],
      wideTarget: [0, 1.3, 0]
    };
    ambient = spawnAmbientActors(group, [
      { id: "amb_trn_1", x: -3.2, z: -2.6, rotY: 0.4, state: "train" }
    ]);
  } else {
    // town_center (with evening neon/café warmth & full streetscape)
    mood = options.mood || "evening";
    const street = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), stdMat(0x2a3138, { roughness: 0.88 }));
    street.rotation.x = -Math.PI / 2;
    street.receiveShadow = true;
    group.add(street);

    // Sidewalks & brick storefronts
    addBox(group, 36, 0.14, 12, stoneMat, 0, 0.07, -6.5, false);
    addBox(group, 36, 0.14, 8, stoneMat, 0, 0.07, 9.0, false);
    const shops = [
      { x: -10, w: 7.5, h: 6.4, c: brickMat, sign: 0xe6a145 },
      { x: 0, w: 8.4, h: 7.2, c: stdMat(0x4c5866, { roughness: 0.84 }), sign: 0x73b8d9 },
      { x: 10, w: 7.5, h: 6.0, c: brickMat, sign: 0xd96a57 }
    ];
    for (const sh of shops) {
      addBox(group, sh.w, sh.h, 7, sh.c, sh.x, sh.h / 2, -11.5);
      addBox(group, sh.w * 0.7, 1.8, 0.12, glassMat, sh.x, 1.4, -7.95, false);
      addBox(group, sh.w * 0.55, 0.48, 0.18, new THREE.MeshStandardMaterial({ color: sh.sign, emissive: sh.sign, emissiveIntensity: 0.45 }), sh.x, 3.2, -7.88, false);
    }
    for (const lx of [-7.5, 0, 7.5]) addLampPost(group, lx, -1.6, metalMat, bulbMat);
    for (const [tx, tz] of [[-14, -2], [14, -2]]) addTree(group, tx, tz, 1.15, trunkMat, leafMat);

    anchors.a = { x: -1.1, y: 0, z: 1.4, rotY: 1.0 };
    anchors.b = { x: 1.1, y: 0, z: 1.4, rotY: -1.0 };
    bounds = {
      establishingPos: [0, 4.2, 12.6],
      establishingTarget: [0, 1.8, -4.0],
      widePos: [4.6, 2.3, 8.2],
      wideTarget: [0, 1.4, 0.6]
    };
    ambient = spawnAmbientActors(group, [
      { id: "amb_twn_1", x: -4.2, z: -2.4, state: "walk", walkRadius: 3.2, walkAxis: "x" },
      { id: "amb_twn_2", x: 3.8, z: -3.6, rotY: -1.2, state: "talk" }
    ]);
  }

  return { group, anchors, bounds, mood, ambient, courtInfo };
}
