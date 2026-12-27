import { learnVictoryArt } from "../equipment/victory-arts";
import { lotusLeaf } from "../lizhao/lotus";
import {openingFlow} from "../combat";
import { anticipated, readBack } from "../combat";
import { activeLifeWard, hasThunderShell, rescueWithShell, thunderShellBenefit, type ShellEffect } from "./thunder-shell";
export { hasThunderShell } from "./thunder-shell";
import { releaseSeal, sealStrike } from "./seal-art";
import {beginWar} from "../nascent-journey/war/north";
import {wickEffect} from "../conclave/old-debt/wick";
import { wardEffect } from "../conclave/old-debt/combat";
import { activeForm, activeCombatScale, combatUnit } from "../combat";
import { phasedThunder, phaseSignal, phaseAdjustments, balanceThunderExchange, thunderPhaseContact } from "./thunder-phases";
import { artifactReady } from "../equipment/control";
import { endLife } from '../mortality';
import type { State } from "../world";
import type { ArtContext, CombatArt, Move } from "../combat";
import { executeBattleAction } from "../combat";
import { gameArtContext, gameArts, tacticalPreview } from "../combat/game";
import { foundationPower } from "../foundation-journey/combat";
import { nascentLifespanGain, type ThunderBattle } from "./thunder-state";
export const thunderMethodNames = {
  none: "尚未掌握元婴续篇",
  continuity: "抱元归一诀 · 元婴续篇",
  stillness: "太素守神诀 · 元婴续篇",
} as const;
export const thunderWaves = [
  { name: "青霆洗身", hp: 280, attack: 47 },
  { name: "紫电照神", hp: 330, attack: 53 },
  { name: "合劫归一", hp: 360, attack: 60 },
] as const;
export function thunderPower(s: State) {
  const p = foundationPower(s),
    t = s.nascentSoul.thunder;
  return {
    ...p,
    damage: p.damage + (t.method === "continuity" ? 8 : 0) * activeCombatScale(s),
    armor: p.armor + (t.method === "stillness" ? 6 : 0) * activeCombatScale(s),
  };
}
// Only a basic mismatch with the physical phase leaves a conductive path.
// No extra charge to save. Formal tribulations use their own wave transitions.
function residualBolt(b: ThunderBattle) {
  if (b.kind !== "practice" || !b.combatScale || !b.turn) return;
  const stage = b.turn % 3;
  if (stage === 1 && b.effect === "strike") return {
    answer:"discern" as const, tell:"石台上的裂痕引出一道白电，钻进两道雷影。只有贴地的一道在响。",
    hint:"辨明贴地的真雷，才能导走上一合留下的余电。", miss:"你循着亮光迎上去，贴地的白电已冲过脚踝。"
  };
  if (stage === 2 && b.effect === "guard") return {
    answer:"strike" as const, tell:"两侧雷枝已经缠上护光，正中雷脉却绷得极细。",
    hint:"可破开正中细脉，练成纳川也能以灵瓶吞劲。",miss:"雷枝收紧，顺着护光灌进双臂。"
  };
  if (stage === 0 && b.effect === "discern") return {
    answer:"guard" as const, tell:"方才探出的神念还在震颤，余雷循着它直冲眉心。",
    hint:"收念护住眉心，先承下追来的余雷。",miss:"神念尚在身外，余雷已打在额前。"
  };
}
export function thunderSignal(b: ThunderBattle) {
  const bolt=residualBolt(b);
  if(bolt) return { name:"残雷循迹",tell:bolt.tell,hint:bolt.hint,responses:[bolt.answer] as Move[] };
  if (phasedThunder(b)) {
    const phase = phaseSignal(b);
    return b.wave === 2 && b.seam === "intact"
      ? { ...phase, hint: "雷心未裂。反击或招式破招，可破最后两成雷壁。" +
          (b.rootSpent ? "青根已入地，辨后护体破招也能引雷。" : "") + phase.hint }
      : phase;
  }
  const stage = (b.turn + b.wave) % 3;
  return [
    {
      name: "云根蓄雷",
      tell: "云根向石台收拢，四周雷光向中央聚集。",
      hint: "蓄雷时护体或辨清分流，都能减少正面承压。",
      responses: ["guard", "discern"] as Move[],
    },
    {
      name: "雷脉分岔",
      tell: "雷光分出数枝，明暗不同，正在重新合拢。",
      hint: "分岔时可劈开雷脉，也可辨明主雷；两者的承伤与消耗不同。",
      responses: ["strike", "discern"] as Move[],
    },
    {
      name: "正雷压顶",
      tell: "主雷直落台心，余电沿前一合的雷路蔓延。",
      hint: "正雷落下时可稳守化去余势，或沿前一合辨出的空隙反击。",
      responses: ["guard", "strike"] as Move[],
    },
  ][stage]!;
}
export function thunderEncounter(b: ThunderBattle) {
  const w =
    b.kind === "practice"
      ? { name: "引雷验法", hp: 220, attack: 57 }
      : thunderWaves[b.wave]!;
  return {
    ...w,
    pattern: ["guard", "discern", "strike"] as const,
    responses: thunderSignal(b).responses,
    coreOpen: phasedThunder(b)
      ? b.turn % 3 === 1 && (b.wave !== 1 || b.effect === "discern")
      : (b.turn + b.wave) % 3 === 2,
  };
}
/** The fork in trial lightning and the second wave's false shadows both split a qi blade.
 * A strike scores the stone channel beneath the lightning, giving briars a hold. */
