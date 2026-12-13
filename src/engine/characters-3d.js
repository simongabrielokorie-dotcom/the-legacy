import * as THREE from "three";

const SKIN_TONES = [0xd6a582, 0xb67d57, 0x8d583d, 0x67402e, 0xe4bca0, 0xc78f69];
const HAIR_COLORS = [0x17181d, 0x2c201b, 0x4e3528, 0x6e4a31, 0x1e2028];

const PRESET_LOOKS = {
  protagonist: { skin: 0x9b6445, hairColor: 0x17181d, hairStyle: "fade", outfit: "varsity", topColor: 0x1b3650, accentColor: 0xe6a145, pantsColor: 0x232d38, height: 1.0 },
  mom: { skin: 0x965e41, hairColor: 0x1a181b, hairStyle: "bun", outfit: "coat", topColor: 0x5c3e42, accentColor: 0xd9c2a3, pantsColor: 0x28323e, height: 0.94 },
  bestfriend: { skin: 0x7b4c36, hairColor: 0x15161a, hairStyle: "locs", outfit: "hoodie", topColor: 0x2f5f6d, accentColor: 0xefb165, pantsColor: 0x1e242c, height: 0.99 },
  closefriend: { skin: 0x8d573e, hairColor: 0x17171c, hairStyle: "braids", outfit: "blazer", topColor: 0x4d3448, accentColor: 0xe5d3b3, pantsColor: 0x23262e, height: 0.92 },
  marcus: { skin: 0x784b36, hairColor: 0x1b1c20, hairStyle: "short", outfit: "coach", topColor: 0x1c2b3a, accentColor: 0xc8f078, pantsColor: 0x1d232b, height: 1.03 },
  noah: { skin: 0xd4a482, hairColor: 0x3b2a20, hairStyle: "wavy", outfit: "hoodie", topColor: 0x455849, accentColor: 0xebdec4, pantsColor: 0x27313d, height: 0.97 },
  jaden: { skin: 0x6c4532, hairColor: 0x141518, hairStyle: "fade", outfit: "jersey", topColor: 0x1f3a5c, accentColor: 0xf0a35a, pantsColor: 0x1f3a5c, height: 1.01 },
  camila: { skin: 0xc8926f, hairColor: 0x241917, hairStyle: "long", outfit: "jacket", topColor: 0x8a454d, accentColor: 0xf2dfc2, pantsColor: 0x232d3b, height: 0.92 },
  scout_elena: { skin: 0xba8563, hairColor: 0x231b19, hairStyle: "bun", outfit: "blazer", topColor: 0x2b3642, accentColor: 0xd9c28a, pantsColor: 0x1d232b, height: 0.95 },
  mateo: { skin: 0xc99672, hairColor: 0x2a211d, hairStyle: "short", outfit: "coach", topColor: 0x6b2727, accentColor: 0xf2c96b, pantsColor: 0x22262d, height: 1.0 },
  lucia: { skin: 0xd7aa89, hairColor: 0x38261e, hairStyle: "long", outfit: "blazer", topColor: 0x324d5c, accentColor: 0xf0dfc4, pantsColor: 0x262e36, height: 0.93 },
  malik: { skin: 0x8f5b3f, hairColor: 0x151619, hairStyle: "fade", outfit: "jersey", topColor: 0x7c3430, accentColor: 0xf3d49b, pantsColor: 0x232830, height: 1.0 },
  leo: { skin: 0xd7a584, hairColor: 0x4b342a, hairStyle: "wavy", outfit: "jacket", topColor: 0x385261, accentColor: 0xebcb8b, pantsColor: 0x2a2f36, height: 0.96 },
  toby: { skin: 0xc9946f, hairColor: 0x211b19, hairStyle: "curls", outfit: "hoodie", topColor: 0x5c3659, accentColor: 0xf5b36b, pantsColor: 0x1f232c, height: 0.98 }
};

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function resolveCharacterLook(id, overrides = {}) {
  if (PRESET_LOOKS[id]) return { ...PRESET_LOOKS[id], ...overrides };
  const h = hashStr(String(id || "npc"));
  const styles = ["short", "fade", "wavy", "curls", "long", "bun"];
  const outfits = ["hoodie", "blazer", "jacket", "jersey"];
  const tops = [0x26435e, 0x3a5a44, 0x6b3a44, 0x454f63, 0x785434, 0x2c4a52];
  return {
    skin: SKIN_TONES[h % SKIN_TONES.length],
    hairColor: HAIR_COLORS[(h >>> 3) % HAIR_COLORS.length],
    hairStyle: styles[(h >>> 6) % styles.length],
    outfit: outfits[(h >>> 9) % outfits.length],
    topColor: tops[(h >>> 12) % tops.length],
    accentColor: 0xe6c387,
    pantsColor: 0x232a33,
    height: 0.93 + ((h % 14) * 0.01),
    ...overrides
  };
}

