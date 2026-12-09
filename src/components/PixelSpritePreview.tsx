import React, { useEffect, useRef } from 'react';
import { drawCharacterWithWeapon, getWeaponSpriteCanvas } from '../game/pixelArt';
import { SpriteAppearance, WeaponTemplate } from '../game/types';

interface HeroPreviewProps {
  spriteKey: string;
  appearance: SpriteAppearance;
  weapon: WeaponTemplate;
  weaponEnhance?: number;
  size?: number;
  animate?: boolean;
  isBoss?: boolean;
}

export const HeroSpritePreview: React.FC<HeroPreviewProps> = ({
  spriteKey,
  appearance,
  weapon,
  weaponEnhance = 0,
  size = 96,
  animate = true,
  isBoss = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const render = (ts: number) => {
      const t = animate ? ts * 0.001 : 0.2;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawCharacterWithWeapon({
        ctx,
        spriteKey,
        appearance,
        weapon,
        weaponEnhance,
        x: canvas.width * 0.48,
        y: canvas.height * 0.56,
        scale: (canvas.width / 32) * 0.8,
        flipX: false,
        timeSec: t,
        bobPhase: 0,
        swingProgress: 0,
        hitFlash: 0,
        castGlow: 0,
        isBoss,
      });
      if (animate) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [spriteKey, appearance, weapon, weaponEnhance, animate, isBoss]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="pixel-canvas block shrink-0"
      style={{ width: size, height: size }}
    />
  );
};

interface WeaponPreviewProps {
  weapon: WeaponTemplate;
  enhanceLevel?: number;
  size?: number;
}

export const WeaponSpritePreview: React.FC<WeaponPreviewProps> = ({
  weapon,
  enhanceLevel = 0,
  size = 56,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;

    if (enhanceLevel >= 5) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createRadialGradient(
        size / 2,
        size / 2,
        2,
        size / 2,
        size / 2,
        size * 0.48
      );
      const glow =
        enhanceLevel >= 12 ? '#fbbf2466' : enhanceLevel >= 9 ? '#38bdf866' : '#34d39955';
      grad.addColorStop(0, glow);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      ctx.restore();
    }

    const wpCanvas = getWeaponSpriteCanvas(weapon);
    const pad = Math.floor(size * 0.1);
    ctx.drawImage(wpCanvas, pad, pad, size - pad * 2, size - pad * 2);
  }, [weapon, enhanceLevel, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="pixel-canvas block shrink-0"
      style={{ width: size, height: size }}
    />
  );
};
