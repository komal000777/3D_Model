import type {
  BodyPresetId,
  BodyProfile,
  FabricType,
  FashionDesignState,
  GarmentMaterialConfig,
  HairStyleId,
  PatternType,
  PoseId,
} from '../types/fashion';

export const BODY_PRESETS: Record<
  BodyPresetId,
  {
    label: string;
    description: string;
    values: Pick<BodyProfile, 'height' | 'shoulderWidth' | 'chest' | 'waist' | 'hips'>;
  }
> = {
  feminine: {
    label: 'Runway Classic',
    description: 'Sculpted hourglass runway proportions',
    values: { height: 1.02, shoulderWidth: 0.94, chest: 0.98, waist: 0.86, hips: 1.03 },
  },
  masculine: {
    label: 'Tailored V-Frame',
    description: 'Broad shoulders with tapered waist',
    values: { height: 1.06, shoulderWidth: 1.14, chest: 1.08, waist: 0.98, hips: 0.96 },
  },
  athletic: {
    label: 'Athletic',
    description: 'Balanced muscular & toned silhouette',
    values: { height: 1.0, shoulderWidth: 1.06, chest: 1.04, waist: 0.94, hips: 0.98 },
  },
  curvy: {
    label: 'Sculpted Curve',
    description: 'Fuller bust & hip contours',
    values: { height: 0.98, shoulderWidth: 0.96, chest: 1.14, waist: 0.96, hips: 1.18 },
  },
};

export const SKIN_TONES = [
  { name: 'Porcelain', hex: '#f4d9c6' },
  { name: 'Ivory', hex: '#ecc3a8' },
  { name: 'Warm Sand', hex: '#dba683' },
  { name: 'Golden Olive', hex: '#c68d65' },
  { name: 'Caramel', hex: '#a66d48' },
  { name: 'Chestnut', hex: '#7f4d30' },
  { name: 'Espresso', hex: '#57331f' },
  { name: 'Deep Onyx', hex: '#3d2215' },
];

export const HAIR_COLORS = [
  { name: 'Jet Black', hex: '#18181b' },
  { name: 'Espresso', hex: '#3b2418' },
  { name: 'Chestnut', hex: '#6f4228' },
  { name: 'Honey Blonde', hex: '#d4a65a' },
  { name: 'Platinum', hex: '#e8e4dc' },
  { name: 'Copper Red', hex: '#9f3b22' },
  { name: 'Rose Blush', hex: '#d4748c' },
  { name: 'Cobalt Editorial', hex: '#2852a8' },
];

export const HAIR_STYLES: { id: HairStyleId; label: string }[] = [
  { id: 'bun', label: 'Atelier Bun' },
  { id: 'long', label: 'Long Flowing' },
  { id: 'bob', label: 'Sleek Bob' },
  { id: 'crop', label: 'Textured Crop' },
  { id: 'buzz', label: 'Sculpted Buzz' },
];

export const POSE_OPTIONS: { id: PoseId; label: string; hint: string }[] = [
  { id: 'runway', label: 'Runway Stand', hint: 'Balanced neutral presentation' },
  { id: 'contrapposto', label: 'Contrapposto', hint: 'Classic hip-tilt atelier pose' },
  { id: 'stride', label: 'Catwalk Stride', hint: 'Dynamic forward runway walk' },
  { id: 'power', label: 'Power Stance', hint: 'Wide confident editorial stance' },
  { id: 'editorial', label: 'Editorial Pose', hint: 'Asymmetric lookbook posture' },
];

export const ATELIER_PALETTE = [
  { name: 'Couture Noir', hex: '#18181c' },
  { name: 'Ivory Silk', hex: '#f4efe6' },
  { name: 'Crimson Velvet', hex: '#8f1d2c' },
  { name: 'Cobalt Runway', hex: '#1e3f8a' },
  { name: 'Champagne Gold', hex: '#c8a96e' },
  { name: 'Emerald Satin', hex: '#135742' },
  { name: 'Sage Linen', hex: '#7f937e' },
  { name: 'Terracotta', hex: '#b65438' },
  { name: 'Blush Rose', hex: '#d998a4' },
  { name: 'Lavender Mist', hex: '#8e7db5' },
  { name: 'Indigo Denim', hex: '#2a4165' },
  { name: 'Camel Trench', hex: '#b58d63' },
  { name: 'Slate Charcoal', hex: '#444852' },
  { name: 'Electric Magenta', hex: '#c41e72' },
];

