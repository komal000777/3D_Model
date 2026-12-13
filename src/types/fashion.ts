export type BodyPresetId = 'feminine' | 'masculine' | 'athletic' | 'curvy';

export type PoseId = 'runway' | 'contrapposto' | 'stride' | 'power' | 'editorial';

export type HairStyleId = 'bun' | 'long' | 'bob' | 'crop' | 'buzz';

export type TopStyle =
  | 'none'
  | 'tshirt'
  | 'tank'
  | 'corset'
  | 'hoodie'
  | 'turtleneck';

export type OuterStyle = 'none' | 'blazer' | 'trench' | 'croppedJacket';

export type BottomStyle =
  | 'none'
  | 'trousers'
  | 'wideLeg'
  | 'midiSkirt'
  | 'pleatedMini'
  | 'shorts';

export type DressStyle = 'none' | 'eveningGown' | 'slipDress' | 'jumpsuit';

export type ShoeStyle = 'none' | 'sneakers' | 'heels' | 'boots';

export type HatStyle = 'none' | 'beret' | 'fedora';

export type FabricType =
  | 'cotton'
  | 'silk'
  | 'denim'
  | 'tweed'
  | 'velvet'
  | 'leather'
  | 'sequin'
  | 'organza';

export type PatternType =
  | 'solid'
  | 'pinstripe'
  | 'breton'
  | 'plaid'
  | 'polka'
  | 'floral'
  | 'colorblock'
  | 'ombre';

export type CustomizableSlot =
  | 'top'
  | 'outer'
  | 'bottom'
  | 'dress'
  | 'shoes'
  | 'belt'
  | 'hat';

export type StudioLightingId = 'editorial' | 'golden' | 'noir' | 'cyber';

export type CameraViewId = 'full' | 'upper' | 'lower' | 'back' | 'threeQuarter';

export interface BodyProfile {
  preset: BodyPresetId;
  height: number; // 0.90 to 1.12 scale
  shoulderWidth: number; // 0.85 to 1.25
  chest: number; // 0.85 to 1.25
  waist: number; // 0.78 to 1.25
  hips: number; // 0.85 to 1.28
  skinTone: string;
  hairStyle: HairStyleId;
  hairColor: string;
  pose: PoseId;
}

export interface GarmentMaterialConfig {
  color: string;
  accentColor: string;
  fabric: FabricType;
  pattern: PatternType;
  patternScale: number; // 0.5 to 2.5
  roughnessOffset: number; // -0.25 to 0.25
  opacity: number; // 0.35 to 1.0
}

export interface AccessoriesConfig {
  belt: boolean;
  sunglasses: boolean;
  necklace: boolean;
  handbag: boolean;
  hat: HatStyle;
}

export interface WardrobeConfig {
  top: TopStyle;
  outer: OuterStyle;
  bottom: BottomStyle;
  dress: DressStyle;
  shoes: ShoeStyle;
  accessories: AccessoriesConfig;
  materials: Record<CustomizableSlot, GarmentMaterialConfig>;
}

export interface FashionDesignState {
  name: string;
  body: BodyProfile;
  wardrobe: WardrobeConfig;
}

export interface SavedLook {
  id: string;
  name: string;
  createdAt: string;
  design: FashionDesignState;
}
