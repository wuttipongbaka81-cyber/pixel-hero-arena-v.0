import { WorldDef } from './types';

function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
}

export function drawBattlefieldBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: WorldDef['theme'],
  timeSec: number
) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const horizonY = Math.floor(height * 0.56);

  if (theme === 'forest') {
    // 1. Sunlit sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, '#0f3443');
    sky.addColorStop(0.55, '#1e6b52');
    sky.addColorStop(1, '#52b788');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizonY);

    // Distant forest mountains
    for (let x = 0; x < width; x += 48) {
      const h = 45 + ((x * 17) % 45);
      pxRect(ctx, x, horizonY - h, 50, h, '#14453d');
      pxRect(ctx, x + 6, horizonY - h - 10, 36, 12, '#1b5e4d');
    }

    // Animated pixel waterfall on right cliff
    const wfX = Math.floor(width * 0.72);
    pxRect(ctx, wfX - 28, horizonY - 120, 96, 122, '#1e293b');
    pxRect(ctx, wfX - 20, horizonY - 115, 80, 115, '#334155');
    for (let i = 0; i < 6; i++) {
      const yOff = ((timeSec * 90 + i * 20) % 110);
      pxRect(ctx, wfX + i * 8, horizonY - 112 + yOff, 6, 14, '#7dd3fc');
      pxRect(ctx, wfX + i * 8 + 2, horizonY - 110 + ((yOff + 45) % 110), 4, 10, '#e0f2fe');
    }
    // Waterfall foam
    for (let i = 0; i < 8; i++) {
      const fx = wfX - 6 + i * 7 + Math.sin(timeSec * 8 + i) * 3;
      pxRect(ctx, fx, horizonY - 6, 6, 6, '#e0f2fe');
    }

    // Lush foreground trees framing left & right
    const treeXs = [24, 92, width - 90, width - 30];
    for (const tx of treeXs) {
      pxRect(ctx, tx - 8, horizonY - 110, 16, 112, '#451a03');
      pxRect(ctx, tx - 30, horizonY - 150, 60, 46, '#14532d');
      pxRect(ctx, tx - 24, horizonY - 165, 48, 30, '#15803d');
      pxRect(ctx, tx - 14, horizonY - 172, 28, 14, '#22c55e');
    }

    // Diagonal sunbeams
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const sx = 90 + i * 180 + Math.sin(timeSec * 0.6 + i) * 12;
      ctx.fillStyle = 'rgba(253, 224, 71, 0.08)';
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 55, 0);
      ctx.lineTo(sx + 160, height);
      ctx.lineTo(sx + 80, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Mossy stone ground
    const floor = ctx.createLinearGradient(0, horizonY, 0, height);
    floor.addColorStop(0, '#166534');
    floor.addColorStop(0.25, '#14532d');
    floor.addColorStop(1, '#092416');
    ctx.fillStyle = floor;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // Pixel grass tufts & mossy stone slabs
    for (let x = 10; x < width; x += 36) {
      pxRect(ctx, x, horizonY + 2, 16, 4, '#22c55e');
      pxRect(ctx, x + 12, horizonY + 28 + ((x * 7) % 60), 22, 6, '#1e3a2f');
    }

    // Fireflies
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const fx = ((i * 73 + timeSec * 18) % width);
      const fy = horizonY - 40 + Math.sin(timeSec * 2 + i * 1.7) * 55;
      const alpha = 0.4 + 0.5 * Math.sin(timeSec * 4 + i);
      ctx.fillStyle = `rgba(253, 224, 71, ${alpha})`;
      pxRect(ctx, fx, fy, 4, 4, ctx.fillStyle);
    }
    ctx.restore();
  } else if (theme === 'magma') {
    // Crimson Magma Caverns
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, '#120608');
    sky.addColorStop(0.6, '#3b0a0a');
    sky.addColorStop(1, '#7c2d12');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizonY);

    // Cavern stalactites
    for (let x = 0; x < width; x += 32) {
      const sh = 26 + ((x * 13) % 44);
      pxRect(ctx, x, 0, 26, sh, '#1c1012');
      pxRect(ctx, x + 6, sh, 12, 14, '#291517');
    }

    // Glowing obsidian crystals in mid-ground
    const crystalXs = [70, 220, 480, 690, 860];
    for (const cx of crystalXs) {
      if (cx > width - 30) continue;
      pxRect(ctx, cx, horizonY - 72, 18, 72, '#31102f');
      pxRect(ctx, cx + 4, horizonY - 86, 10, 86, '#581c87');
      pxRect(ctx, cx + 6, horizonY - 82, 4, 48, '#e879f9');
    }

    // Glowing molten lava river along horizon
    pxRect(ctx, 0, horizonY - 22, width, 24, '#dc2626');
    for (let x = 0; x < width; x += 24) {
      const shift = Math.sin(timeSec * 2.5 + x * 0.05) * 6;
      pxRect(ctx, x + shift, horizonY - 18, 16, 6, '#f97316');
      pxRect(ctx, x - shift + 4, horizonY - 10, 12, 4, '#fde047');
    }

    // Basalt battleground floor
    const floor = ctx.createLinearGradient(0, horizonY, 0, height);
    floor.addColorStop(0, '#291513');
    floor.addColorStop(1, '#0f0707');
    ctx.fillStyle = floor;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // Glowing magma cracks in floor
    for (let x = 20; x < width; x += 90) {
      pxRect(ctx, x, horizonY + 24, 34, 3, '#ea580c');
      pxRect(ctx, x + 18, horizonY + 24, 3, 18, '#f97316');
    }

    // Rising embers
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) {
      const ex = (i * 59 + Math.sin(timeSec + i) * 20) % width;
      const ey = height - ((timeSec * 38 + i * 47) % height);
      pxRect(ctx, ex, ey, 3, 3, i % 2 === 0 ? '#fb923c' : '#fde047');
    }
    ctx.restore();
  } else if (theme === 'sunken') {
    // Abyssal Sunken Ruins
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#042f4b');
    sky.addColorStop(0.5, '#07466b');
    sky.addColorStop(1, '#05192d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Underwater light shafts
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const rx = 60 + i * 190 + Math.sin(timeSec * 0.7 + i) * 18;
      ctx.fillStyle = 'rgba(103, 232, 249, 0.08)';
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 60, 0);
      ctx.lineTo(rx + 120, height);
      ctx.lineTo(rx + 30, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Sunken marble ruins pillars
    const pillars = [65, 250, width - 260, width - 85];
    for (let i = 0; i < pillars.length; i++) {
      const pxX = pillars[i];
      const ph = 110 + (i % 2) * 35;
      pxRect(ctx, pxX, horizonY - ph, 34, ph, '#164e63');
      pxRect(ctx, pxX + 6, horizonY - ph, 8, ph, '#22d3ee33');
      pxRect(ctx, pxX - 6, horizonY - ph, 46, 12, '#0e7490');
    }

    // Glowing coral pillars
    for (let x = 130; x < width - 80; x += 170) {
      pxRect(ctx, x, horizonY - 38, 12, 38, '#be185d');
      pxRect(ctx, x - 8, horizonY - 26, 10, 14, '#f472b6');
      pxRect(ctx, x + 10, horizonY - 30, 10, 16, '#ec4899');
    }

    // Ocean floor sand & tiles
    const floor = ctx.createLinearGradient(0, horizonY, 0, height);
    floor.addColorStop(0, '#0c354c');
    floor.addColorStop(1, '#041423');
    ctx.fillStyle = floor;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // Floating bubbles
    for (let i = 0; i < 20; i++) {
      const bx = (i * 53 + Math.sin(timeSec * 1.5 + i) * 10) % width;
      const by = height - ((timeSec * 34 + i * 39) % height);
      ctx.strokeStyle = 'rgba(165, 243, 252, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.floor(bx), Math.floor(by), 5, 5);
    }
  } else if (theme === 'celestial') {
    // Celestial Sky Citadel
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, '#1e3a8a');
    sky.addColorStop(0.55, '#3b82f6');
    sky.addColorStop(1, '#fde68a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizonY);

    // Sun halo in center-back
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const sunGrad = ctx.createRadialGradient(width * 0.5, horizonY - 70, 10, width * 0.5, horizonY - 70, 160);
    sunGrad.addColorStop(0, 'rgba(254, 249, 195, 0.7)');
    sunGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, width, horizonY + 40);
    ctx.restore();

    // Floating marble temple arches
    const temples = [100, width * 0.5 - 60, width - 190];
    for (const tx of temples) {
      pxRect(ctx, tx, horizonY - 120, 18, 120, '#e2e8f0');
      pxRect(ctx, tx + 90, horizonY - 120, 18, 120, '#e2e8f0');
      pxRect(ctx, tx - 10, horizonY - 134, 128, 16, '#f8fafc');
      pxRect(ctx, tx - 10, horizonY - 120, 128, 5, '#f59e0b');
    }

    // Billowing golden clouds along horizon
    for (let x = -20; x < width + 40; x += 64) {
      const cx = x + Math.sin(timeSec * 0.4 + x) * 10;
      pxRect(ctx, cx, horizonY - 24, 72, 26, '#fef3c7');
      pxRect(ctx, cx + 12, horizonY - 36, 48, 16, '#ffffff');
    }

    // Ivory & gold citadel floor
    const floor = ctx.createLinearGradient(0, horizonY, 0, height);
    floor.addColorStop(0, '#cbd5e1');
    floor.addColorStop(0.25, '#94a3b8');
    floor.addColorStop(1, '#334155');
    ctx.fillStyle = floor;
    ctx.fillRect(0, horizonY, width, height - horizonY);
    pxRect(ctx, 0, horizonY, width, 4, '#fbbf24');

    // Golden light motes
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const mx = (i * 67 + timeSec * 14) % width;
      const my = horizonY - 60 + Math.cos(timeSec * 1.6 + i) * 60;
      pxRect(ctx, mx, my, 4, 4, '#fef08a');
    }
    ctx.restore();
  } else {
    // Demon King's Eclipse Throne
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, '#070312');
    sky.addColorStop(0.55, '#1e0b36');
    sky.addColorStop(1, '#4c0519');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, horizonY);

    // Giant Blood-Moon Eclipse
    const moonX = Math.floor(width * 0.5);
    const moonY = Math.floor(horizonY * 0.46);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const corona = ctx.createRadialGradient(moonX, moonY, 32, moonX, moonY, 105);
    corona.addColorStop(0, 'rgba(225, 29, 72, 0.7)');
    corona.addColorStop(0.5, 'rgba(147, 51, 234, 0.35)');
    corona.addColorStop(1, 'transparent');
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 105, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#090314';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Dark Gothic Castle Spires
    for (let x = 0; x < width; x += 68) {
      const h = 55 + ((x * 23) % 70);
      pxRect(ctx, x, horizonY - h, 42, h, '#120821');
      pxRect(ctx, x + 12, horizonY - h - 22, 18, 22, '#1b0c30');
      pxRect(ctx, x + 18, horizonY - h - 34, 6, 12, '#3b0764');
      // Glowing spire window
      pxRect(ctx, x + 18, horizonY - h + 16, 6, 10, '#f43f5e');
    }

    // Periodic purple background lightning
    const boltPhase = timeSec % 3.2;
    if (boltPhase < 0.22) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = boltPhase < 0.1 ? '#f5d0fe' : '#a855f7';
      ctx.lineWidth = 3;
      ctx.beginPath();
      let lx = width * 0.24;
      ctx.moveTo(lx, 0);
      for (let ly = 24; ly <= horizonY; ly += 28) {
        lx += ((ly % 56 === 24) ? 18 : -16);
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Obsidian Throne Floor
    const floor = ctx.createLinearGradient(0, horizonY, 0, height);
    floor.addColorStop(0, '#1e1033');
    floor.addColorStop(1, '#090412');
    ctx.fillStyle = floor;
    ctx.fillRect(0, horizonY, width, height - horizonY);
    pxRect(ctx, 0, horizonY, width, 4, '#9333ea');

    // Violet curse embers
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) {
      const vx = (i * 61 + Math.sin(timeSec * 2 + i) * 14) % width;
      const vy = height - ((timeSec * 42 + i * 37) % height);
      pxRect(ctx, vx, vy, 3, 3, i % 2 === 0 ? '#e879f9' : '#f43f5e');
    }
    ctx.restore();
  }

  ctx.restore();
}
