import type { State } from "../world";
import type { Page } from "./page";

export const orchardMarks = ["firstBloom", "graftSpring", "graftHome"];
const evidence = [
  ["sky-starSea", "悬海里那片叶子，正反各有一轮日月。"],
  ["sky-skyWall", "断层里两道人影错开时，山根却没动。"],
  ["sky-headwater", "天河倒流，岸上的花一朵也没落。"],
] as const;
function proof(s: State) {
  return evidence.find(([k]) => s.high?.marks.includes(k))?.[1];
}
export function canGraft(s: State) {
  const m = s.high?.marks;
  return (
    !!m?.includes("lesson-pear") &&
    !m.includes("graftSpring") &&
    !m.includes("graftHome") &&
    !!proof(s)
  );
}
export function validOrchard(s: State, version: number) {
  const v = s.high!;
  if (!orchardMarks.some((k) => v.marks.includes(k))) return true;
  if (version < 191 || s.realm !== 3 || !v.marks.includes("lesson-pear"))
    return false;
  if (v.marks.includes("firstBloom") && v.power < 599) return false;
  const graft = v.marks.filter((k) => k === "graftSpring" || k === "graftHome");
  return !graft.length || (graft.length === 1 && !!proof(s));
}
export function blossom(s: State) {
  const m = s.high?.marks;
  if (s.realm !== 3 || !m?.includes("lesson-pear")) return 0;
  // One spring per retreat at most, even if the root was grafted early.
  return !m.includes("firstBloom") ? 12 : m.includes("graftSpring") ? 9 : 0;
}
export function orchardHint(s: State) {
  const m = s.high!.marks;

  if (m.includes("graftHome")) return "故乡梨花 · 护婴首合挡雷还锋";
  if (m.includes("graftSpring")) return "接枝 · 往后长关至多各省九月";
  if (s.high!.power >= 2399)
    return canGraft(s)
      ? "旧枝发芽 · 回园留花护婴"
      : "长关已尽 · 印证异象仍能回园留花护婴";
  return canGraft(s)
    ? "旧枝发芽 · 回梨园择一接枝"
    : "梨枝待接 · 在悬海、断层或天河印证异象";
}
export function graft(p: Page) {
  const { s, v, b, add, show, mark } = p;
  const place = proof(s)!;
  const closed = v.power >= 2399;
  show(
    "药乡 · 一枝两地",
    place +
      " 梨树下，一把接枝刀压着园主的短笺。“只剩一根活枝了。带走，还是留在家里？”",
    "pear-orchard",
    "",
    "one-brush",
  );
  function finish(id: string, text: string) {
    mark(id);
    delete v.trip;
    b.last = text;
    b.cue = "discern";
  }
  add(
    "graftSpring",
    "把活枝接入洞府灵脉",
    "半年养根 · 往后每次长关至多省九月，首春不叠加",
    () =>
      finish(
        "graftSpring",
        "一线春水循着梨根流回洞府。日后收功，能循原路早些归窍。",
      ),
    closed ? "已无长关可借春" : "",
    6,
  );
  add(
    "graftHome",
    "接回旧砧，留在故乡",
    "半年守花 · 护婴首合挡雷还锋，舍去往后借春",
    () =>
      finish(
        "graftHome",
        "你收刀时，枝头第一朵花正开。梨香落在元婴眉心，护住归乡的一线。",
      ),
    "",
    6,
  );
  add("back", "收刀，再想一想", "旧枝留在此处", () => {
    delete v.trip;
    b.last = "你把湿泥重新裹在根上。";
  });
}
