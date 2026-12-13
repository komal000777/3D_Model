import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Camera,
  Download,
  Moon,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sun,
  Undo2,
} from 'lucide-react';
import { CustomizerPanel } from './components/CustomizerPanel';
import { Viewport3D, type Viewport3DHandle } from './components/Viewport3D';
import {
  ATELIER_PALETTE,
  BODY_PRESETS,
  FABRIC_OPTIONS,
  INITIAL_DESIGN,
  OUTFIT_PRESETS,
  PATTERN_OPTIONS,
} from './data/presets';
import type {
  BodyPresetId,
  BodyProfile,
  CameraViewId,
  CustomizableSlot,
  FashionDesignState,
  GarmentMaterialConfig,
  SavedLook,
  StudioLightingId,
} from './types/fashion';

const STORAGE_KEY = 'atelier_3d_saved_looks_v1';
const THEME_KEY = 'atelier_3d_theme_v1';

const CAMERA_VIEWS: { id: CameraViewId; label: string }[] = [
  { id: 'full', label: 'Full' },
  { id: 'threeQuarter', label: '3/4' },
  { id: 'upper', label: 'Upper' },
  { id: 'lower', label: 'Lower' },
  { id: 'back', label: 'Back' },
];

const CAPABILITIES_STRIP = [
  'PARAMETRIC HUMAN RIG',
  'PROCEDURAL TEXTILE WEAVES',
  'LAYERED GARMENT DRAPE',
  'PBR STUDIO LIGHTING',
  'GLTF 2.0 BINARY EXPORT',
];

