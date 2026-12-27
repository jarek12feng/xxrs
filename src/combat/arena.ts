import { ascendantReaction, type Ascendant } from "./ascendant";
import {spiritExchange,type SpiritPool,type SpiritOrder} from "./spirit-order";
import { arenaSpring } from "./technique-effects";
import { applyCombatArt, combatArtError, combatArts, type CombatArt, type ArtContext } from "./arts";
import { battle, finiteTree, number, pattern } from "./validation";
import { draw } from "./random";
import { enemyCounter } from "./counterplay";
import { duelExchange, type DuelPlan } from "./duel";
import { nextRival } from "./rivals";
import type { BattleState, CombatProfile } from "./types";
export type ArenaStance = "break" | "endure" | "discern";
export interface ArenaBattle extends BattleState {
  maxHp: number;
}
export interface ArenaProfile {
  qiRank?: number;
  ascendant?: Ascendant;
  previous?: string;
  main: string | null;
  support: string | null;
  attackBase: number;
  armorBase: number;
  herbs: number;
  equipment: CombatProfile["equipment"];
  pressure: NonNullable<CombatProfile["pressure"]>;
}
export interface ArenaContext {
  plan?: DuelPlan;
  spirit?:{pool:SpiritPool;order:SpiritOrder};
  art?: {id:CombatArt; context:ArtContext};
  battle: Readonly<ArenaBattle>;
  opponent: { attack: number; pattern: readonly ArenaStance[] };
  stance: ArenaStance;
  profile: ArenaProfile;
}
export const arenaBonuses = {
  blade: { damage: 4, incoming: 2 },
  breath: { damage: 3, protection: 2 },
  guard: 2,
  lantern: 3,
  herbRecovery: 1,
} as const;

/** Historic arena formula; previews report a range and do not advance the seed. */
function prepareArenaAction({
  battle: d,
  opponent: e,
  stance,
  profile,
  spirit,
  art,
  plan,
}: ArenaContext) {
  battle(d);
  finiteTree({ battle: d, opponent: e, profile });
  number(d.maxHp, "maxHp", 1);
  if (d.hp > d.maxHp) throw new RangeError("Invalid combat hp above maxHp");
  pattern(e.pattern, ["break", "endure", "discern"]);
  if (!["break", "endure", "discern"].includes(stance))
    throw new RangeError("Invalid combat stance");
  for (const key of ["attackBase", "armorBase", "herbs"] as const)
    number(profile[key], key);
  number(e.attack, "attack");
  number(profile.pressure.damageFactor, "damageFactor");
  number(profile.pressure.incomingExtra, "incomingExtra");
  const correct = e.pattern[d.turn % e.pattern.length] === stance;
  const skill = profile.main,
    support = profile.support;
  const blade = stance === "break" && skill === "blade";
  const breath = stance === "discern" && skill === "breath";
  let damage =
    profile.attackBase +
    (stance === "endure" ? -2 : 0) +
    (correct ? 8 : 3) +
    (blade ? arenaBonuses.blade.damage : 0) +
    (breath ? arenaBonuses.breath.damage : 0) +
    (stance === "discern" && support === "lantern" ? arenaBonuses.lantern : 0);
  let incoming = Math.max(
    1,
    e.attack +
      Math.floor(d.turn / 3) * 2 +
      (blade ? arenaBonuses.blade.incoming : 0) -
      (breath ? arenaBonuses.breath.protection : 0) -
      profile.armorBase -
      (stance === "endure" ? 6 : 0) +
      (correct ? 0 : 5) -
      (support === "guard" ? arenaBonuses.guard : 0),
  );
  const temper = profile.equipment;
  damage += temper.damage;
  incoming = Math.max(1, incoming + temper.incoming);
  // The first bout teaches the three stances. A missed parry against Pei
  // concedes the initiative, while Qiu starts behind two layers of starlight.
  let rankNote = "";
  if (profile.qiRank === 1 && !correct) {
    damage = Math.max(1, damage - 3);
    incoming += 3;
    rankNote = "裴逐风顺势补了一剑，伤敌−3、承伤+3。";
  }
  if (profile.qiRank === 2) {
    if (d.turn < 2) {
      damage = Math.max(1, damage - 4);
      rankNote = d.turn ? "第二重星幕卸劲，伤敌−4。阵光散了。" : "第一重星幕卸劲，伤敌−4。";
    }
    if (!correct) {
      damage = Math.max(1, damage - 4);
      incoming += 5;
      rankNote += "错踩阵星，余劲折返，伤敌−4、承伤+5。";
    }
  }
  if(art && (combatArtError(art.context,art.id) || combatArts[art.id].move !== (stance==='break'?'strike':stance==='endure'?'guard':'discern')))throw new RangeError('Invalid arena art');
  const active=art ? applyCombatArt(art.context,art.id,damage,incoming,{ hp:d.hp, max:d.maxHp }) : null;
  if(active){damage=active.damage;incoming=active.incoming;}
  const move = stance === "break" ? "strike" : stance === "endure" ? "guard" : "discern";
  const reaction = ascendantReaction(profile.ascendant, profile.previous ?? "", move, correct, incoming, d.hp, d.maxHp);
  if (reaction) {
    damage += reaction.damage;
    incoming -= reaction.blocked;
  }
  const pressure = profile.pressure;
  damage = Math.max(1, Math.floor(damage * pressure.damageFactor));
  incoming += pressure.incomingExtra;
  const reply = d.enemy > damage && d.turn > 0
    ? enemyCounter({foe:"spar",realm:0},d.turn,profile.previous ?? "",move,correct,damage,incoming) : undefined;
  if (reply) incoming = reply.incoming;
  const basicSpring = !active && stance === "endure" && skill === "spring";
  const spring = basicSpring && profile.herbs >= arenaSpring.herbs;
  const heal = active ? active.healing :
    (spring ? arenaSpring.healing : 0) + (support === "herb" ? arenaBonuses.herbRecovery : 0);
  const channel=spirit ? spiritExchange(spirit.pool,spirit.order,move,correct):undefined;
  const herbs = active ? active.herbs : spring ? arenaSpring.herbs : 0;
  let note = [rankNote, active?.note, reaction?.note, reply?.note].join("");
  let rival: ArenaBattle["rival"];
  // Arena skills commit once before the damage roll. The same commitment
  // applies to all three possible rolls, including a lethal first strike.
  if (plan && d.rival) {
    const response = duelExchange(plan, d, { move, art: art?.id, answered: correct, intercept: false },
      ({ power, armor }) => ({
        // Reading the tell opens the guard, including a last-moment ward.
        damage: correct ? damage : Math.max(1, damage - armor),
        incoming: Math.max(0, incoming + (correct ? Math.min(0, power) : power)),
        healing: heal, herbs,
        note: note + (armor ? correct ? "你看准空门，破开了护势。" : "对手卸去了部分劲力。" : ""),
      }));
    if (!response) throw new RangeError("Invalid arena mana cost");
    ({ damage, incoming, note } = response);
    rival = nextRival(d.rival, response.dueling, move, art?.id);
  }
  return {
    channel,correct, damage, incoming, heal, note: note || undefined,
    ...(rival ? { rival } : {}),
    active: active ? true : undefined,
    herbs,
    firstStrike: blade && (!profile.qiRank || correct), breath, basicSpring,
  };
}

