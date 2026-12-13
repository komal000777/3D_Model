import * as THREE from 'three';
import type {
  BottomStyle,
  DressStyle,
  OuterStyle,
  TopStyle,
  WardrobeConfig,
} from '../types/fashion';
import { createGarmentMaterial } from './fabricGenerator';
import { createLoftedGeometry, type LoftSlice } from './loftGeometry';
import { getTorsoSlices, type MannequinRig } from './mannequinBuilder';

function sliceTorsoRange(
  slices: LoftSlice[],
  minY: number,
  maxY: number,
  extraEase = 0
): LoftSlice[] {
  const filtered = slices.filter((s) => s.y >= minY - 0.005 && s.y <= maxY + 0.005);
  const result = filtered.map((s) => ({
    ...s,
    rx: s.rx + extraEase,
    rz: s.rz + extraEase,
  }));

  if (result.length === 0 || result[0].y > minY + 0.005) {
    const base = slices.find((s) => s.y >= minY) ?? slices[0];
    result.unshift({ ...base, y: minY, rx: base.rx + extraEase, rz: base.rz + extraEase });
  }
  if (result[result.length - 1].y < maxY - 0.005) {
    const top = [...slices].reverse().find((s) => s.y <= maxY) ?? slices[slices.length - 1];
    result.push({ ...top, y: maxY, rx: top.rx + extraEase, rz: top.rz + extraEase });
  }
  return result;
}

function addSleevePair(
  rig: MannequinRig,
  mat: THREE.Material,
  ease: number,
  lengthMode: 'short' | 'long',
  cuffColor?: THREE.Material
) {
  const armS = rig.metrics.armScale;
  for (const shoulder of [rig.leftShoulder, rig.rightShoulder]) {
    const upperRTop = 0.046 * armS + ease;
    const upperRMid = 0.043 * armS + ease;
    const upperRBot = 0.036 * armS + ease;
    const endY = lengthMode === 'short' ? -0.15 : -0.275;

    const upperGeo = createLoftedGeometry(
      [
        { y: endY, rx: lengthMode === 'short' ? upperRMid + 0.004 : upperRBot, rz: lengthMode === 'short' ? upperRMid + 0.004 : upperRBot },
        { y: -0.12, rx: upperRMid, rz: upperRMid },
        { y: 0.015, rx: upperRTop, rz: upperRTop },
      ],
      20,
      false,
      true
    );
    const upperMesh = new THREE.Mesh(upperGeo, mat);
    upperMesh.castShadow = true;
    upperMesh.receiveShadow = true;
    shoulder.add(upperMesh);

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(upperRTop * 0.98, 16, 12),
      mat
    );
    cap.castShadow = true;
    shoulder.add(cap);
  }

  if (lengthMode === 'long') {
    for (const elbow of [rig.leftElbow, rig.rightElbow]) {
      const foreGeo = createLoftedGeometry(
        [
          { y: -0.23, rx: 0.028 * armS + ease, rz: 0.027 * armS + ease },
          { y: -0.11, rx: 0.035 * armS + ease, rz: 0.034 * armS + ease },
          { y: 0.008, rx: 0.036 * armS + ease, rz: 0.035 * armS + ease },
        ],
        20,
        false,
        false
      );
      const foreMesh = new THREE.Mesh(foreGeo, mat);
      foreMesh.castShadow = true;
      foreMesh.receiveShadow = true;
      elbow.add(foreMesh);

      if (cuffColor) {
        const cuffGeo = createLoftedGeometry(
          [
            { y: -0.245, rx: 0.027 * armS + ease * 0.8, rz: 0.026 * armS + ease * 0.8 },
            { y: -0.215, rx: 0.029 * armS + ease, rz: 0.028 * armS + ease },
          ],
          18
        );
        const cuff = new THREE.Mesh(cuffGeo, cuffColor);
        cuff.castShadow = true;
        elbow.add(cuff);
      }
    }
  }
}

