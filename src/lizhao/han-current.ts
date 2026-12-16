import { combatArts, type ArtContext, type CombatArt, type Move } from "../combat";
import { gameArtContext, gameArtError, gameArts } from "../combat/game";
import type { State } from "../world";

export const hanPattern: Move[] = ["guard", "discern", "strike"];

// Only a pursuit across the breaking wave gives Han time to turn the current.
// A feint here never counts as having found the shoal on the previous beat.
export function hanCurrent(s: State) {
  const d = s.lizhao.duel;
  if (d?.kind !== "han") return;
  const beat = hanPattern[d.turn % hanPattern.length]!;
  const turns = beat === "strike" && d.effect === "strike";
  const memory = !turns ? "" : s.lizhao.pilot ? "line"
    : s.foundationJourney.ferryOutcome === "escort" ? "ferry" : "";
  return {
    tell: turns ? "discern" as const : beat,
    turns,
    memory,
    opening: beat === "strike" && d.effect === "discern",
  };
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
  const context = gameArtContext(s, {
    previous: s.lizhao.duel!.effect, tell: current.tell, opponent: "human", terrain: "wet",
  });
  if (current.turns) context.swordPursuit = "bait";
  if (current.opening) context.swordPursuit = "intercept";
  return context;
}

export function hanArtError(s: State, move: Move, art: CombatArt) {
  if (typeof art !== "string" || !Object.hasOwn(combatArts, art)) return "未知招式";
  return gameArtError(hanArtContext(s), move, art);
}

const bayHints: Partial<Record<CombatArt, string>> = {
  pearlReflect: "借虚劲反照，难挡实劲。辨后须转攻或守势再用",
  springBind: "耗草1，湿藤牵势。收敛攻势，灵草用来催藤，本合不回春",
  sealAnchor: "印能定潮，难缚人身。舍去大半攻势卸力，守后须转攻或辨势再用",
  swordRush: "连剑抢入，收势不易。脚步踏实和借浪退身，看上去只差半步",
};

export function hanArts(s: State) {
  return gameArts(hanArtContext(s)).map(art => ({
    ...art, hint: bayHints[art.id] ?? art.hint,
  }));
}
