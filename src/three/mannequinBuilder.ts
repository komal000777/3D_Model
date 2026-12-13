import * as THREE from 'three';
import type { BodyProfile, HairStyleId, PoseId } from '../types/fashion';
import { createLoftedGeometry, type LoftSlice } from './loftGeometry';

export interface BodyMetrics {
  shoulderX: number;
  hipJointX: number;
  chestRx: number;
  chestRz: number;
  waistRx: number;
  waistRz: number;
  hipRx: number;
  hipRz: number;
  bustBump: number;
  armScale: number;
  legScale: number;
}

export interface MannequinRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  leftHand: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  rightHand: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  leftAnkle: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  rightAnkle: THREE.Group;
  metrics: BodyMetrics;
  skinMaterial: THREE.MeshPhysicalMaterial;
}

export function computeBodyMetrics(body: BodyProfile): BodyMetrics {
  const isFeminineCurve = body.preset === 'feminine' || body.preset === 'curvy';
  const chestRx = 0.148 * body.chest;
  const chestRz = 0.104 * body.chest;
  const waistRx = 0.114 * body.waist;
  const waistRz = 0.084 * body.waist;
  const hipRx = 0.162 * body.hips;
  const hipRz = 0.114 * body.hips;
  const shoulderX = 0.172 * body.shoulderWidth;
  const hipJointX = Math.max(0.082, hipRx * 0.56);
  const bustBump = isFeminineCurve ? 0.022 * body.chest : 0.008 * body.chest;
  const armScale = 0.88 + (body.chest - 1) * 0.3 + (body.hips - 1) * 0.12;
  const legScale = 0.9 + (body.hips - 1) * 0.45;

  return {
    shoulderX,
    hipJointX,
    chestRx,
    chestRz,
    waistRx,
    waistRz,
    hipRx,
    hipRz,
    bustBump,
    armScale,
    legScale,
  };
}

export function getTorsoSlices(metrics: BodyMetrics, ease = 0, bustScale = 1): LoftSlice[] {
  const { chestRx, chestRz, waistRx, waistRz, hipRx, hipRz, bustBump } = metrics;
  const shRx = metrics.shoulderX * 0.92;
  const shRz = chestRz * 0.86;

  return [
    { y: -0.05, rx: hipRx * 0.88 + ease, rz: hipRz * 0.86 + ease, offsetZ: -0.005 },
    { y: 0.0, rx: hipRx + ease, rz: hipRz + ease, offsetZ: -0.012 },
    { y: 0.06, rx: hipRx * 0.95 + ease, rz: hipRz * 0.92 + ease, offsetZ: -0.006 },
    { y: 0.14, rx: waistRx + ease, rz: waistRz + ease, offsetZ: 0.004 },
    { y: 0.22, rx: (waistRx + chestRx) * 0.5 + ease, rz: (waistRz + chestRz) * 0.5 + ease, offsetZ: 0.006 },
    {
      y: 0.31,
      rx: chestRx + ease,
      rz: chestRz + ease,
      offsetZ: 0.008,
      frontBump: bustBump * bustScale,
    },
    {
      y: 0.38,
      rx: chestRx * 1.03 + ease,
      rz: chestRz * 0.96 + ease,
      offsetZ: 0.004,
      frontBump: bustBump * 0.55 * bustScale,
    },
    { y: 0.45, rx: shRx + ease, rz: shRz + ease, offsetZ: -0.002 },
    { y: 0.495, rx: 0.062 + ease * 0.5, rz: 0.058 + ease * 0.5, offsetZ: 0.0 },
  ];
}

