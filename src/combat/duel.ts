import { techniqueCast, techniqueContact, type TechniqueMove, type TechniqueSchool } from "./technique-move";
import type { BattleState, Move, TurnExchange } from "./types";
import { integer } from "./validation";
import { isChainArt } from "./chain";
import type { CombatArt } from "./arts";

/** Only changing pools are persisted. Gear, skills and weights belong to the encounter. */
export interface DuelPools {
  playerMana: number;
  mana: number;
  focus: number;
  uses: number;
}
export interface DuelView {
  turn: number;
  previous?: Move;
  remaining: number;
  preferred: Move;
  cornered: boolean;
  history?: string;
  primed?: boolean;
  pools: Readonly<DuelPools>;
}
export interface DuelSkill extends TechniqueMove {
  reflect?: (incoming: number) => number;
  response: Move;
  invoke?: boolean;
  disrupt?: boolean;
  score: (view: DuelView) => number;
  gain?: number;
  spend?: number;
  restore?: number;
  bloodCost?: number;
  siphon?: number;
  scatter?: boolean;
  interruptible?: boolean;
  sign?: string;
  miss?: string;
}
export interface DuelStyle {
  school: TechniqueSchool;
  color?: string;
  energy?:string;
  armor: number;
  mana: number;
  focus: number;
  focusName?: string;
  technique: string;
  skills: readonly DuelSkill[];
  artifact: {
    name: string;
    uses: number;
    hint: string;
    trigger: "rush" | "channel" | "charge" | "intent";
    block?: number;
    power?: number;
    restore?: number;
  };
}
export const duelMana = { max: 6, cost: 2, chain: 1, recover: 1 } as const;
export function duelArtCost(id: CombatArt) {
  return isChainArt(id) ? duelMana.chain : duelMana.cost;
}
export function startDuelPools(style: DuelStyle): DuelPools {
  return { playerMana: duelMana.max, mana: style.mana, focus: 0, uses: style.artifact.uses };
}
export function validDuelPools(p: DuelPools, style: DuelStyle) {
  if (!p || typeof p !== "object" || Array.isArray(p) || Object.keys(p).length !== 4) return false;
  const within = (value: number, max: number) => Number.isSafeInteger(value) && value >= 0 && value <= max;
  return (
    within(p.playerMana, duelMana.max) &&
    within(p.mana, style.mana) &&
    within(p.focus, style.focus) &&
    within(p.uses, style.artifact.uses)
  );
}
export function duelManaError(p: Readonly<DuelPools> | undefined, art: CombatArt) {
  const cost = duelArtCost(art);
  return p && p.playerMana < cost ? `灵力不足 ${cost}，先用基础招回灵` : "";
}

export interface DuelPlan {
  style: DuelStyle;
  skill: DuelSkill;
  pools: Readonly<DuelPools>;
}
export function duelCast({style, skill}: Pick<DuelPlan, "style" | "skill">) {
  // Reserve the big release for a spent focus pool. An ordinary manual also costs two mana.
  const intensity = skill.spend ? "burst" : skill.cost ? "full" : "light";
  const cast = techniqueCast(skill.source ?? style, skill, intensity);
  if (!skill.form && !skill.cost && skill.restore) cast.gesture = "gather";
  return cast;
}
export type DuelImpact = "ward" | "heal" | "break" | "burst" | "charge" | "recover";
/** This boundary deliberately has no access to the proposed command or the player's inventory. */
export function planDuel(style: DuelStyle, view: DuelView): DuelPlan {
  const pools = view.pools;
  let best = -Infinity,
    chosen: DuelSkill | undefined;
  for (const skill of style.skills) {
    if (skill.cost > pools.mana || (skill.spend ?? 0) > pools.focus) continue;
    if (view.cornered && skill.response !== view.preferred) continue;
    const score = skill.score(view);
    if (score > best) {
      best = score;
      chosen = skill;
    }
  }
  if (!chosen) throw new Error("No playable response in duel profile");
  return { style, skill: chosen, pools };
}

function manaAfter(current: number, cost: number, recovery: number, maximum: number) {
  integer(cost, "mana cost", 0, current);
  integer(recovery, "mana recovery");
  return Math.min(maximum, current - cost + recovery);
}

/** Both intents are now committed. Resolve contact before lethal checks, then
 * apply recovery only to surviving targets. The caller owns turn/HP settlement. */