function buildTop(rig: MannequinRig, style: TopStyle, mat: THREE.Material) {
  if (style === 'none') return;
  const m = rig.metrics;
  const baseEase = style === 'hoodie' ? 0.022 : 0.011;
  const slices = getTorsoSlices(m, baseEase, style === 'corset' ? 1.15 : 1.0);

  if (style === 'tshirt') {
    const torsoGeo = createLoftedGeometry(sliceTorsoRange(slices, 0.07, 0.48), 36);
    const mesh = new THREE.Mesh(torsoGeo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    rig.torso.add(mesh);

    // Crew collar rib
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.011, 10, 28),
      mat
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.485, 0.005);
    rig.torso.add(collar);

    addSleevePair(rig, mat, 0.011, 'short');
  } else if (style === 'tank') {
    const torsoGeo = createLoftedGeometry(sliceTorsoRange(slices, 0.09, 0.43), 36);
    const mesh = new THREE.Mesh(torsoGeo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    rig.torso.add(mesh);

    // Shoulder straps
    for (const side of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.08, 0.075), mat);
      strap.position.set(side * (m.chestRx * 0.65), 0.455, 0);
      strap.rotation.z = side * -0.15;
      strap.castShadow = true;
      rig.torso.add(strap);
    }
  } else if (style === 'corset') {
    const corsetSlices = sliceTorsoRange(slices, 0.1, 0.36).map((s) => {
      if (s.y < 0.2) {
        return { ...s, rx: s.rx * 0.96, rz: s.rz * 0.96 };
      }
      return s;
    });
    const torsoGeo = createLoftedGeometry(corsetSlices, 38, false, true);
    const mesh = new THREE.Mesh(torsoGeo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    rig.torso.add(mesh);

    // Sculpted boning ribs
    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
      roughness: 0.4,
    });
    for (const ang of [-0.45, -0.18, 0.18, 0.45]) {
      const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.23, 8), boneMat);
      bone.position.set(
        Math.sin(ang) * (m.waistRx + 0.014),
        0.22,
        Math.cos(ang) * (m.waistRz + 0.015)
      );
      rig.torso.add(bone);
    }
  } else if (style === 'turtleneck') {
    const torsoGeo = createLoftedGeometry(sliceTorsoRange(slices, 0.05, 0.49), 36);
    const mesh = new THREE.Mesh(torsoGeo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    rig.torso.add(mesh);

    // High ribbed neck
    const neckGeo = createLoftedGeometry(
      [
        { y: -0.01, rx: 0.062, rz: 0.06 },
        { y: 0.075, rx: 0.054, rz: 0.053 },
      ],
      24
    );
    const neckMesh = new THREE.Mesh(neckGeo, mat);
    neckMesh.castShadow = true;
    rig.neck.add(neckMesh);

    addSleevePair(rig, mat, 0.009, 'long');
  } else if (style === 'hoodie') {
    const hoodieSlices = sliceTorsoRange(slices, 0.05, 0.485);
    const torsoGeo = createLoftedGeometry(hoodieSlices, 36);
    const mesh = new THREE.Mesh(torsoGeo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    rig.torso.add(mesh);

    // Ribbed hem
    const hemGeo = createLoftedGeometry(
      [
        { y: 0.035, rx: hoodieSlices[0].rx * 0.96, rz: hoodieSlices[0].rz * 0.96 },
        { y: 0.06, rx: hoodieSlices[0].rx, rz: hoodieSlices[0].rz },
      ],
      32
    );
    const hem = new THREE.Mesh(hemGeo, mat);
    rig.torso.add(hem);

    // Kangaroo pocket
    const pocket = new THREE.Mesh(
      new THREE.BoxGeometry(m.waistRx * 1.35, 0.11, 0.035),
      mat
    );
    pocket.position.set(0, 0.125, m.waistRz + 0.026);
    pocket.castShadow = true;
    rig.torso.add(pocket);

    // Draped hood behind neck
    const hood = new THREE.Mesh(
      new THREE.TorusGeometry(0.088, 0.038, 14, 24, Math.PI * 1.45),
      mat
    );
    hood.position.set(0, 0.485, -0.025);
    hood.rotation.set(Math.PI * 0.65, 0, -Math.PI * 0.22);
    hood.castShadow = true;
    rig.torso.add(hood);

    // Drawstrings
    const stringMat = new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.6 });
    for (const side of [-1, 1]) {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.12, 8), stringMat);
      cord.position.set(side * 0.024, 0.39, m.chestRz + 0.032);
      rig.torso.add(cord);
    }

    addSleevePair(rig, mat, 0.022, 'long', mat);
  }
}

