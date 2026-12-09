import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../game/audio';
import { drawBattlefieldBackground } from '../game/backgrounds';
import {
  computeHeroStats,
  ENEMY_MAP,
  getElementMultiplier,
  HERO_MAP,
  WEAPON_MAP,
  WORLDS,
} from '../game/data';
import { drawCharacterWithWeapon } from '../game/pixelArt';
import { BattleUnit, SaveState, StageDef } from '../game/types';
import { BattleVFXEngine } from '../game/vfx';

interface BattleArenaProps {
  stage: StageDef;
  save: SaveState;
  onFinish: (outcome: {
    won: boolean;
    stars: number;
    stageNumber: number;
    goldEarned: number;
    gemsEarned: number;
  }) => void;
  onRetreat: () => void;
}

const CANVAS_W = 960;
const CANVAS_H = 440;

function sleep(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

function buildInitialUnits(stage: StageDef, save: SaveState): BattleUnit[] {
  const units: BattleUnit[] = [];
  const allyCoords = [
    { x: 185, y: 270 },
    { x: 120, y: 332 },
    { x: 240, y: 372 },
  ];

  const activeHeroIds = save.squad.filter((id): id is string => Boolean(id));
  activeHeroIds.forEach((heroId, idx) => {
    const template = HERO_MAP[heroId];
    const owned = save.ownedHeroes[heroId];
    if (!template || !owned) return;
    const weaponObj = owned.equippedWeaponInstanceId
      ? save.ownedWeapons.find((w) => w.instanceId === owned.equippedWeaponInstanceId) ?? null
      : null;
    const stats = computeHeroStats(template, owned, weaponObj);
    const pos = allyCoords[idx % allyCoords.length];

    units.push({
      uid: `ally_${heroId}`,
      side: 'ally',
      name: template.name,
      title: template.title,
      element: template.element,
      rarity: template.rarity,
      level: owned.level,
      maxHp: stats.hp,
      hp: stats.hp,
      atk: stats.atk,
      def: stats.def,
      spd: stats.spd,
      crit: stats.crit,
      energy: 25,
      isBoss: false,
      scale: 2.35,
      appearance: template.appearance,
      weaponTemplate: stats.weaponTemplate,
      weaponEnhance: weaponObj?.enhanceLevel ?? 0,
      basicName: template.basicName,
      skill: template.skill,
      ultimate: template.ultimate,
      homeX: pos.x,
      homeY: pos.y,
      x: pos.x,
      y: pos.y,
      dashX: 0,
      dashY: 0,
      hitFlash: 0,
      swingProgress: 0,
      castGlow: 0,
      bobPhase: idx * 1.4,
      alive: true,
      deathAlpha: 1,
      atkBuffTurns: 0,
      spdBuffTurns: 0,
    });
  });

  const enemyCoords = [
    { x: 735, y: 268 },
    { x: 815, y: 330 },
    { x: 695, y: 372 },
  ];

  stage.enemies.forEach((eSpec, idx) => {
    const et = ENEMY_MAP[eSpec.templateId];
    if (!et) return;
    const lvlScale = 1 + (eSpec.level - 1) * 0.145;
    const pos = enemyCoords[idx % enemyCoords.length];
    const isBoss = !!et.isBoss;
    const maxHp = Math.round(et.baseHp * lvlScale);
    const atk = Math.round(et.baseAtk * lvlScale);
    const def = Math.round(et.baseDef * (1 + (eSpec.level - 1) * 0.08));
    const spd = Math.round(et.baseSpd + eSpec.level * 0.6);

    const wpMap: Record<string, string> = {
      sword: 'wp_crimson_flameblade',
      greatsword: 'wp_sunfire_greatsword',
      staff: 'wp_astral_moon_staff',
      bow: 'wp_glacier_longbow',
      scythe: 'wp_void_reaper_scythe',
      scepter: 'wp_sacred_angel_scepter',
      axe: 'wp_tempest_axe',
      trident: 'wp_leviathan_trident',
    };

    units.push({
      uid: `enemy_${idx}_${et.id}`,
      side: 'enemy',
      name: et.name,
      title: isBoss ? 'Boss' : `Lv.${eSpec.level}`,
      element: et.element,
      level: eSpec.level,
      maxHp,
      hp: maxHp,
      atk,
      def,
      spd,
      crit: isBoss ? 18 : 10,
      energy: 0,
      isBoss,
      scale: isBoss ? 3.2 : 2.25,
      appearance: et.appearance,
      weaponTemplate: WEAPON_MAP[wpMap[et.weaponKind] ?? 'wp_iron_sword'],
      weaponEnhance: isBoss ? 12 : 0,
      basicName: 'Strike',
      skill: {
        name: et.skillName,
        description: 'Signature enemy art',
        target: isBoss ? 'all_enemies' : 'single_enemy',
        multiplier: isBoss ? 1.35 : 1.4,
        pattern: et.skillPattern,
      },
      ultimate: {
        name: et.skillName,
        description: 'Boss art',
        target: 'all_enemies',
        multiplier: 1.55,
        pattern: et.skillPattern,
      },
      homeX: pos.x,
      homeY: pos.y,
      x: pos.x,
      y: pos.y,
      dashX: 0,
      dashY: 0,
      hitFlash: 0,
      swingProgress: 0,
      castGlow: 0,
      bobPhase: idx * 1.9 + 0.7,
      alive: true,
      deathAlpha: 1,
      atkBuffTurns: 0,
      spdBuffTurns: 0,
    });
  });

  return units;
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  stage,
  save,
  onFinish,
  onRetreat,
}) => {
  const world = useMemo(
    () => WORLDS.find((w) => w.id === stage.worldId) ?? WORLDS[0],
    [stage.worldId]
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const vfxRef = useRef<BattleVFXEngine>(new BattleVFXEngine());
  const unitsRef = useRef<BattleUnit[]>(buildInitialUnits(stage, save));
  const selectedEnemyUidRef = useRef<string | null>(
    unitsRef.current.find((u) => u.side === 'enemy')?.uid ?? null
  );

  const [uiVersion, setUiVersion] = useState(0);
  const [sp, setSp] = useState(3);
  const spRef = useRef(3);
  const [speedMult, setSpeedMult] = useState<1 | 2 | 3>(1);
  const speedRef = useRef<1 | 2 | 3>(1);
  const [autoBattle, setAutoBattle] = useState(false);
  const autoRef = useRef(false);

  const [activeUid, setActiveUid] = useState<string | null>(null);
  const [waitingInput, setWaitingInput] = useState(false);
  const [selectedEnemyUid, setSelectedEnemyUid] = useState<string | null>(
    selectedEnemyUidRef.current
  );
  const [battleLog, setBattleLog] = useState<string>(
    `Stage ${stage.stageNumber}: ${stage.name} — Battle Start!`
  );
  const [resultModal, setResultModal] = useState<{
    won: boolean;
    stars: number;
    goldEarned: number;
    gemsEarned: number;
  } | null>(null);

  const actionResolverRef = useRef<((cmd: 'basic' | 'skill' | 'ultimate') => void) | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    speedRef.current = speedMult;
  }, [speedMult]);

  useEffect(() => {
    autoRef.current = autoBattle;
    if (autoBattle && waitingInput && actionResolverRef.current) {
      const active = unitsRef.current.find((u) => u.uid === activeUid);
      const cmd =
        active && active.energy >= 100
          ? 'ultimate'
          : spRef.current >= 1
          ? 'skill'
          : 'basic';
      actionResolverRef.current(cmd);
      actionResolverRef.current = null;
      setWaitingInput(false);
    }
  }, [autoBattle, waitingInput, activeUid]);

  // Compute Turn Order Queue preview based on unit SPD
  const turnQueue = useMemo(() => {
    const alive = unitsRef.current.filter((u) => u.alive);
    const list: BattleUnit[] = [];
    if (activeUid) {
      const cur = alive.find((u) => u.uid === activeUid);
      if (cur) list.push(cur);
    }
    const sorted = [...alive].sort((a, b) => {
      const sa = a.spd + (a.spdBuffTurns > 0 ? 20 : 0);
      const sb = b.spd + (b.spdBuffTurns > 0 ? 20 : 0);
      return sb - sa;
    });
    for (const u of sorted) {
      if (list.length < 7 && u.uid !== activeUid) list.push(u);
    }
    while (list.length < 6 && sorted.length > 0) {
      list.push(sorted[list.length % sorted.length]);
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uiVersion, activeUid]);

  // Main Canvas Render Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const frame = (now: number) => {
      const rawDt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const dt = rawDt * speedRef.current;
      const timeSec = now * 0.001;

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const vfx = vfxRef.current;
          vfx.update(dt);

          // Update unit animations
          for (const u of unitsRef.current) {
            u.x = u.homeX + u.dashX;
            u.y = u.homeY + u.dashY;
            if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - dt * 4.5);
            if (u.castGlow > 0) u.castGlow = Math.max(0, u.castGlow - dt * 1.8);
            if (!u.alive && u.deathAlpha > 0) {
              u.deathAlpha = Math.max(0, u.deathAlpha - dt * 1.8);
            }
          }

          ctx.save();
          // Camera Zoom + Directional Screen Shake
          if (vfx.cameraZoom !== 1 || vfx.shakeIntensity > 0) {
            const sx =
              vfx.shakeTime > 0 ? (Math.random() - 0.5) * 2 * vfx.shakeIntensity : 0;
            const sy =
              vfx.shakeTime > 0 ? (Math.random() - 0.5) * 2 * vfx.shakeIntensity : 0;
            const cx = CANVAS_W * vfx.cameraTargetX;
            const cy = CANVAS_H * vfx.cameraTargetY;
            ctx.translate(cx + sx, cy + sy);
            ctx.scale(vfx.cameraZoom, vfx.cameraZoom);
            ctx.translate(-cx, -cy);
          }

          // 1. Battlefield background
          drawBattlefieldBackground(ctx, CANVAS_W, CANVAS_H, world.theme, timeSec);

          // 2. Ground Magic Circles
          vfx.renderGroundLayer(ctx, timeSec);

          // 3. Draw Units sorted by Y for depth layering
          const sortedUnits = [...unitsRef.current].sort((a, b) => a.y - b.y);
          for (const u of sortedUnits) {
            if (u.deathAlpha <= 0.02) continue;

            // Active turn indicator ring under active ally
            if (u.uid === activeUid && u.alive) {
              ctx.save();
              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.ellipse(u.x, u.y + 34, 30, 10, 0, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }

            // Target selection reticle on selected enemy
            if (
              u.side === 'enemy' &&
              u.alive &&
              u.uid === selectedEnemyUidRef.current
            ) {
              const pulse = Math.sin(timeSec * 7) * 3;
              const rx = u.x;
              const ry = u.y;
              const r = (u.isBoss ? 52 : 36) + pulse;
              ctx.save();
              ctx.strokeStyle = '#ef4444';
              ctx.lineWidth = 3;
              // 4 corner targeting brackets
              const b = 10;
              ctx.beginPath();
              ctx.moveTo(rx - r, ry - r + b); ctx.lineTo(rx - r, ry - r); ctx.lineTo(rx - r + b, ry - r);
              ctx.moveTo(rx + r - b, ry - r); ctx.lineTo(rx + r, ry - r); ctx.lineTo(rx + r, ry - r + b);
              ctx.moveTo(rx - r, ry + r - b); ctx.lineTo(rx - r, ry + r); ctx.lineTo(rx - r + b, ry + r);
              ctx.moveTo(rx + r - b, ry + r); ctx.lineTo(rx + r, ry + r); ctx.lineTo(rx + r, ry + r - b);
              ctx.stroke();
              ctx.restore();
            }

            drawCharacterWithWeapon({
              ctx,
              spriteKey: u.uid,
              appearance: u.appearance,
              weapon: u.weaponTemplate,
              weaponEnhance: u.weaponEnhance,
              x: u.x,
              y: u.y,
              scale: u.scale,
              flipX: u.side === 'enemy',
              timeSec,
              bobPhase: u.bobPhase,
              swingProgress: u.swingProgress,
              hitFlash: u.hitFlash,
              castGlow: u.castGlow,
              alpha: u.deathAlpha,
              isBoss: u.isBoss,
            });

            // Overhead Unit HP + Energy Bar
            if (u.alive) {
              const bw = u.isBoss ? 92 : 66;
              const bh = 7;
              const bx = Math.round(u.x - bw / 2);
              const by = Math.round(u.y - (u.isBoss ? 72 : 54));

              // Name & Element tag
              ctx.font = 'bold 11px monospace';
              ctx.textAlign = 'center';
              const elCol =
                u.element === 'Fire'
                  ? '#fb923c'
                  : u.element === 'Nature'
                  ? '#4ade80'
                  : '#38bdf8';
              ctx.fillStyle = '#050811';
              ctx.fillText(u.name, u.x + 1, by - 4);
              ctx.fillStyle = elCol;
              ctx.fillText(u.name, u.x, by - 5);

              // HP bar frame
              ctx.fillStyle = '#090d16';
              ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
              const hpPct = Math.max(0, u.hp / u.maxHp);
              ctx.fillStyle =
                u.side === 'ally'
                  ? hpPct > 0.35
                    ? '#22c55e'
                    : '#ef4444'
                  : '#ef4444';
              ctx.fillRect(bx, by, Math.round(bw * hpPct), bh);

              // Energy bar for allies
              if (u.side === 'ally') {
                ctx.fillStyle = '#090d16';
                ctx.fillRect(bx - 1, by + bh + 1, bw + 2, 4);
                ctx.fillStyle = u.energy >= 100 ? '#fde047' : '#38bdf8';
                ctx.fillRect(bx, by + bh + 2, Math.round(bw * (u.energy / 100)), 2);
              }
            }
          }

          // 4. Foreground VFX & Damage Numbers
          vfx.renderForegroundLayer(ctx);

          // 5. Cut-In Overlay
          vfx.renderCutInOverlay(ctx, CANVAS_W, CANVAS_H);

          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [world.theme, activeUid]);

  // Execute a single combat turn animation + damage calculation
  const executeSkill = useCallback(
    async (
      caster: BattleUnit,
      cmd: 'basic' | 'skill' | 'ultimate'
    ) => {
      const vfx = vfxRef.current;
      const spdFactor = 1 / speedRef.current;

      const isUlt = cmd === 'ultimate';
      const isSkill = cmd === 'skill';
      const skillDef = isUlt ? caster.ultimate : isSkill ? caster.skill : null;

      if (caster.side === 'ally') {
        if (cmd === 'basic') {
          spRef.current = Math.min(5, spRef.current + 1);
          setSp(spRef.current);
          caster.energy = Math.min(100, caster.energy + 25);
        } else if (cmd === 'skill') {
          spRef.current = Math.max(0, spRef.current - 1);
          setSp(spRef.current);
          caster.energy = Math.min(100, caster.energy + 35);
        } else if (cmd === 'ultimate') {
          caster.energy = 0;
        }
      }

      const logName = skillDef ? skillDef.name : caster.basicName;
      setBattleLog(`${caster.name} uses ${logName}!`);

      // Ultimate Cut-in Banner!
      if (isUlt) {
        sfx.playUltimateCutIn();
        vfx.spawnCutIn(
          caster.name,
          caster.ultimate.name,
          caster.element,
          caster.appearance.accentGlow
        );
        caster.castGlow = 1;
        await sleep(920 * spdFactor);
        if (!mountedRef.current) return;
      }

      // Determine targets
      const livingEnemies = unitsRef.current.filter((u) => u.side === 'enemy' && u.alive);
      const livingAllies = unitsRef.current.filter((u) => u.side === 'ally' && u.alive);
      const foes = caster.side === 'ally' ? livingEnemies : livingAllies;
      const friends = caster.side === 'ally' ? livingAllies : livingEnemies;

      let targets: BattleUnit[] = [];
      if (skillDef?.target === 'heal_allies') {
        targets = friends;
      } else if (skillDef?.target === 'heal_single') {
        targets = [friends.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]].filter(Boolean);
      } else if (skillDef?.target === 'all_enemies') {
        targets = foes;
      } else {
        if (caster.side === 'ally') {
          const chosen = foes.find((f) => f.uid === selectedEnemyUidRef.current) ?? foes[0];
          if (chosen) targets = [chosen];
        } else {
          const chosen = foes[Math.floor(Math.random() * foes.length)];
          if (chosen) targets = [chosen];
        }
      }

      if (targets.length === 0) return;

      // Forward Dash animation
      const primaryTarget = targets[0];
      const isHeal = skillDef?.target === 'heal_allies' || skillDef?.target === 'heal_single';
      const dashTargetX = isHeal
        ? caster.side === 'ally'
          ? 45
          : -45
        : primaryTarget.homeX - caster.homeX + (caster.side === 'ally' ? -72 : 72);
      const dashTargetY = isHeal ? 0 : (primaryTarget.homeY - caster.homeY) * 0.65;

      const dashSteps = 8;
      for (let i = 1; i <= dashSteps; i++) {
        if (!mountedRef.current) return;
        const t = i / dashSteps;
        caster.dashX = dashTargetX * t;
        caster.dashY = dashTargetY * t;
        await sleep(20 * spdFactor);
      }

      // Weapon swing arc
      if (!isHeal) sfx.playSlash();
      const swingSteps = 10;
      for (let i = 1; i <= swingSteps; i++) {
        if (!mountedRef.current) return;
        caster.swingProgress = i / swingSteps;
        if (i === 5) {
          // IMPACT FRAME!
          if (skillDef) {
            if (isHeal) sfx.playHeal();
            else if (caster.element === 'Fire') sfx.playMagicFire();
            else if (caster.element === 'Nature') sfx.playMagicNature();
            else sfx.playMagicWater();

            vfx.spawnSkillVFX(
              skillDef.pattern,
              caster.x,
              caster.y,
              targets.map((t) => ({ x: t.x, y: t.y })),
              isUlt
            );
          }

          if (isUlt || isSkill) {
            vfx.triggerCameraZoom(isUlt ? 1.1 : 1.05, isHeal ? 0.25 : 0.72, 0.58);
            vfx.triggerHitStop(isUlt ? 0.065 : 0.045);
            vfx.triggerShake(isUlt ? 11 : 6, isUlt ? 0.34 : 0.2);
          }

          // Apply damage or healing
          const atkMult = caster.atkBuffTurns > 0 ? 1.25 : 1.0;
          const baseAtk = caster.atk * atkMult;

          for (const tgt of targets) {
            if (isHeal) {
              const healAmt = Math.round(baseAtk * (skillDef?.multiplier ?? 1.5));
              tgt.hp = Math.min(tgt.maxHp, tgt.hp + healAmt);
              vfx.spawnDamageNumber(tgt.x, tgt.y, healAmt, { isHeal: true });
              if (skillDef?.name === 'Sakura Renewal') {
                tgt.atkBuffTurns = 2;
              }
            } else {
              const mult = skillDef ? skillDef.multiplier : 1.0;
              const { mult: elemMult, relation } = getElementMultiplier(
                caster.element,
                tgt.element
              );
              const critChance = caster.crit + (skillDef?.critBonus ?? 0);
              const isCrit = Math.random() * 100 < critChance;
              const critMult = isCrit ? 1.55 : 1.0;
              const defMitigation = 100 / (100 + tgt.def * 1.15);
              const variance = 0.94 + Math.random() * 0.12;
              const rawDmg = baseAtk * mult * elemMult * critMult * defMitigation * variance;
              const finalDmg = Math.max(12, Math.round(rawDmg));

              tgt.hp = Math.max(0, tgt.hp - finalDmg);
              tgt.hitFlash = 1;
              if (!skillDef) {
                vfx.spawnBasicImpact(tgt.x, tgt.y, caster.element, isCrit);
              }
              sfx.playHit(isCrit);
              if (isCrit && !isUlt) {
                vfx.triggerShake(6, 0.16);
              }
              vfx.spawnDamageNumber(tgt.x, tgt.y, finalDmg, { isCrit, relation });

              if (tgt.hp <= 0) {
                tgt.alive = false;
                vfx.spawnBurst(tgt.x, tgt.y, '#94a3b8', '#ffffff', 16, 'square');
              } else if (tgt.side === 'ally') {
                tgt.energy = Math.min(100, tgt.energy + 12);
              }
            }
          }

          if (skillDef?.spdBoost) {
            caster.spdBuffTurns = 2;
          }

          // Re-target if selected enemy died
          const curTargetAlive = unitsRef.current.some(
            (u) => u.uid === selectedEnemyUidRef.current && u.alive
          );
          if (!curTargetAlive) {
            const nextEnemy = unitsRef.current.find((u) => u.side === 'enemy' && u.alive);
            selectedEnemyUidRef.current = nextEnemy?.uid ?? null;
            setSelectedEnemyUid(selectedEnemyUidRef.current);
          }
          setUiVersion((v) => v + 1);
        }
        await sleep(24 * spdFactor);
      }
      caster.swingProgress = 0;

      // Return Dash
      for (let i = dashSteps - 1; i >= 0; i--) {
        if (!mountedRef.current) return;
        const t = i / dashSteps;
        caster.dashX = dashTargetX * t;
        caster.dashY = dashTargetY * t;
        await sleep(18 * spdFactor);
      }
      caster.dashX = 0;
      caster.dashY = 0;

      if (caster.atkBuffTurns > 0) caster.atkBuffTurns--;
      if (caster.spdBuffTurns > 0) caster.spdBuffTurns--;

      await sleep(240 * spdFactor);
    },
    []
  );

  // Main Turn-Based Combat State Machine Loop
  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;

    const runCombatLoop = async () => {
      await sleep(450);

      while (!cancelled && mountedRef.current) {
        const alliesAlive = unitsRef.current.filter((u) => u.side === 'ally' && u.alive);
        const enemiesAlive = unitsRef.current.filter((u) => u.side === 'enemy' && u.alive);

        if (enemiesAlive.length === 0) {
          const stars = alliesAlive.length >= 3 ? 3 : alliesAlive.length === 2 ? 2 : 1;
          const isFirst = stage.stageNumber > save.highestClearedStage;
          const goldEarned = stage.goldReward;
          const gemsEarned = isFirst ? stage.gemRewardFirst : stage.gemRewardRepeat;
          sfx.playVictory();
          setResultModal({ won: true, stars, goldEarned, gemsEarned });
          break;
        }
        if (alliesAlive.length === 0) {
          sfx.playDefeat();
          setResultModal({ won: false, stars: 0, goldEarned: 60, gemsEarned: 0 });
          break;
        }

        // Order all living units by SPD for this round
        const roundOrder = [...alliesAlive, ...enemiesAlive].sort((a, b) => {
          const sa = a.spd + (a.spdBuffTurns > 0 ? 20 : 0);
          const sb = b.spd + (b.spdBuffTurns > 0 ? 20 : 0);
          return sb - sa;
        });

        for (const actor of roundOrder) {
          if (cancelled || !mountedRef.current || !actor.alive) continue;
          const remAllies = unitsRef.current.some((u) => u.side === 'ally' && u.alive);
          const remEnemies = unitsRef.current.some((u) => u.side === 'enemy' && u.alive);
          if (!remAllies || !remEnemies) break;

          setActiveUid(actor.uid);
          setUiVersion((v) => v + 1);

          if (actor.side === 'ally') {
            if (autoRef.current) {
              await sleep(240 / speedRef.current);
              const cmd =
                actor.energy >= 100 ? 'ultimate' : spRef.current >= 1 ? 'skill' : 'basic';
              await executeSkill(actor, cmd);
            } else {
              setBattleLog(`${actor.name}'s turn — Choose an action!`);
              const cmd = await new Promise<'basic' | 'skill' | 'ultimate'>((resolve) => {
                actionResolverRef.current = resolve;
                setWaitingInput(true);
              });
              if (cancelled || !mountedRef.current) break;
              await executeSkill(actor, cmd);
            }
          } else {
            await sleep(280 / speedRef.current);
            const useSkill = Math.random() < 0.45;
            await executeSkill(actor, useSkill ? 'skill' : 'basic');
          }
        }
      }
    };

    runCombatLoop();
    return () => {
      cancelled = true;
      mountedRef.current = false;
      actionResolverRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage.stageNumber]);

  const handlePlayerCommand = (cmd: 'basic' | 'skill' | 'ultimate') => {
    if (!waitingInput || !actionResolverRef.current) return;
    sfx.playClick();
    setWaitingInput(false);
    const res = actionResolverRef.current;
    actionResolverRef.current = null;
    res(cmd);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const cy = ((e.clientY - rect.top) / rect.height) * CANVAS_H;

    let closest: BattleUnit | null = null;
    let bestDist = 72;
    for (const u of unitsRef.current) {
      if (u.side === 'enemy' && u.alive) {
        const d = Math.hypot(cx - u.x, cy - u.y);
        if (d < bestDist) {
          bestDist = d;
          closest = u;
        }
      }
    }
    if (closest) {
      sfx.playClick();
      selectedEnemyUidRef.current = closest.uid;
      setSelectedEnemyUid(closest.uid);
    }
  };

  const activeUnit = unitsRef.current.find((u) => u.uid === activeUid) ?? null;

  return (
    <div className="mx-auto max-w-6xl space-y-3">
      {/* Top Battle HUD: Stage info, Turn Timeline, SP, Speed & Auto */}
      <div className="rpg-panel flex flex-wrap items-center justify-between gap-3 rounded-lg px-4 py-2.5">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              sfx.playClick();
              onRetreat();
            }}
            className="pixel-btn rounded border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 whitespace-nowrap"
          >
            Retreat
          </button>
          <div>
            <div className="text-sm font-bold text-amber-300">
              Stage {stage.stageNumber}: {stage.name}
            </div>
            <div className="text-xs text-slate-400">{world.name}</div>
          </div>
        </div>

        {/* Speed-based Turn Timeline */}
        <div className="flex items-center gap-1.5">
          <span className="mr-1 text-xs font-semibold text-slate-400">Turn Order</span>
          {turnQueue.map((u, idx) => (
            <div
              key={`${u.uid}_${idx}`}
              className={`flex h-8 items-center rounded border px-2 text-xs font-bold whitespace-nowrap ${
                idx === 0
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : u.side === 'ally'
                  ? 'border-sky-600/60 bg-sky-950/60 text-sky-200'
                  : 'border-rose-600/60 bg-rose-950/60 text-rose-200'
              }`}
              title={`${u.name} (SPD ${u.spd})`}
            >
              {u.name.slice(0, 6)}
            </div>
          ))}
        </div>

        {/* Controls: Speed & Auto */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sfx.playClick();
              setSpeedMult((s) => (s === 1 ? 2 : s === 2 ? 3 : 1));
            }}
            className="pixel-btn rounded border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-bold text-amber-300 tabular-nums whitespace-nowrap"
          >
            {speedMult}x Speed
          </button>
          <button
            onClick={() => {
              sfx.playClick();
              setAutoBattle((a) => !a);
            }}
            className={`pixel-btn rounded border px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
              autoBattle
                ? 'border-emerald-400 bg-emerald-600 text-white'
                : 'border-slate-600 bg-slate-800 text-slate-300'
            }`}
          >
            Auto: {autoBattle ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Main HTML5 Battle Canvas */}
      <div className="relative overflow-hidden rounded-lg border-2 border-slate-700 bg-slate-950 shadow-2xl">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={handleCanvasClick}
          className="pixel-canvas block w-full h-auto cursor-crosshair"
        />

        {/* Elemental Triangle Reminder + Battle Log */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#0d1220] px-4 py-2 text-xs">
          <span className="font-semibold text-amber-200">{battleLog}</span>
          <span className="text-slate-400">
            Fire &gt; Nature &gt; Water &gt; Fire (1.35x) · Click enemy to target
          </span>
        </div>
      </div>

      {/* Tactical Command Bar */}
      <div className="rpg-panel flex flex-wrap items-center justify-between gap-4 rounded-lg p-4">
        {/* Team SP Gauge + Target Selector */}
        <div className="flex flex-wrap items-center gap-5">
          <div>
            <div className="mb-1 text-xs font-semibold text-slate-300">
              Team Skill Points ({sp}/5 SP)
            </div>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2, 3, 4].map((pip) => (
                <div
                  key={pip}
                  className={`h-4 w-7 rounded-sm border transition-colors ${
                    pip < sp
                      ? 'border-amber-300 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                      : 'border-slate-700 bg-slate-900'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-400">Target:</span>
            {unitsRef.current
              .filter((u) => u.side === 'enemy' && u.alive)
              .map((enemy) => (
                <button
                  key={enemy.uid}
                  onClick={() => {
                    sfx.playClick();
                    selectedEnemyUidRef.current = enemy.uid;
                    setSelectedEnemyUid(enemy.uid);
                  }}
                  className={`rounded border px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
                    selectedEnemyUid === enemy.uid
                      ? 'border-rose-400 bg-rose-600/30 text-rose-200'
                      : 'border-slate-700 bg-slate-800 text-slate-300'
                  }`}
                >
                  {enemy.name} ({Math.ceil((enemy.hp / enemy.maxHp) * 100)}%)
                </button>
              ))}
          </div>
        </div>

        {/* Active Hero Skill Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {activeUnit && activeUnit.side === 'ally' ? (
            <>
              <div className="mr-2 text-right">
                <div className="text-sm font-bold text-white">{activeUnit.name}</div>
                <div className="text-xs text-sky-300 tabular-nums">
                  Energy {activeUnit.energy}%
                </div>
              </div>

              <button
                disabled={!waitingInput}
                onClick={() => handlePlayerCommand('basic')}
                className="pixel-btn rounded border border-sky-400/70 bg-sky-900/70 px-4 py-2.5 text-left disabled:opacity-45"
              >
                <div className="text-xs font-bold text-white whitespace-nowrap">
                  {activeUnit.basicName}
                </div>
                <div className="text-[11px] text-sky-200 whitespace-nowrap">
                  Basic · +1 SP
                </div>
              </button>

              <button
                disabled={!waitingInput || sp < 1}
                onClick={() => handlePlayerCommand('skill')}
                className="pixel-btn rounded border border-emerald-400/70 bg-emerald-900/70 px-4 py-2.5 text-left disabled:opacity-40"
              >
                <div className="text-xs font-bold text-white whitespace-nowrap">
                  {activeUnit.skill.name}
                </div>
                <div className="text-[11px] text-emerald-200 whitespace-nowrap">
                  Skill · -1 SP
                </div>
              </button>

              <button
                disabled={!waitingInput || activeUnit.energy < 100}
                onClick={() => handlePlayerCommand('ultimate')}
                className={`pixel-btn rounded border px-4 py-2.5 text-left disabled:opacity-40 ${
                  activeUnit.energy >= 100
                    ? 'border-amber-300 bg-gradient-to-b from-amber-500 to-orange-600 text-slate-950 shadow-[0_0_14px_rgba(251,191,36,0.5)]'
                    : 'border-slate-700 bg-slate-800 text-slate-400'
                }`}
              >
                <div className="text-xs font-bold whitespace-nowrap">
                  {activeUnit.ultimate.name}
                </div>
                <div className="text-[11px] font-semibold whitespace-nowrap">
                  Ultimate · {activeUnit.energy >= 100 ? 'READY' : `${activeUnit.energy}%`}
                </div>
              </button>
            </>
          ) : (
            <div className="px-4 py-2 text-sm font-semibold text-slate-400">
              {resultModal ? 'Battle Concluded' : 'Resolving Turn...'}
            </div>
          )}
        </div>
      </div>

      {/* Victory / Defeat Modal */}
      {resultModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="rpg-panel-gold w-full max-w-md rounded-lg p-6 text-center">
            <h2
              className={`text-2xl font-bold ${
                resultModal.won ? 'text-amber-300' : 'text-rose-400'
              }`}
            >
              {resultModal.won ? 'Stage Cleared!' : 'Squad Defeated'}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Stage {stage.stageNumber}: {stage.name}
            </p>

            {resultModal.won && (
              <div className="my-4 text-2xl font-bold tracking-widest text-amber-400">
                {'★'.repeat(resultModal.stars)}
                <span className="text-slate-600">{'★'.repeat(3 - resultModal.stars)}</span>
              </div>
            )}

            <div className="my-4 flex justify-center gap-6 rounded border border-slate-700/80 bg-slate-900/70 py-3 text-sm tabular-nums">
              <div>
                <div className="text-xs text-slate-400">Gold Earned</div>
                <div className="font-bold text-amber-300">+{resultModal.goldEarned}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Gems Earned</div>
                <div className="font-bold text-sky-300">+{resultModal.gemsEarned}</div>
              </div>
            </div>

            <button
              onClick={() => {
                sfx.playClick();
                onFinish({ ...resultModal, stageNumber: stage.stageNumber });
              }}
              className="pixel-btn w-full rounded bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950"
            >
              Collect Rewards & Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