function buildHair(style: HairStyleId, hairColor: string): THREE.Group {
  const hairGroup = new THREE.Group();
  const hairMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hairColor),
    roughness: 0.55,
    metalness: 0.08,
  });

  // Base hair cap over skull
  const capGeo = new THREE.SphereGeometry(0.106, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const cap = new THREE.Mesh(capGeo, hairMat);
  cap.scale.set(0.96, 1.06, 1.04);
  cap.position.set(0, 0.125, -0.008);
  cap.rotation.x = -0.2;
  cap.castShadow = true;
  hairGroup.add(cap);

  if (style === 'bun') {
    const bunGeo = new THREE.SphereGeometry(0.052, 22, 18);
    const bun = new THREE.Mesh(bunGeo, hairMat);
    bun.position.set(0, 0.21, -0.082);
    bun.scale.set(1.05, 0.95, 0.9);
    bun.castShadow = true;
    hairGroup.add(bun);
  } else if (style === 'long') {
    const backCascade = createLoftedGeometry(
      [
        { y: -0.18, rx: 0.128, rz: 0.056, offsetZ: -0.072 },
        { y: -0.04, rx: 0.122, rz: 0.064, offsetZ: -0.068 },
        { y: 0.08, rx: 0.112, rz: 0.074, offsetZ: -0.056 },
        { y: 0.17, rx: 0.098, rz: 0.078, offsetZ: -0.036 },
      ],
      28,
      true,
      true
    );
    const cascadeMesh = new THREE.Mesh(backCascade, hairMat);
    cascadeMesh.castShadow = true;
    hairGroup.add(cascadeMesh);

    // Side framing locks
    for (const side of [-1, 1]) {
      const lockGeo = new THREE.CapsuleGeometry(0.025, 0.21, 8, 14);
      const lock = new THREE.Mesh(lockGeo, hairMat);
      lock.position.set(side * 0.086, 0.025, 0.014);
      lock.rotation.z = side * -0.08;
      lock.castShadow = true;
      hairGroup.add(lock);
    }
  } else if (style === 'bob') {
    const bobGeo = createLoftedGeometry(
      [
        { y: 0.015, rx: 0.118, rz: 0.092, offsetZ: -0.032 },
        { y: 0.09, rx: 0.112, rz: 0.098, offsetZ: -0.025 },
        { y: 0.17, rx: 0.1, rz: 0.092, offsetZ: -0.016 },
      ],
      28,
      true,
      true
    );
    const bobMesh = new THREE.Mesh(bobGeo, hairMat);
    bobMesh.castShadow = true;
    hairGroup.add(bobMesh);
  } else if (style === 'crop') {
    for (let i = 0; i < 6; i++) {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), hairMat);
      const ang = (i / 6) * Math.PI - Math.PI * 0.5;
      tuft.position.set(Math.sin(ang) * 0.045, 0.215, 0.025 + Math.cos(ang) * 0.035);
      tuft.scale.set(1.1, 0.72, 1.25);
      hairGroup.add(tuft);
    }
  }

  return hairGroup;
}