function buildOuter(rig: MannequinRig, style: OuterStyle, mat: THREE.Material) {
  if (style === 'none') return;
  const m = rig.metrics;
  const ease = style === 'trench' ? 0.03 : 0.024;
  const slices = getTorsoSlices(m, ease, 0.7);

  const minY = style === 'trench' ? -0.35 : style === 'croppedJacket' ? 0.14 : -0.04;
  const jacketSlices: LoftSlice[] = [];

  if (style === 'trench') {
    jacketSlices.push(
      { y: -0.35, rx: m.hipRx + 0.11, rz: m.hipRz + 0.095, offsetZ: -0.008 },
      { y: -0.18, rx: m.hipRx + 0.075, rz: m.hipRz + 0.065, offsetZ: -0.01 },
      ...sliceTorsoRange(slices, -0.03, 0.485)
    );
  } else {
    jacketSlices.push(...sliceTorsoRange(slices, minY, 0.485));
  }

  // Build open-front coat/blazer using partial theta arc (leaving center front gap!)
  const ringCount = jacketSlices.length;
  const radialSegs = 34;
  const gapAngle = 0.36; // front opening around theta = PI/2
  const startTheta = Math.PI * 0.5 + gapAngle * 0.5;
  const endTheta = Math.PI * 2.5 - gapAngle * 0.5;
  const cols = radialSegs + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const yMin = jacketSlices[0].y;
  const yMax = jacketSlices[ringCount - 1].y;

  for (let r = 0; r < ringCount; r++) {
    const s = jacketSlices[r];
    const v = 1 - (s.y - yMin) / Math.max(0.001, yMax - yMin);
    for (let c = 0; c <= radialSegs; c++) {
      const u = c / radialSegs;
      const theta = startTheta + u * (endTheta - startTheta);
      const x = (s.offsetX ?? 0) + Math.cos(theta) * s.rx;
      const z = (s.offsetZ ?? 0) + Math.sin(theta) * s.rz;
      positions.push(x, s.y, z);
      uvs.push(u, v);
    }
  }

  for (let r = 0; r < ringCount - 1; r++) {
    for (let c = 0; c < radialSegs; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, b, d, b, e, d);
    }
  }

  const jacketGeo = new THREE.BufferGeometry();
  jacketGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  jacketGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  jacketGeo.setIndex(indices);
  jacketGeo.computeVertexNormals();

  const jacketMesh = new THREE.Mesh(jacketGeo, mat);
  jacketMesh.castShadow = true;
  jacketMesh.receiveShadow = true;
  rig.torso.add(jacketMesh);

  // Tailored Lapels + Shoulder Pads
  for (const side of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.24, 0.014), mat);
    lapel.position.set(side * 0.048, 0.35, m.chestRz + ease + 0.006);
    lapel.rotation.set(-0.08, side * 0.22, side * 0.24);
    lapel.castShadow = true;
    rig.torso.add(lapel);

    // Structured shoulder pad
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.018, 0.09), mat);
    pad.position.set(side * (m.shoulderX * 0.85), 0.468, 0);
    pad.rotation.z = side * -0.14;
    rig.torso.add(pad);
  }

  // Metallic buttons on blazer/trench
  const btnMat = new THREE.MeshStandardMaterial({
    color: '#d4af37',
    metalness: 0.85,
    roughness: 0.22,
  });
  const btnRows = style === 'trench' ? [0.22, 0.1, -0.02] : [0.18, 0.08];
  for (const by of btnRows) {
    for (const side of [-1, 1]) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 14), btnMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(side * 0.036, by, m.waistRz + ease + 0.01);
      rig.torso.add(btn);
    }
  }

  addSleevePair(rig, mat, ease, 'long', mat);
}

