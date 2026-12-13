import { useState } from 'react';
import {
  Camera,
  Download,
  FileJson,
  Layers,
  Palette,
  Save,
  Scissors,
  Shirt,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import {
  ATELIER_PALETTE,
  BODY_PRESETS,
  FABRIC_OPTIONS,
  HAIR_COLORS,
  HAIR_STYLES,
  OUTFIT_PRESETS,
  PATTERN_OPTIONS,
  POSE_OPTIONS,
  SKIN_TONES,
} from '../data/presets';
import type {
  BodyPresetId,
  BodyProfile,
  BottomStyle,
  CustomizableSlot,
  DressStyle,
  FashionDesignState,
  GarmentMaterialConfig,
  HatStyle,
  OuterStyle,
  SavedLook,
  ShoeStyle,
  StudioLightingId,
  TopStyle,
} from '../types/fashion';

type StudioTab = 'model' | 'dress' | 'fabric' | 'studio';

interface CustomizerPanelProps {
  design: FashionDesignState;
  activeSlot: CustomizableSlot;
  lighting: StudioLightingId;
  onChangeLighting: (lighting: StudioLightingId) => void;
  onSelectSlot: (slot: CustomizableSlot) => void;
  onUpdateBody: (patch: Partial<BodyProfile>) => void;
  onApplyBodyPreset: (preset: BodyPresetId) => void;
  onUpdateWardrobe: (
    updater: (prev: FashionDesignState['wardrobe']) => FashionDesignState['wardrobe']
  ) => void;
  onUpdateMaterial: (slot: CustomizableSlot, patch: Partial<GarmentMaterialConfig>) => void;
  onLoadDesign: (design: FashionDesignState) => void;
  savedLooks: SavedLook[];
  onSaveLook: (name: string) => void;
  onDeleteLook: (id: string) => void;
  onExportPng: () => void;
  onExportGlb: () => void;
  onExportTechPack: () => void;
}

const TOP_ITEMS: { id: TopStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'tshirt', label: 'Crew Tee' },
  { id: 'tank', label: 'Fitted Tank' },
  { id: 'corset', label: 'Corset' },
  { id: 'turtleneck', label: 'Turtleneck' },
  { id: 'hoodie', label: 'Hoodie' },
];

const OUTER_ITEMS: { id: OuterStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'blazer', label: 'Blazer' },
  { id: 'croppedJacket', label: 'Cropped' },
  { id: 'trench', label: 'Trench Coat' },
];

const BOTTOM_ITEMS: { id: BottomStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'trousers', label: 'Slim Pants' },
  { id: 'wideLeg', label: 'Wide-Leg' },
  { id: 'midiSkirt', label: 'Midi Skirt' },
  { id: 'pleatedMini', label: 'Pleated Mini' },
  { id: 'shorts', label: 'Shorts' },
];

const DRESS_ITEMS: { id: DressStyle; label: string }[] = [
  { id: 'none', label: 'Separates' },
  { id: 'eveningGown', label: 'Evening Gown' },
  { id: 'slipDress', label: 'Slip Dress' },
  { id: 'jumpsuit', label: 'Jumpsuit' },
];

const SHOE_ITEMS: { id: ShoeStyle; label: string }[] = [
  { id: 'none', label: 'Barefoot' },
  { id: 'sneakers', label: 'Sneakers' },
  { id: 'heels', label: 'Stilettos' },
  { id: 'boots', label: 'Boots' },
];

const HAT_ITEMS: { id: HatStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'beret', label: 'Beret' },
  { id: 'fedora', label: 'Fedora' },
];