export function buildMannequin(body: BodyProfile): MannequinRig {
  const metrics = computeBodyMetrics(body);
  const skinMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(body.skinTone),
    roughness: 0.52,
    metalness: 0.02,
    clearcoat: 0.08,
    clearcoatRoughness: 0.65,
    sheen: 0.2,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color(body.skinTone).offsetHSL(0, 0.05, 0.12),
  });

  const featureMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(body.skinTone).multiplyScalar(0.84),
    roughness: 0.55,
  });

  const root = new THREE.Group();
  root.name = 'FashionModelRoot';
  root.scale.set(
    0.96 + (body.height - 1) * 0.32,
    body.height,
    0.96 + (body.height - 1) * 0.32
  );

  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.92, 0);
  root.add(pelvis);

  const torso = new THREE.Group();
  pelvis.add(torso);

  // Sculpted Torso
  const torsoGeo = createLoftedGeometry(getTorsoSlices(metrics, 0, 1), 40, true, true);
  const torsoMesh = new THREE.Mesh(torsoGeo, skinMaterial);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torso.add(torsoMesh);

  // Neck
  const neck = new THREE.Group();
  neck.position.set(0, 0.49, 0);
  torso.add(neck);

  const neckGeo = createLoftedGeometry(
    [
      { y: -0.01, rx: 0.054, rz: 0.052 },
      { y: 0.045, rx: 0.046, rz: 0.045 },
      { y: 0.095, rx: 0.045, rz: 0.046 },
    ],
    24,
    true,
    true
  );
  const neckMesh = new THREE.Mesh(neckGeo, skinMaterial);
  neckMesh.castShadow = true;
  neck.add(neckMesh);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.085, 0.006);
  neck.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.096, 28, 24), skinMaterial);
  cranium.scale.set(0.92, 1.15, 0.98);
  cranium.position.set(0, 0.115, 0);
  cranium.castShadow = true;
  head.add(cranium);

  // Sculpted jawline & chin
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.072, 22, 18), skinMaterial);
  jaw.scale.set(0.84, 0.92, 0.92);
  jaw.position.set(0, 0.068, 0.018);
  jaw.castShadow = true;
  head.add(jaw);

  // Minimalist couture nose bridge
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.036, 10), featureMaterial);
  nose.position.set(0, 0.098, 0.094);
  nose.rotation.x = Math.PI * 0.15;
  head.add(nose);

  // Subtle brow/eye sockets & lips sculpt
  const lips = new THREE.Mesh(new THREE.SphereGeometry(0.017, 14, 10), featureMaterial);
  lips.scale.set(1.35, 0.45, 0.65);
  lips.position.set(0, 0.058, 0.084);
  head.add(lips);

  // Ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), skinMaterial);
    ear.scale.set(0.42, 1.2, 0.72);
    ear.position.set(side * 0.088, 0.1, -0.005);
    head.add(ear);
  }

  // Hair
  head.add(buildHair(body.hairStyle, body.hairColor));

  // Helper for sculpted limb segments
  function buildArm(side: 1 | -1) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * metrics.shoulderX, 0.44, 0);
    torso.add(shoulder);

    const shoulderCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.047 * metrics.armScale, 18, 16),
      skinMaterial
    );
    shoulderCap.castShadow = true;
    shoulder.add(shoulderCap);

    const upperArmGeo = createLoftedGeometry(
      [
        { y: -0.27, rx: 0.033 * metrics.armScale, rz: 0.033 * metrics.armScale },
        { y: -0.14, rx: 0.041 * metrics.armScale, rz: 0.041 * metrics.armScale },
        { y: 0.0, rx: 0.044 * metrics.armScale, rz: 0.043 * metrics.armScale },
      ],
      20,
      true,
      true
    );
    const upperArm = new THREE.Mesh(upperArmGeo, skinMaterial);
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.275, 0);
    shoulder.add(elbow);

    const elbowCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.033 * metrics.armScale, 14, 12),
      skinMaterial
    );
    elbow.add(elbowCap);

    const forearmGeo = createLoftedGeometry(
      [
        { y: -0.245, rx: 0.024 * metrics.armScale, rz: 0.022 * metrics.armScale },
        { y: -0.11, rx: 0.033 * metrics.armScale, rz: 0.031 * metrics.armScale },
        { y: 0.0, rx: 0.034 * metrics.armScale, rz: 0.033 * metrics.armScale },
      ],
      20,
      true,
      true
    );
    const forearm = new THREE.Mesh(forearmGeo, skinMaterial);
    forearm.castShadow = true;
    elbow.add(forearm);

    const hand = new THREE.Group();
    hand.position.set(0, -0.25, 0);
    elbow.add(hand);

    const palm = new THREE.Mesh(
      new THREE.SphereGeometry(0.026 * metrics.armScale, 14, 12),
      skinMaterial
    );
    palm.scale.set(0.62, 1.75, 0.95);
    palm.position.set(0, -0.042, 0.004);
    palm.castShadow = true;
    hand.add(palm);

    return { shoulder, elbow, hand };
  }

  function buildLeg(side: 1 | -1) {
    const hip = new THREE.Group();
    hip.position.set(side * metrics.hipJointX, -0.02, 0);
    pelvis.add(hip);

    const hipCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.072 * metrics.legScale, 20, 16),
      skinMaterial
    );
    hipCap.scale.set(1, 0.95, 1.02);
    hip.add(hipCap);

    const thighGeo = createLoftedGeometry(
      [
        { y: -0.41, rx: 0.052 * metrics.legScale, rz: 0.053 * metrics.legScale },
        { y: -0.22, rx: 0.068 * metrics.legScale, rz: 0.072 * metrics.legScale },
        { y: -0.04, rx: 0.078 * metrics.legScale, rz: 0.082 * metrics.legScale },
        { y: 0.01, rx: 0.075 * metrics.legScale, rz: 0.078 * metrics.legScale },
      ],
      24,
      true,
      true
    );
    const thigh = new THREE.Mesh(thighGeo, skinMaterial);
    thigh.castShadow = true;
    thigh.receiveShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.415, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.05 * metrics.legScale, 16, 14),
      skinMaterial
    );
    knee.add(kneeCap);

    const calfGeo = createLoftedGeometry(
      [
        { y: -0.405, rx: 0.034 * metrics.legScale, rz: 0.036 * metrics.legScale },
        { y: -0.24, rx: 0.046 * metrics.legScale, rz: 0.05 * metrics.legScale, offsetZ: -0.006 },
        { y: -0.12, rx: 0.054 * metrics.legScale, rz: 0.058 * metrics.legScale, offsetZ: -0.008 },
        { y: 0.0, rx: 0.049 * metrics.legScale, rz: 0.051 * metrics.legScale },
      ],
      24,
      true,
      true
    );
    const calf = new THREE.Mesh(calfGeo, skinMaterial);
    calf.castShadow = true;
    calf.receiveShadow = true;
    knee.add(calf);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.41, 0);
    knee.add(ankle);

    const ankleCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.033 * metrics.legScale, 14, 12),
      skinMaterial
    );
    ankle.add(ankleCap);

    const footGeo = createLoftedGeometry(
      [
        { y: -0.075, rx: 0.036, rz: 0.085, offsetZ: 0.038 },
        { y: -0.042, rx: 0.037, rz: 0.075, offsetZ: 0.032 },
        { y: 0.0, rx: 0.032, rz: 0.036, offsetZ: 0.0 },
      ],
      18,
      true,
      true
    );
    const foot = new THREE.Mesh(footGeo, skinMaterial);
    foot.castShadow = true;
    foot.receiveShadow = true;
    ankle.add(foot);

    return { hip, knee, ankle };
  }

  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);
  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  const rig: MannequinRig = {
    root,
    pelvis,
    torso,
    neck,
    head,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    leftHand: leftArm.hand,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    rightHand: rightArm.hand,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    leftAnkle: leftLeg.ankle,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    rightAnkle: rightLeg.ankle,
    metrics,
    skinMaterial,
  };

  applyPose(rig, body.pose, false);
  return rig;
}