export function createCharacterRig(id, opts = {}) {
  const look = resolveCharacterLook(id, opts);
  const root = new THREE.Group();
  root.name = `char_${id}`;

  const skinMat = new THREE.MeshStandardMaterial({ color: look.skin, roughness: 0.68, metalness: 0.02 });
  const clothMat = new THREE.MeshStandardMaterial({ color: look.topColor, roughness: 0.85, metalness: 0.04 });
  const accentMat = new THREE.MeshStandardMaterial({ color: look.accentColor, roughness: 0.52, metalness: 0.14 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: look.pantsColor, roughness: 0.82, metalness: 0.04 });
  const hairMat = new THREE.MeshStandardMaterial({ color: look.hairColor, roughness: 0.72, metalness: 0.05 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.42, metalness: 0.08 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.2, metalness: 0.1 });

  // Soft grounded contact shadow disc so character sits flush on any floor
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.36, 20),
    new THREE.MeshBasicMaterial({ color: 0x05080c, transparent: true, opacity: 0.42, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.015;
  root.add(shadowDisc);

  // Pelvis / Hips pivot at y = 0.88
  const hips = new THREE.Group();
  hips.position.y = 0.88;
  root.add(hips);

  const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.15, 0.2), pantsMat);
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // Legs (left & right)
  const makeLeg = (side) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.105, -0.05, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.28, 6, 10), pantsMat);
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    legPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.y = -0.4;
    legPivot.add(kneePivot);

    const shinMat = look.outfit === "jersey" ? skinMat : pantsMat;
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.28, 6, 10), shinMat);
    shin.position.y = -0.2;
    shin.castShadow = true;
    kneePivot.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.22), shoeMat);
    shoe.position.set(0, -0.39, 0.035);
    shoe.castShadow = true;
    kneePivot.add(shoe);

    const soleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.025, 0.224), accentMat);
    soleTrim.position.set(0, -0.425, 0.035);
    kneePivot.add(soleTrim);

    return { legPivot, kneePivot };
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  hips.add(leftLeg.legPivot, rightLeg.legPivot);

  // Spine / Torso
  const torso = new THREE.Group();
  torso.position.y = 0.08;
  hips.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.23), clothMat);
  chest.position.y = 0.26;
  chest.castShadow = true;
  torso.add(chest);

  // Outfit accent trim (jersey stripe, lapel, or hoodie pocket)
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(look.outfit === "jersey" ? 0.26 : 0.41, look.outfit === "blazer" ? 0.28 : 0.09, 0.242),
    accentMat
  );
  trim.position.y = look.outfit === "jersey" ? 0.34 : 0.18;
  torso.add(trim);

  // Neck & Head
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.54;
  torso.add(headGroup);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.1, 10), skinMat);
  neck.position.y = 0.03;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 16), skinMat);
  head.scale.set(0.92, 1.08, 0.96);
  head.position.y = 0.18;
  head.castShadow = true;
  headGroup.add(head);

  // Facial details (eyes, brows, nose)
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), eyeMat);
    eye.position.set(side * 0.05, 0.19, 0.128);
    headGroup.add(eye);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.011, 0.014), hairMat);
    brow.position.set(side * 0.05, 0.222, 0.128);
    headGroup.add(brow);
  }
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.045, 0.03), skinMat);
  nose.position.set(0, 0.168, 0.142);
  headGroup.add(nose);

  // Hair geometry matching style
  const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.152, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hairCrown.position.set(0, 0.19, -0.01);
  hairCrown.scale.set(0.95, 1.05, 0.98);
  headGroup.add(hairCrown);

  if (look.hairStyle === "bun") {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), hairMat);
    bun.position.set(0, 0.29, -0.11);
    headGroup.add(bun);
  } else if (look.hairStyle === "long" || look.hairStyle === "braids") {
    const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.25, 12), hairMat);
    backHair.position.set(0, 0.11, -0.055);
    headGroup.add(backHair);
  } else if (look.hairStyle === "locs" || look.hairStyle === "curls" || look.hairStyle === "wavy") {
    const topVol = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), hairMat);
    topVol.position.set(0, 0.26, -0.015);
    topVol.scale.set(1.06, 0.72, 1.04);
    headGroup.add(topVol);
  }

  // Arms (left & right with elbow pivot)
  const makeArm = (side) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.245, 0.45, 0);
    const sleeveMat = look.outfit === "jersey" ? skinMat : clothMat;
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.22, 6, 8), sleeveMat);
    upper.position.y = -0.14;
    upper.castShadow = true;
    armPivot.add(upper);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.y = -0.27;
    armPivot.add(elbowPivot);

    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.2, 6, 8), skinMat);
    fore.position.y = -0.12;
    fore.castShadow = true;
    elbowPivot.add(fore);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
    hand.position.y = -0.24;
    elbowPivot.add(hand);

    return { armPivot, elbowPivot, hand };
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torso.add(leftArm.armPivot, rightArm.armPivot);

  root.scale.setScalar(look.height || 1);

  const rig = {
    id,
    root,
    hips,
    torso,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    state: "idle",
    phase: Math.random() * 6.28,
    baseY: 0,
    lookAtTarget: null
  };
  root.userData.rig = rig;
  return rig;
}