export const FABRIC_OPTIONS: {
  id: FabricType;
  label: string;
  desc: string;
  roughness: number;
  metalness: number;
}[] = [
  { id: 'cotton', label: 'Matte Cotton', desc: 'Crisp breathable weave', roughness: 0.85, metalness: 0.0 },
  { id: 'silk', label: 'Silk Satin', desc: 'Lustrous fluid sheen', roughness: 0.28, metalness: 0.08 },
  { id: 'denim', label: 'Raw Denim', desc: 'Diagonal twill texture', roughness: 0.88, metalness: 0.0 },
  { id: 'tweed', label: 'Bouclé Tweed', desc: 'Textured heritage knit', roughness: 0.92, metalness: 0.02 },
  { id: 'velvet', label: 'Crushed Velvet', desc: 'Deep plush nap', roughness: 0.65, metalness: 0.1 },
  { id: 'leather', label: 'Nappa Leather', desc: 'Supple grain finish', roughness: 0.38, metalness: 0.08 },
  { id: 'sequin', label: 'Metallic Sequin', desc: 'High-sparkle couture', roughness: 0.22, metalness: 0.78 },
  { id: 'organza', label: 'Sheer Organza', desc: 'Translucent crisp weave', roughness: 0.42, metalness: 0.05 },
];

export const PATTERN_OPTIONS: { id: PatternType; label: string }[] = [
  { id: 'solid', label: 'Solid' },
  { id: 'pinstripe', label: 'Pinstripe' },
  { id: 'breton', label: 'Breton Stripe' },
  { id: 'plaid', label: 'Atelier Plaid' },
  { id: 'polka', label: 'Polka Dots' },
  { id: 'floral', label: 'Botanical Floral' },
  { id: 'colorblock', label: 'Colorblock' },
  { id: 'ombre', label: 'Ombré Fade' },
];

export function createDefaultMaterial(
  color = '#18181c',
  fabric: FabricType = 'cotton',
  pattern: PatternType = 'solid',
  accentColor = '#c8a96e'
): GarmentMaterialConfig {
  return {
    color,
    accentColor,
    fabric,
    pattern,
    patternScale: 1.0,
    roughnessOffset: 0,
    opacity: fabric === 'organza' ? 0.68 : 1.0,
  };
}

export const INITIAL_DESIGN: FashionDesignState = {
  name: 'Parisian Tailoring',
  body: {
    preset: 'feminine',
    ...BODY_PRESETS.feminine.values,
    skinTone: '#dba683',
    hairStyle: 'bun',
    hairColor: '#18181b',
    pose: 'contrapposto',
  },
  wardrobe: {
    top: 'turtleneck',
    outer: 'blazer',
    bottom: 'wideLeg',
    dress: 'none',
    shoes: 'heels',
    accessories: {
      belt: true,
      sunglasses: true,
      necklace: false,
      handbag: true,
      hat: 'none',
    },
    materials: {
      top: createDefaultMaterial('#f4efe6', 'silk', 'solid', '#c8a96e'),
      outer: createDefaultMaterial('#18181c', 'tweed', 'pinstripe', '#c8a96e'),
      bottom: createDefaultMaterial('#18181c', 'cotton', 'pinstripe', '#c8a96e'),
      dress: createDefaultMaterial('#8f1d2c', 'silk', 'solid', '#f4efe6'),
      shoes: createDefaultMaterial('#18181c', 'leather', 'solid', '#c8a96e'),
      belt: createDefaultMaterial('#18181c', 'leather', 'solid', '#c8a96e'),
      hat: createDefaultMaterial('#8f1d2c', 'tweed', 'solid', '#18181c'),
    },
  },
};

