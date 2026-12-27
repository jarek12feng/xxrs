import { foundationPower } from "../foundation-journey/power";
import { rivalUnderPressure, rivalResponses, combatArts, type ArtContext, type CombatArt, type Move } from "../combat";
import { chainWindow, gameArtContext, gameArts } from "../combat/game";
import type { State } from "../world";

export const hanPattern: Move[] = ["guard", "discern", "strike"];
export const hanVigor = 450;

// A falling tide exposes the shoal on the second beat, whatever Han did on
// the first. The two earned openings on the third beat take priority.
function lastCut(beat: Move, previous: string): Move {
  if (beat === "discern") return "discern";
  if (beat === "strike") return "guard";
  if (previous === "guard" || previous === "discern") return rivalResponses.press[previous];
  return "guard";
}

// Only a pursuit across the breaking wave gives Han time to turn the current.
// A feint here never counts as having found the shoal on the previous beat.
export function hanCurrent(s: State) {
  const d = s.lizhao.duel;
  if (d?.kind !== "han") return;
  const beat = hanPattern[d.turn % hanPattern.length]!;
  const turns = beat === "strike" && d.effect === "strike";
  const opening = beat === "strike" && d.effect === "discern";
  const desperate = !turns && !opening && rivalUnderPressure(d.enemy, d.maxEnemy ?? hanVigor * (d.enemyScale ?? 1));
  const memory = !turns ? "" : s.lizhao.pilot ? "line"
    : s.foundationJourney.ferryOutcome === "escort" ? "ferry" : "";
  return {
    beat,
    tell: turns ? "discern" as const : desperate ? lastCut(beat, d.effect) : beat,
    desperate,
    turns,
    memory,
    opening,
  };
}

type Current = NonNullable<ReturnType<typeof hanCurrent>>;
export function hanLastTell(current: Current) {
  if (current.tell === "guard") return "韩砺舟膝头一沉，双手攥紧刀柄。刀背压低，整堵浪跟着塌了下来。";
  if (current.tell === "strike") return "韩砺舟一脚蹬碎礁角，举刀凌空劈下，肋下再无寸铁遮拦。";
  return current.beat === "discern"
    ? "韩砺舟侧身回刀，浪花里分出两道刀影，右脚却已踏上外礁。"
    : "韩砺舟贴着水面拧腰回刀，两道刀影先后掠过，只有一道挑起了碎贝。";
}

const brokenCut = {
  guard: "你托住刀背，借浪一掀，韩砺舟双臂震开。",
  discern: "你错开虚影，按住刀脊，回刀截在了半途。",
  strike: "你抢入他肋下，刀还没落，韩砺舟已经仰身跌回水里。",
};

export function hanLastExchange(current: Current, move: Move, correct: boolean) {
  if (move === current.tell)
    return { damage: 10, incoming: -8, contact: brokenCut[move] };
  if (correct)
    return { damage: -4, incoming: 0, contact: "你让过刀口，韩砺舟的刀势还没断。" };
  return { damage: 0, incoming: 6, contact: "刀锋卷起一蓬碎石，第二股劲透过护体灵光撞在肩头。" };
}

export function hanUndertow(s: State) {
  const current = hanCurrent(s);
  if (!current?.turns) return "";
  const clue = current.memory === "line" ? "阿满留下的缆头却往岸边漂。"
    : current.memory === "ferry" ? "水面一道白线倒行，像无名渡药船吃了回流那一刻。"
    : "脚边的白沫打了个旋，没随他退。";
  return "你追过浪头，韩砺舟又让了半步，衣摆还贴在原处。" + clue;
}

export function hanContact(s: State, move: Move) {
  const current = hanCurrent(s);
  if (!current?.turns) return "";
  if (move === "strike") return "韩砺舟借回浪折返，截住了你的后劲。";
  if (move === "guard") return "你停在浪尖，韩砺舟借浪折返，撞在护体灵光上。";
  if (current.memory === "line") return "你循缆头辨出暗流，收势让过回浪。韩砺舟踏了个空。";
  if (current.memory === "ferry") return "你照药船过渡时的走法，收势横过白线。回浪只扫到袍角。";
  return "韩砺舟的脚步还没落定，回浪已经拍在你身上。";
}

export function hanArtContext(s: State): ArtContext | null {
  const current = hanCurrent(s);
  if (!current) return null;
  const d = s.lizhao.duel!;
  const context = gameArtContext(s, {
    dueling: d.rival?.pools,
    chain: chainWindow(d, d.maxHp ?? foundationPower(s).hp),
    previous: d.effect, tell: current.tell, opponent: "human", terrain: "wet",
  });
  if (current.turns) context.swordPursuit = "bait";
  if (current.opening) context.swordPursuit = "intercept";
  return context;
}

const bayHints: Partial<Record<CombatArt, string>> = {
  pearlReflect: "借虚劲反照，难挡实劲。辨后须转攻或守势再用",
  springBind: "耗草1，湿藤牵势。收敛攻势，灵草用来催藤，本合不回春",
  sealAnchor: "印能定潮，难缚人身。舍去大半攻势卸力，守后须转攻或辨势再用",
  swordRush: "连剑抢入，收势不易。脚步踏实和借浪退身，看上去只差半步",
};

export function hanArts(s: State) {
  return gameArts(hanArtContext(s)).map(art => ({
    ...art, hint: art.name !== combatArts[art.id].name ? art.hint : bayHints[art.id] ?? art.hint,
  }));
}
