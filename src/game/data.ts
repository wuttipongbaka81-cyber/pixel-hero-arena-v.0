import {
  ElementType,
  EnemyTemplate,
  HeroTemplate,
  OwnedHero,
  OwnedWeapon,
  SaveState,
  StageDef,
  WeaponTemplate,
  WorldDef,
} from './types';

// ============================================================================
// WEAPONS (18 Detailed 20x20 Pixel Weapons across R, SR, SSR)
// ============================================================================
export const WEAPONS: WeaponTemplate[] = [
  // R Weapons (6)
  {
    id: 'wp_iron_sword',
    name: 'Iron Broadsword',
    rarity: 'R',
    kind: 'sword',
    elementHint: 'Neutral',
    baseAtk: 18,
    baseCrit: 3,
    baseSpd: 2,
    colors: {
      outline: '#121520',
      bladeShadow: '#64748b',
      bladeBase: '#cbd5e1',
      bladeHighlight: '#f8fafc',
      hilt: '#b45309',
      gem: '#38bdf8',
    },
    description: 'Balanced steel blade forged for frontline knights.',
  },
  {
    id: 'wp_oak_bow',
    name: 'Oak Ranger Bow',
    rarity: 'R',
    kind: 'bow',
    elementHint: 'Nature',
    baseAtk: 16,
    baseCrit: 6,
    baseSpd: 5,
    colors: {
      outline: '#14110c',
      bladeShadow: '#713f12',
      bladeBase: '#a16207',
      bladeHighlight: '#eab308',
      hilt: '#15803d',
      gem: '#4ade80',
    },
    description: 'Supple forestwood bow strung with enchanted silk.',
  },
  {
    id: 'wp_apprentice_staff',
    name: 'Apprentice Staff',
    rarity: 'R',
    kind: 'staff',
    elementHint: 'Water',
    baseAtk: 17,
    baseCrit: 4,
    baseSpd: 4,
    colors: {
      outline: '#111625',
      bladeShadow: '#475569',
      bladeBase: '#94a3b8',
      bladeHighlight: '#e2e8f0',
      hilt: '#7c2d12',
      gem: '#38bdf8',
    },
    description: 'Channels clear mana streams into swift spells.',
  },
  {
    id: 'wp_copper_axe',
    name: 'Copper Battleaxe',
    rarity: 'R',
    kind: 'axe',
    elementHint: 'Fire',
    baseAtk: 21,
    baseCrit: 4,
    baseSpd: 1,
    colors: {
      outline: '#1a0f0a',
      bladeShadow: '#9a3412',
      bladeBase: '#ea580c',
      bladeHighlight: '#fdba74',
      hilt: '#78350f',
      gem: '#facc15',
    },
    description: 'Heavy double-bitted war axe with fierce chopping power.',
  },
  {
    id: 'wp_coral_spear',
    name: 'Coral Trident',
    rarity: 'R',
    kind: 'trident',
    elementHint: 'Water',
    baseAtk: 19,
    baseCrit: 3,
    baseSpd: 3,
    colors: {
      outline: '#0d1a26',
      bladeShadow: '#0369a1',
      bladeBase: '#38bdf8',
      bladeHighlight: '#bae6fd',
      hilt: '#0f766e',
      gem: '#f472b6',
    },
    description: 'Three-pronged reef spear carried by tide guardians.',
  },
  {
    id: 'wp_forest_scythe',
    name: 'Thorn Sickle',
    rarity: 'R',
    kind: 'scythe',
    elementHint: 'Nature',
    baseAtk: 18,
    baseCrit: 5,
    baseSpd: 4,
    colors: {
      outline: '#0e1a12',
      bladeShadow: '#166534',
      bladeBase: '#22c55e',
      bladeHighlight: '#bbf7d0',
      hilt: '#713f12',
      gem: '#a3e635',
    },
    description: 'Curved emerald blade that slices swiftly through armor.',
  },

  // SR Weapons (6)
  {
    id: 'wp_crimson_flameblade',
    name: 'Crimson Flameblade',
    rarity: 'SR',
    kind: 'sword',
    elementHint: 'Fire',
    baseAtk: 34,
    baseCrit: 7,
    baseSpd: 5,
    colors: {
      outline: '#1e0b0b',
      bladeShadow: '#b91c1c',
      bladeBase: '#ef4444',
      bladeHighlight: '#fde047',
      hilt: '#f59e0b',
      gem: '#fef08a',
    },
    description: 'Forged in volcanic embers; leaves scorching trails on impact.',
  },
  {
    id: 'wp_glacier_longbow',
    name: 'Glacier Longbow',
    rarity: 'SR',
    kind: 'bow',
    elementHint: 'Water',
    baseAtk: 31,
    baseCrit: 10,
    baseSpd: 8,
    colors: {
      outline: '#091926',
      bladeShadow: '#0284c7',
      bladeBase: '#38bdf8',
      bladeHighlight: '#f0f9ff',
      hilt: '#1e3a8a',
      gem: '#a5f3fc',
    },
    description: 'Carved from eternal permafrost with razor-sharp precision.',
  },
  {
    id: 'wp_elder_staff',
    name: 'Emerald Elder Staff',
    rarity: 'SR',
    kind: 'staff',
    elementHint: 'Nature',
    baseAtk: 32,
    baseCrit: 6,
    baseSpd: 7,
    colors: {
      outline: '#0a1c12',
      bladeShadow: '#15803d',
      bladeBase: '#22c55e',
      bladeHighlight: '#dcfce7',
      hilt: '#92400e',
      gem: '#34d399',
    },
    description: 'Crowned by a living heartwood crystal brimming with vitality.',
  },
  {
    id: 'wp_tempest_axe',
    name: 'Tempest Cleaver',
    rarity: 'SR',
    kind: 'axe',
    elementHint: 'Fire',
    baseAtk: 38,
    baseCrit: 8,
    baseSpd: 3,
    colors: {
      outline: '#1c0e09',
      bladeShadow: '#c2410c',
      bladeBase: '#f97316',
      bladeHighlight: '#fef08a',
      hilt: '#334155',
      gem: '#ef4444',
    },
    description: 'Massive molten war-axe that shatters enemy shields.',
  },
  {
    id: 'wp_sapphire_scepter',
    name: 'Sapphire Scepter',
    rarity: 'SR',
    kind: 'scepter',
    elementHint: 'Water',
    baseAtk: 30,
    baseCrit: 7,
    baseSpd: 9,
    colors: {
      outline: '#0d152a',
      bladeShadow: '#1d4ed8',
      bladeBase: '#60a5fa',
      bladeHighlight: '#eff6ff',
      hilt: '#eab308',
      gem: '#67e8f9',
    },
    description: 'Royal sea-mage scepter humming with tempest harmonics.',
  },
  {
    id: 'wp_obsidian_scythe',
    name: 'Obsidian War Scythe',
    rarity: 'SR',
    kind: 'scythe',
    elementHint: 'Nature',
    baseAtk: 35,
    baseCrit: 9,
    baseSpd: 6,
    colors: {
      outline: '#120b1c',
      bladeShadow: '#4c1d95',
      bladeBase: '#8b5cf6',
      bladeHighlight: '#e9d5ff',
      hilt: '#334155',
      gem: '#2dd4bf',
    },
    description: 'Wicked crescent scythe tempered in shadow-jade flames.',
  },

  // SSR Weapons (6)
  {
    id: 'wp_sunfire_greatsword',
    name: 'Sunfire Greatsword',
    rarity: 'SSR',
    kind: 'greatsword',
    elementHint: 'Fire',
    baseAtk: 58,
    baseCrit: 12,
    baseSpd: 7,
    colors: {
      outline: '#1c0905',
      bladeShadow: '#dc2626',
      bladeBase: '#fb923c',
      bladeHighlight: '#fef9c3',
      hilt: '#fbbf24',
      gem: '#ffedd5',
    },
    description: 'Mythic solar claymore radiating blinding starfire.',
  },
  {
    id: 'wp_astral_moon_staff',
    name: 'Astral Moon Staff',
    rarity: 'SSR',
    kind: 'staff',
    elementHint: 'Water',
    baseAtk: 54,
    baseCrit: 11,
    baseSpd: 12,
    colors: {
      outline: '#0c0b24',
      bladeShadow: '#4338ca',
      bladeBase: '#818cf8',
      bladeHighlight: '#f5f3ff',
      hilt: '#cbd5e1',
      gem: '#38bdf8',
    },
    description: 'Crescent moon relic channeling celestial starlight tides.',
  },
  {
    id: 'wp_void_reaper_scythe',
    name: 'Void Reaper Scythe',
    rarity: 'SSR',
    kind: 'scythe',
    elementHint: 'Fire',
    baseAtk: 60,
    baseCrit: 15,
    baseSpd: 8,
    colors: {
      outline: '#12071a',
      bladeShadow: '#6d28d9',
      bladeBase: '#c084fc',
      bladeHighlight: '#fdf4ff',
      hilt: '#f59e0b',
      gem: '#f43f5e',
    },
    description: 'Eclipse-forged reaper blade that tears through reality.',
  },
  {
    id: 'wp_sacred_angel_scepter',
    name: 'Sacred Angel Scepter',
    rarity: 'SSR',
    kind: 'scepter',
    elementHint: 'Nature',
    baseAtk: 52,
    baseCrit: 10,
    baseSpd: 13,
    colors: {
      outline: '#1b1407',
      bladeShadow: '#ca8a04',
      bladeBase: '#fde047',
      bladeHighlight: '#ffffff',
      hilt: '#10b981',
      gem: '#f472b6',
    },
    description: 'Winged seraphim scepter blessing allies with divine radiance.',
  },
  {
    id: 'wp_leviathan_trident',
    name: 'Leviathan Trident',
    rarity: 'SSR',
    kind: 'trident',
    elementHint: 'Water',
    baseAtk: 56,
    baseCrit: 12,
    baseSpd: 10,
    colors: {
      outline: '#061523',
      bladeShadow: '#0e7490',
      bladeBase: '#22d3ee',
      bladeHighlight: '#ecfeff',
      hilt: '#f59e0b',
      gem: '#3b82f6',
    },
    description: 'Sovereign trident commanding crashing abyssal maelstroms.',
  },
  {
    id: 'wp_worldtree_bow',
    name: 'Worldtree Bow',
    rarity: 'SSR',
    kind: 'bow',
    elementHint: 'Nature',
    baseAtk: 55,
    baseCrit: 14,
    baseSpd: 11,
    colors: {
      outline: '#08180d',
      bladeShadow: '#059669',
      bladeBase: '#34d399',
      bladeHighlight: '#ecfdf5',
      hilt: '#fbbf24',
      gem: '#fbcfe8',
    },
    description: 'Sacred blossom bow firing storm-fast emerald arrows.',
  },
];

