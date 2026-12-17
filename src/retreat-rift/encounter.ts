import { canOpen, isOpening, openings, resolvePlan, type Opening, type Plan } from "./tactics";
import { ventureTerms } from "./wonders";
import {
  ascendants, ascendantTrigger,
  draw,
  combatArts,
  executeBattleAction,
  moves,
  startRealmBattle,
  type TurnExchange,
  type Move,
  type CombatArt,
} from "../combat";
import { gameArtContext, gameArts, readiness, tacticalPreview } from "../combat/game";
import { cultivationStageIndex } from "../progression";
import type { State } from "../world";

export const grounds = {
  1: {
    name: "井底回声",
    sign: "井绳自己绷紧了",
    art: "foundation-journey/well-echo-chamber",
    hp: [64, 98, 136],
    force: [18, 22, 25],
  },
  2: {
    name: "倒灌潮眼",
    sign: "盏中海水逆流",
    art: "outer-sea/inner",
    hp: [99, 150, 201],
    force: [35, 40, 44],
  },
  3: {
    name: "劫云罅隙",
    sign: "窗外有无声的雷",
    art: "nascent-tribulation/tribulation-platform-v1",
    hp: [170, 233, 306],
    force: [54, 61, 66],
  },
} as const;
export type Realm = keyof typeof grounds;
export type Stroke = Move | CombatArt | Opening;
export type Step = Stroke | "undertow" | "deeper" | "restore" | "venture";
export const turnLimit = 6;
const enemies = [
  {
    name: "沉井石傀",
    image: "characters/golem",
    kind: "array",
    guard: "石臂悬在头顶，脚下的石板先沉了半寸。",
    discern: "胸前浮起三枚阵核，只有一枚落了影子。",
    strike: "两臂回收迟了一瞬，胸前的护石尚未合上。",
  },
  {
    name: "逐浪灵虺",
    image: "moon-pool/serpent",
    kind: "beast",
    guard: "长尾带起一堵水墙，浪头已经盖过眉心。",
    discern: "水里映出两颗蛇头，只有一处水纹向外荡开。",
    strike: "灵虺仰头换气，喉下的白鳞翻开了。",
  },
  {
    name: "踏霜灵鹿",
    image: "foundation-growth/frost-antler-deer-field",
    kind: "beast",
    guard: "双角低垂，四蹄一起踏碎冰层，寒气直撞胸口。",
    discern: "眼前鹿影交错，霜上却只留了一行蹄印。",
    strike: "长角卡在石缝里，脖颈上的冰甲碎了一片。",
  },
  {
    name: "伏渊玄螈",
    image: "foundation-growth/darkscale-salamander-field",
    kind: "beast",
    guard: "巨尾扫过水面，一排尖石迎面飞来。",
    discern: "黑鳞与乱石混在一处，左侧的水泡逆流而上。",
    strike: "玄螈扑空，腹下的软皮贴着石面滑了过来。",
  },
] as const;

