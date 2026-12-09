import { ElementType, SkillPattern } from './types';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  kind: 'square' | 'plus' | 'petal' | 'shard' | 'ring';
  rot: number;
  vRot: number;
}

export interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  lineWidth: number;
  life: number;
  maxLife: number;
}

export interface MagicCircle {
  x: number;
  y: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface MeteorProjectile {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  color: string;
  coreColor: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface SlashWave {
  x: number;
  y: number;
  vx: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface LightningBolt {
  points: Array<{ x: number; y: number }>;
  color: string;
  life: number;
  maxLife: number;
}

export interface IcePillar {
  x: number;
  y: number;
  height: number;
  maxHeight: number;
  width: number;
  life: number;
  maxLife: number;
}

export interface TidalWaveEffect {
  x: number;
  y: number;
  vx: number;
  width: number;
  height: number;
  life: number;
  maxLife: number;
}

export interface FloatingDamageNumber {
  x: number;
  y: number;
  vy: number;
  text: string;
  subText?: string;
  color: string;
  isCrit: boolean;
  isHeal: boolean;
  life: number;
  maxLife: number;
}

export interface CutInBanner {
  heroName: string;
  skillName: string;
  element: ElementType;
  accentColor: string;
  life: number;
  maxLife: number;
}

export class BattleVFXEngine {
  particles: Particle[] = [];
  rings: ShockwaveRing[] = [];
  magicCircles: MagicCircle[] = [];
  meteors: MeteorProjectile[] = [];
  slashWaves: SlashWave[] = [];
  lightningBolts: LightningBolt[] = [];
  icePillars: IcePillar[] = [];
  tidalWaves: TidalWaveEffect[] = [];
  damageNumbers: FloatingDamageNumber[] = [];
  cutIn: CutInBanner | null = null;

  shakeIntensity = 0;
  shakeTime = 0;
  hitStopTimer = 0;
  cameraZoom = 1;
  cameraTargetX = 0.5;
  cameraTargetY = 0.5;

  triggerShake(intensity: number, duration = 0.25) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  triggerHitStop(duration = 0.05) {
    this.hitStopTimer = Math.max(this.hitStopTimer, duration);
  }

  triggerCameraZoom(zoom: number, normX = 0.5, normY = 0.55) {
    this.cameraZoom = zoom;
    this.cameraTargetX = normX;
    this.cameraTargetY = normY;
  }

  spawnCutIn(heroName: string, skillName: string, element: ElementType, accentColor: string) {
    this.cutIn = {
      heroName,
      skillName,
      element,
      accentColor,
      life: 0.95,
      maxLife: 0.95,
    };
  }

  spawnMagicCircle(x: number, y: number, color: string, radius = 54, duration = 0.65) {
    this.magicCircles.push({ x, y, radius, color, life: duration, maxLife: duration });
  }

  spawnDamageNumber(
    x: number,
    y: number,
    amount: number,
    opts: { isCrit?: boolean; isHeal?: boolean; relation?: 'weak' | 'resist' | 'neutral' }
  ) {
    const isCrit = !!opts.isCrit;
    const isHeal = !!opts.isHeal;
    const prefix = isHeal ? '+' : '';
    const text = isCrit ? `${prefix}${amount}!` : `${prefix}${amount}`;
    const subText = isCrit
      ? 'CRIT!'
      : opts.relation === 'weak'
      ? 'WEAK!'
      : opts.relation === 'resist'
      ? 'RESIST'
      : undefined;

    const color = isHeal
      ? '#4ade80'
      : isCrit
      ? '#fde047'
      : opts.relation === 'weak'
      ? '#fb923c'
      : opts.relation === 'resist'
      ? '#94a3b8'
      : '#ffffff';

    this.damageNumbers.push({
      x: x + (Math.random() - 0.5) * 18,
      y: y - 34,
      vy: isCrit ? -86 : -66,
      text,
      subText,
      color,
      isCrit,
      isHeal,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  spawnSkillVFX(
    pattern: SkillPattern,
    casterX: number,
    casterY: number,
    targets: Array<{ x: number; y: number }>,
    isUltimate: boolean
  ) {
    const scale = isUltimate ? 1.35 : 1.0;

    if (pattern === 'meteor_shower' || pattern === 'fire_nova') {
      this.spawnMagicCircle(casterX, casterY + 32, '#f97316', 56 * scale, 0.65);
      const count = pattern === 'meteor_shower' ? (isUltimate ? 7 : 4) : 1;
      targets.forEach((t) => {
        if (pattern === 'meteor_shower') {
          for (let i = 0; i < count; i++) {
            const startX = t.x + 160 + i * 28;
            const startY = -40 - i * 45;
            const dur = 0.28 + i * 0.05;
            this.meteors.push({
              x: startX,
              y: startY,
              targetX: t.x + (Math.random() - 0.5) * 32,
              targetY: t.y + (Math.random() - 0.5) * 18,
              vx: (t.x - startX) / dur,
              vy: (t.y - startY) / dur,
              color: '#f97316',
              coreColor: '#fef08a',
              size: isUltimate ? 16 : 12,
              life: dur,
              maxLife: dur,
            });
          }
        }
        this.spawnBurst(t.x, t.y, '#fb923c', '#fef08a', Math.round(22 * scale), 'square');
        this.rings.push({
          x: t.x,
          y: t.y,
          radius: 8,
          maxRadius: 68 * scale,
          color: '#f97316',
          lineWidth: 4,
          life: 0.35,
          maxLife: 0.35,
        });
      });
    } else if (pattern === 'dragon_slash') {
      this.spawnMagicCircle(casterX, casterY + 32, '#ef4444', 52 * scale, 0.55);
      targets.forEach((t) => {
        this.slashWaves.push({
          x: casterX + 20,
          y: t.y,
          vx: (t.x - casterX) * 3.5,
          color: '#fb923c',
          size: 46 * scale,
          life: 0.32,
          maxLife: 0.32,
        });
        this.spawnBurst(t.x, t.y, '#ef4444', '#fde047', Math.round(20 * scale), 'square');
        this.rings.push({
          x: t.x,
          y: t.y,
          radius: 6,
          maxRadius: 64 * scale,
          color: '#fde047',
          lineWidth: 4,
          life: 0.32,
          maxLife: 0.32,
        });
      });
    } else if (pattern === 'leaf_tornado' || pattern === 'emerald_vines') {
      this.spawnMagicCircle(casterX, casterY + 32, '#22c55e', 52 * scale, 0.6);
      targets.forEach((t) => {
        for (let i = 0; i < Math.round(24 * scale); i++) {
          const angle = (i / (24 * scale)) * Math.PI * 4;
          this.particles.push({
            x: t.x + Math.cos(angle) * 14,
            y: t.y + 24 - i * 2.5,
            vx: Math.cos(angle + 1.5) * 110,
            vy: -95 - Math.random() * 60,
            size: 6,
            color: i % 2 === 0 ? '#4ade80' : '#bbf7d0',
            alpha: 1,
            life: 0.55,
            maxLife: 0.55,
            gravity: -20,
            kind: 'petal',
            rot: angle,
            vRot: 8,
          });
        }
        this.rings.push({
          x: t.x,
          y: t.y + 12,
          radius: 6,
          maxRadius: 58 * scale,
          color: '#22c55e',
          lineWidth: 3,
          life: 0.38,
          maxLife: 0.38,
        });
      });
    } else if (pattern === 'blossom_heal') {
      this.spawnMagicCircle(casterX, casterY + 32, '#f472b6', 56 * scale, 0.65);
      targets.forEach((t) => {
        // Floating green '+' crosses + sakura petals
        for (let i = 0; i < Math.round(10 * scale); i++) {
          this.particles.push({
            x: t.x + (Math.random() - 0.5) * 48,
            y: t.y + 24 - Math.random() * 20,
            vx: (Math.random() - 0.5) * 24,
            vy: -55 - Math.random() * 40,
            size: 8,
            color: '#4ade80',
            alpha: 1,
            life: 0.8,
            maxLife: 0.8,
            gravity: -10,
            kind: 'plus',
            rot: 0,
            vRot: 0,
          });
        }
        for (let i = 0; i < Math.round(16 * scale); i++) {
          this.particles.push({
            x: t.x + (Math.random() - 0.5) * 60,
            y: t.y - 45 - Math.random() * 35,
            vx: (Math.random() - 0.5) * 50,
            vy: 35 + Math.random() * 35,
            size: 5,
            color: i % 2 === 0 ? '#f9a8d4' : '#fbcfe8',
            alpha: 1,
            life: 0.9,
            maxLife: 0.9,
            gravity: 10,
            kind: 'petal',
            rot: Math.random() * 6,
            vRot: 5,
          });
        }
        this.rings.push({
          x: t.x,
          y: t.y + 24,
          radius: 10,
          maxRadius: 56 * scale,
          color: '#34d399',
          lineWidth: 3,
          life: 0.45,
          maxLife: 0.45,
        });
      });
    } else if (pattern === 'tidal_wave') {
      this.spawnMagicCircle(casterX, casterY + 32, '#38bdf8', 56 * scale, 0.6);
      const avgY = targets.reduce((acc, t) => acc + t.y, 0) / Math.max(1, targets.length);
      const startX = casterX;
      const endX = targets[0]?.x ?? casterX + 300;
      const dir = endX >= startX ? 1 : -1;
      this.tidalWaves.push({
        x: startX,
        y: avgY + 12,
        vx: dir * 680,
        width: 90 * scale,
        height: 92 * scale,
        life: 0.55,
        maxLife: 0.55,
      });
      targets.forEach((t) => {
        this.spawnBurst(t.x, t.y, '#38bdf8', '#e0f2fe', Math.round(18 * scale), 'square');
      });
    } else if (pattern === 'ice_pillars') {
      this.spawnMagicCircle(casterX, casterY + 32, '#67e8f9', 54 * scale, 0.6);
      targets.forEach((t) => {
        this.icePillars.push({
          x: t.x,
          y: t.y + 34,
          height: 0,
          maxHeight: 96 * scale,
          width: 32 * scale,
          life: 0.48,
          maxLife: 0.48,
        });
        this.spawnBurst(t.x, t.y - 10, '#67e8f9', '#ffffff', Math.round(20 * scale), 'shard');
        this.rings.push({
          x: t.x,
          y: t.y + 18,
          radius: 8,
          maxRadius: 60 * scale,
          color: '#38bdf8',
          lineWidth: 3,
          life: 0.35,
          maxLife: 0.35,
        });
      });
    } else if (pattern === 'sky_lightning') {
      this.spawnMagicCircle(casterX, casterY + 32, '#38bdf8', 56 * scale, 0.6);
      targets.forEach((t) => {
        const pts: Array<{ x: number; y: number }> = [];
        let lx = t.x + (Math.random() - 0.5) * 40;
        pts.push({ x: lx, y: 0 });
        for (let y = 30; y < t.y; y += 32) {
          lx = t.x + (Math.random() - 0.5) * 34;
          pts.push({ x: lx, y });
        }
        pts.push({ x: t.x, y: t.y + 12 });
        this.lightningBolts.push({
          points: pts,
          color: '#7dd3fc',
          life: 0.36,
          maxLife: 0.36,
        });
        this.spawnBurst(t.x, t.y, '#38bdf8', '#fef08a', Math.round(22 * scale), 'square');
        this.rings.push({
          x: t.x,
          y: t.y + 16,
          radius: 6,
          maxRadius: 72 * scale,
          color: '#bae6fd',
          lineWidth: 4,
          life: 0.34,
          maxLife: 0.34,
        });
      });
    }
  }

  spawnBasicImpact(x: number, y: number, element: ElementType, isCrit: boolean) {
    const color =
      element === 'Fire' ? '#fb923c' : element === 'Nature' ? '#4ade80' : '#38bdf8';
    this.spawnBurst(x, y, color, '#ffffff', isCrit ? 18 : 10, 'square');
    this.rings.push({
      x,
      y,
      radius: 4,
      maxRadius: isCrit ? 52 : 34,
      color: isCrit ? '#fde047' : color,
      lineWidth: isCrit ? 4 : 2,
      life: 0.25,
      maxLife: 0.25,
    });
  }

  spawnBurst(
    x: number,
    y: number,
    colorA: string,
    colorB: string,
    count: number,
    kind: Particle['kind']
  ) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 3 + Math.floor(Math.random() * 5),
        color: i % 2 === 0 ? colorA : colorB,
        alpha: 1,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        gravity: 260,
        kind,
        rot: Math.random() * 6.28,
        vRot: (Math.random() - 0.5) * 12,
      });
    }
  }

  update(dt: number) {
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      return;
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeIntensity = 0;
    }

    // Smooth camera zoom recovery
    this.cameraZoom += (1 - this.cameraZoom) * Math.min(1, dt * 6);

    if (this.cutIn) {
      this.cutIn.life -= dt;
      if (this.cutIn.life <= 0) this.cutIn = null;
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
    }

    // Update rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      const prog = 1 - r.life / r.maxLife;
      r.radius = r.maxRadius * prog;
    }

    // Update magic circles
    for (let i = this.magicCircles.length - 1; i >= 0; i--) {
      this.magicCircles[i].life -= dt;
      if (this.magicCircles[i].life <= 0) this.magicCircles.splice(i, 1);
    }

    // Update meteors
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.life -= dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      this.particles.push({
        x: m.x,
        y: m.y,
        vx: (Math.random() - 0.5) * 40,
        vy: -30 - Math.random() * 40,
        size: 4,
        color: Math.random() > 0.4 ? m.color : m.coreColor,
        alpha: 1,
        life: 0.25,
        maxLife: 0.25,
        gravity: 0,
        kind: 'square',
        rot: 0,
        vRot: 0,
      });
      if (m.life <= 0) {
        this.spawnBurst(m.targetX, m.targetY, m.color, m.coreColor, 16, 'square');
        this.rings.push({
          x: m.targetX,
          y: m.targetY,
          radius: 6,
          maxRadius: 56,
          color: m.coreColor,
          lineWidth: 3,
          life: 0.28,
          maxLife: 0.28,
        });
        this.meteors.splice(i, 1);
      }
    }