function cloneDesign(d: FashionDesignState): FashionDesignState {
  return JSON.parse(JSON.stringify(d)) as FashionDesignState;
}

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === 'dark' || stored === 'light') return stored;
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    } catch {
      // Ignore storage / matchMedia errors
    }
    return 'light';
  });

  const [design, setDesign] = useState<FashionDesignState>(() => cloneDesign(INITIAL_DESIGN));
  const [history, setHistory] = useState<FashionDesignState[]>([]);
  const [activeSlot, setActiveSlot] = useState<CustomizableSlot>('outer');
  const [lighting, setLighting] = useState<StudioLightingId>('editorial');
  const [cameraView, setCameraView] = useState<CameraViewId>('full');
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [turntable, setTurntable] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [savedLooks, setSavedLooks] = useState<SavedLook[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedLook[]) : [];
    } catch {
      return [];
    }
  });

  const viewportRef = useRef<Viewport3DHandle>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedLooks));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedLooks]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const commitDesign = useCallback((updater: (prev: FashionDesignState) => FashionDesignState) => {
    setDesign((prev) => {
      setHistory((h) => [...h.slice(-19), cloneDesign(prev)]);
      return updater(prev);
    });
  }, []);

  const handleUndo = () => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setDesign(previous);
      return h.slice(0, -1);
    });
  };

  const handleUpdateBody = (patch: Partial<BodyProfile>) => {
    commitDesign((prev) => ({
      ...prev,
      body: { ...prev.body, ...patch },
    }));
  };

  const handleApplyBodyPreset = (preset: BodyPresetId) => {
    const values = BODY_PRESETS[preset].values;
    commitDesign((prev) => ({
      ...prev,
      body: {
        ...prev.body,
        preset,
        ...values,
      },
    }));
  };

  const handleUpdateWardrobe = (
    updater: (prev: FashionDesignState['wardrobe']) => FashionDesignState['wardrobe']
  ) => {
    commitDesign((prev) => ({
      ...prev,
      wardrobe: updater(prev.wardrobe),
    }));
  };

  const handleUpdateMaterial = (
    slot: CustomizableSlot,
    patch: Partial<GarmentMaterialConfig>
  ) => {
    commitDesign((prev) => ({
      ...prev,
      wardrobe: {
        ...prev.wardrobe,
        materials: {
          ...prev.wardrobe.materials,
          [slot]: {
            ...prev.wardrobe.materials[slot],
            ...patch,
          },
        },
      },
    }));
  };

  const handleRandomize = () => {
    const tops = ['tshirt', 'tank', 'corset', 'hoodie', 'turtleneck'] as const;
    const outers = ['none', 'none', 'blazer', 'trench', 'croppedJacket'] as const;
    const bottoms = ['trousers', 'wideLeg', 'midiSkirt', 'pleatedMini', 'shorts'] as const;
    const dresses = ['none', 'none', 'none', 'eveningGown', 'slipDress', 'jumpsuit'] as const;
    const shoes = ['sneakers', 'heels', 'boots'] as const;
    const hats = ['none', 'none', 'beret', 'fedora'] as const;
    const poses = ['runway', 'contrapposto', 'stride', 'power', 'editorial'] as const;

    const dressChoice = pickRandom(dresses);

    const randMat = (): GarmentMaterialConfig => {
      const fab = pickRandom(FABRIC_OPTIONS).id;
      return {
        color: pickRandom(ATELIER_PALETTE).hex,
        accentColor: pickRandom(ATELIER_PALETTE).hex,
        fabric: fab,
        pattern: pickRandom(PATTERN_OPTIONS).id,
        patternScale: Number((0.7 + Math.random() * 1.1).toFixed(1)),
        roughnessOffset: 0,
        opacity: fab === 'organza' ? 0.68 : 1.0,
      };
    };

    commitDesign((prev) => ({
      ...prev,
      name: 'Atelier Remix',
      body: {
        ...prev.body,
        pose: pickRandom(poses),
      },
      wardrobe: {
        top: pickRandom(tops),
        outer: pickRandom(outers),
        bottom: pickRandom(bottoms),
        dress: dressChoice,
        shoes: pickRandom(shoes),
        accessories: {
          belt: Math.random() > 0.45,
          sunglasses: Math.random() > 0.45,
          necklace: Math.random() > 0.5,
          handbag: Math.random() > 0.55,
          hat: pickRandom(hats),
        },
        materials: {
          top: randMat(),
          outer: randMat(),
          bottom: randMat(),
          dress: randMat(),
          shoes: {
            ...randMat(),
            pattern: 'solid',
            fabric: Math.random() > 0.3 ? 'leather' : 'sequin',
          },
          belt: { ...randMat(), pattern: 'solid', fabric: 'leather' },
          hat: { ...randMat(), pattern: 'solid', fabric: 'tweed' },
        },
      },
    }));
    showToast('Generated new runway look');
  };

  const handleReset = () => {
    commitDesign(() => cloneDesign(INITIAL_DESIGN));
    showToast('Reset to Parisian Tailoring');
  };

  const handleLoadDesign = (next: FashionDesignState, scrollToStudio = false) => {
    commitDesign(() => cloneDesign(next));
    showToast(`Loaded "${next.name}"`);
    if (scrollToStudio) {
      document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSaveLook = (name: string) => {
    const newLook: SavedLook = {
      id: `${Date.now()}`,
      name,
      createdAt: new Date().toLocaleDateString(),
      design: cloneDesign({ ...design, name }),
    };
    setSavedLooks((prev) => [newLook, ...prev]);
    showToast(`Saved "${name}"`);
  };

  const handleDeleteLook = (id: string) => {
    setSavedLooks((prev) => prev.filter((l) => l.id !== id));
  };

  const handleExportPng = () => {
    const dataUrl = viewportRef.current?.captureSnapshot();
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${design.name.toLowerCase().replace(/\s+/g, '-')}-look.png`;
    a.click();
    showToast('Snapshot PNG exported');
  };

  const handleExportGlb = () => {
    viewportRef.current?.exportGlb(`${design.name.toLowerCase().replace(/\s+/g, '-')}.glb`);
    showToast('Exporting 3D .GLB model...');
  };

  const buildTechPackObject = () => ({
    studio: 'ATELIER 3D',
    lookName: design.name,
    modelMeasurements: {
      heightCm: Math.round(174 * design.body.height),
      chestCm: Math.round(90 * design.body.chest),
      waistCm: Math.round(70 * design.body.waist),
      hipsCm: Math.round(94 * design.body.hips),
      shoulderRatio: Number(design.body.shoulderWidth.toFixed(2)),
      pose: design.body.pose,
    },
    garments: {
      dress: design.wardrobe.dress,
      top: design.wardrobe.dress === 'none' ? design.wardrobe.top : 'none',
      outer: design.wardrobe.outer,
      bottom: design.wardrobe.dress === 'none' ? design.wardrobe.bottom : 'none',
      shoes: design.wardrobe.shoes,
      accessories: design.wardrobe.accessories,
    },
    activeTextiles: {
      top: design.wardrobe.materials.top,
      outer: design.wardrobe.materials.outer,
      bottom: design.wardrobe.materials.bottom,
      dress: design.wardrobe.materials.dress,
    },
  });

  const handleExportTechPack = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      ...buildTechPackObject(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${design.name.toLowerCase().replace(/\s+/g, '-')}-techpack.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Tech Pack JSON exported');
  };

  const heightCm = Math.round(174 * design.body.height);
  const chestCm = Math.round(90 * design.body.chest);
  const waistCm = Math.round(70 * design.body.waist);
  const hipsCm = Math.round(94 * design.body.hips);
  const liveSpecJson = JSON.stringify(buildTechPackObject(), null, 2);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-ink)] transition-colors">
      {/* Top Geist nav-bar: wordmark + ghost nav-links + 6px square app buttons */}
      <header className="sticky top-0 px-6 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm z-30 transition-colors">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <a href="#top" className="flex items-center gap-2.5 text-[var(--text-ink)]">
              <svg
                width="20"
                height="18"
                viewBox="0 0 76 65"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="currentColor" />
              </svg>
              <span className="text-[20px] leading-[28px] font-semibold tracking-[-0.4px]">
                Atelier
              </span>
            </a>

            <nav className="hidden md:flex items-center gap-1">
              <a
                href="#studio"
                className="rounded-full px-3 py-2 text-[14px] leading-[20px] text-[var(--text-body)] hover:text-[var(--text-ink)] transition-colors"
              >
                3D Studio
              </a>
              <a
                href="#lookbook"
                className="rounded-full px-3 py-2 text-[14px] leading-[20px] text-[var(--text-body)] hover:text-[var(--text-ink)] transition-colors"
              >
                Lookbook
              </a>
              <a
                href="#specs"
                className="rounded-full px-3 py-2 text-[14px] leading-[20px] text-[var(--text-body)] hover:text-[var(--text-ink)] transition-colors"
              >
                Tech Specs
              </a>
            </nav>
          </div>

          {/* Nav right: strictly 6px square button-ghost-sm and button-primary-sm */}
          <div className="flex items-center gap-2">
            <a
              href="https://github.com/komal000777?tab=repositories"
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub · komal000777"
              aria-label="GitHub Repositories (komal000777)"
              className="flex items-center gap-1.5 h-8 px-2.5 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-hover)] text-[14px] leading-[20px] font-medium text-[var(--text-ink)] transition-colors"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
              </svg>
              <span className="hidden sm:inline">GitHub</span>
            </a>

            <button
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="flex items-center justify-center w-8 h-8 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-hover)] text-[var(--text-ink)] cursor-pointer transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              onClick={handleUndo}
              disabled={history.length === 0}
              title="Undo last change"
              className="flex items-center gap-1.5 h-8 px-2.5 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-hover)] disabled:opacity-40 text-[14px] leading-[20px] font-medium text-[var(--text-ink)] cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Undo</span>
            </button>

            <button
              onClick={() => setTurntable((t) => !t)}
              title="Toggle 360 turntable rotation"
              className={`flex items-center gap-1.5 h-8 px-2.5 rounded-[6px] border text-[14px] leading-[20px] font-medium cursor-pointer transition-colors ${
                turntable
                  ? 'border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-hover)] text-[var(--text-ink)]'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${turntable ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">360°</span>
            </button>

            <button
              onClick={handleReset}
              title="Reset look"
              className="flex items-center justify-center w-8 h-8 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--border-hover)] text-[var(--text-ink)] cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={handleRandomize}
              title="Generate random outfit"
              className="flex items-center gap-1.5 h-8 px-3 rounded-[6px] bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-[14px] leading-[20px] font-medium cursor-pointer transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Remix Look</span>
            </button>
          </div>
        </div>
      </header>

      {/* Band 1: Hero Statement Band with confined mesh gradient + marketing pill CTAs */}
      <section
        id="top"
        className="relative overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-10 px-6 transition-colors"
      >
        <div className="absolute inset-0 geist-mesh-wash pointer-events-none opacity-85" />
        <div className="relative max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-[720px]">
            <div className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
              Atelier 3D · Parametric Human &amp; Garment System
            </div>
            <h1 className="text-[36px] sm:text-[48px] leading-[40px] sm:leading-[48px] font-semibold tracking-[-2.4px] text-[var(--text-ink)]">
              Design, dress, and tailor in 3D.
            </h1>
            <p className="text-[16px] leading-[24px] text-[var(--text-body)]">
              Sculpt an articulated human mannequin, layer tailored silhouettes, customize
              procedural weaves, and export binary glTF or tech packs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={handleExportPng}
              className="inline-flex items-center gap-2 h-11 px-[14px] rounded-[100px] bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-[16px] leading-[20px] font-medium cursor-pointer transition-colors"
            >
              <Camera className="w-4 h-4" />
              Render Snapshot
            </button>
            <button
              onClick={handleExportGlb}
              className="inline-flex items-center gap-2 h-11 px-[14px] rounded-[100px] bg-[var(--bg-elevated)] hover:bg-[var(--bg-soft)] border border-[var(--border-hairline)] text-[var(--text-ink)] text-[16px] leading-[20px] font-medium cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              Export .GLB
            </button>
          </div>
        </div>
      </section>

      {/* Band 2: Interactive 3D Human Studio + Dressing Inspector */}
      <section
        id="studio"
        className="h-[680px] lg:h-[740px] flex flex-col lg:flex-row border-b border-[var(--border-hairline)] relative"
      >
        <main className="relative flex-1 min-h-0 bg-[var(--bg-canvas)]">
          <Viewport3D
            ref={viewportRef}
            design={design}
            lighting={lighting}
            darkMode={theme === 'dark'}
            cameraView={cameraView}
            cameraTrigger={cameraTrigger}
            turntable={turntable}
          />

          {/* Top-Left Spec Card (Level-2 Floating surface) */}
          <div className="absolute top-4 left-4 pointer-events-none hidden sm:flex flex-col gap-1.5">
            <div className="px-4 py-3 rounded-[12px] bg-[var(--bg-elevated)]/95 backdrop-blur-sm border border-[var(--border-hairline)] shadow-[0_2px_2px_rgba(0,0,0,0.04),0_8px_16px_-4px_rgba(0,0,0,0.08)]">
              <div className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Active Spec
              </div>
              <div className="text-[14px] leading-[20px] font-semibold tracking-[-0.28px] text-[var(--text-ink)]">
                {design.name}
              </div>
              <div className="font-mono text-[12px] leading-[16px] text-[var(--text-body)] mt-1 flex gap-2.5">
                <span>H {heightCm}</span>
                <span>B {chestCm}</span>
                <span>W {waistCm}</span>
                <span>HP {hipsCm}</span>
              </div>
            </div>
          </div>

          {/* Top-Right Circular Snapshot Icon Button + Mono Hint */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="hidden md:inline-block px-3 py-1 rounded-[64px] bg-[var(--bg-elevated)]/90 border border-[var(--border-hairline)] font-mono text-[12px] leading-[16px] text-[var(--text-mute)] pointer-events-none">
              DRAG TO ORBIT · SCROLL TO ZOOM
            </span>
            <button
              onClick={handleExportPng}
              title="Capture PNG Snapshot"
              aria-label="Capture PNG Snapshot"
              className="flex items-center justify-center w-9 h-9 rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--bg-soft)] border border-[var(--border-hairline)] text-[var(--text-ink)] cursor-pointer shadow-[0_2px_2px_rgba(0,0,0,0.04),0_8px_16px_-4px_rgba(0,0,0,0.08)] transition-colors"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          {/* Bottom Floating Camera Category Pill */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 px-1.5 py-1 rounded-[64px] bg-[var(--bg-elevated)] border border-[var(--border-hairline)] shadow-[0_2px_2px_rgba(0,0,0,0.04),0_8px_16px_-4px_rgba(0,0,0,0.08)]">
            {CAMERA_VIEWS.map((cv) => (
              <button
                key={cv.id}
                onClick={() => {
                  setCameraView(cv.id);
                  setCameraTrigger((c) => c + 1);
                }}
                className={`px-3.5 py-1 rounded-[64px] text-[13px] leading-[20px] font-medium transition-colors cursor-pointer ${
                  cameraView === cv.id
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                    : 'text-[var(--text-body)] hover:text-[var(--text-ink)]'
                }`}
              >
                {cv.label}
              </button>
            ))}
          </div>

          {/* Toast Feedback */}
          {toast && (
            <div className="absolute bottom-16 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-[100px] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] text-[14px] leading-[20px] font-medium shadow-[0_2px_2px_rgba(0,0,0,0.04),0_8px_16px_-4px_rgba(0,0,0,0.16)] pointer-events-none">
              {toast}
            </div>
          )}
        </main>

        <CustomizerPanel
          design={design}
          activeSlot={activeSlot}
          lighting={lighting}
          onChangeLighting={setLighting}
          onSelectSlot={setActiveSlot}
          onUpdateBody={handleUpdateBody}
          onApplyBodyPreset={handleApplyBodyPreset}
          onUpdateWardrobe={handleUpdateWardrobe}
          onUpdateMaterial={handleUpdateMaterial}
          onLoadDesign={(d) => handleLoadDesign(d, false)}
          savedLooks={savedLooks}
          onSaveLook={handleSaveLook}
          onDeleteLook={handleDeleteLook}
          onExportPng={handleExportPng}
          onExportGlb={handleExportGlb}
          onExportTechPack={handleExportTechPack}
        />
      </section>

      {/* Band 3: Logo / Capabilities Strip (per DESIGN.md logo-strip) */}
      <section className="py-8 px-6 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] transition-colors">
        <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-6">
          {CAPABILITIES_STRIP.map((item) => (
            <span
              key={item}
              className="font-mono text-[12px] leading-[16px] font-medium text-[var(--text-mute)]"
            >
              {item}
            </span>
          ))}
        </div>
      </section>

      {/* Band 4: Lookbook Hairline Feature Card Grid (per DESIGN.md feature-card) */}
      <section
        id="lookbook"
        className="py-24 px-6 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] transition-colors"
      >
        <div className="max-w-[1200px] mx-auto space-y-8">
          <div className="space-y-2">
            <div className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
              01 · Curated Presets
            </div>
            <h2 className="text-[32px] leading-[40px] font-semibold tracking-[-1.28px] text-[var(--text-ink)]">
              Atelier lookbook configurations.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {OUTFIT_PRESETS.map((preset) => {
              const active = design.name === preset.name;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleLoadDesign(preset.design, true)}
                  className={`text-left p-6 rounded-[12px] border bg-[var(--bg-elevated)] transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                    active
                      ? 'border-[var(--text-ink)] shadow-[0_1px_1px_rgba(0,0,0,0.04)]'
                      : 'border-[var(--border-hairline)] hover:border-[var(--border-hover)]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                        {preset.tag}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-[var(--text-mute)]" />
                    </div>
                    <h3 className="text-[20px] leading-[28px] font-semibold tracking-[-0.4px] text-[var(--text-ink)]">
                      {preset.name}
                    </h3>
                    <p className="text-[14px] leading-[20px] text-[var(--text-body)]">
                      {preset.subtitle}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between font-mono text-[12px] text-[var(--text-mute)]">
                    <span>POSE: {preset.design.body.pose.toUpperCase()}</span>
                    <span className="text-[var(--link)]">Load in 3D →</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Band 5: Live Garment Tech Pack Spec (per DESIGN.md code-block) */}
      <section
        id="specs"
        className="py-24 px-6 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] transition-colors"
      >
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
              02 · Live Specification
            </div>
            <h2 className="text-[32px] leading-[40px] font-semibold tracking-[-1.28px] text-[var(--text-ink)]">
              Engineered garment telemetry.
            </h2>
            <p className="text-[14px] leading-[20px] text-[var(--text-body)]">
              Every body measurement slider, layered garment silhouette, and procedural textile
              parameter updates a structured specification ready for JSON or binary glTF export.
            </p>
            <div className="pt-2">
              <a
                href="#studio"
                className="inline-flex items-center gap-1.5 text-[14px] leading-[20px] font-medium text-[var(--link)] hover:text-[var(--link-hover)]"
              >
                Return to 3D Stage →
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <pre className="p-4 rounded-[12px] bg-[var(--bg-elevated)] border border-[var(--border-hairline)] font-mono text-[14px] leading-[20px] text-[var(--text-ink)] overflow-x-auto max-h-[380px]">
              <code>{liveSpecJson}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* Band 6: End-of-Page CTA Band & Footer */}
      <section className="py-24 px-6 bg-[var(--bg-canvas)] transition-colors">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-[32px] leading-[40px] font-semibold tracking-[-1.28px] text-[var(--text-ink)]">
              Ready for your next collection.
            </h2>
            <p className="text-[16px] leading-[24px] text-[var(--text-body)]">
              Capture a studio render or export your dressed 3D human model.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleExportTechPack}
              className="inline-flex items-center gap-2 h-11 px-[14px] rounded-[100px] bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-[16px] leading-[20px] font-medium cursor-pointer transition-colors"
            >
              Download Tech Pack
            </button>
            <a
              href="#studio"
              className="inline-flex items-center gap-2 h-11 px-[14px] rounded-[100px] bg-[var(--bg-elevated)] hover:bg-[var(--bg-soft)] border border-[var(--border-hairline)] text-[var(--text-ink)] text-[16px] leading-[20px] font-medium transition-colors"
            >
              Open Customizer
            </a>
          </div>
        </div>
      </section>

      <footer className="py-16 px-6 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] transition-colors">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-[var(--text-ink)]">
            <svg width="16" height="14" viewBox="0 0 76 65" fill="none" aria-hidden="true">
              <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="currentColor" />
            </svg>
            <span className="text-[14px] leading-[20px] font-medium">Atelier 3D</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href="https://github.com/komal000777?tab=repositories"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[12px] leading-[16px] text-[var(--text-body)] hover:text-[var(--link)] transition-colors"
            >
              <span>GITHUB.COM/KOMAL000777</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <p className="font-mono text-[12px] leading-[16px] text-[var(--text-mute)]">
              PARAMETRIC 3D HUMAN &amp; FASHION DESIGN STUDIO
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
