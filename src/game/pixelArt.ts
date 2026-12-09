import { SpriteAppearance, WeaponTemplate } from './types';

// ============================================================================
// HIGH-DETAIL 20x20 PROCEDURAL PIXEL WEAPON RENDERER
// ============================================================================
const weaponCanvasCache = new Map<string, HTMLCanvasElement>();

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  w = 1,
  h = 1
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

export function getWeaponSpriteCanvas(weapon: WeaponTemplate): HTMLCanvasElement {
  const cached = weaponCanvasCache.get(weapon.id);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 20;
  canvas.height = 20;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const c = weapon.colors;
  const drawOutlinedLine = (pts: Array<[number, number, string]>) => {
    // 1px dark outline pass around all weapon pixels
    for (const [x, y] of pts) {
      px(ctx, x - 1, y, c.outline);
      px(ctx, x + 1, y, c.outline);
      px(ctx, x, y - 1, c.outline);
      px(ctx, x, y + 1, c.outline);
    }
    for (const [x, y, col] of pts) {
      px(ctx, x, y, col);
    }
  };

  const pts: Array<[number, number, string]> = [];

  if (weapon.kind === 'sword') {
    // Diagonal heroic broadsword from bottom-left (3,16) to top-right (16,3)
    for (let i = 0; i < 10; i++) {
      const bx = 6 + i;
      const by = 13 - i;
      pts.push([bx, by, c.bladeBase]);
      pts.push([bx - 1, by, c.bladeHighlight]);
      pts.push([bx, by + 1, c.bladeShadow]);
    }
    // Tip
    pts.push([16, 3, c.bladeHighlight], [16, 4, c.bladeBase], [15, 3, c.bladeHighlight]);
    // Crossguard
    pts.push([4, 12, c.hilt], [5, 13, c.hilt], [6, 14, c.hilt], [7, 15, c.hilt]);
    pts.push([5, 14, c.gem]);
    // Grip & pommel
    pts.push([4, 15, c.hilt], [3, 16, c.hilt], [2, 17, c.gem]);
  } else if (weapon.kind === 'greatsword') {
    // Heavy wide greatsword with fuller & wing guard
    for (let i = 0; i < 11; i++) {
      const bx = 6 + i;
      const by = 13 - i;
      pts.push([bx, by, c.bladeBase]);
      pts.push([bx - 1, by, c.bladeHighlight]);
      pts.push([bx - 1, by - 1, c.bladeHighlight]);
      pts.push([bx, by + 1, c.bladeShadow]);
      pts.push([bx + 1, by + 1, c.bladeShadow]);
    }
    pts.push([17, 2, c.bladeHighlight], [16, 2, c.bladeHighlight], [17, 3, c.bladeBase]);
    // Winged crossguard
    pts.push([3, 11, c.hilt], [4, 12, c.hilt], [5, 13, c.hilt], [6, 14, c.hilt], [7, 15, c.hilt], [8, 16, c.hilt]);
    pts.push([5, 14, c.gem], [6, 13, c.gem]);
    pts.push([4, 15, c.hilt], [3, 16, c.hilt], [2, 17, c.gem]);
  } else if (weapon.kind === 'staff') {
    // Ornate mage staff with glowing orb/crescent head
    for (let i = 0; i < 12; i++) {
      pts.push([4 + i, 15 - i, i % 2 === 0 ? c.hilt : c.bladeShadow]);
    }
    // Ornate cradle
    pts.push([13, 3, c.bladeBase], [14, 2, c.bladeHighlight], [16, 2, c.bladeHighlight], [17, 4, c.bladeBase], [16, 6, c.bladeShadow]);
    // Glowing orb
    pts.push([14, 4, c.gem], [15, 4, c.bladeHighlight], [14, 5, c.bladeBase], [15, 5, c.gem]);
    pts.push([3, 16, c.gem]);
  } else if (weapon.kind === 'scepter') {
    // Winged royal scepter
    for (let i = 0; i < 10; i++) {
      pts.push([4 + i, 15 - i, c.hilt]);
    }
    // Wings & crown crystal
    pts.push([11, 3, c.bladeHighlight], [12, 4, c.bladeBase], [13, 5, c.bladeBase]);
    pts.push([16, 8, c.bladeBase], [15, 7, c.bladeHighlight], [14, 6, c.bladeShadow]);
    pts.push([14, 4, c.gem], [15, 4, c.bladeHighlight], [15, 5, c.gem], [14, 5, c.bladeBase], [16, 3, c.bladeHighlight]);
    pts.push([3, 16, c.gem]);
  } else if (weapon.kind === 'bow') {
    // Curved recurve bow + bowstring + notched arrow
    const arc: Array<[number, number]> = [
      [5, 3], [7, 3], [9, 4], [11, 6], [12, 8], [13, 10], [13, 12], [12, 14], [10, 16], [8, 17],
    ];
    for (const [ax, ay] of arc) {
      pts.push([ax, ay, c.bladeBase]);
      pts.push([ax - 1, ay, c.bladeShadow]);
    }
    pts.push([12, 9, c.hilt], [12, 10, c.gem], [12, 11, c.hilt]);
    // String
    for (let y = 4; y <= 16; y++) {
      pts.push([5 + Math.floor((y - 4) * 0.25), y, c.bladeHighlight]);
    }
    // Arrow
    for (let x = 6; x <= 16; x++) {
      pts.push([x, 10, c.bladeHighlight]);
    }
    pts.push([16, 9, c.gem], [17, 10, c.gem], [16, 11, c.gem]);
  } else if (weapon.kind === 'scythe') {
    // Long handle + sweeping crescent reaper blade
    for (let i = 0; i < 13; i++) {
      pts.push([4 + i, 16 - i, c.hilt]);
    }
    // Curved blade sweeping left-top
    const blade: Array<[number, number]> = [
      [16, 4], [15, 3], [14, 3], [13, 2], [12, 2], [11, 2], [10, 3], [9, 3], [8, 4], [7, 5], [6, 7],
    ];
    for (const [bx, by] of blade) {
      pts.push([bx, by, c.bladeHighlight]);
      pts.push([bx, by + 1, c.bladeBase]);
      pts.push([bx + 1, by + 1, c.bladeShadow]);
    }
    pts.push([15, 5, c.gem], [3, 17, c.gem]);
  } else if (weapon.kind === 'axe') {
    // Double-headed war axe
    for (let i = 0; i < 13; i++) {
      pts.push([4 + i, 16 - i, c.hilt]);
    }
    // Upper axe blade
    for (let x = 11; x <= 15; x++) {
      for (let y = 2; y <= 6; y++) {
        if (x + y >= 15 && x + y <= 20) {
          pts.push([x, y, y <= 3 ? c.bladeHighlight : c.bladeBase]);
        }
      }
    }
    // Lower axe blade
    for (let x = 13; x <= 17; x++) {
      for (let y = 5; y <= 9; y++) {
        if (x + y >= 20 && x + y <= 25) {
          pts.push([x, y, x >= 16 ? c.bladeHighlight : c.bladeShadow]);
        }
      }
    }
    pts.push([14, 6, c.gem], [3, 17, c.gem]);
  } else if (weapon.kind === 'trident') {
    // Three-pronged sea trident
    for (let i = 0; i < 11; i++) {
      pts.push([4 + i, 16 - i, c.hilt]);
    }
    // Trident crossbar + 3 prongs
    pts.push([12, 4, c.bladeBase], [13, 5, c.gem], [14, 6, c.bladeBase], [15, 7, c.bladeBase]);
    // Center prong
    pts.push([14, 4, c.bladeBase], [15, 3, c.bladeHighlight], [16, 2, c.bladeHighlight]);
    // Top prong
    pts.push([12, 3, c.bladeBase], [13, 2, c.bladeHighlight], [14, 1, c.bladeHighlight]);
    // Right prong
    pts.push([16, 6, c.bladeShadow], [17, 5, c.bladeBase], [18, 4, c.bladeHighlight]);
    pts.push([3, 17, c.gem]);
  }

  drawOutlinedLine(pts);
  weaponCanvasCache.set(weapon.id, canvas);
  return canvas;
}

