import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { applyWardrobeToRig } from '../three/garmentBuilder';
import { applyPose, buildMannequin, type MannequinRig } from '../three/mannequinBuilder';
import type {
  CameraViewId,
  FashionDesignState,
  StudioLightingId,
} from '../types/fashion';

export interface Viewport3DHandle {
  captureSnapshot: () => string | null;
  exportGlb: (filename: string) => void;
}

interface Viewport3DProps {
  design: FashionDesignState;
  lighting: StudioLightingId;
  darkMode: boolean;
  cameraView: CameraViewId;
  cameraTrigger: number;
  turntable: boolean;
}

const CAMERA_PRESETS: Record<
  CameraViewId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  full: { pos: [0.35, 1.15, 2.75], target: [0, 0.92, 0] },
  threeQuarter: { pos: [1.55, 1.25, 2.15], target: [0, 0.95, 0] },
  upper: { pos: [0.22, 1.38, 1.32], target: [0, 1.28, 0] },
  lower: { pos: [0.35, 0.58, 1.52], target: [0, 0.45, 0] },
  back: { pos: [-0.2, 1.18, -2.7], target: [0, 0.92, 0] },
};

const LIGHTING_CONFIGS: Record<
  StudioLightingId,
  {
    stageBg: string;
    showMesh: boolean;
    ambientInt: number;
    keyColor: string;
    keyInt: number;
    fillColor: string;
    fillInt: number;
    rimColor: string;
    rimInt: number;
    ringColor: string;
    pedestalColor: string;
    shadowOpacity: number;
  }
> = {
  editorial: {
    stageBg: '#fafafa',
    showMesh: true,
    ambientInt: 0.68,
    keyColor: '#ffffff',
    keyInt: 2.1,
    fillColor: '#eef4ff',
    fillInt: 0.95,
    rimColor: '#ffffff',
    rimInt: 1.25,
    ringColor: '#171717',
    pedestalColor: '#ffffff',
    shadowOpacity: 0.12,
  },
  golden: {
    stageBg: '#faf7f2',
    showMesh: true,
    ambientInt: 0.58,
    keyColor: '#ffdfb8',
    keyInt: 2.35,
    fillColor: '#fde8f2',
    fillInt: 0.8,
    rimColor: '#f9cb28',
    rimInt: 1.4,
    ringColor: '#ab570a',
    pedestalColor: '#ffffff',
    shadowOpacity: 0.14,
  },
  noir: {
    stageBg: '#171717',
    showMesh: false,
    ambientInt: 0.28,
    keyColor: '#ffffff',
    keyInt: 2.6,
    fillColor: '#8f8f8f',
    fillInt: 0.45,
    rimColor: '#ebebeb',
    rimInt: 2.0,
    ringColor: '#4d4d4d',
    pedestalColor: '#1f1f1f',
    shadowOpacity: 0.35,
  },
  cyber: {
    stageBg: '#f4f7fb',
    showMesh: true,
    ambientInt: 0.55,
    keyColor: '#ffffff',
    keyInt: 2.0,
    fillColor: '#00dfd8',
    fillInt: 0.85,
    rimColor: '#ff0080',
    rimInt: 1.35,
    ringColor: '#0070f3',
    pedestalColor: '#ffffff',
    shadowOpacity: 0.14,
  },
};

function disposeObjectTree(obj: THREE.Object3D) {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        m?.dispose();
      }
    }
  });
}

function resolveLightingConfig(lighting: StudioLightingId, darkMode: boolean) {
  if (lighting === 'editorial' && darkMode) {
    return {
      stageBg: '#0a0a0a',
      showMesh: true,
      ambientInt: 0.55,
      keyColor: '#ffffff',
      keyInt: 2.25,
      fillColor: '#dbeafe',
      fillInt: 0.9,
      rimColor: '#ffffff',
      rimInt: 1.95,
      ringColor: '#525252',
      pedestalColor: '#161616',
      shadowOpacity: 0.35,
    };
  }
  if (lighting === 'golden' && darkMode) {
    return {
      stageBg: '#120e0b',
      showMesh: true,
      ambientInt: 0.48,
      keyColor: '#ffdfb8',
      keyInt: 2.45,
      fillColor: '#fde8f2',
      fillInt: 0.75,
      rimColor: '#f9cb28',
      rimInt: 1.85,
      ringColor: '#7c4a18',
      pedestalColor: '#1a1410',
      shadowOpacity: 0.35,
    };
  }
  if (lighting === 'cyber' && darkMode) {
    return {
      stageBg: '#090b12',
      showMesh: true,
      ambientInt: 0.45,
      keyColor: '#ffffff',
      keyInt: 2.1,
      fillColor: '#00dfd8',
      fillInt: 1.05,
      rimColor: '#ff0080',
      rimInt: 1.85,
      ringColor: '#3291ff',
      pedestalColor: '#121521',
      shadowOpacity: 0.35,
    };
  }
  return LIGHTING_CONFIGS[lighting];
}

