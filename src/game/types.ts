export type ElementType = 'Fire' | 'Nature' | 'Water';
export type Rarity = 'R' | 'SR' | 'SSR';
export type WeaponKind = 'sword' | 'greatsword' | 'staff' | 'bow' | 'scythe' | 'scepter' | 'axe' | 'trident';
export type SkillPattern =
  | 'meteor_shower'
  | 'dragon_slash'
  | 'fire_nova'
  | 'leaf_tornado'
  | 'emerald_vines'
  | 'blossom_heal'
  | 'tidal_wave'
  | 'ice_pillars'
  | 'sky_lightning';

export type SkillTargetType = 'single_enemy' | 'all_enemies' | 'heal_allies' | 'heal_single';

export interface SkillDef {
  name: string;
  description: string;
  target: SkillTargetType;
  multiplier: number; // Damage or heal multiplier based on ATK
  pattern: SkillPattern;
  critBonus?: number;
  healRatio?: number; // Extra heal percentage of target max HP or ATK
  spdBoost?: number;
}

export interface SpriteAppearance {
  headgear: 'helm' | 'hood' | 'circlet' | 'crest' | 'wizard_hat' | 'antlers' | 'crown' | 'halo' | 'tricorn' | 'horns' | 'tiara' | 'visor';
  armorStyle: 'plate' | 'robe' | 'ranger' | 'berserker' | 'royal' | 'astral';
  capeStyle: 'long' | 'tattered' | 'mantle' | 'wings' | 'cloak';
  hairColor: [string, string, string]; // shadow, base, highlight
  skinColor: [string, string, string];
  armorColor: [string, string, string];
  trimColor: [string, string, string];
  capeColor: [string, string, string];
  eyeColor: string;
  accentGlow: string;
}

export interface HeroTemplate {
  id: string;
  name: string;
  title: string;
  element: ElementType;
  rarity: Rarity;
  role: string;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  baseCrit: number; // %
  defaultWeaponId: string;
  basicName: string;
  skill: SkillDef;
  ultimate: SkillDef;
  appearance: SpriteAppearance;
}

export interface OwnedHero {
  heroId: string;
  level: number;
  xp: number;
  awakening: number; // 0 to 5 from duplicates
  equippedWeaponInstanceId: string | null;
}

export interface WeaponTemplate {
  id: string;
  name: string;
  rarity: Rarity;
  kind: WeaponKind;
  elementHint: ElementType | 'Neutral';
  baseAtk: number;
  baseCrit: number; // %
  baseSpd: number;
  colors: {
    outline: string;
    bladeShadow: string;
    bladeBase: string;
    bladeHighlight: string;
    hilt: string;
    gem: string;
  };
  description: string;
}

export interface OwnedWeapon {
  instanceId: string;
  weaponId: string;
  enhanceLevel: number; // 0 to 15
}

export interface EnemyTemplate {
  id: string;
  name: string;
  element: ElementType;
  isBoss?: boolean;
  isMidBoss?: boolean;
  scale?: number;
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  skillPattern: SkillPattern;
  skillName: string;
  weaponKind: WeaponKind;
  appearance: SpriteAppearance;
}

export interface WorldDef {
  id: number; // 1 to 5
  name: string;
  subtitle: string;
  theme: 'forest' | 'magma' | 'sunken' | 'celestial' | 'eclipse';
  accentColor: string;
  bossName: string;
}

export interface StageDef {
  stageNumber: number; // 1 to 50
  worldId: number;
  name: string;
  isMidBoss: boolean;
  isChapterBoss: boolean;
  enemies: Array<{
    templateId: string;
    level: number;
  }>;
  recommendedPower: number;
  goldReward: number;
  gemRewardFirst: number;
  gemRewardRepeat: number;
}

export interface SaveState {
  gems: number;
  gold: number;
  ownedHeroes: Record<string, OwnedHero>;
  ownedWeapons: OwnedWeapon[];
  squad: [string | null, string | null, string | null]; // heroIds
  highestClearedStage: number; // 0 to 50
  stageStars: Record<number, number>; // stageNumber -> 1..3
  totalPulls: number;
  muted: boolean;
}

export interface BattleUnit {
  uid: string;
  side: 'ally' | 'enemy';
  name: string;
  title: string;
  element: ElementType;
  rarity?: Rarity;
  level: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  crit: number;
  energy: number; // 0 to 100
  isBoss: boolean;
  scale: number;
  appearance: SpriteAppearance;
  weaponTemplate: WeaponTemplate;
  weaponEnhance: number;
  basicName: string;
  skill: SkillDef;
  ultimate: SkillDef;
  // Animation runtime state
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  dashX: number;
  dashY: number;
  hitFlash: number; // 0..1
  swingProgress: number; // 0..1
  castGlow: number; // 0..1
  bobPhase: number;
  alive: boolean;
  deathAlpha: number;
  atkBuffTurns: number;
  spdBuffTurns: number;
}