export const OUTFIT_PRESETS: {
  id: string;
  name: string;
  subtitle: string;
  tag: string;
  design: FashionDesignState;
}[] = [
  {
    id: 'parisian',
    name: 'Parisian Atelier',
    subtitle: 'Pinstripe blazer, silk turtleneck & wide-leg drape',
    tag: 'Tailoring',
    design: INITIAL_DESIGN,
  },
  {
    id: 'gala',
    name: 'Crimson Red Carpet',
    subtitle: 'Floor-sweeping silk gown with statement jewelry',
    tag: 'Couture',
    design: {
      name: 'Crimson Red Carpet',
      body: {
        preset: 'feminine',
        ...BODY_PRESETS.feminine.values,
        skinTone: '#c68d65',
        hairStyle: 'long',
        hairColor: '#3b2418',
        pose: 'editorial',
      },
      wardrobe: {
        top: 'none',
        outer: 'none',
        bottom: 'none',
        dress: 'eveningGown',
        shoes: 'heels',
        accessories: {
          belt: true,
          sunglasses: false,
          necklace: true,
          handbag: false,
          hat: 'none',
        },
        materials: {
          top: createDefaultMaterial('#f4efe6', 'silk', 'solid', '#c8a96e'),
          outer: createDefaultMaterial('#18181c', 'velvet', 'solid', '#c8a96e'),
          bottom: createDefaultMaterial('#18181c', 'silk', 'solid', '#c8a96e'),
          dress: createDefaultMaterial('#8f1d2c', 'velvet', 'ombre', '#2a0810'),
          shoes: createDefaultMaterial('#c8a96e', 'sequin', 'solid', '#f4efe6'),
          belt: createDefaultMaterial('#c8a96e', 'sequin', 'solid', '#f4efe6'),
          hat: createDefaultMaterial('#8f1d2c', 'velvet', 'solid', '#c8a96e'),
        },
      },
    },
  },
  {
    id: 'streetwear',
    name: 'Tokyo Street Drop',
    subtitle: 'Colorblock hoodie, cropped jacket, wide trousers & sneakers',
    tag: 'Streetwear',
    design: {
      name: 'Tokyo Street Drop',
      body: {
        preset: 'athletic',
        ...BODY_PRESETS.athletic.values,
        skinTone: '#ecc3a8',
        hairStyle: 'crop',
        hairColor: '#18181b',
        pose: 'power',
      },
      wardrobe: {
        top: 'hoodie',
        outer: 'croppedJacket',
        bottom: 'wideLeg',
        dress: 'none',
        shoes: 'sneakers',
        accessories: {
          belt: false,
          sunglasses: true,
          necklace: true,
          handbag: false,
          hat: 'none',
        },
        materials: {
          top: createDefaultMaterial('#f4efe6', 'cotton', 'colorblock', '#c41e72'),
          outer: createDefaultMaterial('#18181c', 'leather', 'solid', '#c8a96e'),
          bottom: createDefaultMaterial('#2a4165', 'denim', 'solid', '#f4efe6'),
          dress: createDefaultMaterial('#18181c', 'cotton', 'solid', '#f4efe6'),
          shoes: createDefaultMaterial('#f4efe6', 'leather', 'colorblock', '#c41e72'),
          belt: createDefaultMaterial('#18181c', 'leather', 'solid', '#c8a96e'),
          hat: createDefaultMaterial('#18181c', 'cotton', 'solid', '#f4efe6'),
        },
      },
    },
  },
  {
    id: 'riviera',
    name: 'Riviera Chic',
    subtitle: 'Breton corset top, pleated mini skirt & beret',
    tag: 'Resort',
    design: {
      name: 'Riviera Chic',
      body: {
        preset: 'curvy',
        ...BODY_PRESETS.curvy.values,
        skinTone: '#a66d48',
        hairStyle: 'bob',
        hairColor: '#18181b',
        pose: 'stride',
      },
      wardrobe: {
        top: 'corset',
        outer: 'none',
        bottom: 'pleatedMini',
        dress: 'none',
        shoes: 'boots',
        accessories: {
          belt: true,
          sunglasses: true,
          necklace: false,
          handbag: true,
          hat: 'beret',
        },
        materials: {
          top: createDefaultMaterial('#f4efe6', 'cotton', 'breton', '#1e3f8a'),
          outer: createDefaultMaterial('#b58d63', 'cotton', 'solid', '#18181c'),
          bottom: createDefaultMaterial('#1e3f8a', 'tweed', 'plaid', '#f4efe6'),
          dress: createDefaultMaterial('#1e3f8a', 'silk', 'solid', '#f4efe6'),
          shoes: createDefaultMaterial('#18181c', 'leather', 'solid', '#c8a96e'),
          belt: createDefaultMaterial('#b65438', 'leather', 'solid', '#c8a96e'),
          hat: createDefaultMaterial('#8f1d2c', 'tweed', 'solid', '#18181c'),
        },
      },
    },
  },
  {
    id: 'avantgarde',
    name: 'Metallic Avant-Garde',
    subtitle: 'Trench coat layered over sequin slip & combat boots',
    tag: 'Runway',
    design: {
      name: 'Metallic Avant-Garde',
      body: {
        preset: 'masculine',
        ...BODY_PRESETS.masculine.values,
        skinTone: '#57331f',
        hairStyle: 'buzz',
        hairColor: '#e8e4dc',
        pose: 'runway',
      },
      wardrobe: {
        top: 'turtleneck',
        outer: 'trench',
        bottom: 'trousers',
        dress: 'none',
        shoes: 'boots',
        accessories: {
          belt: true,
          sunglasses: true,
          necklace: true,
          handbag: false,
          hat: 'fedora',
        },
        materials: {
          top: createDefaultMaterial('#18181c', 'organza', 'solid', '#c8a96e'),
          outer: createDefaultMaterial('#b58d63', 'leather', 'solid', '#18181c'),
          bottom: createDefaultMaterial('#18181c', 'leather', 'solid', '#c8a96e'),
          dress: createDefaultMaterial('#c8a96e', 'sequin', 'solid', '#18181c'),
          shoes: createDefaultMaterial('#18181c', 'leather', 'solid', '#c8a96e'),
          belt: createDefaultMaterial('#18181c', 'leather', 'solid', '#c8a96e'),
          hat: createDefaultMaterial('#18181c', 'velvet', 'solid', '#c8a96e'),
        },
      },
    },
  },
];
