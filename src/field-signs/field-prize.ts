import type { State } from "../world";

// Only non-repeatable encounters. Caller settles immediately before/after the
// existing first-clear transition. A retry carries no extra loot or counters.
const prizes = {
  spring: ["泉沿的药瓶", "捞起塞紧的药瓶。回春散 +1。", "尾浪卷走了那只药瓶。"],
  vault: [
    "台边的灵石",
    "你在台边又接住四颗灵石。额外获得下品灵石 +4。",
    "碎石挟着灵石落入深缝。",
  ],
  well: ["井壁的丹瓶", "接住滚落的白瓷瓶。清心丹 +1。", "白瓷瓶跌入井底。"],
  deer: ["雪中的药瓶", "从蹄下勾回药瓶。回春散 +1。", "鹿蹄踏碎了雪中的药瓶。"],
} as const;
export function atStake(s: State) {
  const q = s.qiJourney;
  if (
    s.realm === 0 &&
    q.duel?.combatScale &&
    q.node === 3 &&
    !q.trial &&
    !q.essence
  )
    return q.gates === 0 ? "spring" : q.gates === 1 ? "vault" : undefined;
  const f = s.foundationJourney,
    d = f.duel;
  if (
    s.realm === 1 &&
    d?.ruleset === 2 &&
    d.combatScale &&
    !f.won.includes(d.id) &&
    (d.id === "well" || d.id === "deer")
  )
    return d.id;
}
export function fieldObjective(s: State) {
  const id = atStake(s);
  const turn=s.realm?s.foundationJourney.duel?.turn:s.qiJourney.duel?.turn;
  if(id)return prizes[id][0]+(turn?" · 取胜时须看破末招方能保全":" · 首合取胜或看破末招可保全");
}
export function settleFieldPrize(
  before: State,
  draft: State,
  correct: boolean,
) {
  const id = atStake(before);
  if (!id) return "";
  const prior = before.realm
    ? before.foundationJourney.duel
    : before.qiJourney.duel;
  if (!correct && prior?.turn) return prizes[id][2];
  switch (id) {
    case "vault":
      draft.stones += 4;
      break;
    case "well":
      draft.growth.medicines.clarity++;
      break;
    case "spring":
    case "deer":
      draft.growth.medicines.healing++;
      break;
  }
  return prizes[id][1];
}
