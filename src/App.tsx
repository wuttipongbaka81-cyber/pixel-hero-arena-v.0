import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Flame,
  Hammer,
  Sparkles,
  Swords,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BattleArena } from './components/BattleArena';
import { HeroSpritePreview, WeaponSpritePreview } from './components/PixelSpritePreview';
import { PullResultItem, SummonOverlay } from './components/SummonOverlay';
import { sfx } from './game/audio';
import {
  computeHeroStats,
  computeWeaponStats,
  createInitialSaveState,
  ENEMY_MAP,
  getEnhanceCost,
  getHeroUpgradeCost,
  HERO_MAP,
  HEROES,
  loadSaveState,
  persistSaveState,
  STAGES,
  WEAPON_MAP,
  WEAPONS,
  WORLDS,
} from './game/data';
import { ElementType, OwnedWeapon, Rarity, SaveState, StageDef } from './game/types';

type NavTab = 'campaign' | 'squad' | 'armory' | 'summon';

function elementColor(el: ElementType) {
  if (el === 'Fire') return 'text-orange-400';
  if (el === 'Nature') return 'text-emerald-400';
  return 'text-sky-400';
}

function rarityText(r: Rarity) {
  if (r === 'SSR') return 'text-amber-300';
  if (r === 'SR') return 'text-purple-300';
  return 'text-sky-300';
}

function rollRarity(guaranteedSrPlus: boolean): Rarity {
  const roll = Math.random() * 100;
  if (roll < 5) return 'SSR';
  if (roll < 30 || guaranteedSrPlus) return 'SR';
  return 'R';
}