export function CustomizerPanel({
  design,
  activeSlot,
  lighting,
  onChangeLighting,
  onSelectSlot,
  onUpdateBody,
  onApplyBodyPreset,
  onUpdateWardrobe,
  onUpdateMaterial,
  onLoadDesign,
  savedLooks,
  onSaveLook,
  onDeleteLook,
  onExportPng,
  onExportGlb,
  onExportTechPack,
}: CustomizerPanelProps) {
  const [tab, setTab] = useState<StudioTab>('dress');
  const [lookName, setLookName] = useState('');

  const { body, wardrobe } = design;
  const hasDress = wardrobe.dress !== 'none';

  const availableSlots: { id: CustomizableSlot; label: string; active: boolean }[] = [
    { id: 'dress', label: 'Dress / Suit', active: hasDress },
    { id: 'top', label: 'Top', active: !hasDress && wardrobe.top !== 'none' },
    { id: 'outer', label: 'Outerwear', active: wardrobe.outer !== 'none' },
    { id: 'bottom', label: 'Bottom', active: !hasDress && wardrobe.bottom !== 'none' },
    { id: 'shoes', label: 'Footwear', active: wardrobe.shoes !== 'none' },
    {
      id: 'belt',
      label: 'Belt / Bag',
      active: wardrobe.accessories.belt || wardrobe.accessories.handbag,
    },
    { id: 'hat', label: 'Hat', active: wardrobe.accessories.hat !== 'none' },
  ];

  const activeAvailable = availableSlots.filter((s) => s.active);
  const currentSlot = activeAvailable.some((s) => s.id === activeSlot)
    ? activeSlot
    : (activeAvailable[0]?.id ?? 'top');
  const currentMat = wardrobe.materials[currentSlot];

  const tabs: { id: StudioTab; label: string; icon: typeof User }[] = [
    { id: 'model', label: 'Model', icon: User },
    { id: 'dress', label: 'Dress', icon: Shirt },
    { id: 'fabric', label: 'Fabric', icon: Palette },
    { id: 'studio', label: 'Studio', icon: Sparkles },
  ];

  const heightCm = Math.round(174 * body.height);

  // Geist 6px square button classes for app controls
  const appBtnClass = (active: boolean) =>
    `rounded-[6px] border text-[14px] leading-[20px] font-medium transition-colors cursor-pointer ${
      active
        ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-[var(--btn-primary-bg)]'
        : 'bg-[var(--bg-elevated)] text-[var(--text-body)] border-[var(--border-hairline)] hover:border-[var(--border-hover)] hover:text-[var(--text-ink)]'
    }`;

  return (
    <aside className="w-full lg:w-[420px] xl:w-[440px] h-[46vh] lg:h-full bg-[var(--bg-canvas)] border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] flex flex-col shrink-0 z-20 transition-colors">
      {/* Category Pill Tab Strip (button-category-pill rounded-[64px]) */}
      <div className="px-6 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        <div className="grid grid-cols-4 gap-1.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center justify-center gap-1.5 h-8 px-3 rounded-[64px] border text-[13px] leading-[20px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] border-[var(--btn-primary-bg)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-ink)] border-[var(--border-hairline)] hover:border-[var(--border-hover)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Atelier Inspector */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {tab === 'model' && (
          <>
            {/* Silhouette Presets */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                  Body Silhouette
                </h3>
                <span className="font-mono text-[12px] leading-[16px] text-[var(--text-ink)]">
                  {heightCm} CM
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(BODY_PRESETS) as BodyPresetId[]).map((presetId) => {
                  const p = BODY_PRESETS[presetId];
                  const active = body.preset === presetId;
                  return (
                    <button
                      key={presetId}
                      onClick={() => onApplyBodyPreset(presetId)}
                      className={`text-left p-3 rounded-[12px] border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--bg-elevated)] border-[var(--text-ink)] shadow-[0_1px_1px_rgba(0,0,0,0.04)]'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] hover:border-[var(--border-hover)]'
                      }`}
                    >
                      <div className="text-[14px] leading-[20px] font-medium tracking-[-0.28px] text-[var(--text-ink)]">
                        {p.label}
                      </div>
                      <div className="text-[12px] leading-[16px] text-[var(--text-mute)] mt-0.5">
                        {p.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Body Sliders */}
            <section className="space-y-3.5 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-[12px] p-4 shadow-[0_1px_1px_rgba(0,0,0,0.04)]">
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Tailoring Measurements
              </h3>
              {[
                {
                  key: 'height',
                  label: 'Stature / Height',
                  min: 0.9,
                  max: 1.12,
                  val: body.height,
                  display: `${heightCm} cm`,
                },
                {
                  key: 'shoulderWidth',
                  label: 'Shoulder Span',
                  min: 0.85,
                  max: 1.25,
                  val: body.shoulderWidth,
                  display: `${Math.round(body.shoulderWidth * 100)}%`,
                },
                {
                  key: 'chest',
                  label: 'Chest / Bust',
                  min: 0.85,
                  max: 1.25,
                  val: body.chest,
                  display: `${Math.round(body.chest * 90)} cm`,
                },
                {
                  key: 'waist',
                  label: 'Waist Taper',
                  min: 0.78,
                  max: 1.25,
                  val: body.waist,
                  display: `${Math.round(body.waist * 70)} cm`,
                },
                {
                  key: 'hips',
                  label: 'Hip Contour',
                  min: 0.85,
                  max: 1.28,
                  val: body.hips,
                  display: `${Math.round(body.hips * 94)} cm`,
                },
              ].map((slider) => (
                <div key={slider.key} className="space-y-1.5">
                  <div className="flex justify-between text-[13px] leading-[18px]">
                    <span className="text-[var(--text-body)]">{slider.label}</span>
                    <span className="font-mono text-[12px] text-[var(--text-ink)]">
                      {slider.display}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    step={0.01}
                    value={slider.val}
                    onChange={(e) =>
                      onUpdateBody({ [slider.key]: parseFloat(e.target.value) })
                    }
                    className="w-full atelier-slider"
                  />
                </div>
              ))}
            </section>

            {/* Skin Tone */}
            <section className="space-y-2.5">
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Skin Tone
              </h3>
              <div className="flex flex-wrap items-center gap-2 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-[12px] p-3">
                {SKIN_TONES.map((tone) => {
                  const active = body.skinTone.toLowerCase() === tone.hex.toLowerCase();
                  return (
                    <button
                      key={tone.hex}
                      title={tone.name}
                      onClick={() => onUpdateBody({ skinTone: tone.hex })}
                      className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                        active
                          ? 'border-[var(--text-ink)] ring-2 ring-[var(--link)] ring-offset-2 ring-offset-[var(--bg-elevated)] scale-105'
                          : 'border-[var(--border-hairline)] hover:scale-105'
                      }`}
                      style={{ backgroundColor: tone.hex }}
                    />
                  );
                })}
                <label
                  className="w-7 h-7 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-soft)] flex items-center justify-center text-[12px] text-[var(--text-body)] hover:text-[var(--text-ink)] cursor-pointer overflow-hidden"
                  title="Custom skin tone"
                >
                  +
                  <input
                    type="color"
                    value={body.skinTone}
                    onChange={(e) => onUpdateBody({ skinTone: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
            </section>

            {/* Hair Style & Color */}
            <section className="space-y-2.5">
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Hair Styling
              </h3>
              <div className="grid grid-cols-3 gap-1.5">
                {HAIR_STYLES.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => onUpdateBody({ hairStyle: h.id })}
                    className={`py-2 px-2 text-[12px] ${appBtnClass(body.hairStyle === h.id)}`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {HAIR_COLORS.map((hc) => {
                  const active = body.hairColor.toLowerCase() === hc.hex.toLowerCase();
                  return (
                    <button
                      key={hc.hex}
                      title={hc.name}
                      onClick={() => onUpdateBody({ hairColor: hc.hex })}
                      className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                        active
                          ? 'border-[var(--text-ink)] ring-2 ring-[var(--link)] ring-offset-1 ring-offset-[var(--bg-canvas)] scale-110'
                          : 'border-[var(--border-hairline)] hover:scale-105'
                      }`}
                      style={{ backgroundColor: hc.hex }}
                    />
                  );
                })}
              </div>
            </section>

            {/* Pose Selector */}
            <section className="space-y-2.5">
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Runway Pose
              </h3>
              <div className="grid grid-cols-1 gap-1.5">
                {POSE_OPTIONS.map((p) => {
                  const active = body.pose === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => onUpdateBody({ pose: p.id })}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-[6px] border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--btn-primary-bg)] border-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--text-ink)] hover:border-[var(--border-hover)]'
                      }`}
                    >
                      <span className="text-[14px] leading-[20px] font-medium">{p.label}</span>
                      <span
                        className={`text-[12px] leading-[16px] ${
                          active ? 'opacity-70' : 'text-[var(--text-mute)]'
                        }`}
                      >
                        {p.hint}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {tab === 'dress' && (
          <>
            {/* Dresses & Jumpsuits */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                  Dresses &amp; Full Suits
                </h3>
                {hasDress && (
                  <button
                    onClick={() =>
                      onUpdateWardrobe((w) => ({
                        ...w,
                        dress: 'none',
                        top: w.top === 'none' ? 'tshirt' : w.top,
                        bottom: w.bottom === 'none' ? 'trousers' : w.bottom,
                      }))
                    }
                    className="text-[12px] font-medium text-[var(--link)] hover:text-[var(--link-hover)] cursor-pointer"
                  >
                    Switch to Separates
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {DRESS_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onUpdateWardrobe((w) => ({ ...w, dress: item.id }));
                      if (item.id !== 'none') onSelectSlot('dress');
                    }}
                    className={`py-2 px-3 text-[13px] ${appBtnClass(wardrobe.dress === item.id)}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Tops */}
            <section className={`space-y-2.5 ${hasDress ? 'opacity-45 pointer-events-none' : ''}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                  Tops &amp; Bodices
                </h3>
                {hasDress && (
                  <span className="font-mono text-[11px] text-[var(--text-faint)]">
                    LOCKED BY DRESS
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {TOP_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onUpdateWardrobe((w) => ({ ...w, top: item.id }));
                      if (item.id !== 'none') onSelectSlot('top');
                    }}
                    className={`py-2 px-2 text-[13px] ${appBtnClass(wardrobe.top === item.id)}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Outerwear */}
            <section className="space-y-2.5">
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Outerwear &amp; Jackets
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {OUTER_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onUpdateWardrobe((w) => ({ ...w, outer: item.id }));
                      if (item.id !== 'none') onSelectSlot('outer');
                    }}
                    className={`py-2 px-3 text-[13px] ${appBtnClass(wardrobe.outer === item.id)}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Bottoms */}
            <section className={`space-y-2.5 ${hasDress ? 'opacity-45 pointer-events-none' : ''}`}>
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Trousers &amp; Skirts
              </h3>
              <div className="grid grid-cols-3 gap-1.5">
                {BOTTOM_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onUpdateWardrobe((w) => ({ ...w, bottom: item.id }));
                      if (item.id !== 'none') onSelectSlot('bottom');
                    }}
                    className={`py-2 px-2 text-[13px] ${appBtnClass(wardrobe.bottom === item.id)}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Footwear */}
            <section className="space-y-2.5">
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Footwear
              </h3>
              <div className="grid grid-cols-4 gap-1.5">
                {SHOE_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onUpdateWardrobe((w) => ({ ...w, shoes: item.id }));
                      if (item.id !== 'none') onSelectSlot('shoes');
                    }}
                    className={`py-2 px-1.5 text-[12px] ${appBtnClass(wardrobe.shoes === item.id)}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Accessories & Millinery */}
            <section className="space-y-2.5">
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Accessories &amp; Millinery
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { key: 'belt', label: 'Waist Belt' },
                  { key: 'sunglasses', label: 'Runway Shades' },
                  { key: 'necklace', label: 'Gold Choker' },
                  { key: 'handbag', label: 'Atelier Bag' },
                ].map((acc) => {
                  const checked =
                    wardrobe.accessories[acc.key as 'belt' | 'sunglasses' | 'necklace' | 'handbag'];
                  return (
                    <button
                      key={acc.key}
                      onClick={() =>
                        onUpdateWardrobe((w) => ({
                          ...w,
                          accessories: {
                            ...w.accessories,
                            [acc.key]: !checked,
                          },
                        }))
                      }
                      className={`flex items-center justify-between px-3 py-2 text-[13px] ${appBtnClass(checked)}`}
                    >
                      <span>{acc.label}</span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          checked ? 'bg-[var(--btn-primary-text)]' : 'bg-[var(--border-hairline)]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {HAT_ITEMS.map((hat) => (
                  <button
                    key={hat.id}
                    onClick={() => {
                      onUpdateWardrobe((w) => ({
                        ...w,
                        accessories: { ...w.accessories, hat: hat.id },
                      }));
                      if (hat.id !== 'none') onSelectSlot('hat');
                    }}
                    className={`py-1.5 px-2 text-[12px] ${appBtnClass(
                      wardrobe.accessories.hat === hat.id
                    )}`}
                  >
                    Hat: {hat.label}
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {tab === 'fabric' && (
          <>
            {/* Target Garment Layer */}
            <section className="space-y-2.5">
              <div className="flex items-center gap-1.5 font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                <Layers className="w-3.5 h-3.5 text-[var(--text-ink)]" />
                <span>Customize Layer</span>
              </div>
              {activeAvailable.length === 0 ? (
                <div className="p-4 rounded-[12px] bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[14px] leading-[20px] text-[var(--text-body)]">
                  Select a garment in the{' '}
                  <span className="font-medium text-[var(--text-ink)]">Dress</span> tab to
                  configure its textile and pattern.
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {activeAvailable.map((slot) => (
                    <button
                      key={slot.id}
                      onClick={() => onSelectSlot(slot.id)}
                      className={`px-3.5 py-1.5 rounded-[64px] text-[13px] leading-[18px] font-medium border transition-colors cursor-pointer ${
                        currentSlot === slot.id
                          ? 'border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-body)] hover:border-[var(--border-hover)] hover:text-[var(--text-ink)]'
                      }`}
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Primary & Accent Color */}
            <section className="space-y-3 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-[12px] p-4 shadow-[0_1px_1px_rgba(0,0,0,0.04)]">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                  Base Color
                </h3>
                <label className="flex items-center gap-2 text-[12px] text-[var(--text-body)] cursor-pointer">
                  <span className="font-mono uppercase text-[12px] text-[var(--text-ink)]">
                    {currentMat.color}
                  </span>
                  <input
                    type="color"
                    value={currentMat.color}
                    onChange={(e) => onUpdateMaterial(currentSlot, { color: e.target.value })}
                    className="w-6 h-6 rounded-[6px] border border-[var(--border-hairline)] bg-transparent cursor-pointer"
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                {ATELIER_PALETTE.map((swatch) => {
                  const active = currentMat.color.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.hex}
                      title={swatch.name}
                      onClick={() => onUpdateMaterial(currentSlot, { color: swatch.hex })}
                      className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                        active
                          ? 'border-[var(--text-ink)] ring-2 ring-[var(--link)] ring-offset-1 ring-offset-[var(--bg-elevated)] scale-110'
                          : 'border-[var(--border-hairline)] hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>

              {currentMat.pattern !== 'solid' && (
                <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                      Print Accent
                    </h4>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          onUpdateMaterial(currentSlot, {
                            color: currentMat.accentColor,
                            accentColor: currentMat.color,
                          })
                        }
                        className="text-[12px] font-medium px-2 py-0.5 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--border-hover)] text-[var(--text-ink)] cursor-pointer"
                      >
                        Swap
                      </button>
                      <input
                        type="color"
                        value={currentMat.accentColor}
                        onChange={(e) =>
                          onUpdateMaterial(currentSlot, { accentColor: e.target.value })
                        }
                        className="w-6 h-6 rounded-[6px] border border-[var(--border-hairline)] bg-transparent cursor-pointer"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ATELIER_PALETTE.slice(0, 10).map((swatch) => (
                      <button
                        key={`acc-${swatch.hex}`}
                        title={swatch.name}
                        onClick={() =>
                          onUpdateMaterial(currentSlot, { accentColor: swatch.hex })
                        }
                        className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                          currentMat.accentColor.toLowerCase() === swatch.hex.toLowerCase()
                            ? 'border-[var(--text-ink)] ring-2 ring-[var(--link)] ring-offset-1 ring-offset-[var(--bg-elevated)] scale-110'
                            : 'border-[var(--border-hairline)] hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Textile / Fabric Weave */}
            <section className="space-y-2.5">
              <div className="flex items-center gap-1.5 font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                <Scissors className="w-3.5 h-3.5 text-[var(--text-ink)]" />
                <span>Textile &amp; Material</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {FABRIC_OPTIONS.map((fab) => {
                  const active = currentMat.fabric === fab.id;
                  return (
                    <button
                      key={fab.id}
                      onClick={() =>
                        onUpdateMaterial(currentSlot, {
                          fabric: fab.id,
                          opacity: fab.id === 'organza' ? 0.68 : 1.0,
                        })
                      }
                      className={`text-left p-3 rounded-[12px] border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--btn-primary-bg)] border-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--text-ink)] hover:border-[var(--border-hover)]'
                      }`}
                    >
                      <div className="text-[13px] leading-[18px] font-medium">{fab.label}</div>
                      <div
                        className={`text-[11px] leading-[16px] mt-0.5 ${
                          active ? 'opacity-70' : 'text-[var(--text-mute)]'
                        }`}
                      >
                        {fab.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Print / Pattern */}
            <section className="space-y-2.5">
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Print &amp; Pattern
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {PATTERN_OPTIONS.map((pat) => (
                  <button
                    key={pat.id}
                    onClick={() => onUpdateMaterial(currentSlot, { pattern: pat.id })}
                    className={`py-2 px-2.5 text-[13px] ${appBtnClass(
                      currentMat.pattern === pat.id
                    )}`}
                  >
                    {pat.label}
                  </button>
                ))}
              </div>

              {currentMat.pattern !== 'solid' && (
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-[var(--text-body)]">Pattern Scale</span>
                    <span className="font-mono text-[12px] text-[var(--text-ink)]">
                      {currentMat.patternScale.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={2.4}
                    step={0.1}
                    value={currentMat.patternScale}
                    onChange={(e) =>
                      onUpdateMaterial(currentSlot, {
                        patternScale: parseFloat(e.target.value),
                      })
                    }
                    className="w-full atelier-slider"
                  />
                </div>
              )}

              {/* Sheen & Transparency */}
              <div className="space-y-3 pt-3 mt-2 border-t border-[var(--border-hairline)]">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-[var(--text-body)]">Matte / Gloss Finish</span>
                    <span className="font-mono text-[12px] text-[var(--text-ink)]">
                      {currentMat.roughnessOffset > 0 ? '+' : ''}
                      {Math.round(currentMat.roughnessOffset * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-0.25}
                    max={0.25}
                    step={0.02}
                    value={currentMat.roughnessOffset}
                    onChange={(e) =>
                      onUpdateMaterial(currentSlot, {
                        roughnessOffset: parseFloat(e.target.value),
                      })
                    }
                    className="w-full atelier-slider"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-[var(--text-body)]">Sheer Opacity</span>
                    <span className="font-mono text-[12px] text-[var(--text-ink)]">
                      {Math.round(currentMat.opacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.35}
                    max={1}
                    step={0.05}
                    value={currentMat.opacity}
                    onChange={(e) =>
                      onUpdateMaterial(currentSlot, {
                        opacity: parseFloat(e.target.value),
                      })
                    }
                    className="w-full atelier-slider"
                  />
                </div>
              </div>
            </section>
          </>
        )}

        {tab === 'studio' && (
          <>
            {/* Studio Lighting Environment */}
            <section className="space-y-2.5">
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Stage Lighting
              </h3>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    { id: 'editorial', label: 'Studio' },
                    { id: 'golden', label: 'Warm' },
                    { id: 'noir', label: 'Noir' },
                    { id: 'cyber', label: 'Prism' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => onChangeLighting(m.id)}
                    className={`py-2 px-2 text-[13px] ${appBtnClass(lighting === m.id)}`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Curated Runway Presets */}
            <section className="space-y-2.5">
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Curated Lookbook Presets
              </h3>
              <div className="space-y-2">
                {OUTFIT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => onLoadDesign(preset.design)}
                    className="w-full text-left p-4 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] hover:border-[var(--text-ink)] transition-colors cursor-pointer shadow-[0_1px_1px_rgba(0,0,0,0.04)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] leading-[20px] font-semibold tracking-[-0.28px] text-[var(--text-ink)]">
                        {preset.name}
                      </span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded-[64px] bg-[var(--bg-soft)] border border-[var(--border-hairline)] text-[var(--text-body)]">
                        {preset.tag}
                      </span>
                    </div>
                    <p className="text-[12px] leading-[16px] text-[var(--text-body)] mt-1">
                      {preset.subtitle}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            {/* Save Custom Look */}
            <section className="space-y-3 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-[12px] p-4 shadow-[0_1px_1px_rgba(0,0,0,0.04)]">
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Save Custom Collection
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={lookName}
                  onChange={(e) => setLookName(e.target.value)}
                  placeholder="Look name (e.g. Velvet Gala)"
                  className="flex-1 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] rounded-[6px] px-3 py-2 text-[14px] leading-[20px] text-[var(--text-ink)] placeholder:text-[var(--text-faint)] focus:outline-none focus:border-[var(--link)]"
                />
                <button
                  onClick={() => {
                    onSaveLook(lookName.trim() || `Look #${savedLooks.length + 1}`);
                    setLookName('');
                  }}
                  className="flex items-center gap-1.5 px-3 h-9 rounded-[6px] bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-[14px] leading-[20px] font-medium cursor-pointer transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save
                </button>
              </div>

              {savedLooks.length > 0 && (
                <div className="space-y-1.5 pt-2 max-h-40 overflow-y-auto">
                  {savedLooks.map((look) => (
                    <div
                      key={look.id}
                      className="flex items-center justify-between px-3 py-2 rounded-[6px] bg-[var(--bg-canvas)] border border-[var(--border-hairline)]"
                    >
                      <button
                        onClick={() => onLoadDesign(look.design)}
                        className="text-left flex-1 cursor-pointer"
                      >
                        <div className="text-[13px] font-medium text-[var(--text-ink)] hover:text-[var(--link)]">
                          {look.name}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--text-mute)]">
                          {look.createdAt}
                        </div>
                      </button>
                      <button
                        onClick={() => onDeleteLook(look.id)}
                        title="Delete saved look"
                        className="p-1 text-[var(--text-mute)] hover:text-[var(--error)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Export Deliverables */}
            <section className="space-y-2.5">
              <h3 className="font-mono text-[12px] leading-[16px] font-medium uppercase text-[var(--text-mute)]">
                Export Deliverables
              </h3>
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={onExportPng}
                  className="flex items-center justify-between px-3.5 h-10 rounded-[6px] bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[14px] leading-[20px] text-[var(--btn-primary-text)] font-medium cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Camera className="w-4 h-4" />
                    Render Snapshot (PNG)
                  </span>
                  <span className="font-mono text-[11px] opacity-70">PNG</span>
                </button>

                <button
                  onClick={onExportGlb}
                  className="flex items-center justify-between px-3.5 h-10 rounded-[6px] bg-[var(--bg-elevated)] hover:bg-[var(--bg-soft)] border border-[var(--border-hairline)] text-[14px] leading-[20px] text-[var(--text-ink)] font-medium cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Download className="w-4 h-4 text-[var(--text-ink)]" />
                    Export 3D Model (.GLB)
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-mute)]">GLTF</span>
                </button>

                <button
                  onClick={onExportTechPack}
                  className="flex items-center justify-between px-3.5 h-10 rounded-[6px] bg-[var(--bg-elevated)] hover:bg-[var(--bg-soft)] border border-[var(--border-hairline)] text-[14px] leading-[20px] text-[var(--text-ink)] font-medium cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <FileJson className="w-4 h-4 text-[var(--text-body)]" />
                    Export Tech Pack (JSON)
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-mute)]">SPEC</span>
                </button>
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