    // Update slash waves
    for (let i = this.slashWaves.length - 1; i >= 0; i--) {
      const sw = this.slashWaves[i];
      sw.life -= dt;
      sw.x += sw.vx * dt;
      if (sw.life <= 0) this.slashWaves.splice(i, 1);
    }

    // Update lightning bolts
    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      this.lightningBolts[i].life -= dt;
      if (this.lightningBolts[i].life <= 0) this.lightningBolts.splice(i, 1);
    }

    // Update ice pillars
    for (let i = this.icePillars.length - 1; i >= 0; i--) {
      const ip = this.icePillars[i];
      ip.life -= dt;
      const prog = 1 - ip.life / ip.maxLife;
      ip.height = ip.maxHeight * Math.min(1, prog * 3);
      if (ip.life <= 0) this.icePillars.splice(i, 1);
    }

    // Update tidal waves
    for (let i = this.tidalWaves.length - 1; i >= 0; i--) {
      const tw = this.tidalWaves[i];
      tw.life -= dt;
      tw.x += tw.vx * dt;
      if (tw.life <= 0) this.tidalWaves.splice(i, 1);
    }

    // Update damage numbers
    for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
      const d = this.damageNumbers[i];
      d.life -= dt;
      d.y += d.vy * dt;
      d.vy += 170 * dt; // bounce gravity
      if (d.life <= 0) this.damageNumbers.splice(i, 1);
    }
  }

  renderGroundLayer(ctx: CanvasRenderingContext2D, timeSec: number) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const mc of this.magicCircles) {
      const alpha = Math.min(1, (mc.life / mc.maxLife) * 1.4);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(mc.x, mc.y);
      ctx.scale(1, 0.35);
      ctx.rotate(timeSec * 3.5);
      ctx.strokeStyle = mc.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, mc.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, mc.radius * 0.68, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating rune ticks
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * mc.radius * 0.68, Math.sin(a) * mc.radius * 0.68);
        ctx.lineTo(Math.cos(a) * mc.radius, Math.sin(a) * mc.radius);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  renderForegroundLayer(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Ice Pillars
    for (const ip of this.icePillars) {
      const alpha = Math.min(1, ip.life / (ip.maxLife * 0.4));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.moveTo(ip.x - ip.width / 2, ip.y);
      ctx.lineTo(ip.x, ip.y - ip.height);
      ctx.lineTo(ip.x + ip.width / 2, ip.y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(ip.x - ip.width / 5, ip.y);
      ctx.lineTo(ip.x, ip.y - ip.height * 0.9);
      ctx.lineTo(ip.x + ip.width / 8, ip.y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Tidal Waves
    for (const tw of this.tidalWaves) {
      const alpha = Math.min(1, tw.life / (tw.maxLife * 0.4));
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      const grad = ctx.createLinearGradient(tw.x - tw.width / 2, tw.y - tw.height, tw.x + tw.width / 2, tw.y);
      grad.addColorStop(0, '#e0f2fe');
      grad.addColorStop(0.5, '#0ea5e9');
      grad.addColorStop(1, '#0369a1');
      ctx.fillStyle = grad;
      ctx.fillRect(tw.x - tw.width / 2, tw.y - tw.height, tw.width, tw.height);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(tw.x - tw.width / 2, tw.y - tw.height, tw.width, 10);
      ctx.restore();
    }

    // Slash waves
    for (const sw of this.slashWaves) {
      const alpha = sw.life / sw.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.size, -0.9, 0.9);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x + 3, sw.y, sw.size * 0.95, -0.75, 0.75);
      ctx.stroke();
      ctx.restore();
    }

    // Meteors
    for (const m of this.meteors) {
      const grad = ctx.createRadialGradient(m.x, m.y, 2, m.x, m.y, m.size * 2.1);
      grad.addColorStop(0, m.coreColor);
      grad.addColorStop(0.4, m.color);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size * 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lightning bolts
    for (const lb of this.lightningBolts) {
      const alpha = lb.life / lb.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = lb.color;
      ctx.lineWidth = 7;
      ctx.beginPath();
      lb.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    // Shockwave rings
    for (const r of this.rings) {
      const alpha = r.life / r.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.kind === 'plus') {
        const s = p.size;
        ctx.fillRect(-s / 2, -1.5, s, 3);
        ctx.fillRect(-1.5, -s / 2, 3, s);
      } else if (p.kind === 'petal') {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
      } else if (p.kind === 'shard') {
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.6, p.size * 0.6);
        ctx.lineTo(-p.size * 0.6, p.size * 0.6);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      }
      ctx.restore();
    }

    ctx.restore();

    // Floating Damage Numbers (crisp opaque with dark pixel drop shadow)
    for (const d of this.damageNumbers) {
      const alpha = Math.min(1, (d.life / d.maxLife) * 1.6);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';
      if (d.subText) {
        ctx.font = 'bold 12px monospace';
        ctx.fillStyle = '#090b12';
        ctx.fillText(d.subText, d.x + 2, d.y - 17);
        ctx.fillStyle = d.isCrit ? '#fef08a' : d.color;
        ctx.fillText(d.subText, d.x, d.y - 19);
      }
      ctx.font = d.isCrit ? 'bold 26px monospace' : 'bold 20px monospace';
      ctx.fillStyle = '#090b12';
      ctx.fillText(d.text, d.x + 2, d.y + 2);
      ctx.fillStyle = d.color;
      ctx.fillText(d.text, d.x, d.y);
      ctx.restore();
    }
  }

  renderCutInOverlay(ctx: CanvasRenderingContext2D, width: number, height: number) {
    if (!this.cutIn) return;
    const prog = 1 - this.cutIn.life / this.cutIn.maxLife;
    const slideIn = Math.min(1, prog * 5);
    const fadeOut = this.cutIn.life < 0.2 ? this.cutIn.life / 0.2 : 1;

    ctx.save();
    ctx.globalAlpha = fadeOut;

    // Darkened cinematic bars
    ctx.fillStyle = 'rgba(5, 8, 18, 0.68)';
    ctx.fillRect(0, 0, width, height);

    // Diagonal glowing anime banner
    const bandY = height * 0.36;
    const bandH = 92;
    const offsetX = (1 - slideIn) * -width * 0.45;

    ctx.save();
    ctx.translate(offsetX, 0);
    ctx.fillStyle = '#0b1020';
    ctx.fillRect(0, bandY, width, bandH);

    ctx.fillStyle = this.cutIn.accentColor;
    ctx.fillRect(0, bandY, width, 4);
    ctx.fillRect(0, bandY + bandH - 4, width, 4);

    // Speed lines
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 8; i++) {
      const ly = bandY + 12 + i * 10;
      const lw = 120 + ((i * 87) % 240);
      const lx = ((prog * 900 + i * 140) % (width + 200)) - 200;
      ctx.fillStyle = this.cutIn.accentColor + '55';
      ctx.fillRect(lx, ly, lw, 3);
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'center';
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#fde047';
    ctx.fillText(`${this.cutIn.heroName.toUpperCase()} · ULTIMATE ART`, width / 2, bandY + 34);

    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#050811';
    ctx.fillText(this.cutIn.skillName, width / 2 + 2, bandY + 69);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(this.cutIn.skillName, width / 2, bandY + 67);
    ctx.restore();

    ctx.restore();
  }
}