const variations = [0, 1, 2] as const;

function arenaResult(hp: number, enemy: number, turn: number) {
  if (hp === 0) return enemy === 0 ? "draw" : "exhausted";
  if (enemy === 0) return "win";
  return turn === 6 ? "timeout" : "ongoing";
}

function defeatRisk(results: ReturnType<typeof arenaResult>[]) {
  const losses = results.filter(result => result !== "win" && result !== "ongoing");
  if (!losses.length) return null;
  if (losses.length < results.length) return "possible";
  return losses.every(result => result === losses[0]) ? losses[0] : "certain";
}

function exchange(d: Readonly<ArenaBattle>, p: ReturnType<typeof prepareArenaAction>, variation: number) {
  const damage = Math.round((p.damage + variation)*(p.channel?.counter??1));
  const incoming = p.firstStrike && damage >= d.enemy ? 0 : Math.round((p.incoming + 2 - variation)*(p.channel?.body??1));
  const enemyLoss = Math.min(d.enemy, damage);
  const playerLoss = Math.min(d.hp, incoming);
  const remaining = d.hp - playerLoss;
  const healing = remaining > 0 ? Math.min(d.maxHp - remaining, p.heal) : 0;
  const herbs = p.active || healing > 0 ? p.herbs : 0;
  return { damage, incoming, enemyLoss, playerLoss, healing, herbs };
}

// Check each possible exchange: lethal hits, first strikes and missing HP affect recovery.
export function previewArenaAction(context: ArenaContext) {
  const p = prepareArenaAction(context);
  const rolls = variations.map(v => exchange(context.battle, p, v));
  function range(key: keyof typeof rolls[number]) {
    const values = rolls.map(roll => roll[key]);
    return [Math.min(...values), Math.max(...values)] as const;
  }
  const [incomingMin, incomingMax] = range("incoming");
  const d = context.battle;
  const results = rolls.map(r => arenaResult(d.hp - r.playerLoss + r.healing, d.enemy - r.enemyLoss, d.turn + 1));
  return {
    ...p, incomingMin, incomingMax,
    risk: defeatRisk(results),
    forecast: {
      enemyLoss: range("enemyLoss"), playerLoss: range("playerLoss"),
      healing: range("healing"), herbs: range("herbs"),
    },
  } as const;
}

/** One arena action consumes exactly one xorshift draw, as before extraction. */
export function resolveArenaAction(context: ArenaContext, seed: number) {
  const d = context.battle;
  if (d.hp <= 0 || d.enemy <= 0 || d.turn >= 6)
    throw new RangeError("Battle already ended");
  const p = prepareArenaAction(context);
  const next = draw(seed);
  const roll = exchange(d, p, Math.floor(next.value * variations.length));
  const hp = d.hp - roll.playerLoss + roll.healing;
  const enemy = d.enemy - roll.enemyLoss;
  const turn = d.turn + 1;
  const result = arenaResult(hp, enemy, turn);
  const outcome = result === "ongoing" || result === "win" ? result : "loss";
  return {
    battle: { ...d, hp, enemy, turn, ...(p.rival ? { rival: p.rival } : {}) },
    seed: next.seed,
    outcome,
    ...roll,
    spirit:p.channel?.pool,
    note:p.note,
    correct: p.correct,
    firstStrike: p.firstStrike,
  };
}