export function applyPose(rig: MannequinRig, pose: PoseId, hasHeels: boolean, timeSec = 0) {
  const breathe = Math.sin(timeSec * 1.6) * 0.008;
  const heelLift = hasHeels ? 0.028 : 0;

  // Reset rotations first
  rig.pelvis.position.set(0, 0.92 + heelLift, 0);
  rig.pelvis.rotation.set(0, 0, 0);
  rig.torso.rotation.set(breathe, 0, 0);
  rig.neck.rotation.set(0, 0, 0);
  rig.head.rotation.set(-breathe * 0.6, 0, 0);

  rig.leftShoulder.rotation.set(0, 0, 0.14);
  rig.leftElbow.rotation.set(-0.1, 0, -0.06);
  rig.leftHand.rotation.set(0, 0, 0);

  rig.rightShoulder.rotation.set(0, 0, -0.14);
  rig.rightElbow.rotation.set(-0.1, 0, 0.06);
  rig.rightHand.rotation.set(0, 0, 0);

  rig.leftHip.rotation.set(0, 0, -0.025);
  rig.leftKnee.rotation.set(0.03, 0, 0);
  rig.leftAnkle.rotation.set(hasHeels ? 0.2 : 0, 0, 0);

  rig.rightHip.rotation.set(0, 0, 0.025);
  rig.rightKnee.rotation.set(0.03, 0, 0);
  rig.rightAnkle.rotation.set(hasHeels ? 0.2 : 0, 0, 0);

  if (pose === 'contrapposto') {
    rig.pelvis.rotation.set(0, 0.08, -0.055);
    rig.torso.rotation.set(breathe, -0.08, 0.065);
    rig.head.rotation.set(0.02, 0.12, -0.03);

    // Right hand slightly on hip
    rig.rightShoulder.rotation.set(0.08, 0, -0.34);
    rig.rightElbow.rotation.set(-0.72, 0, 0.48);

    // Left arm relaxed
    rig.leftShoulder.rotation.set(0.04, 0, 0.16);
    rig.leftElbow.rotation.set(-0.18, 0, -0.05);

    // Weight on left leg, right knee slightly bent forward
    rig.leftHip.rotation.set(0.02, 0, 0.05);
    rig.rightHip.rotation.set(-0.16, -0.08, 0.06);
    rig.rightKnee.rotation.set(0.24, 0, 0);
  } else if (pose === 'stride') {
    rig.pelvis.position.y = 0.905 + heelLift;
    rig.pelvis.rotation.set(0.02, 0.1, 0);
    rig.torso.rotation.set(0.04 + breathe, -0.12, 0);
    rig.head.rotation.set(-0.03, 0.05, 0);

    rig.leftHip.rotation.set(-0.28, 0, -0.02);
    rig.leftKnee.rotation.set(0.14, 0, 0);
    rig.rightHip.rotation.set(0.24, 0, 0.02);
    rig.rightKnee.rotation.set(0.22, 0, 0);

    rig.leftShoulder.rotation.set(0.22, 0, 0.15);
    rig.leftElbow.rotation.set(-0.22, 0, 0);
    rig.rightShoulder.rotation.set(-0.24, 0, -0.15);
    rig.rightElbow.rotation.set(-0.28, 0, 0);
  } else if (pose === 'power') {
    rig.pelvis.position.y = 0.905 + heelLift;
    rig.torso.rotation.set(-0.03 + breathe, 0, 0);
    rig.head.rotation.set(0.04, 0, 0);

    rig.leftHip.rotation.set(-0.04, 0.08, 0.12);
    rig.rightHip.rotation.set(-0.04, -0.08, -0.12);

    rig.leftShoulder.rotation.set(0.08, 0, 0.36);
    rig.leftElbow.rotation.set(-0.68, 0, -0.46);
    rig.rightShoulder.rotation.set(0.08, 0, -0.36);
    rig.rightElbow.rotation.set(-0.68, 0, 0.46);
  } else if (pose === 'editorial') {
    rig.pelvis.rotation.set(0, -0.14, 0.045);
    rig.torso.rotation.set(-0.04 + breathe, 0.22, -0.05);
    rig.head.rotation.set(0.03, -0.22, 0.04);

    rig.leftShoulder.rotation.set(-0.28, 0, 0.24);
    rig.leftElbow.rotation.set(-0.85, 0, 0.15);
    rig.rightShoulder.rotation.set(0.12, 0, -0.18);
    rig.rightElbow.rotation.set(-0.18, 0, 0.05);

    rig.leftHip.rotation.set(-0.18, 0.06, -0.04);
    rig.leftKnee.rotation.set(0.22, 0, 0);
    rig.rightHip.rotation.set(0.08, 0, 0.03);
  }
}
