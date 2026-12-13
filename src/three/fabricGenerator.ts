import * as THREE from 'three';
import { FABRIC_OPTIONS } from '../data/presets';
import type { FabricType, GarmentMaterialConfig, PatternType } from '../types/fashion';

interface CachedTextures {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const textureCache = new Map<string, CachedTextures>();
const MAX_CACHE = 40;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function drawPattern(
  ctx: CanvasRenderingContext2D,
  size: number,
  color: string,
  accent: string,
  pattern: PatternType,
  scale: number
) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);

  if (pattern === 'solid') return;

  const rep = Math.max(2, Math.round(6 * scale));
  const step = size / rep;

  if (pattern === 'pinstripe') {
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.85;
    const stripeW = Math.max(2, step * 0.08);
    for (let x = 0; x < size; x += step) {
      ctx.fillRect(x, 0, stripeW, size);
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'breton') {
    ctx.fillStyle = accent;
    const bandH = step * 0.42;
    for (let y = 0; y < size; y += step) {
      ctx.fillRect(0, y, size, bandH);
    }
  } else if (pattern === 'plaid') {
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.42;
    const band = step * 0.35;
    for (let i = 0; i < size; i += step) {
      ctx.fillRect(i, 0, band, size);
      ctx.fillRect(0, i, size, band);
    }
    ctx.globalAlpha = 0.7;
    const thin = Math.max(2, step * 0.07);
    for (let i = step * 0.65; i < size; i += step) {
      ctx.fillRect(i, 0, thin, size);
      ctx.fillRect(0, i, size, thin);
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'polka') {
    ctx.fillStyle = accent;
    const r = Math.max(4, step * 0.2);
    for (let row = 0; row <= rep; row++) {
      for (let col = 0; col <= rep; col++) {
        const offsetX = row % 2 === 0 ? 0 : step * 0.5;
        ctx.beginPath();
        ctx.arc((col * step + offsetX) % (size + step), row * step, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'floral') {
    const petalCount = 5;
    const fStep = size / Math.max(2, Math.round(3.5 * scale));
    for (let row = 0; row <= rep; row++) {
      for (let col = 0; col <= rep; col++) {
        const cx = col * fStep + (row % 2 === 0 ? fStep * 0.25 : fStep * 0.75);
        const cy = row * fStep + fStep * 0.4;
        const petalR = fStep * 0.16;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.88;
        for (let p = 0; p < petalCount; p++) {
          const ang = (p / petalCount) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(
            Math.cos(ang) * petalR * 0.9,
            Math.sin(ang) * petalR * 0.9,
            petalR * 0.75,
            petalR * 0.45,
            ang,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.fillStyle = '#f8e6b0';
        ctx.beginPath();
        ctx.arc(0, 0, petalR * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  } else if (pattern === 'colorblock') {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.42);
    ctx.lineTo(size, size * 0.26);
    ctx.lineTo(size, size);
    ctx.lineTo(0, size);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.16;
    ctx.fillRect(0, size * 0.34, size, 10);
    ctx.globalAlpha = 1;
  } else if (pattern === 'ombre') {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, color);
    grad.addColorStop(0.55, color);
    grad.addColorStop(1, accent);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
}

function drawFabricWeave(
  colorCtx: CanvasRenderingContext2D,
  bumpCtx: CanvasRenderingContext2D,
  size: number,
  fabric: FabricType
) {
  // Neutral mid-gray bump base
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, size, size);

  if (fabric === 'cotton' || fabric === 'organza') {
    const step = fabric === 'organza' ? 6 : 4;
    bumpCtx.strokeStyle = 'rgba(255,255,255,0.22)';
    bumpCtx.lineWidth = 1;
    colorCtx.strokeStyle = 'rgba(255,255,255,0.04)';
    colorCtx.lineWidth = 1;
    for (let i = 0; i < size; i += step) {
      bumpCtx.beginPath();
      bumpCtx.moveTo(i, 0);
      bumpCtx.lineTo(i, size);
      bumpCtx.moveTo(0, i);
      bumpCtx.lineTo(size, i);
      bumpCtx.stroke();
    }
  } else if (fabric === 'denim') {
    bumpCtx.strokeStyle = 'rgba(255,255,255,0.34)';
    bumpCtx.lineWidth = 2;
    colorCtx.strokeStyle = 'rgba(255,255,255,0.07)';
    colorCtx.lineWidth = 1.5;
    for (let i = -size; i < size * 2; i += 6) {
      bumpCtx.beginPath();
      bumpCtx.moveTo(i, 0);
      bumpCtx.lineTo(i + size, size);
      bumpCtx.stroke();

      colorCtx.beginPath();
      colorCtx.moveTo(i, 0);
      colorCtx.lineTo(i + size, size);
      colorCtx.stroke();
    }
  } else if (fabric === 'tweed') {
    for (let y = 0; y < size; y += 8) {
      for (let x = 0; x < size; x += 8) {
        const bright = ((x + y) / 8) % 2 === 0;
        bumpCtx.fillStyle = bright ? '#b4b4b4' : '#505050';
        bumpCtx.fillRect(x, y, 6, 3);
        bumpCtx.fillRect(x + 3, y + 3, 3, 5);

        colorCtx.fillStyle = bright ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.09)';
        colorCtx.fillRect(x, y, 5, 3);
      }
    }
  } else if (fabric === 'velvet') {
    for (let i = 0; i < 3200; i++) {
      const x = (i * 73) % size;
      const y = (i * 137) % size;
      const v = (i * 29) % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      bumpCtx.fillStyle = v;
      bumpCtx.fillRect(x, y, 4, 4);
      colorCtx.fillStyle = v;
      colorCtx.fillRect(x, y, 3, 3);
    }
  } else if (fabric === 'leather') {
    for (let i = 0; i < 2400; i++) {
      const x = (i * 97) % size;
      const y = (i * 193) % size;
      const r = 2 + (i % 3);
      bumpCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.14)';
      bumpCtx.beginPath();
      bumpCtx.arc(x, y, r, 0, Math.PI * 2);
      bumpCtx.fill();
    }
  } else if (fabric === 'sequin') {
    const r = 7;
    const step = 14;
    for (let row = 0; row * step < size + step; row++) {
      for (let col = 0; col * step < size + step; col++) {
        const cx = col * step + (row % 2 === 0 ? 0 : step * 0.5);
        const cy = row * step;
        const grad = bumpCtx.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, r);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.7, '#999999');
        grad.addColorStop(1, '#333333');
        bumpCtx.fillStyle = grad;
        bumpCtx.beginPath();
        bumpCtx.arc(cx, cy, r, 0, Math.PI * 2);
        bumpCtx.fill();

        if ((row + col) % 3 === 0) {
          colorCtx.fillStyle = 'rgba(255,255,255,0.22)';
          colorCtx.beginPath();
          colorCtx.arc(cx - 1.5, cy - 1.5, r * 0.45, 0, Math.PI * 2);
          colorCtx.fill();
        }
      }
    }
  }
}

export function getFabricTextures(config: GarmentMaterialConfig): CachedTextures {
  const key = [
    config.color,
    config.accentColor,
    config.fabric,
    config.pattern,
    config.patternScale.toFixed(2),
  ].join('|');

  const existing = textureCache.get(key);
  if (existing) return existing;

  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const colorCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d')!;

  drawPattern(
    colorCtx,
    size,
    config.color,
    config.accentColor,
    config.pattern,
    config.patternScale
  );
  drawFabricWeave(colorCtx, bumpCtx, size, config.fabric);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 1);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  if (textureCache.size >= MAX_CACHE) {
    const oldestKey = textureCache.keys().next().value;
    if (oldestKey) {
      const old = textureCache.get(oldestKey);
      old?.map.dispose();
      old?.bumpMap.dispose();
      textureCache.delete(oldestKey);
    }
  }

  const created = { map, bumpMap };
  textureCache.set(key, created);
  return created;
}

export function createGarmentMaterial(config: GarmentMaterialConfig): THREE.MeshPhysicalMaterial {
  const spec = FABRIC_OPTIONS.find((f) => f.id === config.fabric) ?? FABRIC_OPTIONS[0];
  const { map, bumpMap } = getFabricTextures(config);

  const roughness = THREE.MathUtils.clamp(spec.roughness + config.roughnessOffset, 0.08, 0.98);
  const [r, g, b] = hexToRgb(config.color);
  const sheenColor = new THREE.Color(
    Math.min(1, (r + 55) / 255),
    Math.min(1, (g + 55) / 255),
    Math.min(1, (b + 55) / 255)
  );

  const isTransparent = config.fabric === 'organza' || config.opacity < 0.99;

  return new THREE.MeshPhysicalMaterial({
    map,
    bumpMap,
    bumpScale:
      config.fabric === 'sequin'
        ? 0.012
        : config.fabric === 'tweed' || config.fabric === 'denim'
          ? 0.008
          : 0.003,
    roughness,
    metalness: spec.metalness,
    sheen: config.fabric === 'velvet' ? 0.95 : config.fabric === 'silk' ? 0.55 : 0.15,
    sheenRoughness: config.fabric === 'velvet' ? 0.35 : 0.5,
    sheenColor,
    clearcoat: config.fabric === 'leather' ? 0.3 : config.fabric === 'sequin' ? 0.7 : 0,
    clearcoatRoughness: 0.25,
    transparent: isTransparent,
    opacity: config.fabric === 'organza' ? Math.min(config.opacity, 0.72) : config.opacity,
    side: THREE.DoubleSide,
  });
}