function buildBottom(rig: MannequinRig, style: BottomStyle, mat: THREE.Material) {
  if (style === 'none') return;
  const m = rig.metrics;

  // Waistband / pelvis wrap on pelvis
  const waistMinY = -0.04;
  const waistSlices = [
    { y: waistMinY, rx: m.hipRx + 0.018, rz: m.hipRz + 0.018, offsetZ: -0.01 },
    { y: 0.04, rx: m.hipRx + 0.014, rz: m.hipRz + 0.014, offsetZ: -0.008 },
    { y: 0.14, rx: m.waistRx + 0.013, rz: m.waistRz + 0.013, offsetZ: 0.004 },
  ];

  if (style === 'midiSkirt' || style === 'pleatedMini') {
    const isMini = style === 'pleatedMini';
    const hemY = isMini ? -0.34 : -0.68;
    const midY = isMini ? -0.16 : -0.32;
    const hemFlare = isMini ? 0.12 : 0.19;
    const pleatAmp = isMini ? 0.016 : 0.011;
    const pleatCount = isMini ? 22 : 14;

    const skirtGeo = createLoftedGeometry(
      [
        {
          y: hemY,
          rx: m.hipRx + hemFlare,
          rz: m.hipRz + hemFlare * 0.92,
          offsetZ: -0.01,
          pleatAmp,
          pleatCount,
        },
        {
          y: midY,
          rx: m.hipRx + hemFlare * 0.48,
          rz: m.hipRz + hemFlare * 0.45,
          offsetZ: -0.01,
          pleatAmp: pleatAmp * 0.6,
          pleatCount,
        },
        { y: 0.01, rx: m.hipRx + 0.022, rz: m.hipRz + 0.022, offsetZ: -0.01 },
        { y: 0.14, rx: m.waistRx + 0.014, rz: m.waistRz + 0.014, offsetZ: 0.004 },
      ],
      56
    );
    const skirt = new THREE.Mesh(skirtGeo, mat);
    skirt.castShadow = true;
    skirt.receiveShadow = true;
    rig.pelvis.add(skirt);
    return;
  }

  // Pelvis brief for pants/shorts
  const pelvisGeo = createLoftedGeometry(waistSlices, 34, true, false);
  const pelvisMesh = new THREE.Mesh(pelvisGeo, mat);
  pelvisMesh.castShadow = true;
  pelvisMesh.receiveShadow = true;
  rig.pelvis.add(pelvisMesh);

  const legS = m.legScale;
  const isWide = style === 'wideLeg';
  const isShorts = style === 'shorts';

  for (const [hip, knee] of [
    [rig.leftHip, rig.leftKnee],
    [rig.rightHip, rig.rightKnee],
  ] as const) {
    const thighEndY = isShorts ? -0.2 : -0.415;
    const thighGeo = createLoftedGeometry(
      [
        {
          y: thighEndY,
          rx: (isWide ? 0.095 : 0.062) * legS + 0.01,
          rz: (isWide ? 0.095 : 0.063) * legS + 0.01,
        },
        {
          y: -0.18,
          rx: (isWide ? 0.094 : 0.075) * legS + 0.01,
          rz: (isWide ? 0.094 : 0.078) * legS + 0.01,
        },
        { y: 0.02, rx: 0.084 * legS + 0.01, rz: 0.086 * legS + 0.01 },
      ],
      24
    );
    const thighMesh = new THREE.Mesh(thighGeo, mat);
    thighMesh.castShadow = true;
    thighMesh.receiveShadow = true;
    hip.add(thighMesh);

    if (!isShorts) {
      const calfGeo = createLoftedGeometry(
        [
          {
            y: -0.395,
            rx: (isWide ? 0.102 : 0.048) * legS + 0.01,
            rz: (isWide ? 0.102 : 0.05) * legS + 0.01,
          },
          {
            y: -0.18,
            rx: (isWide ? 0.098 : 0.06) * legS + 0.01,
            rz: (isWide ? 0.098 : 0.062) * legS + 0.01,
            offsetZ: -0.005,
          },
          {
            y: 0.01,
            rx: (isWide ? 0.095 : 0.061) * legS + 0.01,
            rz: (isWide ? 0.095 : 0.062) * legS + 0.01,
          },
        ],
        24
      );
      const calfMesh = new THREE.Mesh(calfGeo, mat);
      calfMesh.castShadow = true;
      calfMesh.receiveShadow = true;
      knee.add(calfMesh);
    }
  }
}