export const WEAPON_MAP: Record<string, WeaponTemplate> = Object.fromEntries(
  WEAPONS.map((w) => [w.id, w])
);

// ============================================================================
// HEROES (14 High-Detail Pixel Heroes across Fire, Nature, Water)
// ============================================================================
export const HEROES: HeroTemplate[] = [
  // R Heroes (4 - including 3 starters)
  {
    id: 'ignis',
    name: 'Ignis',
    title: 'Crimson Vanguard',
    element: 'Fire',
    rarity: 'R',
    role: 'Vanguard',
    baseHp: 560,
    baseAtk: 92,
    baseDef: 34,
    baseSpd: 104,
    baseCrit: 12,
    defaultWeaponId: 'wp_iron_sword',
    basicName: 'Ember Slash',
    skill: {
      name: 'Flame Cleave',
      description: 'Scorching slash dealing 175% ATK Fire damage to one foe.',
      target: 'single_enemy',
      multiplier: 1.75,
      pattern: 'dragon_slash',
      critBonus: 10,
    },
    ultimate: {
      name: 'Inferno Meteor Strike',
      description: 'Summons flaming meteors dealing 210% ATK Fire damage to all foes.',
      target: 'all_enemies',
      multiplier: 2.1,
      pattern: 'meteor_shower',
    },
    appearance: {
      headgear: 'helm',
      armorStyle: 'plate',
      capeStyle: 'long',
      hairColor: ['#7f1d1d', '#dc2626', '#fca5a5'],
      skinColor: ['#c28b6b', '#f1c29f', '#fde0c8'],
      armorColor: ['#334155', '#64748b', '#cbd5e1'],
      trimColor: ['#92400e', '#f59e0b', '#fef08a'],
      capeColor: ['#7f1d1d', '#dc2626', '#f87171'],
      eyeColor: '#fde047',
      accentGlow: '#f97316',
    },
  },
  {
    id: 'sylvi',
    name: 'Sylvi',
    title: 'Emerald Ranger',
    element: 'Nature',
    rarity: 'R',
    role: 'Ranger',
    baseHp: 470,
    baseAtk: 98,
    baseDef: 26,
    baseSpd: 122,
    baseCrit: 18,
    defaultWeaponId: 'wp_oak_bow',
    basicName: 'Leaf Shot',
    skill: {
      name: 'Vine Snare',
      description: 'Deals 165% ATK Nature damage and boosts self SPD.',
      target: 'single_enemy',
      multiplier: 1.65,
      pattern: 'emerald_vines',
      spdBoost: 15,
    },
    ultimate: {
      name: 'Gale of Thorns',
      description: 'Unleashes a razor leaf tornado for 205% ATK Nature damage to all foes.',
      target: 'all_enemies',
      multiplier: 2.05,
      pattern: 'leaf_tornado',
      critBonus: 15,
    },
    appearance: {
      headgear: 'hood',
      armorStyle: 'ranger',
      capeStyle: 'cloak',
      hairColor: ['#78350f', '#b45309', '#fde047'],
      skinColor: ['#c68e6e', '#f5c7a7', '#ffe4d0'],
      armorColor: ['#14532d', '#16a34a', '#86efac'],
      trimColor: ['#713f12', '#ca8a04', '#fef08a'],
      capeColor: ['#064e3b', '#059669', '#34d399'],
      eyeColor: '#4ade80',
      accentGlow: '#22c55e',
    },
  },
  {
    id: 'marina',
    name: 'Marina',
    title: 'Tide Priestess',
    element: 'Water',
    rarity: 'R',
    role: 'Healer',
    baseHp: 530,
    baseAtk: 84,
    baseDef: 30,
    baseSpd: 110,
    baseCrit: 10,
    defaultWeaponId: 'wp_apprentice_staff',
    basicName: 'Aqua Bolt',
    skill: {
      name: 'Healing Tide',
      description: 'Restores 145% ATK HP to all allies with soothing mist.',
      target: 'heal_allies',
      multiplier: 1.45,
      pattern: 'blossom_heal',
    },
    ultimate: {
      name: 'Oceanic Sanctuary',
      description: 'Massive tidal wave healing all allies for 230% ATK HP.',
      target: 'heal_allies',
      multiplier: 2.3,
      pattern: 'blossom_heal',
    },
    appearance: {
      headgear: 'circlet',
      armorStyle: 'robe',
      capeStyle: 'mantle',
      hairColor: ['#1e3a8a', '#3b82f6', '#bae6fd'],
      skinColor: ['#c89378', '#f5ccb4', '#ffe8db'],
      armorColor: ['#0369a1', '#0ea5e9', '#bae6fd'],
      trimColor: ['#475569', '#cbd5e1', '#ffffff'],
      capeColor: ['#164e63', '#06b6d4', '#67e8f9'],
      eyeColor: '#38bdf8',
      accentGlow: '#38bdf8',
    },
  },
  {
    id: 'bram',
    name: 'Bram',
    title: 'Cinder Berserker',
    element: 'Fire',
    rarity: 'R',
    role: 'Bruiser',
    baseHp: 600,
    baseAtk: 100,
    baseDef: 30,
    baseSpd: 96,
    baseCrit: 15,
    defaultWeaponId: 'wp_copper_axe',
    basicName: 'Heavy Chop',
    skill: {
      name: 'Ember Bash',
      description: 'Crushing overhead smash for 190% ATK Fire damage.',
      target: 'single_enemy',
      multiplier: 1.9,
      pattern: 'fire_nova',
      critBonus: 12,
    },
    ultimate: {
      name: 'Volcanic Rupture',
      description: 'Erupts magma beneath all enemies for 215% ATK Fire damage.',
      target: 'all_enemies',
      multiplier: 2.15,
      pattern: 'meteor_shower',
    },
    appearance: {
      headgear: 'crest',
      armorStyle: 'berserker',
      capeStyle: 'tattered',
      hairColor: ['#9a3412', '#ea580c', '#fed7aa'],
      skinColor: ['#ad7454', '#d99e7d', '#f5c7ab'],
      armorColor: ['#451a03', '#78350f', '#b45309'],
      trimColor: ['#92400e', '#f59e0b', '#fde047'],
      capeColor: ['#7c2d12', '#c2410c', '#fb923c'],
      eyeColor: '#fbbf24',
      accentGlow: '#ef4444',
    },
  },

  // SR Heroes (5)
  {
    id: 'pyra',
    name: 'Pyra',
    title: 'Ruby Pyromancer',
    element: 'Fire',
    rarity: 'SR',
    role: 'Mage',
    baseHp: 540,
    baseAtk: 124,
    baseDef: 28,
    baseSpd: 114,
    baseCrit: 18,
    defaultWeaponId: 'wp_crimson_flameblade',
    basicName: 'Spark Bolt',
    skill: {
      name: 'Fireball Barrage',
      description: 'Rains fiery blasts on all enemies for 145% ATK Fire damage.',
      target: 'all_enemies',
      multiplier: 1.45,
      pattern: 'fire_nova',
    },
    ultimate: {
      name: 'Solar Dragon Breath',
      description: 'Incinerates all enemies with 255% ATK blazing Fire damage.',
      target: 'all_enemies',
      multiplier: 2.55,
      pattern: 'meteor_shower',
      critBonus: 15,
    },
    appearance: {
      headgear: 'wizard_hat',
      armorStyle: 'robe',
      capeStyle: 'mantle',
      hairColor: ['#991b1b', '#ef4444', '#fecaca'],
      skinColor: ['#c58c6c', '#f3c5a6', '#ffe4d1'],
      armorColor: ['#7f1d1d', '#b91c1c', '#f87171'],
      trimColor: ['#b45309', '#fbbf24', '#fef9c3'],
      capeColor: ['#450a0a', '#991b1b', '#ef4444'],
      eyeColor: '#fef08a',
      accentGlow: '#fb923c',
    },
  },
  {
    id: 'thorne',
    name: 'Thorne',
    title: 'Ancient Warden',
    element: 'Nature',
    rarity: 'SR',
    role: 'Druid',
    baseHp: 640,
    baseAtk: 108,
    baseDef: 42,
    baseSpd: 106,
    baseCrit: 14,
    defaultWeaponId: 'wp_elder_staff',
    basicName: 'Root Strike',
    skill: {
      name: 'Emerald Bind',
      description: 'Strikes one foe for 195% ATK Nature damage with thorn vines.',
      target: 'single_enemy',
      multiplier: 1.95,
      pattern: 'emerald_vines',
    },
    ultimate: {
      name: 'World Tree Blossom',
      description: 'Heals all allies for 240% ATK HP with sacred cherry blossoms.',
      target: 'heal_allies',
      multiplier: 2.4,
      pattern: 'blossom_heal',
    },
    appearance: {
      headgear: 'antlers',
      armorStyle: 'royal',
      capeStyle: 'mantle',
      hairColor: ['#064e3b', '#10b981', '#a7f3d0'],
      skinColor: ['#b68265', '#e4b79b', '#fad7c0'],
      armorColor: ['#14532d', '#15803d', '#4ade80'],
      trimColor: ['#713f12', '#d97706', '#fde047'],
      capeColor: ['#052e16', '#166534', '#22c55e'],
      eyeColor: '#a7f3d0',
      accentGlow: '#10b981',
    },
  },
  {
    id: 'kaelen',
    name: 'Kaelen',
    title: 'Frostblade Duelist',
    element: 'Water',
    rarity: 'SR',
    role: 'Assassin',
    baseHp: 560,
    baseAtk: 128,
    baseDef: 30,
    baseSpd: 126,
    baseCrit: 24,
    defaultWeaponId: 'wp_sapphire_scepter',
    basicName: 'Frost Cut',
    skill: {
      name: 'Glacial Thrust',
      description: 'Piercing strike dealing 210% ATK Water damage with +25% CRIT.',
      target: 'single_enemy',
      multiplier: 2.1,
      pattern: 'ice_pillars',
      critBonus: 25,
    },
    ultimate: {
      name: 'Absolute Zero Pillars',
      description: 'Shatters crystal ice pillars across all foes for 245% ATK Water damage.',
      target: 'all_enemies',
      multiplier: 2.45,
      pattern: 'ice_pillars',
      critBonus: 20,
    },
    appearance: {
      headgear: 'circlet',
      armorStyle: 'plate',
      capeStyle: 'long',
      hairColor: ['#1e3a8a', '#60a5fa', '#eff6ff'],
      skinColor: ['#c58c6c', '#f3c5a6', '#ffe4d1'],
      armorColor: ['#1e293b', '#3b82f6', '#93c5fd'],
      trimColor: ['#475569', '#e2e8f0', '#ffffff'],
      capeColor: ['#172554', '#1d4ed8', '#60a5fa'],
      eyeColor: '#67e8f9',
      accentGlow: '#38bdf8',
    },
  },
  {
    id: 'zephyra',
    name: 'Zephyra',
    title: 'Wind Dancer',
    element: 'Nature',
    rarity: 'SR',
    role: 'Assassin',
    baseHp: 535,
    baseAtk: 126,
    baseDef: 27,
    baseSpd: 132,
    baseCrit: 22,
    defaultWeaponId: 'wp_obsidian_scythe',
    basicName: 'Gale Edge',
    skill: {
      name: 'Razor Leaf Whirl',
      description: 'Spinning cyclone dealing 150% ATK Nature damage to all enemies.',
      target: 'all_enemies',
      multiplier: 1.5,
      pattern: 'leaf_tornado',
    },
    ultimate: {
      name: 'Tempest Blossom',
      description: 'Lethal wind barrage dealing 285% ATK Nature damage to one enemy.',
      target: 'single_enemy',
      multiplier: 2.85,
      pattern: 'leaf_tornado',
      critBonus: 25,
    },
    appearance: {
      headgear: 'hood',
      armorStyle: 'ranger',
      capeStyle: 'tattered',
      hairColor: ['#065f46', '#34d399', '#d1fae5'],
      skinColor: ['#c58c6c', '#f3c5a6', '#ffe4d1'],
      armorColor: ['#064e3b', '#059669', '#6ee7b7'],
      trimColor: ['#b45309', '#fbbf24', '#fef08a'],
      capeColor: ['#0f766e', '#14b8a6', '#5eead4'],
      eyeColor: '#fde047',
      accentGlow: '#34d399',
    },
  },
  {
    id: 'caspian',
    name: 'Caspian',
    title: 'Storm Admiral',
    element: 'Water',
    rarity: 'SR',
    role: 'Invoker',
    baseHp: 585,
    baseAtk: 120,
    baseDef: 33,
    baseSpd: 116,
    baseCrit: 16,
    defaultWeaponId: 'wp_glacier_longbow',
    basicName: 'Wave Shot',
    skill: {
      name: 'Tidal Surge',
      description: 'Crashing wave sweeping all foes for 145% ATK Water damage.',
      target: 'all_enemies',
      multiplier: 1.45,
      pattern: 'tidal_wave',
    },
    ultimate: {
      name: 'Leviathan Tempest',
      description: 'Calls sky lightning upon all enemies for 250% ATK Water damage.',
      target: 'all_enemies',
      multiplier: 2.5,
      pattern: 'sky_lightning',
      critBonus: 15,
    },
    appearance: {
      headgear: 'tricorn',
      armorStyle: 'royal',
      capeStyle: 'long',
      hairColor: ['#1e293b', '#475569', '#94a3b8'],
      skinColor: ['#b68265', '#e4b79b', '#fad7c0'],
      armorColor: ['#0f172a', '#1e40af', '#60a5fa'],
      trimColor: ['#92400e', '#f59e0b', '#fef08a'],
      capeColor: ['#0c4a6e', '#0284c7', '#38bdf8'],
      eyeColor: '#7dd3fc',
      accentGlow: '#0ea5e9',
    },
  },

  // SSR Heroes (5)
  {
    id: 'solarius',
    name: 'Solarius',
    title: 'Dragon Paladin',
    element: 'Fire',
    rarity: 'SSR',
    role: 'Champion',
    baseHp: 720,
    baseAtk: 148,
    baseDef: 45,
    baseSpd: 122,
    baseCrit: 22,
    defaultWeaponId: 'wp_sunfire_greatsword',
    basicName: 'Solar Strike',
    skill: {
      name: 'Sunfire Judgment',
      description: 'Blazing crescent wave dealing 175% ATK Fire damage to all enemies.',
      target: 'all_enemies',
      multiplier: 1.75,
      pattern: 'dragon_slash',
      critBonus: 15,
    },
    ultimate: {
      name: 'Supernova Dragon Slash',
      description: 'Unleashes meteor fire & dragon slash for 310% ATK AoE Fire damage!',
      target: 'all_enemies',
      multiplier: 3.1,
      pattern: 'meteor_shower',
      critBonus: 25,
    },
    appearance: {
      headgear: 'crown',
      armorStyle: 'plate',
      capeStyle: 'wings',
      hairColor: ['#b45309', '#f59e0b', '#fef08a'],
      skinColor: ['#c58c6c', '#f3c5a6', '#ffe4d1'],
      armorColor: ['#7f1d1d', '#dc2626', '#fca5a5'],
      trimColor: ['#b45309', '#fbbf24', '#ffffff'],
      capeColor: ['#991b1b', '#f97316', '#fde047'],
      eyeColor: '#fef08a',
      accentGlow: '#f59e0b',
    },
  },
  {
    id: 'aurelia',
    name: 'Aurelia',
    title: 'Sacred Empress',
    element: 'Nature',
    rarity: 'SSR',
    role: 'Arch-Healer',
    baseHp: 690,
    baseAtk: 142,
    baseDef: 40,
    baseSpd: 128,
    baseCrit: 18,
    defaultWeaponId: 'wp_sacred_angel_scepter',
    basicName: 'Petal Ray',
    skill: {
      name: 'Sakura Renewal',
      description: 'Heals all allies for 185% ATK HP and raises team ATK.',
      target: 'heal_allies',
      multiplier: 1.85,
      pattern: 'blossom_heal',
    },
    ultimate: {
      name: "Eden's Grand Bloom",
      description: 'Heals all allies for 320% ATK HP in a shower of golden sakura petals!',
      target: 'heal_allies',
      multiplier: 3.2,
      pattern: 'blossom_heal',
    },
    appearance: {
      headgear: 'halo',
      armorStyle: 'royal',
      capeStyle: 'wings',
      hairColor: ['#be185d', '#f472b6', '#fce7f3'],
      skinColor: ['#c89378', '#f5ccb4', '#ffe8db'],
      armorColor: ['#047857', '#10b981', '#a7f3d0'],
      trimColor: ['#b45309', '#fde047', '#ffffff'],
      capeColor: ['#ecfdf5', '#6ee7b7', '#f9a8d4'],
      eyeColor: '#34d399',
      accentGlow: '#f472b6',
    },
  },
  {
    id: 'nereus',
    name: 'Nereus',
    title: 'Abyssal Sovereign',
    element: 'Water',
    rarity: 'SSR',
    role: 'Sovereign',
    baseHp: 710,
    baseAtk: 146,
    baseDef: 42,
    baseSpd: 125,
    baseCrit: 20,
    defaultWeaponId: 'wp_leviathan_trident',
    basicName: 'Tide Lance',
    skill: {
      name: 'Abyssal Vortex',
      description: 'Crashing tidal wave hitting all foes for 170% ATK Water damage.',
      target: 'all_enemies',
      multiplier: 1.7,
      pattern: 'tidal_wave',
    },
    ultimate: {
      name: 'Maelstrom Cataclysm',
      description: 'Summons sky lightning & tidal fury for 305% ATK AoE Water damage!',
      target: 'all_enemies',
      multiplier: 3.05,
      pattern: 'sky_lightning',
      critBonus: 20,
    },
    appearance: {
      headgear: 'crown',
      armorStyle: 'royal',
      capeStyle: 'long',
      hairColor: ['#0e7490', '#22d3ee', '#cffafe'],
      skinColor: ['#b68265', '#e4b79b', '#fad7c0'],
      armorColor: ['#0c4a6e', '#0284c7', '#7dd3fc'],
      trimColor: ['#b45309', '#fbbf24', '#fef08a'],
      capeColor: ['#1e1b4b', '#1d4ed8', '#38bdf8'],
      eyeColor: '#22d3ee',
      accentGlow: '#06b6d4',
    },
  },
  {
    id: 'valkor',
    name: 'Valkor',
    title: 'Eclipse Phoenix',
    element: 'Fire',
    rarity: 'SSR',
    role: 'Reaper',
    baseHp: 675,
    baseAtk: 156,
    baseDef: 36,
    baseSpd: 130,
    baseCrit: 28,
    defaultWeaponId: 'wp_void_reaper_scythe',
    basicName: 'Cinder Cleave',
    skill: {
      name: 'Cinder Nova',
      description: 'Devastating strike dealing 245% ATK Fire damage with +30% CRIT.',
      target: 'single_enemy',
      multiplier: 2.45,
      pattern: 'dragon_slash',
      critBonus: 30,
    },
    ultimate: {
      name: 'Phoenix Apocalypse',
      description: 'Rains cataclysmic meteors across all foes for 315% ATK Fire damage!',
      target: 'all_enemies',
      multiplier: 3.15,
      pattern: 'meteor_shower',
      critBonus: 25,
    },
    appearance: {
      headgear: 'visor',
      armorStyle: 'astral',
      capeStyle: 'wings',
      hairColor: ['#581c87', '#a855f7', '#f3e8ff'],
      skinColor: ['#b68265', '#e4b79b', '#fad7c0'],
      armorColor: ['#1e1b4b', '#4c1d95', '#a855f7'],
      trimColor: ['#c2410c', '#fb923c', '#fef08a'],
      capeColor: ['#7f1d1d', '#ef4444', '#fbbf24'],
      eyeColor: '#fb7185',
      accentGlow: '#f43f5e',
    },
  },
  {
    id: 'selene',
    name: 'Selene',
    title: 'Astral Oracle',
    element: 'Water',
    rarity: 'SSR',
    role: 'Archmage',
    baseHp: 660,
    baseAtk: 152,
    baseDef: 35,
    baseSpd: 134,
    baseCrit: 24,
    defaultWeaponId: 'wp_astral_moon_staff',
    basicName: 'Moonbeam',
    skill: {
      name: 'Starfall Prism',
      description: 'Shatters crystal ice across all foes for 175% ATK Water damage.',
      target: 'all_enemies',
      multiplier: 1.75,
      pattern: 'ice_pillars',
      critBonus: 15,
    },
    ultimate: {
      name: 'Celestial Eclipse',
      description: 'Drops astral frost pillars on all foes for 310% ATK Water damage!',
      target: 'all_enemies',
      multiplier: 3.1,
      pattern: 'ice_pillars',
      critBonus: 25,
    },
    appearance: {
      headgear: 'tiara',
      armorStyle: 'astral',
      capeStyle: 'cloak',
      hairColor: ['#312e81', '#818cf8', '#e0e7ff'],
      skinColor: ['#c89378', '#f5ccb4', '#ffe8db'],
      armorColor: ['#1e1b4b', '#4338ca', '#a5b4fc'],
      trimColor: ['#94a3b8', '#e2e8f0', '#ffffff'],
      capeColor: ['#0f172a', '#312e81', '#6366f1'],
      eyeColor: '#a5f3fc',
      accentGlow: '#818cf8',
    },
  },
];