// ============================================================================
// HIGH-DETAIL 32x32 PIXEL CHARACTER SPRITE RENDERER
// ============================================================================
const spriteCache = new Map<string, HTMLCanvasElement>();

function buildBaseSprite(
  key: string,
  appearance: SpriteAppearance,
  capeFrame: number, // 0, 1, 2
  isBoss: boolean
): HTMLCanvasElement {
  const fullKey = `${key}_${capeFrame}_${isBoss ? 'B' : 'H'}`;
  const cached = spriteCache.get(fullKey);
  if (cached) return cached;

  // 32x32 pixel grid
  const grid: Array<Array<string | null>> = Array.from({ length: 32 }, () =>
    Array<string | null>(32).fill(null)
  );

  const setP = (x: number, y: number, color: string) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix >= 1 && ix < 31 && iy >= 1 && iy < 31) {
      grid[iy][ix] = color;
    }
  };

  const fillRect = (x: number, y: number, w: number, h: number, col: string) => {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        setP(x + dx, y + dy, col);
      }
    }
  };

  const [hairSh, hairBa, hairHi] = appearance.hairColor;
  const [skinSh, skinBa, skinHi] = appearance.skinColor;
  const [armSh, armBa, armHi] = appearance.armorColor;
  const [trimSh, trimBa, trimHi] = appearance.trimColor;
  const [capeSh, capeBa, capeHi] = appearance.capeColor;

  // 1. FLOWING CAPE / WINGS (behind character, animated by capeFrame)
  const wave = capeFrame === 0 ? 0 : capeFrame === 1 ? -1 : 1;
  if (appearance.capeStyle === 'wings') {
    // Dramatic twin wings behind shoulders
    for (let y = 9; y <= 23; y++) {
      const span = y < 14 ? 14 - y : Math.max(1, 24 - y);
      for (let dx = 0; dx < span + 3; dx++) {
        const wx = 10 - dx + (y > 16 ? wave : 0);
        const col = dx === 0 ? capeHi : dx % 2 === 0 ? capeBa : capeSh;
        setP(wx, y, col);
      }
    }
  } else {
    const capeWidthTop = appearance.capeStyle === 'mantle' ? 6 : 5;
    for (let y = 13; y <= 27; y++) {
      const progress = (y - 13) / 14;
      const sway = Math.round(Math.sin(progress * 3 + capeFrame * 2.1) * 1.3);
      const startX = 11 - Math.floor(progress * 4) + sway;
      const w = capeWidthTop + Math.floor(progress * 4);
      for (let dx = 0; dx < w; dx++) {
        if (appearance.capeStyle === 'tattered' && y > 24 && (dx + y) % 2 === 0) continue;
        const col = dx === 0 ? capeHi : dx < w - 2 ? capeBa : capeSh;
        setP(startX + dx, y, col);
      }
    }
  }

  // 2. LEGS & BOOTS (y = 23..29)
  // Back leg
  fillRect(12, 23, 3, 4, armSh);
  fillRect(12, 27, 4, 2, trimSh);
  setP(12, 27, trimBa);
  // Front leg
  fillRect(17, 23, 3, 4, armBa);
  setP(18, 24, armHi);
  fillRect(17, 27, 4, 2, trimBa);
  setP(19, 27, trimHi);

  // 3. TORSO / LAYERED ARMOR / ROBE (y = 14..23)
  if (appearance.armorStyle === 'robe' || appearance.armorStyle === 'royal' || appearance.armorStyle === 'astral') {
    // Layered armored tunic / royal robe skirt
    fillRect(11, 14, 10, 9, armBa);
    fillRect(11, 14, 2, 9, armSh);
    fillRect(19, 14, 2, 9, armSh);
    // Chest specular plate / sash
    fillRect(14, 15, 4, 4, armHi);
    setP(15, 16, trimHi);
    setP(16, 16, trimHi);
    // Flowing skirt flare
    fillRect(10, 21, 12, 4, armSh);
    fillRect(12, 21, 8, 4, armBa);
    fillRect(15, 21, 2, 5, trimBa); // central tabard
    setP(15, 25, trimHi);
  } else {
    // Heavy layered chestplate
    fillRect(11, 14, 10, 8, armBa);
    fillRect(11, 14, 2, 8, armSh);
    fillRect(19, 14, 2, 8, armSh);
    // Chest plate highlights
    fillRect(13, 15, 6, 3, armHi);
    fillRect(14, 16, 4, 1, '#ffffff');
    // Armored tassets
    fillRect(11, 21, 4, 3, armSh);
    fillRect(17, 21, 4, 3, armBa);
  }

  // 4. BELT WITH GOLD BUCKLE (y = 20)
  fillRect(11, 20, 10, 1, trimSh);
  setP(12, 20, trimBa);
  setP(19, 20, trimBa);
  fillRect(15, 19, 2, 2, trimBa);
  setP(15, 19, trimHi);

  // 5. ORNATE SHOULDER PAULDRONS (y = 13..16)
  // Left pauldron
  fillRect(9, 13, 4, 3, armBa);
  fillRect(9, 13, 3, 1, armHi);
  setP(9, 15, trimBa);
  setP(10, 15, trimHi);
  // Right pauldron
  fillRect(19, 13, 4, 3, armBa);
  fillRect(20, 13, 3, 1, armHi);
  setP(22, 15, trimBa);
  setP(21, 15, trimHi);

  // Back arm
  fillRect(9, 16, 2, 4, armSh);
  setP(9, 20, skinBa);

  // 6. HEAD, FACE, EXPRESSIVE EYES (y = 6..13)
  // Face block
  fillRect(12, 7, 8, 7, skinBa);
  fillRect(12, 7, 2, 7, skinSh);
  setP(17, 8, skinHi);
  setP(18, 8, skinHi);

  // Expressive Eyes (facing right toward enemies)
  setP(15, 10, '#120e1a');
  setP(15, 11, appearance.eyeColor);
  setP(18, 10, '#120e1a');
  setP(18, 11, appearance.eyeColor);
  // Specular eye glint
  if (!isBoss) {
    setP(15, 10, '#ffffff');
    setP(18, 10, '#ffffff');
  } else {
    setP(15, 11, appearance.eyeColor);
    setP(18, 11, appearance.eyeColor);
    setP(14, 10, appearance.accentGlow);
  }

  // Hair base & bangs
  fillRect(11, 5, 10, 3, hairBa);
  fillRect(11, 7, 2, 5, hairSh);
  fillRect(13, 6, 6, 1, hairHi);
  setP(14, 8, hairBa);
  setP(17, 8, hairSh);
  setP(19, 7, hairBa);

  // 7. DETAILED HEADGEAR / HELMETS / CROWNS
  switch (appearance.headgear) {
    case 'helm':
      fillRect(11, 4, 10, 4, armBa);
      fillRect(12, 4, 8, 1, armHi);
      fillRect(11, 7, 2, 6, armSh);
      // Plume crest
      fillRect(13, 2, 4, 2, trimBa);
      setP(12, 3, trimHi);
      break;
    case 'hood':
      fillRect(10, 4, 11, 3, capeBa);
      fillRect(10, 6, 3, 7, capeSh);
      fillRect(12, 4, 7, 1, capeHi);
      setP(19, 6, trimHi); // brooch
      break;
    case 'circlet':
      fillRect(11, 6, 10, 1, trimBa);
      setP(16, 6, appearance.accentGlow);
      setP(15, 6, trimHi);
      break;
    case 'crest':
      fillRect(14, 2, 4, 4, hairBa);
      setP(15, 2, hairHi);
      setP(16, 3, trimHi);
      break;
    case 'wizard_hat':
      fillRect(9, 6, 14, 1, armSh);
      fillRect(11, 4, 10, 2, armBa);
      fillRect(12, 2, 6, 2, armBa);
      fillRect(13, 1, 3, 1, armHi);
      fillRect(11, 5, 10, 1, trimBa);
      break;
    case 'antlers':
      // Branching forest antlers
      setP(11, 4, trimSh); setP(10, 3, trimBa); setP(9, 2, trimHi); setP(11, 2, trimBa);
      setP(20, 4, trimSh); setP(21, 3, trimBa); setP(22, 2, trimHi); setP(20, 2, trimBa);
      fillRect(12, 5, 8, 1, trimBa);
      break;
    case 'crown':
      fillRect(11, 4, 10, 2, trimBa);
      setP(11, 3, trimHi); setP(15, 2, trimHi); setP(16, 2, trimHi); setP(20, 3, trimHi);
      setP(16, 4, appearance.accentGlow);
      break;
    case 'halo':
      fillRect(12, 2, 8, 1, trimHi);
      setP(11, 3, trimBa);
      setP(20, 3, trimBa);
      break;
    case 'tricorn':
      fillRect(9, 5, 14, 2, armSh);
      fillRect(11, 3, 10, 2, armBa);
      fillRect(10, 5, 12, 1, trimBa);
      setP(16, 4, trimHi);
      break;
    case 'horns':
      setP(11, 5, trimSh); setP(10, 4, trimBa); setP(9, 3, trimHi); setP(9, 2, '#ffffff');
      setP(20, 5, trimSh); setP(21, 4, trimBa); setP(22, 3, trimHi); setP(22, 2, '#ffffff');
      fillRect(12, 5, 8, 1, armSh);
      break;
    case 'tiara':
      fillRect(12, 5, 8, 1, trimBa);
      setP(15, 4, trimHi); setP(16, 4, trimHi); setP(16, 3, appearance.accentGlow);
      break;
    case 'visor':
      fillRect(11, 4, 10, 3, armBa);
      fillRect(12, 4, 8, 1, trimHi);
      fillRect(19, 5, 3, 2, trimBa); // visor wing
      break;
  }

  // 8. FRONT ARM & GAUNTLET (reaching forward at x=20..22, y=16..20)
  fillRect(20, 16, 2, 4, armBa);
  setP(21, 17, armHi);
  fillRect(20, 19, 2, 2, skinBa);

  // 9. CRISP DARK PIXEL OUTLINE PASS (#0d0914)
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const outlineColor = '#0c0814';
  for (let y = 1; y < 31; y++) {
    for (let x = 1; x < 31; x++) {
      if (grid[y][x] === null) {
        const hasNeighbor =
          grid[y - 1][x] !== null ||
          grid[y + 1][x] !== null ||
          grid[y][x - 1] !== null ||
          grid[y][x + 1] !== null;
        if (hasNeighbor) {
          ctx.fillStyle = outlineColor;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const col = grid[y][x];
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  spriteCache.set(fullKey, canvas);
  return canvas;
}

export interface DrawUnitSpriteOptions {
  ctx: CanvasRenderingContext2D;
  spriteKey: string;
  appearance: SpriteAppearance;
  weapon: WeaponTemplate;
  weaponEnhance: number;
  x: number;
  y: number;
  scale: number;
  flipX: boolean;
  timeSec: number;
  bobPhase: number;
  swingProgress: number; // 0 = idle, 0..1 = attack swing
  hitFlash: number; // 0..1
  castGlow: number; // 0..1
  alpha?: number;
  isBoss?: boolean;
}

export function drawCharacterWithWeapon(opts: DrawUnitSpriteOptions) {
  const {
    ctx,
    spriteKey,
    appearance,
    weapon,
    weaponEnhance,
    x,
    y,
    scale,
    flipX,
    timeSec,
    bobPhase,
    swingProgress,
    hitFlash,
    castGlow,
    alpha = 1,
    isBoss = false,
  } = opts;

  const capeFrame = Math.floor((timeSec * 5 + bobPhase) % 3);
  const baseCanvas = buildBaseSprite(spriteKey, appearance, capeFrame, isBoss);
  const weaponCanvas = getWeaponSpriteCanvas(weapon);

  const bobY = Math.round(Math.sin(timeSec * 3.4 + bobPhase) * 1.5);
  const pxSize = 32 * scale;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = false;

  // Ground shadow ellipse
  ctx.fillStyle = 'rgba(4, 6, 14, 0.55)';
  ctx.beginPath();
  ctx.ellipse(x, y + pxSize * 0.45, pxSize * 0.34, pxSize * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boss or high-cast arcane aura under feet
  if (isBoss || castGlow > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const auraR = pxSize * (0.45 + Math.sin(timeSec * 4) * 0.05);
    const grad = ctx.createRadialGradient(x, y + pxSize * 0.4, 2, x, y + pxSize * 0.4, auraR);
    grad.addColorStop(0, appearance.accentGlow + '88');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y + pxSize * 0.4, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.translate(Math.round(x), Math.round(y + bobY));
  if (flipX) {
    ctx.scale(-1, 1);
  }

  // Draw character sprite centered
  ctx.drawImage(baseCanvas, -pxSize / 2, -pxSize / 2, pxSize, pxSize);

  // Draw dynamically equipped 20x20 weapon in hand (hand anchor around +6px, +4px in 32x32 space)
  const handX = (6 / 32) * pxSize;
  const handY = (4 / 32) * pxSize;
  const wpSize = 20 * scale * 0.92;

  ctx.save();
  ctx.translate(handX, handY);
  let weaponAngle = Math.sin(timeSec * 3.4 + bobPhase) * 0.06;
  if (swingProgress > 0) {
    // Windup (-0.9 rad) then rapid cleave (+1.5 rad)
    if (swingProgress < 0.35) {
      weaponAngle = -0.95 * (swingProgress / 0.35);
    } else {
      const t = (swingProgress - 0.35) / 0.65;
      weaponAngle = -0.95 + 2.45 * Math.min(1, t * 1.25);
    }
  }
  ctx.rotate(weaponAngle);

  // Weapon enhancement glow (+5, +10, +15)
  if (weaponEnhance >= 5) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * (weaponEnhance >= 12 ? 0.55 : 0.35);
    ctx.fillStyle = weaponEnhance >= 12 ? '#fbbf24' : weaponEnhance >= 9 ? '#38bdf8' : '#34d399';
    ctx.beginPath();
    ctx.arc(wpSize * 0.45, -wpSize * 0.45, wpSize * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.drawImage(weaponCanvas, -wpSize * 0.18, -wpSize * 0.85, wpSize, wpSize);

  // Slash arc trail during swing
  if (swingProgress > 0.32 && swingProgress < 0.85) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = weapon.colors.bladeHighlight;
    ctx.lineWidth = Math.max(2, scale * 1.4);
    ctx.globalAlpha = alpha * (1 - (swingProgress - 0.32) / 0.53);
    ctx.beginPath();
    ctx.arc(0, 0, wpSize * 0.9, -1.3, 0.8);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // White impact flash overlay
  if (hitFlash > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(0.9, hitFlash);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-pxSize * 0.38, -pxSize * 0.45, pxSize * 0.76, pxSize * 0.9);
    ctx.restore();
  }

  ctx.restore();
}
