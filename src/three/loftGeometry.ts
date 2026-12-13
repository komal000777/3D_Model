import * as THREE from 'three';

export interface LoftSlice {
  y: number;
  rx: number;
  rz: number;
  offsetX?: number;
  offsetZ?: number;
  /** Optional front chest/bust sculpting bump (positive pushes +Z front out) */
  frontBump?: number;
  /** Optional radial wave amplitude for pleated/draped skirts */
  pleatAmp?: number;
  pleatCount?: number;
}

/**
 * Builds a smooth closed or open lofted BufferGeometry from elliptical cross-sections.
 * Angle theta=0 is +X, theta=PI/2 is +Z (front), theta=PI is -X, theta=3PI/2 is -Z (back).
 */
export function createLoftedGeometry(
  slices: LoftSlice[],
  radialSegments = 40,
  capBottom = false,
  capTop = false
): THREE.BufferGeometry {
  const ringCount = slices.length;
  const cols = radialSegments + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const minY = slices[0].y;
  const maxY = slices[ringCount - 1].y;
  const spanY = Math.max(0.0001, maxY - minY);

  for (let r = 0; r < ringCount; r++) {
    const s = slices[r];
    const v = 1 - (s.y - minY) / spanY;
    const ox = s.offsetX ?? 0;
    const oz = s.offsetZ ?? 0;
    const frontBump = s.frontBump ?? 0;
    const pleatAmp = s.pleatAmp ?? 0;
    const pleatCount = s.pleatCount ?? 18;

    for (let c = 0; c <= radialSegments; c++) {
      const u = c / radialSegments;
      const theta = u * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      let rx = s.rx;
      let rz = s.rz;

      if (pleatAmp !== 0) {
        const pleat = Math.sin(theta * pleatCount) * pleatAmp;
        rx += pleat;
        rz += pleat;
      }

      let x = ox + cosT * rx;
      let z = oz + sinT * rz;

      // Subtle anatomical bust / pec shaping on front hemisphere (sinT > 0)
      if (frontBump > 0 && sinT > 0.15) {
        const dualPeak = Math.pow(Math.sin(theta), 1.4) * (0.65 + 0.35 * Math.cos(theta * 2));
        z += frontBump * Math.max(0, dualPeak);
      }

      positions.push(x, s.y, z);
      uvs.push(u, v);
    }
  }

  for (let r = 0; r < ringCount - 1; r++) {
    for (let c = 0; c < radialSegments; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;

      indices.push(a, b, d);
      indices.push(b, e, d);
    }
  }

  if (capBottom) {
    const first = slices[0];
    const centerIndex = positions.length / 3;
    positions.push(first.offsetX ?? 0, first.y, first.offsetZ ?? 0);
    uvs.push(0.5, 1);
    for (let c = 0; c < radialSegments; c++) {
      indices.push(centerIndex, c + 1, c);
    }
  }

  if (capTop) {
    const last = slices[ringCount - 1];
    const centerIndex = positions.length / 3;
    positions.push(last.offsetX ?? 0, last.y, last.offsetZ ?? 0);
    uvs.push(0.5, 0);
    const base = (ringCount - 1) * cols;
    for (let c = 0; c < radialSegments; c++) {
      indices.push(centerIndex, base + c, base + c + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