function buildDress(rig: MannequinRig, style: DressStyle, mat: THREE.Material) {
  if (style === 'none') return;
  const m = rig.metrics;

  if (style === 'jumpsuit') {
    const torsoSlices = sliceTorsoRange(getTorsoSlices(m, 0.012, 1.05), 0.0, 0.43);
    const topGeo = createLoftedGeometry(torsoSlices, 36);
    const topMesh = new THREE.Mesh(topGeo, mat);
    topMesh.castShadow = true;
    topMesh.receiveShadow = true;
    rig.torso.add(topMesh);

    for (const side of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.075, 0.07), mat);
      strap.position.set(side * (m.chestRx * 0.64), 0.455, 0);
      rig.torso.add(strap);
    }
    buildBottom(rig, 'wideLeg', mat);
    return;
  }

  // Bodice for evening gown & slip dress
  const bodiceSlices = sliceTorsoRange(getTorsoSlices(m, 0.013, 1.1), 0.02, 0.38);
  const bodiceGeo = createLoftedGeometry(bodiceSlices, 40, false, true);
  const bodiceMesh = new THREE.Mesh(bodiceGeo, mat);
  bodiceMesh.castShadow = true;
  bodiceMesh.receiveShadow = true;
  rig.torso.add(bodiceMesh);

  if (style === 'slipDress') {
    for (const side of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.11, 8), mat);
      strap.position.set(side * (m.chestRx * 0.6), 0.425, 0.005);
      rig.torso.add(strap);
    }

    const skirtGeo = createLoftedGeometry(
      [
        { y: -0.42, rx: m.hipRx + 0.08, rz: m.hipRz + 0.075, offsetZ: -0.008, pleatAmp: 0.007, pleatCount: 10 },
        { y: -0.18, rx: m.hipRx + 0.04, rz: m.hipRz + 0.038, offsetZ: -0.01 },
        { y: 0.03, rx: m.hipRx + 0.018, rz: m.hipRz + 0.018, offsetZ: -0.01 },
      ],
      44
    );
    const skirt = new THREE.Mesh(skirtGeo, mat);
    skirt.castShadow = true;
    skirt.receiveShadow = true;
    rig.pelvis.add(skirt);
  } else if (style === 'eveningGown') {
    // Sweeping floor-length flared gown
    const gownGeo = createLoftedGeometry(
      [
        {
          y: -0.89,
          rx: m.hipRx + 0.28,
          rz: m.hipRz + 0.26,
          offsetZ: -0.035,
          pleatAmp: 0.022,
          pleatCount: 14,
        },
        {
          y: -0.52,
          rx: m.hipRx + 0.17,
          rz: m.hipRz + 0.15,
          offsetZ: -0.02,
          pleatAmp: 0.014,
          pleatCount: 14,
        },
        {
          y: -0.2,
          rx: m.hipRx + 0.08,
          rz: m.hipRz + 0.07,
          offsetZ: -0.012,
          pleatAmp: 0.006,
          pleatCount: 14,
        },
        { y: 0.03, rx: m.hipRx + 0.02, rz: m.hipRz + 0.02, offsetZ: -0.01 },
      ],
      56
    );
    const gown = new THREE.Mesh(gownGeo, mat);
    gown.castShadow = true;
    gown.receiveShadow = true;
    rig.pelvis.add(gown);
  }
}

