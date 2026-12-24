import { ceremonyInProgress } from "./presence";
import type { State } from "../world";
import { reunionAvailable } from "../golden-reunion";
import { LETTER_LIMIT } from "../correspondence/state";
export type JourneyPhase =
  "preparing" | "traveling" | "returned" | "resting" | "complete";
export interface JourneyFact {
  id: JourneyPhase;
  occurredAt: number;
  learnedAt: number | null;
  confirmedAt: number | null;
}
export interface FriendJourney {
  startedAt: number | null;
  suppliedAt: number | null;
  // Snapshot when the trip is announced. Never reinterpret an older letter after migration.
  carried?: "lamp" | "seal";
  visitedAt: number | null;
  facts: JourneyFact[];
}
export const freshFriendJourney = (): FriendJourney => ({
  startedAt: null,
  suppliedAt: null,
  visitedAt: null,
  facts: [],
});
const phases: JourneyPhase[] = [
  "preparing",
  "traveling",
  "returned",
  "resting",
  "complete",
];
const offsets = [0, 3, 9, 12, 18];
const titles = [
  "苏婉宁准备再勘潮路",
  "古渡捎来的出行消息",
  "侧堤归来的消息",
  "苏婉宁寄来近况",
  "苏婉宁已休整妥当",
];
function body(s: State, i: number): string {
  const supplied = s.friendJourney.suppliedAt !== null;
  if (s.friendJourney.carried) {
    const lamp = s.friendJourney.carried === "lamp";
    const gift = lamp ? "照虚灯" : "镇渊印";
    if (i === 0) return `我带着你赠的${gift}再探浅滩，第${s.friendJourney.startedAt! + 3}月动身。若方便，捎两株灵草给我敷手。上回握尺太久，虎口磨红了。`;
    if (i === 3) return (lamp
      ? "我把照虚灯沉到桩下，第二道水影果然是假的。底下那半道阵纹，终于让我拓全了！"
      : "你给的镇渊印压住了横流。我站在石桩上等到潮落，又量出一条能避开风口的暗槽。") +
      (supplied ? "灵草捣碎敷上，虎口已经不疼了。" : "握尺的手还有些酸，明日再誊图。");
    if (i === 4) return lamp ? "你看，灯下拓的两张阵纹，合起来正是一朵莲。我给你留了原拓。" : "潮口的深浅都记下了，连同镇渊印下量出的那道暗槽。我先回去静修啦。";
  }
  if (phases[i] === "resting" && s.friendJourney.visitedAt !== null)
    return supplied
      ? "石台上我指给你看的那一格，你还记得吗？今早将它覆在旧图上，恰好补全了阵纹。你捎来的两株灵草，正够我调过一息。"
      : "石台上那两页纸晒干了。有人催着要拓本。石桩外头那道阵纹还缺半笔，我没给。胳膊好些了，今日已能自己卷图。";
  return [
    `侧堤外的浅滩下似乎还藏着一条灵脉。我打算再入潮隙一探，定在第${s.friendJourney.startedAt! + 3}月动身。你安心料理自己的事；若手头宽裕，动身前替我备一枚护潮符、两株灵草。`,
    "古渡的掌尺人看见苏婉宁并指划出两道尺线，踏着退潮往侧堤外去了。",
    "有人在古渡看见一位带测潮绳的女修返航，说像是苏婉宁。是否平安，还须等她本人报信。",
    supplied
      ? "我回来啦！那道横流竟能撕开护体丹光。幸好你捎来的行装替我争到一息，阵纹最后一笔也拓下来了。这几日留在古渡整理路图，歇一歇再走。"
      : "我已回到古渡。潮隙中一道罡风撕开了丹光，臂上也擦破了，便从石桩后折回。已经拓下的阵纹我留了一份，空着那几处，我等下次落潮。这几日我在侧堤晒图，你不必赶来。",
    supplied
      ? "休整完了。我将浅滩下的阵纹摹进了玉简。你的灵草帮了忙，多谢。以后若再走这条潮路，我们再对一对旧记号。"
      : "手臂已经养好，破损的测记也理过了。石桩那头还空着半笔，等我亲自下去看过再补。接下来先静修一阵。",
  ][i]!;
}
/** Runs on command-owned drafts. One authored trip; no wall clock, random draws or rewards. */
export function settleFriendJourney(before: State, after: State): void {
  if (
    before.life !== after.life ||
    after.month <= before.month ||
    before.status !== "alive"
  )
    return;
  const j = after.friendJourney;
  if (j.startedAt === null) {
    if (
      before.goldenStory.reunion.stage !== "departed" ||
      ceremonyInProgress(before) ||
      !reunionAvailable({ ...before, month: before.month + 1 })
    )
      return;
    // New saves begin prospectively, never backdate a migrated character's history.
    j.startedAt = before.month + 1;
    const gift = before.goldenStory.reunion.given;
    if (before.version >= 143 && gift) j.carried = gift;
  }
  for (let i = 0; i < phases.length; i++) {
    const occurredAt = j.startedAt + offsets[i]!;
    if (occurredAt > after.month) break;
    // Beyond reliable lifespan: leave whereabouts unknown, never fabricate death or recovery.
    if (!reunionAvailable({ ...before, month: occurredAt })) break;
    if (!j.facts.some((f) => f.id === phases[i]))
      j.facts.push({
        id: phases[i]!,
        occurredAt,
        learnedAt: null,
        confirmedAt: null,
      });
  }
  if (after.status !== "alive") return;
  for (const f of j.facts) {
    if (
      f.learnedAt !== null ||
      f.occurredAt + 1 > after.month ||
      after.correspondence.letters.length >= LETTER_LIMIT
    )
      continue;
    const i = phases.indexOf(f.id);
    const id = `friend:su:${f.id}`;
    if (after.correspondence.letters.some((l) => l.id === id)) continue;
    f.learnedAt = Math.max(f.occurredAt + 1, before.month);
    after.correspondence.letters.push({
      id,
      kind: i === 1 || i === 2 ? "rumor" : "news",
      sender: i === 1 || i === 2 ? "药路驿使" : "苏婉宁",
      title: titles[i]!,
      body: body(after, i),
      received: f.learnedAt,
      read: false,
      followed: false,
      response: "none",
      destination: "relationship",
      reliability: i === 1 || i === 2 ? "hearsay" : "personal",
      expires: null,
    });
  }
}
export const supplyStones = (s: State) => s.friendJourney.carried ? 0 : 600;
export function supplyQuote(s: State): string {
  const j = s.friendJourney;
  if (
    j.startedAt === null ||
    !j.facts.some((f) => f.id === "preparing" && f.learnedAt !== null)
  )
    return "尚未收到勘潮来信";
  if (j.suppliedAt !== null) return "灵草已经捎去";
  if (s.month >= j.startedAt + 3) return "她已经动身，行装不再追加";
  if (s.herbs < 2) return "需灵草2";
  if (s.stones < supplyStones(s)) return "备一枚护潮符需灵石 6 中品";
  return "";
}
export function friendConfirmQuote(s: State, id: string): string {
  const f = s.friendJourney.facts.find((f) => `friend:su:${f.id}` === id);
  if (!f || f.learnedAt === null) return "尚未收到消息";
  if (f.confirmedAt !== null) return "已核验这段经历";
  if (["traveling", "returned"].includes(f.id))
    return "这是转述，须等本人回信或返渡后当面核验";
  return "";
}
export function confirmFriend(s: State, id: string): void {
  const target = s.friendJourney.facts.find((f) => `friend:su:${f.id}` === id)!;
  // A firsthand return letter confirms the earlier departure and return rumors too.
  for (const f of s.friendJourney.facts)
    if (
      f.learnedAt !== null &&
      f.occurredAt <= target.occurredAt &&
      f.confirmedAt === null
    )
      f.confirmedAt = s.month;
}
export function knownFriendJourney(s: State): string {
  const f = s.friendJourney.facts.filter((f) => f.learnedAt !== null).at(-1);
  if (!f) return "";
  return `${titles[phases.indexOf(f.id)]} · 发生于第${f.occurredAt}月，得知于第${f.learnedAt}月 · ${f.confirmedAt === null ? "尚未核验" : `第${f.confirmedAt}月核验`}`;
}
export function validFriendJourney(s: State, legacy = false): boolean {
  const j = s.friendJourney;
  if (!j || !Array.isArray(j.facts) || j.facts.length > 5) return false;
  const date = (v: unknown): v is number =>
    Number.isSafeInteger(v) && Number(v) >= 0 && Number(v) <= s.month;
  if (Object.hasOwn(j, "carried") && (s.version < 143 || j.startedAt === null ||
      (j.carried !== "lamp" && j.carried !== "seal") || j.carried !== s.goldenStory?.reunion?.given)) return false;
  if (j.startedAt === null)
    return j.suppliedAt === null && (legacy || j.visitedAt === null) && j.facts.length === 0;
  if (
    !date(j.startedAt) ||
    s.goldenStory?.reunion?.stage !== "departed" ||
    j.startedAt <= s.goldenStory.reunion.departedAt! ||
    j.facts.length === 0
  )
    return false;
  if (
    j.suppliedAt !== null &&
    (!date(j.suppliedAt) ||
      j.suppliedAt < j.startedAt + 1 ||
      j.suppliedAt >= j.startedAt + 3)
  )
    return false;
  if (!legacy && j.visitedAt !== null && (!date(j.visitedAt) || j.visitedAt < j.startedAt+9 || j.visitedAt >= j.startedAt+18)) return false;
  return j.facts.every(
    (f, i) =>
      f &&
      f.id === phases[i] &&
      date(f.occurredAt) &&
      f.occurredAt === j.startedAt! + offsets[i]! &&
      (f.learnedAt === null
        ? f.confirmedAt === null
        : date(f.learnedAt) &&
          (f.learnedAt >= f.occurredAt + 1 || (!legacy && f.learnedAt === f.occurredAt && j.visitedAt === f.learnedAt && f.confirmedAt === f.learnedAt)) &&
          (f.confirmedAt === null ||
            (date(f.confirmedAt) && f.confirmedAt >= f.learnedAt))),
  );
}