export function setCharacterState(rig, state = "idle") {
  if (rig) rig.state = state;
}

export function updateCharacterAnimation(rig, dt, elapsed) {
  if (!rig) return;
  const t = elapsed + rig.phase;
  const k = Math.min(1, dt * 8);
  const s = rig.state;

  let hipY = 0.88;
  let torsoPitch = 0.02 * Math.sin(t * 1.8);
  let torsoYaw = 0;
  let headPitch = 0;
  let headYaw = 0;
  let lArmX = 0.06, lArmZ = 0.08, lElbX = -0.22;
  let rArmX = 0.06, rArmZ = -0.08, rElbX = -0.22;
  let lLegX = 0, lKneeX = 0, rLegX = 0, rKneeX = 0;

  if (s === "walk") {
    const stride = Math.sin(t * 6.2);
    hipY = 0.88 + Math.abs(Math.cos(t * 6.2)) * 0.035;
    lLegX = stride * 0.52;
    rLegX = -stride * 0.52;
    lKneeX = Math.max(0, -stride) * 0.45;
    rKneeX = Math.max(0, stride) * 0.45;
    lArmX = -stride * 0.42;
    rArmX = stride * 0.42;
    lElbX = -0.35;
    rElbX = -0.35;
    torsoPitch = 0.06;
  } else if (s === "sit") {
    hipY = 0.52;
    lLegX = -1.35;
    rLegX = -1.35;
    lKneeX = 1.32;
    rKneeX = 1.32;
    lArmX = -0.45;
    rArmX = -0.45;
    lElbX = -0.75;
    rElbX = -0.75;
    headPitch = 0.08 * Math.sin(t * 1.1);
  } else if (s === "talk") {
    torsoYaw = Math.sin(t * 1.6) * 0.06;
    headPitch = Math.sin(t * 3.4) * 0.08;
    headYaw = Math.sin(t * 2.1) * 0.1;
    rArmX = -0.55 + Math.sin(t * 4.5) * 0.18;
    rArmZ = -0.22 + Math.cos(t * 3.2) * 0.08;
    rElbX = -0.85 + Math.sin(t * 4.5) * 0.2;
    lArmX = -0.25 + Math.sin(t * 2.8) * 0.1;
    lElbX = -0.65;
  } else if (s === "laugh") {
    hipY = 0.88 + Math.abs(Math.sin(t * 7)) * 0.025;
    torsoPitch = -0.09 + Math.sin(t * 7) * 0.04;
    headPitch = -0.18 + Math.sin(t * 8) * 0.08;
    rArmX = -0.65;
    rElbX = -1.1;
    lArmX = -0.45;
    lElbX = -0.9;
  } else if (s === "argue") {
    torsoPitch = 0.14;
    torsoYaw = Math.sin(t * 3.2) * 0.12;
    headPitch = -0.04 + Math.sin(t * 5) * 0.06;
    rArmX = -0.82 + Math.sin(t * 6.5) * 0.25;
    rElbX = -0.55;
    lArmX = -0.62 + Math.cos(t * 5.5) * 0.18;
    lElbX = -0.7;
  } else if (s === "dribble" || s === "train") {
    hipY = 0.80 + Math.sin(t * 6) * 0.03;
    torsoPitch = 0.24;
    lLegX = -0.38;
    rLegX = 0.22;
    lKneeX = 0.55;
    rKneeX = 0.45;
    rArmX = -0.65 + Math.sin(t * 8) * 0.28;
    rElbX = -0.7;
    lArmX = -0.48;
    lArmZ = 0.35;
    lElbX = -0.9;
  } else if (s === "shoot") {
    const cycle = (Math.sin(t * 2.6) + 1) * 0.5;
    hipY = 0.82 + cycle * 0.22;
    torsoPitch = 0.12 - cycle * 0.18;
    lLegX = -0.2 + cycle * 0.25;
    rLegX = -0.2 + cycle * 0.25;
    lKneeX = (1 - cycle) * 0.45;
    rKneeX = (1 - cycle) * 0.45;
    rArmX = -0.9 - cycle * 1.45;
    rElbX = -0.8 + cycle * 0.65;
    lArmX = -0.9 - cycle * 1.2;
    lElbX = -0.75 + cycle * 0.45;
  } else if (s === "defend") {
    hipY = 0.74;
    torsoPitch = 0.28;
    const shuffle = Math.sin(t * 5.5);
    lLegX = -0.35;
    rLegX = -0.35;
    lKneeX = 0.65;
    rKneeX = 0.65;
    lArmX = -0.75;
    lArmZ = 0.65 + shuffle * 0.15;
    rArmX = -0.75;
    rArmZ = -0.65 + shuffle * 0.15;
    lElbX = -0.5;
    rElbX = -0.5;
  } else if (s === "celebrate") {
    hipY = 0.88 + Math.abs(Math.sin(t * 5.5)) * 0.14;
    torsoPitch = -0.06;
    lArmX = -2.4 + Math.sin(t * 6) * 0.2;
    rArmX = -2.4 - Math.sin(t * 6) * 0.2;
    lArmZ = 0.35;
    rArmZ = -0.35;
    lElbX = -0.25;
    rElbX = -0.25;
  } else if (s === "dejected") {
    hipY = 0.85;
    torsoPitch = 0.18;
    headPitch = 0.28;
    headYaw = Math.sin(t * 2.2) * 0.14;
    lArmX = -0.3;
    lArmZ = 0.28;
    lElbX = -1.2;
    rArmX = -0.3;
    rArmZ = -0.28;
    rElbX = -1.2;
  } else {
    // idle natural stance
    hipY = 0.88 + Math.sin(t * 1.6) * 0.008;
    headYaw = Math.sin(t * 0.7) * 0.09;
    lArmZ = 0.09 + Math.sin(t * 1.6) * 0.02;
    rArmZ = -0.09 - Math.sin(t * 1.6) * 0.02;
  }

  rig.hips.position.y = THREE.MathUtils.lerp(rig.hips.position.y, hipY, k);
  rig.torso.rotation.x = THREE.MathUtils.lerp(rig.torso.rotation.x, torsoPitch, k);
  rig.torso.rotation.y = THREE.MathUtils.lerp(rig.torso.rotation.y, torsoYaw, k);
  rig.headGroup.rotation.x = THREE.MathUtils.lerp(rig.headGroup.rotation.x, headPitch, k);
  rig.headGroup.rotation.y = THREE.MathUtils.lerp(rig.headGroup.rotation.y, headYaw, k);

  rig.leftArm.armPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArm.armPivot.rotation.x, lArmX, k);
  rig.leftArm.armPivot.rotation.z = THREE.MathUtils.lerp(rig.leftArm.armPivot.rotation.z, lArmZ, k);
  rig.leftArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArm.elbowPivot.rotation.x, lElbX, k);

  rig.rightArm.armPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArm.armPivot.rotation.x, rArmX, k);
  rig.rightArm.armPivot.rotation.z = THREE.MathUtils.lerp(rig.rightArm.armPivot.rotation.z, rArmZ, k);
  rig.rightArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArm.elbowPivot.rotation.x, rElbX, k);

  rig.leftLeg.legPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.legPivot.rotation.x, lLegX, k);
  rig.leftLeg.kneePivot.rotation.x = THREE.MathUtils.lerp(rig.leftLeg.kneePivot.rotation.x, lKneeX, k);
  rig.rightLeg.legPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.legPivot.rotation.x, rLegX, k);
  rig.rightLeg.kneePivot.rotation.x = THREE.MathUtils.lerp(rig.rightLeg.kneePivot.rotation.x, rKneeX, k);
}