export const HERO_MAP: Record<string, HeroTemplate> = Object.fromEntries(
  HEROES.map((h) => [h.id, h])
);

// ============================================================================
// ENEMIES & BOSSES
// ============================================================================
export const ENEMIES: EnemyTemplate[] = [
  {
    id: 'goblin_scout',
    name: 'Moss Goblin',
    element: 'Nature',
    baseHp: 210,
    baseAtk: 42,
    baseDef: 14,
    baseSpd: 92,
    skillPattern: 'leaf_tornado',
    skillName: 'Rusty Slash',
    weaponKind: 'axe',
    appearance: {
      headgear: 'hood',
      armorStyle: 'ranger',
      capeStyle: 'tattered',
      hairColor: ['#14532d', '#166534', '#4ade80'],
      skinColor: ['#365314', '#65a30d', '#bef264'],
      armorColor: ['#451a03', '#78350f', '#b45309'],
      trimColor: ['#52525b', '#a1a1aa', '#e4e4e7'],
      capeColor: ['#14532d', '#15803d', '#22c55e'],
      eyeColor: '#ef4444',
      accentGlow: '#84cc16',
    },
  },
  {
    id: 'forest_shaman',
    name: 'Bramble Shaman',
    element: 'Nature',
    baseHp: 230,
    baseAtk: 48,
    baseDef: 16,
    baseSpd: 100,
    skillPattern: 'emerald_vines',
    skillName: 'Thorn Hex',
    weaponKind: 'staff',
    appearance: {
      headgear: 'antlers',
      armorStyle: 'robe',
      capeStyle: 'mantle',
      hairColor: ['#052e16', '#166534', '#4ade80'],
      skinColor: ['#3f6212', '#84cc16', '#d9f99d'],
      armorColor: ['#1e3a1e', '#15803d', '#4ade80'],
      trimColor: ['#78350f', '#d97706', '#fde047'],
      capeColor: ['#064e3b', '#059669', '#34d399'],
      eyeColor: '#facc15',
      accentGlow: '#22c55e',
    },
  },
  {
    id: 'magma_imp',
    name: 'Cinder Imp',
    element: 'Fire',
    baseHp: 260,
    baseAtk: 56,
    baseDef: 18,
    baseSpd: 108,
    skillPattern: 'fire_nova',
    skillName: 'Spark Spit',
    weaponKind: 'scythe',
    appearance: {
      headgear: 'horns',
      armorStyle: 'berserker',
      capeStyle: 'tattered',
      hairColor: ['#7f1d1d', '#ef4444', '#fca5a5'],
      skinColor: ['#7f1d1d', '#dc2626', '#f87171'],
      armorColor: ['#1c1917', '#44403c', '#78716c'],
      trimColor: ['#9a3412', '#f97316', '#fde047'],
      capeColor: ['#450a0a', '#b91c1c', '#ef4444'],
      eyeColor: '#fef08a',
      accentGlow: '#f97316',
    },
  },
  {
    id: 'obsidian_knight',
    name: 'Obsidian Brute',
    element: 'Fire',
    baseHp: 340,
    baseAtk: 64,
    baseDef: 26,
    baseSpd: 95,
    skillPattern: 'dragon_slash',
    skillName: 'Magma Cleave',
    weaponKind: 'greatsword',
    appearance: {
      headgear: 'visor',
      armorStyle: 'plate',
      capeStyle: 'long',
      hairColor: ['#450a0a', '#dc2626', '#fb923c'],
      skinColor: ['#27272a', '#52525b', '#71717a'],
      armorColor: ['#18181b', '#3f3f46', '#71717a'],
      trimColor: ['#9a3412', '#ea580c', '#fed7aa'],
      capeColor: ['#450a0a', '#991b1b', '#f97316'],
      eyeColor: '#fb923c',
      accentGlow: '#ef4444',
    },
  },
  {
    id: 'abyss_raider',
    name: 'Coral Stalker',
    element: 'Water',
    baseHp: 310,
    baseAtk: 66,
    baseDef: 22,
    baseSpd: 112,
    skillPattern: 'tidal_wave',
    skillName: 'Riptide Thrust',
    weaponKind: 'trident',
    appearance: {
      headgear: 'crest',
      armorStyle: 'ranger',
      capeStyle: 'cloak',
      hairColor: ['#0c4a6e', '#0284c7', '#7dd3fc'],
      skinColor: ['#0f766e', '#14b8a6', '#5eead4'],
      armorColor: ['#164e63', '#0891b2', '#67e8f9'],
      trimColor: ['#be185d', '#f472b6', '#fbcfe8'],
      capeColor: ['#0f172a', '#0369a1', '#38bdf8'],
      eyeColor: '#fef08a',
      accentGlow: '#06b6d4',
    },
  },
  {
    id: 'frost_sentinel',
    name: 'Abyssal Sentinel',
    element: 'Water',
    baseHp: 360,
    baseAtk: 70,
    baseDef: 28,
    baseSpd: 102,
    skillPattern: 'ice_pillars',
    skillName: 'Frost Crush',
    weaponKind: 'scepter',
    appearance: {
      headgear: 'helm',
      armorStyle: 'plate',
      capeStyle: 'mantle',
      hairColor: ['#1e3a8a', '#3b82f6', '#bfdbfe'],
      skinColor: ['#1e293b', '#475569', '#94a3b8'],
      armorColor: ['#0f172a', '#1d4ed8', '#60a5fa'],
      trimColor: ['#64748b', '#cbd5e1', '#f8fafc'],
      capeColor: ['#172554', '#1e40af', '#38bdf8'],
      eyeColor: '#22d3ee',
      accentGlow: '#38bdf8',
    },
  },
  {
    id: 'sky_valkyrie',
    name: 'Celestial Guard',
    element: 'Nature',
    baseHp: 390,
    baseAtk: 78,
    baseDef: 30,
    baseSpd: 118,
    skillPattern: 'sky_lightning',
    skillName: 'Radiant Lance',
    weaponKind: 'sword',
    appearance: {
      headgear: 'halo',
      armorStyle: 'royal',
      capeStyle: 'wings',
      hairColor: ['#b45309', '#fbbf24', '#fef9c3'],
      skinColor: ['#c89378', '#f5ccb4', '#ffe8db'],
      armorColor: ['#475569', '#cbd5e1', '#ffffff'],
      trimColor: ['#b45309', '#f59e0b', '#fef08a'],
      capeColor: ['#e2e8f0', '#f8fafc', '#fde047'],
      eyeColor: '#38bdf8',
      accentGlow: '#fbbf24',
    },
  },
  {
    id: 'eclipse_cultist',
    name: 'Eclipse Warlock',
    element: 'Fire',
    baseHp: 420,
    baseAtk: 86,
    baseDef: 28,
    baseSpd: 120,
    skillPattern: 'meteor_shower',
    skillName: 'Void Flame',
    weaponKind: 'staff',
    appearance: {
      headgear: 'wizard_hat',
      armorStyle: 'astral',
      capeStyle: 'cloak',
      hairColor: ['#4c1d95', '#9333ea', '#e9d5ff'],
      skinColor: ['#3f3f46', '#71717a', '#a1a1aa'],
      armorColor: ['#1e1b4b', '#581c87', '#9333ea'],
      trimColor: ['#991b1b', '#ef4444', '#fca5a5'],
      capeColor: ['#09090b', '#3b0764', '#7e22ce'],
      eyeColor: '#f43f5e',
      accentGlow: '#a855f7',
    },
  },

  // BOSSES (Mid-bosses & Chapter Bosses)
  {
    id: 'boss_treant',
    name: 'Elder Treant Colossus',
    element: 'Nature',
    isBoss: true,
    scale: 1.5,
    baseHp: 980,
    baseAtk: 82,
    baseDef: 30,
    baseSpd: 96,
    skillPattern: 'leaf_tornado',
    skillName: 'Forest Cataclysm',
    weaponKind: 'axe',
    appearance: {
      headgear: 'antlers',
      armorStyle: 'royal',
      capeStyle: 'mantle',
      hairColor: ['#052e16', '#15803d', '#4ade80'],
      skinColor: ['#451a03', '#78350f', '#a16207'],
      armorColor: ['#14532d', '#166534', '#22c55e'],
      trimColor: ['#713f12', '#eab308', '#fef08a'],
      capeColor: ['#064e3b', '#059669', '#34d399'],
      eyeColor: '#fde047',
      accentGlow: '#22c55e',
    },
  },
  {
    id: 'boss_magma_wyrm',
    name: 'Magma Wyrm Titan',
    element: 'Fire',
    isBoss: true,
    scale: 1.55,
    baseHp: 1450,
    baseAtk: 105,
    baseDef: 36,
    baseSpd: 104,
    skillPattern: 'meteor_shower',
    skillName: 'Core Eruption',
    weaponKind: 'greatsword',
    appearance: {
      headgear: 'horns',
      armorStyle: 'plate',
      capeStyle: 'wings',
      hairColor: ['#7f1d1d', '#f97316', '#fef08a'],
      skinColor: ['#292524', '#57534e', '#78716c'],
      armorColor: ['#450a0a', '#991b1b', '#ef4444'],
      trimColor: ['#b45309', '#f59e0b', '#fef08a'],
      capeColor: ['#7c2d12', '#ea580c', '#fde047'],
      eyeColor: '#fef08a',
      accentGlow: '#f97316',
    },
  },
  {
    id: 'boss_kraken',
    name: 'Abyssal Kraken Lord',
    element: 'Water',
    isBoss: true,
    scale: 1.55,
    baseHp: 1950,
    baseAtk: 122,
    baseDef: 42,
    baseSpd: 112,
    skillPattern: 'tidal_wave',
    skillName: 'Trench Maelstrom',
    weaponKind: 'trident',
    appearance: {
      headgear: 'crown',
      armorStyle: 'royal',
      capeStyle: 'long',
      hairColor: ['#083344', '#06b6d4', '#a5f3fc'],
      skinColor: ['#0f766e', '#14b8a6', '#5eead4'],
      armorColor: ['#0c4a6e', '#0369a1', '#38bdf8'],
      trimColor: ['#92400e', '#fbbf24', '#fef08a'],
      capeColor: ['#082f49', '#0284c7', '#22d3ee'],
      eyeColor: '#f43f5e',
      accentGlow: '#06b6d4',
    },
  },
  {
    id: 'boss_seraph',
    name: 'Fallen Seraph Archon',
    element: 'Nature',
    isBoss: true,
    scale: 1.6,
    baseHp: 2550,
    baseAtk: 142,
    baseDef: 48,
    baseSpd: 122,
    skillPattern: 'sky_lightning',
    skillName: 'Judgement Bolt',
    weaponKind: 'scepter',
    appearance: {
      headgear: 'halo',
      armorStyle: 'astral',
      capeStyle: 'wings',
      hairColor: ['#ca8a04', '#fde047', '#ffffff'],
      skinColor: ['#b68265', '#e4b79b', '#fad7c0'],
      armorColor: ['#334155', '#e2e8f0', '#ffffff'],
      trimColor: ['#b45309', '#f59e0b', '#fef9c3'],
      capeColor: ['#1e293b', '#eab308', '#fef08a'],
      eyeColor: '#38bdf8',
      accentGlow: '#fbbf24',
    },
  },
  {
    id: 'boss_demon_king',
    name: 'Demon King Malakor',
    element: 'Fire',
    isBoss: true,
    scale: 1.75,
    baseHp: 3600,
    baseAtk: 168,
    baseDef: 55,
    baseSpd: 128,
    skillPattern: 'meteor_shower',
    skillName: 'Eclipse Oblivion',
    weaponKind: 'scythe',
    appearance: {
      headgear: 'horns',
      armorStyle: 'astral',
      capeStyle: 'wings',
      hairColor: ['#3b0764', '#9333ea', '#e879f9'],
      skinColor: ['#1e1b4b', '#4c1d95', '#7e22ce'],
      armorColor: ['#09090b', '#27272a', '#52525b'],
      trimColor: ['#991b1b', '#ef4444', '#fbbf24'],
      capeColor: ['#3b0764', '#7e22ce', '#f43f5e'],
      eyeColor: '#ff2e63',
      accentGlow: '#c026d3',
    },
  },
];