export function duelExchange<T extends TurnExchange & { note: string }>(
  plan: DuelPlan,
  battle: Readonly<BattleState>,
  play: { move: Move; art?: CombatArt; answered: boolean; intercept: boolean },
  calculate: (opposition: { power: number; armor: number; interrupted?: string }) => T | null,
) {
  const { style, skill, pools } = plan;
  if (play.art && duelManaError(pools, play.art)) return null;
  const gear = style.artifact;
  const cut = play.intercept || !!(play.answered && skill.interruptible);
  const used =
    pools.uses > 0 &&
    (gear.trigger === "rush"
      ? play.move === "strike" && !play.answered
      : gear.trigger === "intent"
        ? !!skill.invoke
        : gear.trigger === "channel"
          ? !!skill.restore && skill.cost > 0
          : !!skill.spend);
  const { power, block } = techniqueContact(skill, cut, used ? gear : undefined);
  const armor = (play.answered ? 0 : style.armor) + block;
  // Only an uninterrupted counter needs the unreflected hit. Both quotes
  // are pure. Settle mana, artifact use, survival and recovery exactly once.
  const unit = battle.enemyScale ?? 1;
  const hit = calculate({ power, armor, interrupted: cut ? `你打断了${skill.name}。` : undefined });
  if (!hit) return null;
  const reflected = !cut && skill.reflect ? skill.reflect(hit.damage / unit) : 0;
  const result = reflected ? calculate({ power: power + reflected, armor: armor + reflected }) : hit;
  if (!result) return null;
  const recovery = cut && skill.interruptible ? 0 : (skill.restore ?? 0) + (used ? (gear.restore ?? 0) : 0);
  const next: DuelPools = {
    playerMana: manaAfter(
      pools.playerMana,
      play.art ? duelArtCost(play.art) : 0,
      play.art ? 0 : duelMana.recover,
      duelMana.max,
    ),
    mana: manaAfter(pools.mana, skill.cost, recovery, style.mana),
    focus: cut && skill.scatter ? 0 : Math.min(style.focus, pools.focus - (skill.spend ?? 0) + (cut ? 0 : (skill.gain ?? 0))),
    uses: pools.uses - Number(used),
  };
  const disrupted = !cut && !play.answered && skill.disrupt && next.playerMana > 0;
  if (disrupted) next.playerMana--;
  // Use actual contact, before herbs. Neither side can supply more vigor than it lost.
  const restoration = skill.siphon
    ? Math.min(skill.siphon * unit, result.incoming, battle.hp)
    : (skill.heal ?? 0) * unit;
  const healed =
    cut || result.damage >= battle.enemy
      ? 0
      : Math.min(result.damage, restoration);
  const recoveryText = healed ? (skill.siphon ? "对方汲回 " : "对方回气 ") + healed : "";
  const impact: DuelImpact | undefined = cut
    ? "break"
    : healed
      ? "heal"
      : skill.spend
        ? "burst"
        : used && gear.block
          ? "ward"
          : next.focus > pools.focus
            ? "charge"
            : recovery
              ? "recover"
              : undefined;
  const resultText = [
    cut ? "打断" + skill.name : skill.name,
    reflected ? "返震 " + reflected * unit : "",
    disrupted ? "扰乱施法 · 灵力 −1" : "",
    used ? gear.name + (cut ? "耗尽" : "发动") : "",
    recoveryText,
    next.focus > pools.focus ? `${style.focusName ?? "蓄势"} ${next.focus}/${style.focus}` : "",
    (skill.spend || (cut && skill.scatter && pools.focus)) && !next.focus ? (style.focusName ?? "蓄势") + "已散" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const note = [
    `对方使出${skill.name}，耗${style.energy??"灵"} ${skill.cost}。`,
    used ? `${gear.name}已动用。` : "",
    disrupted ? "气机受扰，少了 1 点灵力。" : "",
    result.note,
    recoveryText ? recoveryText + "。" : "",
    cut && skill.scatter && pools.focus ? "合围已散。" : "",
    style.energy ? `你的灵力 ${next.playerMana}，对方${style.energy} ${next.mana}。` : `灵力余量：你 ${next.playerMana}，对方 ${next.mana}。`,
  ].join("");
  return {
    ...result,
    damage: result.damage - healed,
    note,
    dueling: next,
    intent: skill.name,
    impact,
    resultText,
  };
}