function buildShoes(rig: MannequinRig, wardrobe: WardrobeConfig) {
  const style = wardrobe.shoes;
  if (style === 'none') return;

  const mat = createGarmentMaterial(wardrobe.materials.shoes);
  const soleMat = new THREE.MeshStandardMaterial({
    color: style === 'sneakers' ? '#f4f4f5' : '#18181b',
    roughness: 0.65,
  });

  for (const ankle of [rig.leftAnkle, rig.rightAnkle]) {
    if (style === 'sneakers') {
      const upper = new THREE.Mesh(
        createLoftedGeometry(
          [
            { y: -0.068, rx: 0.044, rz: 0.105, offsetZ: 0.044 },
            { y: -0.035, rx: 0.043, rz: 0.085, offsetZ: 0.032 },
            { y: 0.015, rx: 0.041, rz: 0.046, offsetZ: 0.002 },
          ],
          20,
          true,
          true
        ),
        mat
      );
      upper.castShadow = true;
      ankle.add(upper);

      const sole = new THREE.Mesh(
        createLoftedGeometry(
          [
            { y: -0.082, rx: 0.047, rz: 0.112, offsetZ: 0.045 },
            { y: -0.064, rx: 0.046, rz: 0.108, offsetZ: 0.044 },
          ],
          20,
          true,
          true
        ),
        soleMat
      );
      sole.castShadow = true;
      ankle.add(sole);
    } else if (style === 'heels') {
      const pump = new THREE.Mesh(
        createLoftedGeometry(
          [
            { y: -0.082, rx: 0.036, rz: 0.095, offsetZ: 0.045 },
            { y: -0.045, rx: 0.038, rz: 0.072, offsetZ: 0.028 },
            { y: -0.01, rx: 0.036, rz: 0.04, offsetZ: 0.0 },
          ],
          20,
          true,
          true
        ),
        mat
      );
      pump.castShadow = true;
      ankle.add(pump);

      // Stiletto heel post
      const stiletto = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.004, 0.085, 12), mat);
      stiletto.position.set(0, -0.072, -0.032);
      stiletto.rotation.x = -0.2;
      stiletto.castShadow = true;
      ankle.add(stiletto);
    } else if (style === 'boots') {
      const boot = new THREE.Mesh(
        createLoftedGeometry(
          [
            { y: -0.075, rx: 0.045, rz: 0.104, offsetZ: 0.042 },
            { y: -0.03, rx: 0.044, rz: 0.075, offsetZ: 0.022 },
            { y: 0.03, rx: 0.044, rz: 0.048, offsetZ: 0.0 },
            { y: 0.16, rx: 0.052, rz: 0.054, offsetZ: -0.003 },
          ],
          22,
          true,
          false
        ),
        mat
      );
      boot.castShadow = true;
      ankle.add(boot);

      const lugSole = new THREE.Mesh(
        createLoftedGeometry(
          [
            { y: -0.086, rx: 0.048, rz: 0.11, offsetZ: 0.043 },
            { y: -0.072, rx: 0.047, rz: 0.107, offsetZ: 0.042 },
          ],
          20,
          true,
          true
        ),
        soleMat
      );
      ankle.add(lugSole);
    }
  }
}