export const ENEMY_MAP: Record<string, EnemyTemplate> = Object.fromEntries(
  ENEMIES.map((e) => [e.id, e])
);

// ============================================================================
// 5 WORLDS & 50 CAMPAIGN STAGES
// ============================================================================
export const WORLDS: WorldDef[] = [
  {
    id: 1,
    name: 'Sunlit Emerald Forest',
    subtitle: 'Stages 1–10 · Lush Canopy & Waterfalls',
    theme: 'forest',
    accentColor: '#22c55e',
    bossName: 'Elder Treant Colossus',
  },
  {
    id: 2,
    name: 'Crimson Magma Caverns',
    subtitle: 'Stages 11–20 · Molten Rivers & Obsidian',
    theme: 'magma',
    accentColor: '#f97316',
    bossName: 'Magma Wyrm Titan',
  },
  {
    id: 3,
    name: 'Abyssal Sunken Ruins',
    subtitle: 'Stages 21–30 · Coral Pillars & Deep Tides',
    theme: 'sunken',
    accentColor: '#06b6d4',
    bossName: 'Abyssal Kraken Lord',
  },
  {
    id: 4,
    name: 'Celestial Sky Citadel',
    subtitle: 'Stages 31–40 · Golden Clouds & Marble Temples',
    theme: 'celestial',
    accentColor: '#fbbf24',
    bossName: 'Fallen Seraph Archon',
  },
  {
    id: 5,
    name: "Demon King's Eclipse Throne",
    subtitle: 'Stages 41–50 · Purple Lightning & Final Boss',
    theme: 'eclipse',
    accentColor: '#c084fc',
    bossName: 'Demon King Malakor',
  },
];