export function thunderArtContext(s: State, useHerbs = true): ArtContext | null {
  const b = s.nascentSoul.thunder.battle;
  if (!b || !b.combatScale || (b.kind === "tribulation" && b.ruleset !== 3)) return null;
  const fork = b.kind === "practice" && b.turn % 3 === 1;
  return {
    ...gameArtContext(s, {
      previous: b.effect || "none",
      chain: { hp: b.hp, maxHp: b.maxHp, turn: b.turn },
      opponent: "array",
      // The tangled branches still press down on the vial, even when a cut can sever them.
      tell: fork ? "discern" : residualBolt(b)?.answer === "strike" ? "guard" : thunderSignal(b).responses[0]!,
    }, useHerbs),
    exposedRoots: b.effect === "strike",
  };
}
export function thunderArtName(s: State, art: CombatArt) {
  return gameArts(thunderArtContext(s)).find(x => x.id === art)?.name;
}
export function thunderRisk(s: State) {
  const shell = hasThunderShell(s);
  const ward = activeLifeWard(s);
  if (!shell && !ward) return "正式天劫气势耗尽会陨落";
  return (shell ? thunderShellBenefit(s) + "，" : "") +
    (ward ? (shell ? "再遇致命雷击，" : "正式天劫气势耗尽时，") + "寿契保命伤退一次，" : "") +
    "此后气势耗尽会陨落";
}
export function leafOpening(s: State) {
  const b = s.nascentSoul.thunder.battle;
  return b?.kind === "tribulation" && b.wave === 0 && b.turn === 0 && lotusLeaf(s);
}

type ThunderExchange = NonNullable<ReturnType<typeof thunderStance>> & ShellEffect;
export function thunderExchange(s: State, move: Move, useHerbs = true, art?: CombatArt): ThunderExchange | null {
  const exchange = thunderStance(s, move, useHerbs, art);
  const b = s.nascentSoul.thunder.battle;
  if (!exchange || !b) return null;
  const charged = !art && sealStrike(s,move);
  return rescueWithShell(s,b,charged ? exchange : readBack(b,move,art,exchange));
}

function splitsHeart(b: ThunderBattle, move: Move, art?: CombatArt) {
  return move === "strike" || !!art || (b.rootSpent && b.effect === "discern" && move === "guard");
}