function buildAccessories(rig: MannequinRig, wardrobe: WardrobeConfig) {
  const { accessories, materials } = wardrobe;
  const m = rig.metrics;

  if (accessories.belt) {
    const beltMat = createGarmentMaterial(materials.belt);
    const beltGeo = createLoftedGeometry(
      [
        { y: 0.125, rx: m.waistRx + 0.024, rz: m.waistRz + 0.024, offsetZ: 0.004 },
        { y: 0.162, rx: m.waistRx + 0.024, rz: m.waistRz + 0.024, offsetZ: 0.004 },
      ],
      36
    );
    const beltMesh = new THREE.Mesh(beltGeo, beltMat);
    beltMesh.castShadow = true;
    rig.torso.add(beltMesh);

    const buckleMat = new THREE.MeshStandardMaterial({
      color: '#d8b467',
      metalness: 0.9,
      roughness: 0.18,
    });
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.044, 0.012), buckleMat);
    buckle.position.set(0, 0.143, m.waistRz + 0.03);
    rig.torso.add(buckle);
  }

  if (accessories.necklace) {
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#e5c16c',
      metalness: 0.92,
      roughness: 0.16,
    });
    const choker = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0055, 12, 32), goldMat);
    choker.rotation.x = Math.PI * 0.45;
    choker.position.set(0, 0.02, 0.004);
    rig.neck.add(choker);

    const pendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.014, 0), goldMat);
    pendant.position.set(0, 0.005, 0.06);
    rig.neck.add(pendant);
  }

  if (accessories.sunglasses) {
    const frameMat = new THREE.MeshStandardMaterial({
      color: '#111113',
      roughness: 0.2,
      metalness: 0.65,
    });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: '#09090b',
      roughness: 0.08,
      metalness: 0.25,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
    });

    const glasses = new THREE.Group();
    glasses.position.set(0, 0.118, 0.092);

    for (const side of [-1, 1]) {
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.02, 0.006), lensMat);
      lens.position.set(side * 0.024, 0, 0);
      lens.rotation.y = side * -0.14;
      glasses.add(lens);

      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.095), frameMat);
      temple.position.set(side * 0.044, 0.004, -0.048);
      glasses.add(temple);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.005, 0.006), frameMat);
    bridge.position.set(0, 0.005, 0.001);
    glasses.add(bridge);

    rig.head.add(glasses);
  }

  if (accessories.handbag) {
    const bagMat = createGarmentMaterial(materials.belt);
    const hwMat = new THREE.MeshStandardMaterial({
      color: '#d8b467',
      metalness: 0.9,
      roughness: 0.2,
    });
    const bagGroup = new THREE.Group();
    bagGroup.position.set(0.04, -0.14, 0.015);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.16, 0.2), bagMat);
    body.castShadow = true;
    bagGroup.add(body);

    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.052, 0.007, 10, 22, Math.PI),
      bagMat
    );
    handle.rotation.y = Math.PI / 2;
    handle.position.set(0, 0.08, 0);
    bagGroup.add(handle);

    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.022, 0.028), hwMat);
    clasp.position.set(0, 0.03, 0);
    bagGroup.add(clasp);

    rig.leftHand.add(bagGroup);
  }

  if (accessories.hat !== 'none') {
    const hatMat = createGarmentMaterial(materials.hat);
    if (accessories.hat === 'beret') {
      const beret = new THREE.Mesh(new THREE.SphereGeometry(0.118, 24, 16), hatMat);
      beret.scale.set(1.12, 0.36, 1.12);
      beret.position.set(0.022, 0.215, -0.012);
      beret.rotation.set(-0.15, 0, -0.22);
      beret.castShadow = true;
      rig.head.add(beret);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.022, 8), hatMat);
      stem.position.set(0.03, 0.255, -0.012);
      rig.head.add(stem);
    } else if (accessories.hat === 'fedora') {
      const hatGroup = new THREE.Group();
      hatGroup.position.set(0, 0.205, 0);
      hatGroup.rotation.x = -0.08;

      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.008, 32), hatMat);
      brim.castShadow = true;
      hatGroup.add(brim);

      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.1, 0.095, 28), hatMat);
      crown.position.y = 0.05;
      crown.castShadow = true;
      hatGroup.add(crown);

      const ribbonMat = new THREE.MeshStandardMaterial({ color: '#c8a96e', roughness: 0.4 });
      const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.016, 28), ribbonMat);
      ribbon.position.y = 0.014;
      hatGroup.add(ribbon);

      rig.head.add(hatGroup);
    }
  }
}

export function applyWardrobeToRig(rig: MannequinRig, wardrobe: WardrobeConfig) {
  if (wardrobe.dress !== 'none') {
    const dressMat = createGarmentMaterial(wardrobe.materials.dress);
    buildDress(rig, wardrobe.dress, dressMat);
  } else {
    if (wardrobe.top !== 'none') {
      const topMat = createGarmentMaterial(wardrobe.materials.top);
      buildTop(rig, wardrobe.top, topMat);
    }
    if (wardrobe.bottom !== 'none') {
      const bottomMat = createGarmentMaterial(wardrobe.materials.bottom);
      buildBottom(rig, wardrobe.bottom, bottomMat);
    }
  }

  if (wardrobe.outer !== 'none') {
    const outerMat = createGarmentMaterial(wardrobe.materials.outer);
    buildOuter(rig, wardrobe.outer, outerMat);
  }

  buildShoes(rig, wardrobe);
  buildAccessories(rig, wardrobe);
}