const STAGE_TITLES: Record<number, string[]> = {
  1: [
    'Sunbeam Trail', 'Whispering Pines', 'Mossy Crossing', 'Fern Hollow', 'Waterfall Gate',
    'Shaman Glade', 'Canopy Ambush', 'Rootbound Bridge', 'Heartwood Altar', 'Throne of Roots',
  ],
  2: [
    'Sulfur Steps', 'Ember Fissure', 'Obsidian Arch', 'Basalt Ford', 'Molten Chasm',
    'Ashforge Hall', 'Cinder Vault', 'Lava Spire', 'Wyrm Nest', 'Caldera Heart',
  ],
  3: [
    'Sunken Stair', 'Coral Arcade', 'Pearl Courtyard', 'Trench Edge', 'Tidal Shrine',
    'Siren Cloister', 'Kelp Labyrinth', 'Abyssal Gate', 'Kraken Reach', 'Sunken Sanctum',
  ],
  4: [
    'Cloudbound Pier', 'Ivory Steps', 'Zephyr Terrace', 'Sunspire Arch', 'Halo Courtyard',
    'Aether Gallery', 'Starlight Dome', 'Seraph Walk', 'Golden Bastion', 'Celestial Apex',
  ],
  5: [
    'Dusk Threshold', 'Shadow Causeway', 'Cursed Rampart', 'Bloodmoon Courtyard', 'Storm Spire',
    'Void Gallery', 'Dread Keep', 'Abyssal Stair', 'Throne Antechamber', 'The Eclipse Throne',
  ],
};