export default function App() {
  const [save, setSave] = useState<SaveState>(() => loadSaveState());
  const [tab, setTab] = useState<NavTab>('campaign');
  const [selectedWorldId, setSelectedWorldId] = useState<number>(() => {
    const initial = loadSaveState();
    return Math.min(5, Math.max(1, Math.ceil((initial.highestClearedStage + 1) / 10)));
  });
  const [activeStage, setActiveStage] = useState<StageDef | null>(null);
  const [selectedHeroId, setSelectedHeroId] = useState<string>('ignis');
  const [equipModalHeroId, setEquipModalHeroId] = useState<string | null>(null);
  const [bannerType, setBannerType] = useState<'hero' | 'weapon'>('hero');
  const [summonResults, setSummonResults] = useState<PullResultItem[] | null>(null);
  const [showCredits, setShowCredits] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [armoryView, setArmoryView] = useState<'owned' | 'codex'>('owned');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    sfx.setMuted(save.muted);
    persistSaveState(save);
  }, [save]);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const squadPower = useMemo(() => {
    return save.squad.reduce((sum, heroId) => {
      if (!heroId) return sum;
      const hero = HERO_MAP[heroId];
      const owned = save.ownedHeroes[heroId];
      if (!hero || !owned) return sum;
      const wp = owned.equippedWeaponInstanceId
        ? save.ownedWeapons.find((w) => w.instanceId === owned.equippedWeaponInstanceId) ?? null
        : null;
      return sum + computeHeroStats(hero, owned, wp).power;
    }, 0);
  }, [save]);

  const worldStages = useMemo(
    () => STAGES.filter((s) => s.worldId === selectedWorldId),
    [selectedWorldId]
  );

  const selectedWorld = useMemo(
    () => WORLDS.find((w) => w.id === selectedWorldId) ?? WORLDS[0],
    [selectedWorldId]
  );

  // ==========================================================================
  // HANDLERS
  // ==========================================================================
  const handleToggleMute = () => {
    setSave((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const handleStartStage = (stage: StageDef) => {
    const hasHero = save.squad.some((id) => Boolean(id && save.ownedHeroes[id]));
    if (!hasHero) {
      setToastMsg('Assign at least 1 hero to your Squad first!');
      setTab('squad');
      return;
    }
    sfx.playClick();
    setActiveStage(stage);
  };

  const handleBattleFinish = (outcome: {
    won: boolean;
    stars: number;
    stageNumber: number;
    goldEarned: number;
    gemsEarned: number;
  }) => {
    setSave((prev) => {
      const nextHeroes = { ...prev.ownedHeroes };
      if (outcome.won) {
        // Grant EXP / automatic level ups to squad heroes
        for (const hid of prev.squad) {
          if (!hid || !nextHeroes[hid]) continue;
          const cur = { ...nextHeroes[hid] };
          cur.xp += 35 + outcome.stageNumber * 12;
          while (cur.xp >= 100 && cur.level < 60) {
            cur.xp -= 100;
            cur.level += 1;
          }
          nextHeroes[hid] = cur;
        }
      }

      const nextStars = { ...prev.stageStars };
      if (outcome.won) {
        nextStars[outcome.stageNumber] = Math.max(
          nextStars[outcome.stageNumber] ?? 0,
          outcome.stars
        );
      }

      return {
        ...prev,
        gold: prev.gold + outcome.goldEarned,
        gems: prev.gems + outcome.gemsEarned,
        ownedHeroes: nextHeroes,
        highestClearedStage: outcome.won
          ? Math.max(prev.highestClearedStage, outcome.stageNumber)
          : prev.highestClearedStage,
        stageStars: nextStars,
      };
    });

    setActiveStage(null);
    if (outcome.won) {
      const nextStageWorld = Math.min(5, Math.ceil((outcome.stageNumber + 1) / 10));
      setSelectedWorldId(nextStageWorld);
    }
  };

  const handleUpgradeHero = (heroId: string) => {
    const owned = save.ownedHeroes[heroId];
    if (!owned || owned.level >= 60) return;
    const cost = getHeroUpgradeCost(owned.level);
    if (save.gold < cost) {
      setToastMsg(`Need ${cost} Gold to train ${HERO_MAP[heroId].name}.`);
      return;
    }
    sfx.playEnhance(true);
    setSave((prev) => ({
      ...prev,
      gold: prev.gold - cost,
      ownedHeroes: {
        ...prev.ownedHeroes,
        [heroId]: { ...owned, level: owned.level + 1 },
      },
    }));
  };

  const handleAssignSquadSlot = (slotIdx: 0 | 1 | 2, heroId: string) => {
    sfx.playEquip();
    setSave((prev) => {
      const nextSquad: [string | null, string | null, string | null] = [...prev.squad] as [
        string | null,
        string | null,
        string | null
      ];
      const existingIdx = nextSquad.indexOf(heroId);
      if (existingIdx !== -1 && existingIdx !== slotIdx) {
        nextSquad[existingIdx] = nextSquad[slotIdx];
      }
      nextSquad[slotIdx] = heroId;
      return { ...prev, squad: nextSquad };
    });
  };

  const handleEquipWeapon = (heroId: string, weaponInstanceId: string) => {
    sfx.playEquip();
    setSave((prev) => {
      const nextHeroes = { ...prev.ownedHeroes };
      // Unequip this weapon from any other hero first
      for (const hid of Object.keys(nextHeroes)) {
        if (nextHeroes[hid].equippedWeaponInstanceId === weaponInstanceId) {
          nextHeroes[hid] = { ...nextHeroes[hid], equippedWeaponInstanceId: null };
        }
      }
      if (nextHeroes[heroId]) {
        nextHeroes[heroId] = {
          ...nextHeroes[heroId],
          equippedWeaponInstanceId: weaponInstanceId,
        };
      }
      return { ...prev, ownedHeroes: nextHeroes };
    });
    setEquipModalHeroId(null);
  };

  const handleEnhanceWeapon = (instanceId: string) => {
    const wp = save.ownedWeapons.find((w) => w.instanceId === instanceId);
    if (!wp || wp.enhanceLevel >= 15) return;
    const cost = getEnhanceCost(wp.enhanceLevel);
    if (save.gold < cost) {
      setToastMsg(`Need ${cost} Gold to enhance ${WEAPON_MAP[wp.weaponId].name}.`);
      return;
    }
    sfx.playEnhance(true);
    setSave((prev) => ({
      ...prev,
      gold: prev.gold - cost,
      ownedWeapons: prev.ownedWeapons.map((item) =>
        item.instanceId === instanceId
          ? { ...item, enhanceLevel: item.enhanceLevel + 1 }
          : item
      ),
    }));
  };

  const handleSalvageWeapon = (instanceId: string) => {
    const equippedBy = Object.values(save.ownedHeroes).find(
      (h) => h.equippedWeaponInstanceId === instanceId
    );
    if (equippedBy) {
      setToastMsg('Unequip this weapon before salvaging it.');
      return;
    }
    const wp = save.ownedWeapons.find((w) => w.instanceId === instanceId);
    if (!wp) return;
    const tmpl = WEAPON_MAP[wp.weaponId];
    const goldGain = tmpl.rarity === 'SSR' ? 900 : tmpl.rarity === 'SR' ? 400 : 160;
    sfx.playClick();
    setSave((prev) => ({
      ...prev,
      gold: prev.gold + goldGain,
      ownedWeapons: prev.ownedWeapons.filter((w) => w.instanceId !== instanceId),
    }));
    setToastMsg(`Salvaged ${tmpl.name} for +${goldGain} Gold!`);
  };

  const handleSummon = (count: 1 | 10) => {
    const cost = count * 160;
    if (save.gems < cost) {
      setToastMsg(`Need ${cost} Gems! Clear campaign stages to earn more Gems.`);
      return;
    }

    const pulls: PullResultItem[] = [];
    const nextHeroes = { ...save.ownedHeroes };
    const nextWeapons: OwnedWeapon[] = [...save.ownedWeapons];

    for (let i = 0; i < count; i++) {
      const guaranteedSrPlus = count === 10 && i === 9 && !pulls.some((p) => p.rarity !== 'R');
      const rarity = rollRarity(guaranteedSrPlus);

      if (bannerType === 'hero') {
        const pool = HEROES.filter((h) => h.rarity === rarity);
        const picked = pool[Math.floor(Math.random() * pool.length)];
        const existing = nextHeroes[picked.id];
        if (!existing) {
          nextHeroes[picked.id] = {
            heroId: picked.id,
            level: 1,
            xp: 0,
            awakening: 0,
            equippedWeaponInstanceId: null,
          };
          pulls.push({ kind: 'hero', id: picked.id, rarity, isNew: true });
        } else {
          const newAwk = Math.min(5, existing.awakening + 1);
          nextHeroes[picked.id] = { ...existing, awakening: newAwk };
          pulls.push({
            kind: 'hero',
            id: picked.id,
            rarity,
            isNew: false,
            awakeningAfter: newAwk,
          });
        }
      } else {
        const pool = WEAPONS.filter((w) => w.rarity === rarity);
        const picked = pool[Math.floor(Math.random() * pool.length)];
        const alreadyHad = nextWeapons.some((w) => w.weaponId === picked.id);
        nextWeapons.push({
          instanceId: `wp_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
          weaponId: picked.id,
          enhanceLevel: 0,
        });
        pulls.push({ kind: 'weapon', id: picked.id, rarity, isNew: !alreadyHad });
      }
    }

    setSave((prev) => ({
      ...prev,
      gems: prev.gems - cost,
      ownedHeroes: nextHeroes,
      ownedWeapons: nextWeapons,
      totalPulls: prev.totalPulls + count,
    }));
    setSummonResults(pulls);
  };

  // ==========================================================================
  // RENDER
  // ==========================================================================
  const selectedHeroTemplate = HERO_MAP[selectedHeroId] ?? HEROES[0];
  const selectedHeroOwned = save.ownedHeroes[selectedHeroTemplate.id] ?? null;
  const selectedHeroWeapon = selectedHeroOwned?.equippedWeaponInstanceId
    ? save.ownedWeapons.find((w) => w.instanceId === selectedHeroOwned.equippedWeaponInstanceId) ??
      null
    : null;

  return (
    <div className="min-h-screen bg-[#0b0e18] text-slate-100 flex flex-col">
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-30 border-b-2 border-[#25304d] bg-[#0e1322]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          {/* Zone 1: Brand Title */}
          <div className="flex items-center gap-3 shrink-0">
            <Swords className="h-6 w-6 text-amber-400 shrink-0" />
            <span className="text-base sm:text-lg font-bold tracking-tight text-amber-300 whitespace-nowrap">
              Pixel Hero Arena: Ultimate Edition
            </span>
          </div>

          {/* Zone 2: Primary Navigation Tabs (Disabled/Hidden during active battle) */}
          {!activeStage && (
            <nav className="flex items-center gap-1 rounded-md border border-slate-700/80 bg-[#090c16] p-1">
              {(
                [
                  { id: 'campaign', label: 'Campaign', icon: Flame },
                  { id: 'squad', label: 'Squad', icon: Users },
                  { id: 'armory', label: 'Armory', icon: Hammer },
                  { id: 'summon', label: 'Summon', icon: Sparkles },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      sfx.playClick();
                      setTab(item.id);
                    }}
                    className={`flex items-center gap-1.5 rounded px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {/* Zone 3: Currencies, Audio Toggle & Ornate Golden Creator Badge */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-3 rounded border border-slate-700 bg-[#090c16] px-3 py-1.5 text-xs font-bold tabular-nums">
              <span className="text-sky-300 whitespace-nowrap">Gems {save.gems.toLocaleString()}</span>
              <span className="text-slate-600">/</span>
              <span className="text-amber-300 whitespace-nowrap">Gold {save.gold.toLocaleString()}</span>
            </div>

            <button
              onClick={handleToggleMute}
              title={save.muted ? 'Unmute Audio' : 'Mute Audio'}
              aria-label={save.muted ? 'Unmute Audio' : 'Mute Audio'}
              className="pixel-btn rounded border border-slate-700 bg-[#121829] p-2 text-slate-200 hover:border-slate-500"
            >
              {save.muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-emerald-400" />}
            </button>

            <button
              onClick={() => {
                sfx.playClick();
                setShowCredits(true);
              }}
              className="rpg-panel-gold pixel-btn flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold text-amber-200 whitespace-nowrap shrink-0"
            >
              <Award className="h-4 w-4 text-amber-400 shrink-0" />
              <span>Created by น้องโจโจ้</span>
            </button>
          </div>
        </div>
      </header>

      {/* TOAST NOTIFICATION */}
      {toastMsg && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded border-2 border-amber-400 bg-[#14192b] px-5 py-2.5 text-sm font-bold text-amber-200 shadow-2xl">
          {toastMsg}
        </div>
      )}

      {/* MAIN WORKSPACE */}
      <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
        {activeStage ? (
          <BattleArena
            stage={activeStage}
            save={save}
            onFinish={handleBattleFinish}
            onRetreat={() => setActiveStage(null)}
          />
        ) : (
          <>
            {/* ============================================================== */}
            {/* TAB 1: 50-STAGE CAMPAIGN (5 WORLDS x 10 STAGES)                */}
            {/* ============================================================== */}
            {tab === 'campaign' && (
              <div className="space-y-5">
                {/* Summary & Squad Power Strip */}
                <div className="rpg-panel flex flex-wrap items-center justify-between gap-4 rounded-lg p-5">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-white">
                      50-Stage Realm Campaign
                    </h1>
                    <p className="mt-0.5 text-sm text-slate-300">
                      Cleared {save.highestClearedStage} / 50 Stages · Squad Power{' '}
                      <span className="font-bold text-amber-300 tabular-nums">
                        {squadPower.toLocaleString()}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        const nextStageNum = Math.min(50, save.highestClearedStage + 1);
                        const st = STAGES[nextStageNum - 1];
                        if (st) handleStartStage(st);
                      }}
                      className="pixel-btn rounded bg-amber-500 px-5 py-2.5 text-sm font-bold text-slate-950 whitespace-nowrap"
                    >
                      Play Stage {Math.min(50, save.highestClearedStage + 1)}
                    </button>
                  </div>
                </div>

                {/* 5 World Tabs */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-5">
                  {WORLDS.map((w) => {
                    const active = w.id === selectedWorldId;
                    const worldMinStage = (w.id - 1) * 10 + 1;
                    const unlocked = save.highestClearedStage + 1 >= worldMinStage;
                    const clearedInWorld = Math.max(
                      0,
                      Math.min(10, save.highestClearedStage - (w.id - 1) * 10)
                    );
                    return (
                      <button
                        key={w.id}
                        onClick={() => {
                          sfx.playClick();
                          setSelectedWorldId(w.id);
                        }}
                        className={`rounded-lg border-2 p-3 text-left transition-colors ${
                          active
                            ? 'border-amber-400 bg-[#1a223a]'
                            : 'border-slate-800 bg-[#111626] hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span style={{ color: w.accentColor }}>World {w.id}</span>
                          <span className="text-slate-400 tabular-nums">{clearedInWorld}/10</span>
                        </div>
                        <div className="mt-1 text-sm font-bold text-white truncate">
                          {w.name}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-400 truncate">
                          {unlocked ? `Boss: ${w.bossName}` : 'Locked'}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selected World Banner + 10 Stages Grid */}
                <div className="rpg-panel rounded-lg p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 pb-3">
                    <div>
                      <h2 className="text-lg font-bold" style={{ color: selectedWorld.accentColor }}>
                        World {selectedWorld.id}: {selectedWorld.name}
                      </h2>
                      <p className="text-xs text-slate-300">{selectedWorld.subtitle}</p>
                    </div>
                    <div className="text-xs text-slate-400">
                      Replay any cleared stage to farm Gold &amp; Gems
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {worldStages.map((st) => {
                      const isCleared = st.stageNumber <= save.highestClearedStage;
                      const isUnlocked = st.stageNumber <= save.highestClearedStage + 1;
                      const stars = save.stageStars[st.stageNumber] ?? 0;
                      const leadEnemy = ENEMY_MAP[st.enemies[1]?.templateId ?? st.enemies[0]?.templateId];

                      return (
                        <div
                          key={st.stageNumber}
                          className={`flex flex-col justify-between rounded-lg border p-3.5 ${
                            st.isChapterBoss
                              ? 'border-amber-500/70 bg-[#211618]'
                              : st.isMidBoss
                              ? 'border-purple-500/60 bg-[#1a1629]'
                              : isUnlocked
                              ? 'border-slate-700 bg-[#141b2e]'
                              : 'border-slate-800/80 bg-[#0d111e] opacity-60'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className="text-slate-300 tabular-nums">
                                Stage {st.stageNumber}
                              </span>
                              {st.isChapterBoss ? (
                                <span className="text-amber-300">Chapter Boss</span>
                              ) : st.isMidBoss ? (
                                <span className="text-purple-300">Mid-Boss</span>
                              ) : (
                                <span className="text-amber-400">
                                  {'★'.repeat(stars)}
                                  <span className="text-slate-700">{'★'.repeat(3 - stars)}</span>
                                </span>
                              )}
                            </div>

                            <div className="mt-1.5 text-sm font-bold text-white truncate">
                              {st.name}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-400 truncate">
                              {leadEnemy ? `Lead: ${leadEnemy.name}` : 'Skirmish'}
                            </div>
                            <div className="mt-2 text-xs text-slate-300 tabular-nums">
                              +{st.goldReward} Gold · +
                              {isCleared ? st.gemRewardRepeat : st.gemRewardFirst} Gems
                            </div>
                          </div>

                          <button
                            disabled={!isUnlocked}
                            onClick={() => handleStartStage(st)}
                            className={`pixel-btn mt-3 w-full rounded py-2 text-xs font-bold whitespace-nowrap ${
                              isUnlocked
                                ? isCleared
                                  ? 'border border-sky-500/60 bg-sky-900/60 text-sky-100 hover:bg-sky-800/80'
                                  : 'bg-amber-500 text-slate-950'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {!isUnlocked ? 'Locked' : isCleared ? 'Farm Stage' : 'Battle'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 2: SQUAD & HERO WEAPON SLOTS                               */}
            {/* ============================================================== */}
            {tab === 'squad' && (
              <div className="space-y-6">
                {/* Active 3-Hero Squad Slots */}
                <div className="rpg-panel rounded-lg p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h1 className="text-xl font-bold text-white">Active 3-Hero Squad</h1>
                      <p className="text-xs text-slate-300">
                        Equip custom pixel weapons and arrange your elemental frontline
                      </p>
                    </div>
                    <div className="text-sm font-bold text-amber-300 tabular-nums">
                      Total Power: {squadPower.toLocaleString()}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {([0, 1, 2] as const).map((slotIdx) => {
                      const heroId = save.squad[slotIdx];
                      const hero = heroId ? HERO_MAP[heroId] : null;
                      const owned = heroId ? save.ownedHeroes[heroId] : null;
                      const wpObj = owned?.equippedWeaponInstanceId
                        ? save.ownedWeapons.find(
                            (w) => w.instanceId === owned.equippedWeaponInstanceId
                          ) ?? null
                        : null;
                      const stats =
                        hero && owned ? computeHeroStats(hero, owned, wpObj) : null;

                      return (
                        <div
                          key={slotIdx}
                          className="rounded-lg border border-slate-700 bg-[#12182b] p-4"
                        >
                          <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-400">
                            <span>Squad Slot {slotIdx + 1}</span>
                            {hero && owned && (
                              <span className={rarityText(hero.rarity)}>
                                {hero.rarity} · Lv.{owned.level}{' '}
                                {owned.awakening > 0 ? `· ★${owned.awakening}` : ''}
                              </span>
                            )}
                          </div>

                          {hero && owned && stats ? (
                            <div>
                              <div className="flex items-center gap-3">
                                <div className="rounded border border-slate-700 bg-[#0b101e] p-1">
                                  <HeroSpritePreview
                                    spriteKey={hero.id}
                                    appearance={hero.appearance}
                                    weapon={stats.weaponTemplate}
                                    weaponEnhance={wpObj?.enhanceLevel ?? 0}
                                    size={84}
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-base font-bold text-white truncate">
                                    {hero.name}
                                  </div>
                                  <div className={`text-xs font-semibold ${elementColor(hero.element)}`}>
                                    {hero.element} · {hero.role}
                                  </div>
                                  <div className="mt-1.5 grid grid-cols-2 gap-x-2 text-xs text-slate-300 tabular-nums">
                                    <span>HP {stats.hp}</span>
                                    <span>ATK {stats.atk}</span>
                                    <span>DEF {stats.def}</span>
                                    <span>SPD {stats.spd}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Dedicated Hero Weapon Equipment Slot */}
                              <div className="mt-3 flex items-center justify-between gap-2 rounded border border-slate-700/80 bg-[#0c111f] p-2.5">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <WeaponSpritePreview
                                    weapon={wpObj ? WEAPON_MAP[wpObj.weaponId] : WEAPON_MAP[hero.defaultWeaponId]}
                                    enhanceLevel={wpObj?.enhanceLevel ?? 0}
                                    size={38}
                                  />
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-amber-200 truncate">
                                      {wpObj
                                        ? `${WEAPON_MAP[wpObj.weaponId].name} +${wpObj.enhanceLevel}`
                                        : 'No Custom Weapon'}
                                    </div>
                                    <div className="text-[11px] text-slate-400">
                                      {wpObj ? 'Equipped Relic' : 'Using Default Gear'}
                                    </div>
                                  </div>
                                </div>
                                <button
                                  onClick={() => {
                                    sfx.playClick();
                                    setEquipModalHeroId(hero.id);
                                  }}
                                  className="pixel-btn rounded border border-amber-500/60 bg-amber-500/20 px-2.5 py-1.5 text-xs font-bold text-amber-200 whitespace-nowrap shrink-0"
                                >
                                  Equip
                                </button>
                              </div>

                              {/* Train / Level Up Button */}
                              <div className="mt-2.5 flex gap-2">
                                <button
                                  onClick={() => handleUpgradeHero(hero.id)}
                                  className="pixel-btn flex-1 rounded border border-emerald-500/60 bg-emerald-900/40 py-1.5 text-xs font-bold text-emerald-200 tabular-nums"
                                >
                                  Level Up ({getHeroUpgradeCost(owned.level)} Gold)
                                </button>
                                <button
                                  onClick={() => {
                                    sfx.playClick();
                                    setSelectedHeroId(hero.id);
                                  }}
                                  className="pixel-btn rounded border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200"
                                >
                                  Details
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex h-40 items-center justify-center text-sm text-slate-500">
                              Empty Slot — Assign from Roster below
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Hero Roster & Inspector Split */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                  {/* Roster Grid */}
                  <div className="rpg-panel rounded-lg p-5 lg:col-span-2">
                    <h2 className="mb-3 text-lg font-bold text-white">
                      Hero Roster ({Object.keys(save.ownedHeroes).length} / {HEROES.length} Unlocked)
                    </h2>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                      {HEROES.map((hero) => {
                        const owned = save.ownedHeroes[hero.id];
                        const inSquadIdx = save.squad.indexOf(hero.id);
                        const wpObj = owned?.equippedWeaponInstanceId
                          ? save.ownedWeapons.find(
                              (w) => w.instanceId === owned.equippedWeaponInstanceId
                            )
                          : null;
                        const wpTmpl = wpObj
                          ? WEAPON_MAP[wpObj.weaponId]
                          : WEAPON_MAP[hero.defaultWeaponId];

                        return (
                          <button
                            key={hero.id}
                            onClick={() => {
                              sfx.playClick();
                              setSelectedHeroId(hero.id);
                            }}
                            className={`flex flex-col items-center rounded-lg border p-3 text-center transition-colors ${
                              selectedHeroId === hero.id
                                ? 'border-amber-400 bg-[#1c2540]'
                                : owned
                                ? 'border-slate-700 bg-[#12182b] hover:border-slate-500'
                                : 'border-slate-800 bg-[#0d111e] opacity-55'
                            }`}
                          >
                            <div className="flex w-full items-center justify-between text-[11px] font-bold">
                              <span className={rarityText(hero.rarity)}>{hero.rarity}</span>
                              <span className="text-slate-400">
                                {inSquadIdx !== -1
                                  ? `Slot ${inSquadIdx + 1}`
                                  : owned
                                  ? `Lv.${owned.level}`
                                  : 'Locked'}
                              </span>
                            </div>
                            <HeroSpritePreview
                              spriteKey={hero.id}
                              appearance={hero.appearance}
                              weapon={wpTmpl}
                              weaponEnhance={wpObj?.enhanceLevel ?? 0}
                              size={68}
                              animate={selectedHeroId === hero.id}
                            />
                            <div className="mt-1 text-sm font-bold text-white truncate max-w-full">
                              {hero.name}
                            </div>
                            <div className={`text-[11px] font-semibold ${elementColor(hero.element)}`}>
                              {hero.element} · {hero.role}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Selected Hero Detail Panel */}
                  <div className="rpg-panel rounded-lg p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={`text-xs font-bold ${rarityText(selectedHeroTemplate.rarity)}`}>
                          {selectedHeroTemplate.rarity} · {selectedHeroTemplate.element} ·{' '}
                          {selectedHeroTemplate.role}
                        </div>
                        <h3 className="text-xl font-bold text-white">
                          {selectedHeroTemplate.name}
                        </h3>
                        <p className="text-xs text-slate-400">{selectedHeroTemplate.title}</p>
                      </div>
                      <HeroSpritePreview
                        spriteKey={selectedHeroTemplate.id}
                        appearance={selectedHeroTemplate.appearance}
                        weapon={
                          selectedHeroWeapon
                            ? WEAPON_MAP[selectedHeroWeapon.weaponId]
                            : WEAPON_MAP[selectedHeroTemplate.defaultWeaponId]
                        }
                        weaponEnhance={selectedHeroWeapon?.enhanceLevel ?? 0}
                        size={86}
                      />
                    </div>

                    {selectedHeroOwned ? (
                      <div className="mt-4 space-y-3">
                        <div className="rounded border border-slate-700/80 bg-[#0d1220] p-3 text-xs space-y-1.5">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Level &amp; Awakening</span>
                            <span className="font-bold text-amber-300 tabular-nums">
                              Lv.{selectedHeroOwned.level} · ★{selectedHeroOwned.awakening}
                            </span>
                          </div>
                          {(() => {
                            const st = computeHeroStats(
                              selectedHeroTemplate,
                              selectedHeroOwned,
                              selectedHeroWeapon
                            );
                            return (
                              <>
                                <div className="flex justify-between tabular-nums">
                                  <span className="text-slate-400">HP / ATK / DEF</span>
                                  <span className="font-bold text-white">
                                    {st.hp} / {st.atk} / {st.def}
                                  </span>
                                </div>
                                <div className="flex justify-between tabular-nums">
                                  <span className="text-slate-400">SPD / CRIT%</span>
                                  <span className="font-bold text-white">
                                    {st.spd} / {st.crit}%
                                  </span>
                                </div>
                              </>
                            );
                          })()}
                        </div>

                        <div className="space-y-2 text-xs">
                          <div className="rounded border border-slate-800 bg-[#0e1424] p-2.5">
                            <div className="font-bold text-emerald-300">
                              Skill: {selectedHeroTemplate.skill.name} (-1 SP)
                            </div>
                            <div className="mt-0.5 text-slate-300">
                              {selectedHeroTemplate.skill.description}
                            </div>
                          </div>
                          <div className="rounded border border-amber-500/40 bg-[#1b1510] p-2.5">
                            <div className="font-bold text-amber-300">
                              Ultimate: {selectedHeroTemplate.ultimate.name} (100% Energy)
                            </div>
                            <div className="mt-0.5 text-slate-200">
                              {selectedHeroTemplate.ultimate.description}
                            </div>
                          </div>
                        </div>

                        {/* Assign to Squad Slots */}
                        <div className="pt-1">
                          <div className="mb-1.5 text-xs font-bold text-slate-300">
                            Deploy to Squad Slot:
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {([0, 1, 2] as const).map((slotIdx) => (
                              <button
                                key={slotIdx}
                                onClick={() => handleAssignSquadSlot(slotIdx, selectedHeroTemplate.id)}
                                className={`pixel-btn rounded border py-2 text-xs font-bold ${
                                  save.squad[slotIdx] === selectedHeroTemplate.id
                                    ? 'border-amber-400 bg-amber-500 text-slate-950'
                                    : 'border-slate-600 bg-slate-800 text-slate-200'
                                }`}
                              >
                                Slot {slotIdx + 1}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            onClick={() => handleUpgradeHero(selectedHeroTemplate.id)}
                            className="pixel-btn rounded bg-emerald-600 py-2 text-xs font-bold text-white tabular-nums"
                          >
                            Train ({getHeroUpgradeCost(selectedHeroOwned.level)} G)
                          </button>
                          <button
                            onClick={() => {
                              sfx.playClick();
                              setEquipModalHeroId(selectedHeroTemplate.id);
                            }}
                            className="pixel-btn rounded border border-amber-400 bg-amber-500/20 py-2 text-xs font-bold text-amber-200"
                          >
                            Change Weapon
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-6 rounded border border-slate-800 bg-[#0d111e] p-4 text-center text-sm text-slate-400">
                        Summon this hero from the{' '}
                        <button
                          onClick={() => {
                            sfx.playClick();
                            setTab('summon');
                          }}
                          className="font-bold text-amber-300 underline"
                        >
                          Summon Altar
                        </button>{' '}
                        to unlock and deploy them!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 3: ARMORY & WEAPON ENHANCEMENT (+1 TO +15)                 */}
            {/* ============================================================== */}
            {tab === 'armory' && (
              <div className="space-y-5">
                <div className="rpg-panel flex flex-wrap items-center justify-between gap-4 rounded-lg p-5">
                  <div>
                    <h1 className="text-xl font-bold text-white">Royal Armory &amp; Forge</h1>
                    <p className="text-sm text-slate-300">
                      Enhance pixel weapons up to +15 with Gold — equipped weapons appear directly in heroes&apos; hands!
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded border border-slate-700 bg-[#090c16] p-1">
                    <button
                      onClick={() => {
                        sfx.playClick();
                        setArmoryView('owned');
                      }}
                      className={`rounded px-3.5 py-1.5 text-xs font-bold ${
                        armoryView === 'owned'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      My Weapons ({save.ownedWeapons.length})
                    </button>
                    <button
                      onClick={() => {
                        sfx.playClick();
                        setArmoryView('codex');
                      }}
                      className={`rounded px-3.5 py-1.5 text-xs font-bold ${
                        armoryView === 'codex'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Weapon Codex ({WEAPONS.length})
                    </button>
                  </div>
                </div>

                {armoryView === 'owned' ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {save.ownedWeapons.map((wp) => {
                      const tmpl = WEAPON_MAP[wp.weaponId];
                      const stats = computeWeaponStats(tmpl, wp.enhanceLevel);
                      const cost = getEnhanceCost(wp.enhanceLevel);
                      const holder = Object.values(save.ownedHeroes).find(
                        (h) => h.equippedWeaponInstanceId === wp.instanceId
                      );

                      return (
                        <div
                          key={wp.instanceId}
                          className="rpg-panel flex flex-col justify-between rounded-lg p-4"
                        >
                          <div>
                            <div className="flex items-start gap-3">
                              <div className="rounded border border-slate-700 bg-[#0b0f1d] p-1.5">
                                <WeaponSpritePreview
                                  weapon={tmpl}
                                  enhanceLevel={wp.enhanceLevel}
                                  size={56}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between text-xs font-bold">
                                  <span className={rarityText(tmpl.rarity)}>
                                    {tmpl.rarity} · {tmpl.kind.toUpperCase()}
                                  </span>
                                  <span className="text-amber-300 tabular-nums">
                                    +{wp.enhanceLevel} / +15
                                  </span>
                                </div>
                                <div className="mt-0.5 text-base font-bold text-white truncate">
                                  {tmpl.name}
                                </div>
                                <div className="text-xs text-slate-400">
                                  {holder
                                    ? `Equipped by ${HERO_MAP[holder.heroId].name}`
                                    : 'Unequipped'}
                                </div>
                              </div>
                            </div>

                            <div className="mt-3 grid grid-cols-3 gap-2 rounded border border-slate-800 bg-[#0b0f1d] p-2.5 text-center text-xs tabular-nums">
                              <div>
                                <div className="text-slate-400">ATK</div>
                                <div className="font-bold text-amber-300">+{stats.atk}</div>
                              </div>
                              <div>
                                <div className="text-slate-400">CRIT</div>
                                <div className="font-bold text-emerald-300">+{stats.crit}%</div>
                              </div>
                              <div>
                                <div className="text-slate-400">SPD</div>
                                <div className="font-bold text-sky-300">+{stats.spd}</div>
                              </div>
                            </div>

                            <p className="mt-2 text-xs text-slate-400">{tmpl.description}</p>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            <button
                              disabled={wp.enhanceLevel >= 15}
                              onClick={() => handleEnhanceWeapon(wp.instanceId)}
                              className="pixel-btn flex-1 rounded bg-amber-500 py-2 text-xs font-bold text-slate-950 disabled:bg-slate-800 disabled:text-slate-500 tabular-nums"
                            >
                              {wp.enhanceLevel >= 15 ? 'MAX +15' : `Enhance (${cost} Gold)`}
                            </button>

                            {!holder && (
                              <button
                                onClick={() => handleSalvageWeapon(wp.instanceId)}
                                className="pixel-btn rounded border border-rose-500/50 bg-rose-950/50 px-3 py-2 text-xs font-bold text-rose-200"
                              >
                                Salvage
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {WEAPONS.map((tmpl) => {
                      const stats = computeWeaponStats(tmpl, 0);
                      const ownedCount = save.ownedWeapons.filter(
                        (w) => w.weaponId === tmpl.id
                      ).length;
                      return (
                        <div
                          key={tmpl.id}
                          className="rpg-panel flex items-center gap-3.5 rounded-lg p-3.5"
                        >
                          <div className="rounded border border-slate-700 bg-[#0b0f1d] p-1">
                            <WeaponSpritePreview weapon={tmpl} size={52} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className={rarityText(tmpl.rarity)}>{tmpl.rarity}</span>
                              <span className="text-slate-400">Owned: {ownedCount}</span>
                            </div>
                            <div className="text-sm font-bold text-white truncate">
                              {tmpl.name}
                            </div>
                            <div className="text-xs text-slate-300 tabular-nums">
                              ATK +{stats.atk} · CRIT +{stats.crit}% · SPD +{stats.spd}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB 4: DUAL GACHA SUMMON ALTAR                                 */}
            {/* ============================================================== */}
            {tab === 'summon' && (
              <div className="space-y-5">
                <div className="rpg-panel flex flex-wrap items-center justify-between gap-4 rounded-lg p-5">
                  <div>
                    <h1 className="text-xl font-bold text-white">Starlight Summon Altar</h1>
                    <p className="text-sm text-slate-300">
                      Rates: SSR 5% · SR 25% · R 70% · Guaranteed SR+ on every 10x Summon
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded border border-slate-700 bg-[#090c16] p-1">
                    <button
                      onClick={() => {
                        sfx.playClick();
                        setBannerType('hero');
                      }}
                      className={`rounded px-4 py-2 text-xs sm:text-sm font-bold ${
                        bannerType === 'hero'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Hero Banner (14 Heroes)
                    </button>
                    <button
                      onClick={() => {
                        sfx.playClick();
                        setBannerType('weapon');
                      }}
                      className={`rounded px-4 py-2 text-xs sm:text-sm font-bold ${
                        bannerType === 'weapon'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Weapon Banner (18 Weapons)
                    </button>
                  </div>
                </div>

                {/* Featured Banner Showcase */}
                <div className="rpg-panel-gold rounded-lg p-6">
                  <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                      <div className="text-xs font-bold text-amber-300">
                        {bannerType === 'hero'
                          ? 'FEATURED SSR HEROES'
                          : 'FEATURED SSR RELIC WEAPONS'}
                      </div>
                      <h2 className="mt-1 text-2xl font-bold text-white">
                        {bannerType === 'hero'
                          ? 'Sovereigns of the Eclipse'
                          : 'Mythic Celestial Arsenal'}
                      </h2>
                      <p className="mt-1 text-sm text-slate-300">
                        {bannerType === 'hero'
                          ? 'Summon legendary SSR heroes including Solarius, Aurelia, Nereus, Valkor, and Selene. Duplicate heroes awaken +10% stats!'
                          : 'Forge mythic SSR pixel weapons including Sunfire Greatsword, Astral Moon Staff, Void Reaper Scythe, and Sacred Angel Scepter!'}
                      </p>

                      {/* Featured Preview Strip */}
                      <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5">
                        {bannerType === 'hero'
                          ? HEROES.filter((h) => h.rarity === 'SSR').map((h) => (
                              <div
                                key={h.id}
                                className="flex flex-col items-center rounded border border-amber-500/40 bg-[#120e0a] p-2.5 text-center"
                              >
                                <HeroSpritePreview
                                  spriteKey={h.id}
                                  appearance={h.appearance}
                                  weapon={WEAPON_MAP[h.defaultWeaponId]}
                                  size={68}
                                />
                                <div className="mt-1 text-xs font-bold text-amber-200 truncate max-w-full">
                                  {h.name}
                                </div>
                                <div className={`text-[11px] ${elementColor(h.element)}`}>
                                  {h.element}
                                </div>
                              </div>
                            ))
                          : WEAPONS.filter((w) => w.rarity === 'SSR')
                              .slice(0, 5)
                              .map((w) => (
                                <div
                                  key={w.id}
                                  className="flex flex-col items-center rounded border border-amber-500/40 bg-[#120e0a] p-2.5 text-center"
                                >
                                  <WeaponSpritePreview weapon={w} enhanceLevel={12} size={52} />
                                  <div className="mt-1 text-xs font-bold text-amber-200 truncate max-w-full">
                                    {w.name}
                                  </div>
                                  <div className="text-[11px] text-slate-400 tabular-nums">
                                    +{w.baseAtk} ATK
                                  </div>
                                </div>
                              ))}
                      </div>
                    </div>

                    {/* Summon Action Panel */}
                    <div className="flex flex-col justify-between gap-4 rounded-lg border border-amber-500/40 bg-[#100d0b]/90 p-5">
                      <div>
                        <div className="text-xs font-semibold text-slate-400">Your Starlight Gems</div>
                        <div className="text-2xl font-bold text-sky-300 tabular-nums">
                          {save.gems.toLocaleString()} Gems
                        </div>
                        <div className="mt-1 text-xs text-slate-400 tabular-nums">
                          Lifetime Summons: {save.totalPulls}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <button
                          onClick={() => handleSummon(1)}
                          className="pixel-btn w-full rounded border border-sky-400 bg-sky-600/80 py-3 text-sm font-bold text-white tabular-nums"
                        >
                          1x Summon (160 Gems)
                        </button>
                        <button
                          onClick={() => handleSummon(10)}
                          className="pixel-btn w-full rounded bg-gradient-to-r from-amber-500 to-orange-500 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.35)] tabular-nums"
                        >
                          10x Summon (1,600 Gems)
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* WEAPON EQUIP MODAL */}
      {equipModalHeroId && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="rpg-panel w-full max-w-2xl rounded-lg p-5">
            <div className="mb-4 flex items-center justify-between border-b border-slate-700 pb-3">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Equip Weapon for {HERO_MAP[equipModalHeroId]?.name}
                </h2>
                <p className="text-xs text-slate-400">
                  Select any owned weapon below — it will appear in your hero&apos;s hand in battle!
                </p>
              </div>
              <button
                onClick={() => setEquipModalHeroId(null)}
                className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid max-h-[60vh] grid-cols-1 gap-2.5 overflow-y-auto sm:grid-cols-2">
              {save.ownedWeapons.map((wp) => {
                const tmpl = WEAPON_MAP[wp.weaponId];
                const stats = computeWeaponStats(tmpl, wp.enhanceLevel);
                const holder = Object.values(save.ownedHeroes).find(
                  (h) => h.equippedWeaponInstanceId === wp.instanceId
                );
                const isThisHero = holder?.heroId === equipModalHeroId;

                return (
                  <button
                    key={wp.instanceId}
                    onClick={() => handleEquipWeapon(equipModalHeroId, wp.instanceId)}
                    className={`flex items-center gap-3 rounded border p-3 text-left transition-colors ${
                      isThisHero
                        ? 'border-amber-400 bg-amber-500/15'
                        : 'border-slate-700 bg-[#0e1424] hover:border-slate-500'
                    }`}
                  >
                    <WeaponSpritePreview weapon={tmpl} enhanceLevel={wp.enhanceLevel} size={46} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className={rarityText(tmpl.rarity)}>{tmpl.rarity}</span>
                        <span className="text-amber-300">+{wp.enhanceLevel}</span>
                      </div>
                      <div className="text-sm font-bold text-white truncate">{tmpl.name}</div>
                      <div className="text-xs text-slate-300 tabular-nums">
                        +{stats.atk} ATK · +{stats.crit}% CRIT · +{stats.spd} SPD
                      </div>
                      {holder && !isThisHero && (
                        <div className="text-[11px] text-amber-400">
                          Equipped by {HERO_MAP[holder.heroId].name} (will swap)
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUMMON METEOR ANIMATION & REVEAL OVERLAY */}
      {summonResults && (
        <SummonOverlay results={summonResults} onClose={() => setSummonResults(null)} />
      )}

      {/* DEDICATED CREDITS MODAL ("Created by น้องโจโจ้") */}
      {showCredits && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="rpg-panel-gold w-full max-w-lg rounded-lg p-6">
            <div className="flex items-start justify-between border-b border-amber-500/30 pb-4">
              <div className="flex items-center gap-3">
                <Trophy className="h-7 w-7 text-amber-400" />
                <div>
                  <h2 className="text-xl font-bold text-amber-300">
                    Pixel Hero Arena: Ultimate Edition
                  </h2>
                  <p className="text-sm font-bold text-white">Created by น้องโจโจ้</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowCredits(false);
                  setConfirmReset(false);
                }}
                className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-sm text-slate-200">
              <p>
                Every 32x32 pixel hero, 20x20 weapon, 5-world animated battlefield, multi-layered particle VFX, and 16-bit chiptune sound effect is crafted in real time using pure HTML5 Canvas and the Web Audio API.
              </p>
              <div className="rounded border border-amber-500/30 bg-[#120e0a] p-3 text-xs space-y-1 text-slate-300">
                <div className="font-bold text-amber-300">Elemental Combat Rules</div>
                <div>• Fire beats Nature · Nature beats Water · Water beats Fire (1.35x DMG)</div>
                <div>• Basic Attack grants +1 SP &amp; +25% Energy</div>
                <div>• Signature Skill costs 1 SP &amp; grants +35% Energy</div>
                <div>• Ultimate Art unleashes at 100% Energy with a cinematic Cut-In!</div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-amber-500/30 pt-4">
              {!confirmReset ? (
                <button
                  onClick={() => setConfirmReset(true)}
                  className="rounded border border-rose-500/50 bg-rose-950/50 px-3.5 py-2 text-xs font-bold text-rose-200"
                >
                  Reset Save Data
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const fresh = createInitialSaveState();
                      setSave(fresh);
                      setSelectedWorldId(1);
                      setConfirmReset(false);
                      setShowCredits(false);
                      setToastMsg('Save reset! Granted 3,200 Gems & 5,000 Gold.');
                    }}
                    className="rounded bg-rose-600 px-3 py-2 text-xs font-bold text-white"
                  >
                    Confirm Reset
                  </button>
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="rounded bg-slate-800 px-3 py-2 text-xs font-bold text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              )}

              <button
                onClick={() => {
                  sfx.playClick();
                  setShowCredits(false);
                  setConfirmReset(false);
                }}
                className="pixel-btn rounded bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
