import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../game/audio';
import { HERO_MAP, WEAPON_MAP } from '../game/data';
import { Rarity } from '../game/types';
import { HeroSpritePreview, WeaponSpritePreview } from './PixelSpritePreview';

export interface PullResultItem {
  kind: 'hero' | 'weapon';
  id: string;
  rarity: Rarity;
  isNew: boolean;
  awakeningAfter?: number;
}

interface SummonOverlayProps {
  results: PullResultItem[];
  onClose: () => void;
}

export const SummonOverlay: React.FC<SummonOverlayProps> = ({ results, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'meteor' | 'reveal'>('meteor');

  const bestRarity: Rarity = results.some((r) => r.rarity === 'SSR')
    ? 'SSR'
    : results.some((r) => r.rarity === 'SR')
    ? 'SR'
    : 'R';

  useEffect(() => {
    sfx.playGachaWhoosh();
    const timer = window.setTimeout(() => {
      setPhase('reveal');
      sfx.playGachaReveal(bestRarity);
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [bestRarity]);

  // Meteor shower animation on HTML5 Canvas during 'meteor' phase
  useEffect(() => {
    if (phase !== 'meteor') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const start = performance.now();
    let rafId = 0;

    const stars = Array.from({ length: 70 }, (_, i) => ({
      x: ((i * 97) % canvas.width),
      y: ((i * 53) % canvas.height),
      s: (i % 3) + 1,
    }));

    const frame = (now: number) => {
      const elapsed = (now - start) / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Deep cosmos sky
      const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bg.addColorStop(0, '#050714');
      bg.addColorStop(1, '#120b29');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Twinkling pixel stars
      for (const st of stars) {
        ctx.fillStyle = Math.sin(elapsed * 8 + st.x) > 0 ? '#ffffff' : '#64748b';
        ctx.fillRect(st.x, st.y, st.s, st.s);
      }

      const prog = Math.min(1, elapsed / 1.2);
      const cx = canvas.width * 0.5;
      const cy = canvas.height * 0.52;

      // Streaking meteor(s)
      const count = Math.min(results.length, 10);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < count; i++) {
        const delay = i * 0.04;
        const p = Math.max(0, Math.min(1, (prog - delay) / 0.72));
        const tx = cx + (i - (count - 1) / 2) * 34;
        const ty = cy + ((i % 3) - 1) * 18;
        const sx = tx + 340;
        const sy = ty - 340;
        const mx = sx + (tx - sx) * p;
        const my = sy + (ty - sy) * p;

        const r = results[i].rarity;
        const col =
          r === 'SSR'
            ? `hsl(${(elapsed * 320 + i * 40) % 360}, 95%, 65%)`
            : r === 'SR'
            ? '#fbbf24'
            : '#38bdf8';

        // Tail
        ctx.strokeStyle = col;
        ctx.lineWidth = r === 'SSR' ? 8 : 5;
        ctx.beginPath();
        ctx.moveTo(mx + 45, my - 45);
        ctx.lineTo(mx, my);
        ctx.stroke();

        // Core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(mx, my, r === 'SSR' ? 10 : 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flash burst near end
      if (prog > 0.72) {
        const flashP = (prog - 0.72) / 0.28;
        const rad = flashP * canvas.width * 0.75;
        const col =
          bestRarity === 'SSR'
            ? 'rgba(251, 191, 36, 0.85)'
            : bestRarity === 'SR'
            ? 'rgba(168, 85, 247, 0.75)'
            : 'rgba(56, 189, 248, 0.7)';
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.45, col);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.restore();
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [phase, results, bestRarity]);

  const rarityBorder = (r: Rarity) =>
    r === 'SSR'
      ? 'border-amber-400 bg-gradient-to-b from-amber-950/90 via-[#1f160c] to-[#120d08]'
      : r === 'SR'
      ? 'border-purple-400 bg-gradient-to-b from-purple-950/90 via-[#1a122b] to-[#100c1a]'
      : 'border-sky-500/70 bg-gradient-to-b from-slate-800/90 to-slate-900';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      {phase === 'meteor' ? (
        <div className="relative w-full max-w-3xl overflow-hidden rounded-lg border-2 border-amber-500/60 bg-slate-950 shadow-2xl">
          <canvas
            ref={canvasRef}
            width={760}
            height={420}
            className="pixel-canvas block w-full h-auto"
          />
          <button
            onClick={() => {
              setPhase('reveal');
              sfx.playGachaReveal(bestRarity);
            }}
            className="pixel-btn absolute bottom-4 right-4 rounded border border-slate-500 bg-slate-900/90 px-4 py-2 text-xs font-bold text-slate-200 whitespace-nowrap"
          >
            Skip Animation
          </button>
        </div>
      ) : (
        <div className="rpg-panel w-full max-w-4xl rounded-lg p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-700/80 pb-4">
            <div>
              <h2 className="text-xl font-bold text-amber-300">Summon Results</h2>
              <p className="text-sm text-slate-300">
                {results.length === 1 ? 'Single Summon' : '10x Starlight Summon'} · Best Pull:{' '}
                <span className="font-bold text-amber-300">{bestRarity}</span>
              </p>
            </div>
            <button
              onClick={() => {
                sfx.playClick();
                onClose();
              }}
              className="pixel-btn rounded bg-amber-500 px-6 py-2.5 text-sm font-bold text-slate-950 whitespace-nowrap"
            >
              Confirm
            </button>
          </div>

          <div
            className={`grid gap-3 ${
              results.length === 1
                ? 'mx-auto max-w-xs grid-cols-1'
                : 'grid-cols-2 sm:grid-cols-5'
            }`}
          >
            {results.map((item, idx) => {
              if (item.kind === 'hero') {
                const hero = HERO_MAP[item.id];
                const wp = WEAPON_MAP[hero.defaultWeaponId];
                return (
                  <div
                    key={`${item.id}_${idx}`}
                    className={`flex flex-col items-center rounded border-2 p-3 text-center ${rarityBorder(
                      item.rarity
                    )}`}
                  >
                    <div className="mb-1 flex w-full items-center justify-between text-xs font-bold">
                      <span
                        className={
                          item.rarity === 'SSR'
                            ? 'text-amber-300'
                            : item.rarity === 'SR'
                            ? 'text-purple-300'
                            : 'text-sky-300'
                        }
                      >
                        {item.rarity}
                      </span>
                      <span className="text-slate-300">
                        {item.isNew ? 'NEW' : `Awake +${item.awakeningAfter ?? 1}`}
                      </span>
                    </div>
                    <HeroSpritePreview
                      spriteKey={hero.id}
                      appearance={hero.appearance}
                      weapon={wp}
                      size={76}
                    />
                    <div className="mt-1 text-sm font-bold text-white truncate max-w-full">
                      {hero.name}
                    </div>
                    <div className="text-xs text-slate-400">
                      {hero.element} · {hero.role}
                    </div>
                  </div>
                );
              } else {
                const wp = WEAPON_MAP[item.id];
                return (
                  <div
                    key={`${item.id}_${idx}`}
                    className={`flex flex-col items-center rounded border-2 p-3 text-center ${rarityBorder(
                      item.rarity
                    )}`}
                  >
                    <div className="mb-1 flex w-full items-center justify-between text-xs font-bold">
                      <span
                        className={
                          item.rarity === 'SSR'
                            ? 'text-amber-300'
                            : item.rarity === 'SR'
                            ? 'text-purple-300'
                            : 'text-sky-300'
                        }
                      >
                        {item.rarity}
                      </span>
                      <span className="text-slate-300">{item.isNew ? 'NEW' : 'GEAR'}</span>
                    </div>
                    <div className="my-2">
                      <WeaponSpritePreview weapon={wp} size={58} />
                    </div>
                    <div className="text-sm font-bold text-white truncate max-w-full">
                      {wp.name}
                    </div>
                    <div className="text-xs text-slate-400 tabular-nums">
                      +{wp.baseAtk} ATK · +{wp.baseCrit}% CRIT
                    </div>
                  </div>
                );
              }
            })}
          </div>
        </div>
      )}
    </div>
  );
};