function buildStages(): StageDef[] {
  const stages: StageDef[] = [];
  for (let s = 1; s <= 50; s++) {
    const worldId = Math.ceil(s / 10);
    const localIdx = (s - 1) % 10; // 0..9
    const isMidBoss = s % 10 === 5;
    const isChapterBoss = s % 10 === 0;
    const title = STAGE_TITLES[worldId][localIdx];

    const worldPool: Record<number, { fodder: string[]; elite: string; boss: string }> = {
      1: { fodder: ['goblin_scout', 'forest_shaman'], elite: 'forest_shaman', boss: 'boss_treant' },
      2: { fodder: ['magma_imp', 'obsidian_knight'], elite: 'obsidian_knight', boss: 'boss_magma_wyrm' },
      3: { fodder: ['abyss_raider', 'frost_sentinel'], elite: 'frost_sentinel', boss: 'boss_kraken' },
      4: { fodder: ['sky_valkyrie', 'frost_sentinel'], elite: 'sky_valkyrie', boss: 'boss_seraph' },
      5: { fodder: ['eclipse_cultist', 'obsidian_knight'], elite: 'eclipse_cultist', boss: 'boss_demon_king' },
    };

    const pool = worldPool[worldId];
    const enemyLevel = s;
    let enemies: Array<{ templateId: string; level: number }> = [];

    if (isChapterBoss) {
      enemies = [
        { templateId: pool.fodder[0], level: Math.max(1, enemyLevel - 1) },
        { templateId: pool.boss, level: enemyLevel + 2 },
        { templateId: pool.fodder[1], level: Math.max(1, enemyLevel - 1) },
      ];
    } else if (isMidBoss) {
      enemies = [
        { templateId: pool.fodder[0], level: enemyLevel },
        { templateId: pool.boss, level: enemyLevel },
        { templateId: pool.fodder[1], level: enemyLevel },
      ];
    } else {
      const count = s <= 2 ? 2 : 3;
      for (let i = 0; i < count; i++) {
        enemies.push({
          templateId: pool.fodder[(s + i) % pool.fodder.length],
          level: enemyLevel,
        });
      }
    }

    stages.push({
      stageNumber: s,
      worldId,
      name: title,
      isMidBoss,
      isChapterBoss,
      enemies,
      recommendedPower: 900 + s * 220 + (isChapterBoss ? 500 : 0),
      goldReward: 280 + s * 65 + (isChapterBoss ? 600 : isMidBoss ? 250 : 0),
      gemRewardFirst: isChapterBoss ? 320 : isMidBoss ? 160 : 80,
      gemRewardRepeat: isChapterBoss ? 40 : isMidBoss ? 25 : 15,
    });
  }
  return stages;
}