export const Viewport3D = forwardRef<Viewport3DHandle, Viewport3DProps>(
  function Viewport3D(
    { design, lighting, darkMode, cameraView, cameraTrigger, turntable },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const modelGroupRef = useRef<THREE.Group | null>(null);
    const rigRef = useRef<MannequinRig | null>(null);

    const lightsRef = useRef<{
      ambient: THREE.AmbientLight;
      key: THREE.DirectionalLight;
      fill: THREE.DirectionalLight;
      rim: THREE.DirectionalLight;
      ringMat: THREE.MeshBasicMaterial;
      pedestalMat: THREE.MeshStandardMaterial;
      shadowMat: THREE.ShadowMaterial;
    } | null>(null);

    const camAnimRef = useRef<{
      active: boolean;
      targetPos: THREE.Vector3;
      targetLook: THREE.Vector3;
    }>({
      active: false,
      targetPos: new THREE.Vector3(...CAMERA_PRESETS.full.pos),
      targetLook: new THREE.Vector3(...CAMERA_PRESETS.full.target),
    });

    const latestDesignRef = useRef(design);
    const turntableRef = useRef(turntable);
    const lightingRef = useRef(lighting);
    const darkModeRef = useRef(darkMode);

    useEffect(() => {
      latestDesignRef.current = design;
      turntableRef.current = turntable;
      lightingRef.current = lighting;
      darkModeRef.current = darkMode;
    }, [design, turntable, lighting, darkMode]);

    useImperativeHandle(ref, () => ({
      captureSnapshot: () => {
        const renderer = rendererRef.current;
        const scene = sceneRef.current;
        const camera = cameraRef.current;
        if (!renderer || !scene || !camera) return null;
        renderer.render(scene, camera);

        const webglCanvas = renderer.domElement;
        const outCanvas = document.createElement('canvas');
        outCanvas.width = webglCanvas.width;
        outCanvas.height = webglCanvas.height;
        const ctx = outCanvas.getContext('2d');
        if (!ctx) return webglCanvas.toDataURL('image/png');

        const cfg = resolveLightingConfig(lightingRef.current, darkModeRef.current);
        ctx.fillStyle = cfg.stageBg;
        ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
        ctx.drawImage(webglCanvas, 0, 0);
        return outCanvas.toDataURL('image/png');
      },
      exportGlb: (filename: string) => {
        const rig = rigRef.current;
        if (!rig) return;
        const exporter = new GLTFExporter();
        exporter.parse(
          rig.root,
          (result) => {
            const blob =
              result instanceof ArrayBuffer
                ? new Blob([result], { type: 'model/gltf-binary' })
                : new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename.endsWith('.glb') ? filename : `${filename}.glb`;
            a.click();
            URL.revokeObjectURL(url);
          },
          (err) => {
            console.error('GLB export error:', err);
          },
          { binary: true }
        );
      },
    }));

    // Initialize WebGL Studio Scene once
    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const scene = new THREE.Scene();
      sceneRef.current = scene;

      const camera = new THREE.PerspectiveCamera(
        38,
        container.clientWidth / Math.max(1, container.clientHeight),
        0.1,
        40
      );
      camera.position.set(...CAMERA_PRESETS.full.pos);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      container.appendChild(renderer.domElement);
      rendererRef.current = renderer;

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      scene.environmentIntensity = 0.55;

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(...CAMERA_PRESETS.full.target);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.minDistance = 0.9;
      controls.maxDistance = 5.2;
      controls.maxPolarAngle = Math.PI * 0.51;
      controls.minPolarAngle = 0.2;
      controls.update();
      controlsRef.current = controls;

      const onStartControl = () => {
        camAnimRef.current.active = false;
      };
      controls.addEventListener('start', onStartControl);

      // Studio Three-Point Lights
      const ambient = new THREE.AmbientLight('#ffffff', 0.68);
      scene.add(ambient);

      const key = new THREE.DirectionalLight('#ffffff', 2.1);
      key.position.set(2.4, 3.8, 2.8);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.camera.near = 0.5;
      key.shadow.camera.far = 12;
      key.shadow.camera.left = -1.6;
      key.shadow.camera.right = 1.6;
      key.shadow.camera.top = 2.4;
      key.shadow.camera.bottom = -0.4;
      key.shadow.bias = -0.0005;
      scene.add(key);

      const fill = new THREE.DirectionalLight('#eef4ff', 0.95);
      fill.position.set(-2.6, 2.2, 2.0);
      scene.add(fill);

      const rim = new THREE.DirectionalLight('#ffffff', 1.25);
      rim.position.set(0.2, 2.6, -2.8);
      scene.add(rim);

      // Shadow-receiving transparent floor + crisp architectural plinth
      const shadowMat = new THREE.ShadowMaterial({ opacity: 0.12 });
      const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), shadowMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.05;
      floor.receiveShadow = true;
      scene.add(floor);

      const pedestalMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.55,
        metalness: 0.05,
      });
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.76, 0.78, 0.05, 64),
        pedestalMat
      );
      pedestal.position.y = -0.025;
      pedestal.receiveShadow = true;
      scene.add(pedestal);

      const ringMat = new THREE.MeshBasicMaterial({
        color: '#171717',
        transparent: true,
        opacity: 0.22,
      });
      const hairlineRing = new THREE.Mesh(new THREE.RingGeometry(0.752, 0.762, 64), ringMat);
      hairlineRing.rotation.x = -Math.PI / 2;
      hairlineRing.position.y = 0.001;
      scene.add(hairlineRing);

      lightsRef.current = {
        ambient,
        key,
        fill,
        rim,
        ringMat,
        pedestalMat,
        shadowMat,
      };

      const modelGroup = new THREE.Group();
      scene.add(modelGroup);
      modelGroupRef.current = modelGroup;

      const ro = new ResizeObserver(() => {
        if (!container) return;
        const w = container.clientWidth;
        const h = Math.max(1, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      ro.observe(container);

      const clock = new THREE.Clock();
      let rafId = 0;

      const animate = () => {
        rafId = requestAnimationFrame(animate);
        const dt = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.elapsedTime;

        if (camAnimRef.current.active) {
          camera.position.lerp(camAnimRef.current.targetPos, 0.1);
          controls.target.lerp(camAnimRef.current.targetLook, 0.1);
          if (
            camera.position.distanceTo(camAnimRef.current.targetPos) < 0.015 &&
            controls.target.distanceTo(camAnimRef.current.targetLook) < 0.015
          ) {
            camAnimRef.current.active = false;
          }
        }

        if (rigRef.current) {
          const d = latestDesignRef.current;
          applyPose(rigRef.current, d.body.pose, d.wardrobe.shoes === 'heels', elapsed);
        }

        if (turntableRef.current && modelGroupRef.current) {
          modelGroupRef.current.rotation.y += dt * 0.45;
        }

        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        controls.removeEventListener('start', onStartControl);
        controls.dispose();
        pmrem.dispose();
        envTex.dispose();
        disposeObjectTree(scene);
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    // Rebuild 3D Human Mannequin & Garments whenever design changes
    useEffect(() => {
      const modelGroup = modelGroupRef.current;
      if (!modelGroup) return;

      while (modelGroup.children.length > 0) {
        const child = modelGroup.children[0];
        modelGroup.remove(child);
        disposeObjectTree(child);
      }

      const rig = buildMannequin(design.body);
      applyWardrobeToRig(rig, design.wardrobe);
      applyPose(rig, design.body.pose, design.wardrobe.shoes === 'heels', 0);
      modelGroup.add(rig.root);
      rigRef.current = rig;
    }, [design]);

    // Update studio lighting mood & theme
    useEffect(() => {
      const lights = lightsRef.current;
      if (!lights) return;

      const cfg = resolveLightingConfig(lighting, darkMode);
      lights.ambient.intensity = cfg.ambientInt;
      lights.key.color.set(cfg.keyColor);
      lights.key.intensity = cfg.keyInt;
      lights.fill.color.set(cfg.fillColor);
      lights.fill.intensity = cfg.fillInt;
      lights.rim.color.set(cfg.rimColor);
      lights.rim.intensity = cfg.rimInt;
      lights.ringMat.color.set(cfg.ringColor);
      lights.pedestalMat.color.set(cfg.pedestalColor);
      lights.shadowMat.opacity = cfg.shadowOpacity;
    }, [lighting, darkMode]);

    // Animate camera preset change
    useEffect(() => {
      const preset = CAMERA_PRESETS[cameraView];
      camAnimRef.current.targetPos.set(...preset.pos);
      camAnimRef.current.targetLook.set(...preset.target);
      camAnimRef.current.active = true;
    }, [cameraView, cameraTrigger]);

    const cfg = resolveLightingConfig(lighting, darkMode);

    return (
      <div
        className="relative w-full h-full overflow-hidden transition-colors duration-300"
        style={{ backgroundColor: cfg.stageBg }}
      >
        {/* Confined multi-stop mesh gradient bloom per DESIGN.md */}
        {cfg.showMesh && (
          <div className="absolute inset-0 geist-mesh-wash pointer-events-none" />
        )}
        <div
          ref={containerRef}
          className="relative w-full h-full cursor-grab active:cursor-grabbing select-none"
        />
      </div>
    );
  }
);
