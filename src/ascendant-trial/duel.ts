import { earnedName } from "../techniques/earned";
import {
  ascendantTrigger,
  ascendants,
  combatArts,
  executeBattleAction,
  moves,
  startRealmBattle,
  type Ascendant,
  type CombatArt,
  type Move,
  type TurnExchange,
} from "../combat";
import { chainWindow, gameArtContext, gameArts, readiness } from "../combat/game";
import { openRival } from "../combat/rivals";
import { rivalExchange } from "../combat/rival-exchange";
import type { State } from "../world";

export type Stroke = Move | CombatArt;
export const shrines = {
  jade: {
    art: "mountain-ink",
    scene: "secret-realms/ink-pool",
    enemy: "foundation-growth/darkscale-salamander-field",
    foe: "守砚墨螈",
    site: "沉江砚池",
    kind: "beast",
    arrival: "一滴墨落进水盂，洇出千里江山。山脚下，一头墨螈衔着半方青玉浮出水面。",
    found: "墨螈低头，吐出青玉。你以指作笔，砚中群山齐齐拔起，挡住了迎面扑来的浪头。",
    surge: "江堤上还有一线灯火。水墙又起，这回试试能否把浪头推回江心。",
    guard: "墨螈将长尾拍进深潭，整面水墙压了下来。",
    discern: "水中浮起三对金瞳，只有一对倒映着灯火。",
    strike: "它一口衔空，喉下白鳞一张一翕。",
  },
  sky: {
    art: "void-shuttle",
    scene: "secret-realms/shuttle",
    enemy: "conclave/spirit-array-stone-v1",
    foe: "锁天阵枢",
    site: "天外梭门",
    kind: "array",
    arrival: "砚上倒映出一扇断门。星光被钉在门缝里，一枚金梭在石后轻轻叩了两下。",
    found: "最后一道锁纹崩落。你刚抬手，金梭已从掌心穿过，钉在万里外的一颗星上。",
    surge: "星路两侧的石壁正合拢。循门缝穿出去，赶在最后一线星光熄灭之前。",
    guard: "阵枢升至天顶，脚下白石已被重压碾碎。",
    discern: "九重虚门向两侧展开，星芒在门间来回跳动。",
    strike: "两道锁链向外错开，阵心露出一线星光。",
  },
} as const;
export const iconPath = (key: Ascendant) => "/art/treasures/" + shrines[key].art + ".svg";

export function enterTrial(s: State, item: Ascendant, surge = false) {
  const sky = item === "sky";
  const late = s.realm === 3;
  const hp = sky ? (surge ? 535 : 466) : late ? (surge ? 436 : 315) : surge ? 302 : 230;
  const attack = sky ? (surge ? 67 : 64) : late ? (surge ? 59 : 53) : surge ? 43 : 36;
  return {
    item,
    surge,
    hp,
    attack,
    limit: sky ? 7 : 6,
    battle: { ...startRealmBattle(s, readiness(s).hp, hp), ...openRival(s.version, shrines[item].foe) },
    technique: undefined as string | undefined,
    previous: "none" as Move | "none",
    herbs: 3,
    seals: surge ? 2 : 0,
    line: "",
    art: undefined as CombatArt | undefined,
    exchange: undefined as TurnExchange | undefined,
    outcome: "ongoing" as "ongoing" | "win" | "loss",
  };
}
export type Trial = ReturnType<typeof enterTrial>;

export function incoming(r: Trial): Move {
  const jade = r.item === "jade";
  const pattern: Move[] = jade
    ? ["discern", "guard", "strike", "guard", "discern", "strike"]
    : ["discern", "guard", "strike", "discern", "guard", "strike", "guard"];
  if (r.surge) {
    const echo: Move[] = jade
      ? ["strike", "guard", "discern", "guard", "strike", "guard"]
      : ["discern", "strike", "guard", "strike", "discern", "strike", "guard"];
    return echo[r.battle.turn] ?? "guard";
  }
  // The enemy remembers a missed opening. Its next tell always describes the actual follow-up.
  if (r.battle.turn === 3 && r.previous !== "strike") return jade ? "strike" : "guard";
  return pattern[r.battle.turn] ?? "guard";
}
function context(s: State, r: Trial) {
  return gameArtContext(
    { ...s, herbs: r.herbs },
    {
      chain: chainWindow(r.battle),
      dueling: r.battle.rival?.pools,
      previous: r.previous,
      opponent: shrines[r.item].kind,
      tell: incoming(r),
      terrain: r.item === "jade" ? "wet" : "plain",
    },
  );
}
export function trialArts(s: State, r: Trial) {
  return gameArts(context(s, r));
}
export function trialTurn(s: State, r: Trial, id: Stroke): Trial | null {
  if (r.outcome !== "ongoing" || typeof id !== "string") return null;
  const art = Object.hasOwn(combatArts, id) ? (id as CombatArt) : undefined;
  if (!art && !Object.hasOwn(moves, id)) return null;
  const move = art ? combatArts[art].move : (id as Move);
  const expected = incoming(r),
    correct = move === expected;
  const active = s.treasures.ascendant?.active;
  const response = active && ascendantTrigger(active, r.previous, move);
  const seals = r.seals - (r.seals && correct && response && active === r.item ? 1 : 0);
  const turn = executeBattleAction(r.battle, r.herbs, { turnLimit: r.limit, resolution: "journey" }, () => {
    const quote = rivalExchange(
      { ...s, herbs: r.herbs },
      shrines[r.item].foe,
      {
        counterplay: { foe: shrines[r.item].kind, realm: s.realm },
        battle: r.battle,
        effect: r.previous,
        move,
        retaliateOnDefeat: !!seals,
        encounter: { hp: r.hp, attack: r.attack, pattern: [expected] },
        art: art ? { id: art, context: context(s, r) } : undefined,
        adjustments: [{ phase: "exchange", damage: correct ? 6 : -19, incoming: correct ? -2 : 12, note: "" }],
      },
    );
    // During the encore the last sliver of the ward can only be broken by the acquired power.
    return quote && seals ? { ...quote, damage: Math.min(quote.damage, r.battle.enemy - 1) } : quote;
  });
  if (!turn) return null;
  const technique = earnedName(turn.exchange.note);
  const line = [
    art ? combatArts[art].name : moves[move],
    technique,
    response && active ? ascendants[active].art : "",
    seals < r.seals ? "封纹碎裂" : correct ? "破招" : "失手",
    turn.exchange.resultText,
    "削势 " + turn.damage,
    "承伤 " + turn.incoming,
    turn.healing ? "回气 " + turn.healing : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return {
    ...r,
    previous: move,
    technique,
    herbs: turn.remainingHerbs,
    seals,
    line,
    art,
    exchange: turn.exchange,
    battle: turn.battle,
    outcome: turn.outcome,
  };
}