export const STAGES: StageDef[] = buildStages();

// ============================================================================
// ELEMENTAL TRIANGLE & STAT FORMULAS
// ============================================================================
export function getElementMultiplier(attacker: ElementType, defender: ElementType): {
  mult: number;
  relation: 'weak' | 'resist' | 'neutral';
} {
  if (
    (attacker === 'Fire' && defender === 'Nature') ||
    (attacker === 'Nature' && defender === 'Water') ||
    (attacker === 'Water' && defender === 'Fire')
  ) {
    return { mult: 1.35, relation: 'weak' };
  }
  if (
    (attacker === 'Nature' && defender === 'Fire') ||
    (attacker === 'Water' && defender === 'Nature') ||
    (attacker === 'Fire' && defender === 'Water')
  ) {
    return { mult: 0.75, relation: 'resist' };
  }
  return { mult: 1.0, relation: 'neutral' };
}

export function computeWeaponStats(template: WeaponTemplate, enhanceLevel: number) {
  const mult = 1 + enhanceLevel * 0.14;
  return {
    atk: Math.round(template.baseAtk * mult),
    crit: Math.round((template.baseCrit + enhanceLevel * 0.6) * 10) / 10,
    spd: template.baseSpd + Math.floor(enhanceLevel / 3),
  };
}