// One committed draw per opening. Substreams depend on the opening, never on UI previews or retries.
export function encounter(realm: Realm, seed: number, layer: number) {
  const ground = grounds[realm];
  const order = realm === 1 ? [0, 3, 2] : realm === 2 ? [3, 1, 0] : [2, 0, 1];
  const offset = seed % 3;
  const foe = enemies[order[(layer + offset) % 3]];
  const shift = draw((seed ^ (layer + 1)) >>> 0).seed;
  return { ...foe, hp: ground.hp[layer], attack: Number(ground.force[layer]), shift };
}
function nextTell(e: ReturnType<typeof encounter>, turn: number, previous: string, layer: number): Move {
  if (turn && layer === 2 && turn % 2 === 1)
    return previous === "strike" ? "guard" : previous === "guard" ? "discern" : "strike";
  const rotation: Move[] = e.shift % 2 ? ["guard", "discern", "strike"] : ["strike", "discern", "guard"];
  return rotation[(Math.floor(e.shift / 2) + turn + (layer === 1 && turn >= 1 ? 1 : 0)) % 3];
}
function start(s: State, realm: Realm, seed: number, layer: number, remaining?: number) {
  const enemy = encounter(realm, seed, layer);
  const battle = startRealmBattle(s, readiness(s).hp, enemy.hp);
  if (remaining !== undefined) battle.hp = remaining;
  return {
    enemy,
    battle,
    layer,
    limit: turnLimit as number,
    danger: "",
    undertow: false,
    parried: false,
    plan: undefined as Plan | undefined,
    opener: undefined as Opening | undefined,
    burst: false,
    release: "",
    tideWard: false,
    previous: "none" as string,
    herbs: s.herbs,
    outcome: "ongoing" as "win" | "loss" | "ongoing",
    line: "",
    art: undefined as CombatArt | undefined,
    exchange: undefined as TurnExchange | undefined,
    healing: 0,
  };
}
export type Run = ReturnType<typeof start>;
export function tell(r: Run) {
  return nextTell(r.enemy, r.battle.turn, r.previous, r.layer);
}
function context(s: State, r: Run) {
  return gameArtContext(
    { ...s, herbs: r.herbs },
    {
      previous: r.previous,
      opponent: r.enemy.kind,
      tell: tell(r),
      terrain: r.enemy.image.includes("deer") ? "frost" : r.enemy.kind === "array" ? "plain" : "wet",
    },
  );
}
export function choices(s: State, r: Run) {
  return gameArts(context(s, r));
}
export function stroke(s: State, r: Run, id: Stroke): Run | null {
  if (r.outcome !== "ongoing" || typeof id !== "string") return null;
  const art = Object.hasOwn(combatArts, id) ? (id as CombatArt) : undefined;
  const opener = isOpening(id) ? id : undefined;
  if (opener && !canOpen(s.realm, r)) return null;
  if (!opener && !art && !Object.hasOwn(moves, id)) return null;
  const move = opener ? openings[opener].move : art ? combatArts[art].move : (id as Move);
  const expected = tell(r);
  const tactic = resolvePlan(r, opener, move);
  const hit = tactic?.answer ?? (move === expected);
  const tide = r.undertow && r.parried && hit ? 10 : 0;
  const protectedMiss = r.tideWard && !hit;
  const stage = cultivationStageIndex(s);
  const ctx = context(s, r);
  const result = executeBattleAction(r.battle, r.herbs, { turnLimit: r.limit, resolution: "journey" }, () =>
    tacticalPreview(
      { ...s, herbs: r.herbs },
      {
        battle: r.battle,
        move,
        effect: r.previous,
        encounter: { attack: r.enemy.attack, hp: r.enemy.hp, pattern: [expected], responses: tactic ? [hit ? move : "strike"] : undefined },
        art: art ? { id: art, context: ctx } : undefined,
        adjustments: [
          {
            phase: "exchange",
            damage: (hit ? 6 + stage * 2 + tide : -12) + (tactic?.damage ?? 0),
            incoming: (hit ? -[0, 4, 8, 14][s.realm] - stage - tide : 7 - (protectedMiss ? 23 : 0)) + (tactic?.incoming ?? 0),
            note: "",
          },
        ],
      },
    ),
  );
  if (!result) return null;
  const name = art ? choices(s, r).find((a) => a.id === art)!.name : moves[move];
  const high = s.treasures.ascendant?.active;
  const line = [
    opener ? "" : name,
    tactic?.name,
    high && ascendantTrigger(high, r.previous, move) ? ascendants[high].art : "",
    tide ? "丹火回潮 · 破招" : hit ? "破招" : protectedMiss ? "失手 · 潮衣碎裂" : "未破来招",
    "削势 " + result.damage,
    "承伤 " + result.incoming,
    result.healing ? "回气 " + result.healing : "",
    result.herbs ? "耗草 " + result.herbs : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return {
    ...r,
    previous: move,
    parried: hit,
    plan: tactic?.plan,
    opener,
    burst: !!tactic && "burst" in tactic,
    release: r.plan === "charged" && move === "strike" ? tactic?.name ?? "" : "",
    tideWard: r.tideWard && hit,
    art,
    battle: result.battle,
    outcome: result.outcome,
    herbs: result.remainingHerbs,
    line,
    exchange: result.exchange,
    healing: result.healing,
  };
}
export function recoverable(r: Run) {
  return Math.min(r.battle.maxHp! - r.battle.hp, Math.floor(r.battle.maxHp! * 0.4));
}
export function replay(s: State, realm: Realm, seed: number, path: Step[], initial: number, onStroke?: (before: Run, after: Run) => void) {
  let r = start({ ...s, herbs: initial }, realm, seed, 0);
  for (const id of path) {
    if (id === "venture") {
      if (r.layer !== 0 || r.outcome !== "win") return null;
      const risk = ventureTerms(realm, seed, r.battle.hp, r.battle.maxHp!, r.herbs);
      if (risk.error) return null;
      r = start({ ...s, herbs: r.herbs - risk.fee }, realm, seed, 1, r.battle.hp - risk.toll);
      r.limit = risk.limit;
      r.enemy = { ...r.enemy, attack: r.enemy.attack + risk.force };
      r.danger = risk.action + " · " + risk.price;
    } else if (id === "deeper" || id === "restore" || id === "undertow") {
      if (id === "undertow" && (realm !== 2 || r.layer !== 0)) return null;
      // A distinct crossing preserves v119 replays and excludes the venture route.
      const undertow = id === "undertow" || r.undertow;
      if (r.outcome !== "win" || r.layer === 2) return null;
      const gain = id === "restore" ? recoverable(r) : 0;
      if (id === "restore" && (r.layer !== 1 || !gain)) return null;
      r = start({ ...s, herbs: r.herbs }, realm, seed, r.layer + 1, r.battle.hp + gain);
      if (undertow) {
        r.undertow = true;
        r.tideWard = id === "restore";
        r.danger = "丹火引潮 · 连续破招，自第二招起借潮卸力、增伤。";
      }
      if (gain) r.line = "炼化奇遇所得 · 回气 " + gain;
    } else {
      const next = stroke(s, r, id);
      if (!next) return null;
      onStroke?.(r, next);
      r = next;
    }
  }
  return r;
}