function thunderStance(s: State, move: Move, useHerbs = true, art?: CombatArt) {
  const b = s.nascentSoul.thunder.battle;
  if (!b) return null;
  const setup = art !== undefined ? thunderArtContext(s, useHerbs) : null;
  if (art !== undefined && (!setup || !art)) return null;
  const p = thunderPower(s);
  const bolt = residualBolt(b);
  const absorb = bolt?.answer === "strike" && art === "qiWave" && setup && activeForm(setup, art)?.tool === "vial";
  const encounter = thunderEncounter(b);
  const context: Parameters<typeof tacticalPreview>[1] = {
    counterplay: b.kind === "practice" && !bolt ? { foe:"array", realm:s.realm, message:"残雷沿上一道焦痕折返，撞在护阵上。" } : undefined,
    move,
    battle: b,
    encounter: absorb ? { ...encounter, responses: [move] } : encounter,
    effect: b.effect,
    arrayCore: true,
    retaliateOnDefeat: true,
    useHerbs,
    power: { ...p, hp: b.maxHp },
    adjustments: [
      ...phaseAdjustments(b, move),
      ...(leafOpening(s) && move === "guard" ? [{
        phase: "exchange" as const, incoming: -6, damage: 8,
        note: "离照莲脉引雷入地，雷根反折。"
      }] : []),
      ...(bolt && !absorb && move !== bolt.answer ? [{
        phase:"exchange" as const, damage:-42, incoming:53, note:"余雷与新雷合流，伤害 −42，承伤 +53。"
      }] : []),
      ...wardEffect(s, move),
      ...(b.ruleset === 3 ? [] : wickEffect(s,move)),
      {
        phase: "power",
        armor: s.nascentSoul.protection === "array" ? 3 : 0,
        hp: 0,
        damage: 0,
      },
      {
        phase: "exchange",
        whenCorrect: true,
        damage: move === "strike" && b.effect === "guard" ? 6 : 0,
        incoming: move === "guard" && b.effect === "discern" ? -5 : 0,
        note:
          move === "guard" && b.effect === "discern"
            ? "沿已辨雷路卸力，承伤再 −5。"
            : "",
      },
    ],
  };
  const active = art && setup ? { id: art, context: setup } : undefined;
  if (b.ruleset !== 3) return tacticalPreview(s, { ...context, responseField:"storm", art: active });
  // Compute the wave correction on the stance first. Applying it to an already
  // amplified exchange would scale that correction twice on the final pass.
  const result = tacticalPreview(s, context);
  if (!result) return null;
  const balanced = balanceThunderExchange(b, move, s.treasures.artifacts.includes("tideBlade") && artifactReady(s,"tideBlade"), result);
  // Feed the bounded correction back through the engine before healing. This
  // keeps actual herb consumption and lethal checks aligned with the quote.
  const exchange = tacticalPreview(s, { ...context, responseField:"storm", art: active, adjustments: [...context.adjustments!, ...wickEffect(s,move), {
    phase: "exchange", damage: (balanced.damage - result.damage) / (b.combatScale ?? 1),
    incoming: (balanced.incoming - result.incoming) / (b.combatScale ?? 1),
    note: balanced.note.slice(result.note.length),
  }] });
  if (!exchange) return null;
  // A seal or a lifesaving shell keeps its authored effect. Resolve the heart
  // before either, without multiplying the damage of a named art a second time.
  if (b.wave === 2 && b.seam === "intact" && (art || anticipated(b)!==move)) {
    const limit = Math.max(0, b.enemy - Math.ceil((b.maxEnemy ?? b.enemy) / 5));
    if (exchange.correct && splitsHeart(b, move, art))
      exchange.note += !art && move === "guard" ? "青根接住雷光，雷心从底下裂开了。" : "雷心裂开，护壁已散。";
    else if (exchange.damage > limit) {
      exchange.damage = limit;
      exchange.note += "雷心仍在，雷壁余下两成纹丝不动。";
    }
  }
  return art ? exchange : releaseSeal(s, move, exchange);
}
export function startThunder(
  s: State,
  kind: ThunderBattle["kind"],
  reserve = 0,
) {
  const power = thunderPower(s);
  const maxHp =
    power.hp +
    ((s.nascentSoul.protection === "friends" ? 18 : 0) + Math.min(12, reserve) * 2) * combatUnit(s.realm);
  s.nascentSoul.thunder.battle = {
    combatScale: combatUnit(s.realm), enemyScale: combatUnit(2),
    maxEnemy: (kind === "practice" ? 220 : thunderWaves[0].hp) * combatUnit(2),
    kind,
    ...(kind === "tribulation" ? { ruleset: 3 as const } : {}),
    ...(s.version>=152 ? {cadence:"", ...openingFlow(s.version)} : {}),
    ...(kind === "tribulation" && s.version >= 151 ? { seam: "intact" as const } : {}),
    wave: 0,
    hp: maxHp,
    maxHp,
    enemy: (kind === "practice" ? 220 : thunderWaves[0].hp) * combatUnit(2),
    turn: 0,
    effect: "",
  };
}
/** Only mutates command-owned draft. A zero-vigor simultaneous finish is failure. */
export function applyThunderTurn(s: State, move: Move, useHerbs = true, art?: CombatArt) {
  const t = s.nascentSoul.thunder,
    b = t.battle!;
  const r = thunderRound(s, move, useHerbs, art)!;
  const p = r.exchange;
  const seal = r.seal;
  const shell = p.shell;
  if (shell) s.fieldPractice!.golden!.spent = true;
  const cue = seal || shell ? "" : phasedThunder(b) ? thunderPhaseContact(b, move, p.correct) : p.correct ? "" : residualBolt(b)?.miss ?? [
    "你在云根仍往台心收拢时出手，正撞上尚未散开的雷光。",
    "护光拢住了身前，分出的雷枝却从两侧合回，擦过台边。",
    "你还在辨台边的余光，主雷已经直落身前。",
  ][(b.turn+b.wave)%3]!;
  s.herbs = r.remainingHerbs;
  Object.assign(b, r.battle);
  b.hp = Math.min(b.hp, b.maxHp);
  b.effect = move;
  const outcome = b.hp <= 0 ? "loss" : r.outcome;
  let stage: "ongoing" | "wave" | "win" | "loss" = outcome;
  if (outcome === "win" && b.kind === "tribulation" && b.wave < 2)
    stage = "wave";
  t.last = {
    serial: (t.last?.serial ?? 0) + 1,
    move,
    ...(art ? { art } : {}),
    damage: r.damage,
    incoming: r.incoming,
    wave: b.wave,
    outcome: stage,
  };
  if (stage === "loss") {
    t.battle = null;
    s.injury = Math.min(6, s.injury + (b.kind === "practice" ? 2 : 3));
    if (b.kind === "tribulation") {
      s.nascentSoul.failures++;
      if (p.lifeWard) t.lifeWard!.spentAt = s.month;
      else if (b.hp <= 0) endLife(s, 'tribulation');
    }
  } else if (stage === "wave") {
    b.wave++;
    // The same storm remembers the previous wave.
    b.turn = 0;
    b.enemy = thunderWaves[b.wave]!.hp * (b.enemyScale ?? 1);
    b.maxEnemy = b.enemy;
  } else if (stage === "win") {
    t.battle = null;
    learnVictoryArt(s,b,b.kind==="practice"?"practice":"storm");
    if (b.kind === "practice") t.practiced = true;
    else {
      t.cleared = true;
      s.realm = 3;
      beginWar(s);
      s.limit += nascentLifespanGain;
      s.cultivationRemainder = 0;
    }
  }
  return {
    kind: b.kind,
    seal,
    shell,
    lifeWard: p.lifeWard,
    outcome: stage,
    damage: r.damage,
    incoming: r.incoming,
    healing: r.healing,
    herbs: r.herbs,
    cue,
    note: p.note,
  };
}

export function thunderRound(s: State, move: Move, useHerbs = true, art?: CombatArt) {
  const battle = s.nascentSoul.thunder.battle;
  if (!battle) return null;
  const quote = thunderExchange(s, move, useHerbs, art);
  if (!quote) return null;
  const round = executeBattleAction(battle, s.herbs,
    // A redirected last strike reopens the wave instead of timing it out.
    { turnLimit: quote.restart ? 13 : 12, resolution: 'simultaneous' }, () => quote, {move,art})!;
  const seal = art ? undefined : sealStrike(s, move);
  const next = {
    ...round.battle,
    ...(battle.wave === 2 && battle.seam === "intact" && quote.correct && splitsHeart(battle, move, art)
      ? { seam: "split" as const } : {}),
    ...(seal === "spring" ? { rootSpent: true as const } : {}),
    ...(quote.newMaxHp ? { maxHp: quote.newMaxHp } : {}),
    ...(quote.restart ? { turn: 0, ...(battle.cadence!==undefined?{cadence:"",...(battle.flow?{flow:"open" as const}:{})}:{}) } : {}),
  };
  return { ...round, battle: next, seal, outcome: next.hp <= 0 ? "loss" as const : round.outcome };
}