export function getEnhanceCost(currentLevel: number): number {
  return 180 + currentLevel * 140;
}

export function getHeroUpgradeCost(currentLevel: number): number {
  return 150 + currentLevel * 75;
}

export function computeHeroStats(
  hero: HeroTemplate,
  owned: OwnedHero,
  weapon: OwnedWeapon | null
) {
  const lvlMult = 1 + (owned.level - 1) * 0.085;
  const awakeMult = 1 + owned.awakening * 0.1;
  const totalMult = lvlMult * awakeMult;

  const wTemplate = weapon ? WEAPON_MAP[weapon.weaponId] : WEAPON_MAP[hero.defaultWeaponId];
  const wStats = weapon
    ? computeWeaponStats(wTemplate, weapon.enhanceLevel)
    : { atk: 0, crit: 0, spd: 0 };

  const hp = Math.round(hero.baseHp * totalMult);
  const atk = Math.round(hero.baseAtk * totalMult) + wStats.atk;
  const def = Math.round(hero.baseDef * totalMult);
  const spd = hero.baseSpd + Math.floor((owned.level - 1) * 0.8) + wStats.spd;
  const crit = Math.min(85, Math.round((hero.baseCrit + wStats.crit) * 10) / 10);
  const power = Math.round(hp * 0.55 + atk * 3.4 + def * 2.5 + spd * 2 + crit * 8);

  return { hp, atk, def, spd, crit, power, weaponTemplate: wTemplate };
}

// ============================================================================
// SAVE / LOAD INITIAL STATE
// ============================================================================
export const SAVE_STORAGE_KEY = 'pixel_hero_arena_ultimate_save_v1';

export function createInitialSaveState(): SaveState {
  const starterWeapons: OwnedWeapon[] = [
    { instanceId: 'wp_inst_1', weaponId: 'wp_iron_sword', enhanceLevel: 0 },
    { instanceId: 'wp_inst_2', weaponId: 'wp_oak_bow', enhanceLevel: 0 },
    { instanceId: 'wp_inst_3', weaponId: 'wp_apprentice_staff', enhanceLevel: 0 },
  ];

  return {
    gems: 3200, // 20 immediate summons!
    gold: 5000,
    ownedHeroes: {
      ignis: { heroId: 'ignis', level: 1, xp: 0, awakening: 0, equippedWeaponInstanceId: 'wp_inst_1' },
      sylvi: { heroId: 'sylvi', level: 1, xp: 0, awakening: 0, equippedWeaponInstanceId: 'wp_inst_2' },
      marina: { heroId: 'marina', level: 1, xp: 0, awakening: 0, equippedWeaponInstanceId: 'wp_inst_3' },
    },
    ownedWeapons: starterWeapons,
    squad: ['ignis', 'sylvi', 'marina'],
    highestClearedStage: 0,
    stageStars: {},
    totalPulls: 0,
    muted: false,
  };
}

export function loadSaveState(): SaveState {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createInitialSaveState();
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    const base = createInitialSaveState();
    return {
      ...base,
      ...parsed,
      ownedHeroes: parsed.ownedHeroes && Object.keys(parsed.ownedHeroes).length > 0 ? parsed.ownedHeroes : base.ownedHeroes,
      ownedWeapons: Array.isArray(parsed.ownedWeapons) ? parsed.ownedWeapons : base.ownedWeapons,
      squad: Array.isArray(parsed.squad) && parsed.squad.length === 3 ? parsed.squad : base.squad,
      stageStars: parsed.stageStars ?? {},
    };
  } catch {
    return createInitialSaveState();
  }
}

export function persistSaveState(state: SaveState) {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota failures
  }
}
