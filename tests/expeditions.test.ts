import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import { highView } from "../src/high-realms/rules";
import { tracePlan } from "../src/high-realms/chamber-trace";
import { solutions } from "../docs/verification/paths-1229/solve";
import { historyRows, mapRoutes, points } from "../src/wayfaring/chart";
import { isSkySite, secretAt } from "../src/nascent-journey/sky-road";
import { beforeChart } from "./before-atlas";
import { transfer } from "../src/economy/holdings";
const at: Record<string, State> = {};
beforeAll(() => {
  run("blade", 92741, "friend", (s) => {
    if (!s.high!.duel) at[s.high!.scene] ??= s;
  });
});
function one(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { step, id: "trail-" + step, action, type: "volume" });
}
function act(s: State, ...actions: string[]) {
  for (const action of actions) {
    const n = one(s, action);
    if (n === s || !validState(n))
      throw Error(
        [
          action,
          s.month,
          s.high?.trip?.place,
          highView(s).list.find((a) => a.id === action)?.blocked,
        ].join("/"),
      );
    s = migrateSave(JSON.parse(JSON.stringify(n)))!;
  }
  return s;
}
function solve(s: State) {
  const d = s.high!.drafts!.at(-1)!;
  return act(s, ...solutions(d)[0]!.map((i) => "set" + i), "verify");
}
function funded(s: State) {
  const r = structuredClone(s);
  transfer(r, 50000, 10);
  return r;
}
function quote(s: State, k: string) {
  return mapRoutes(s, highView(s).list).find((r) => r.id === k)!;
}
it("未勘路先知所求，取拓后每重初印免押，退回和读档都不能再抵一次", () => {
  expect(highView(at.gate!).list.find((a) => a.id === "paths")!.hint).toContain(
    "界骨",
  );
  const start = act(at.gate!, "paths");
  expect(quote(start, "skyWall").a.hint).toContain("裂界卸震");
  expect(quote(start, "heavenScale").a.hint).toContain("归窍剑图");
  const direct = act(start, "visit-heavenScale");
  const choice = (s: State, id: string) =>
    highView(s).list.find((a) => a.id === id);
  expect(choice(direct, "study")!.hint).toContain("上品");
  const rubbed = act(direct, "sideRoom", "artPass");
  expect(choice(rubbed, "study")!.hint).toContain("免押");
  const ready = act(rubbed, "study");
  const answer = solutions(ready.high!.drafts![0]!)[0]!;
  const wrong = highView(ready).list.find(
    (a) => a.id.startsWith("set") && a.id !== "set" + answer[0],
  )!;
  const before = act(ready, wrong.id, "set0");
  expect(choice(before, "verify")!.blocked).toBeFalsy();
  expect(choice(before, "fund")).toBeUndefined();
  const failed = act(before, "verify");
  expect(failed.month).toBe(before.month + 1);
  // 验印会过一个月，同道各自的收支不属于玩家的押石。
  const { peers: _prior, ...prior } = before.estate!;
  const { peers: _later, ...later } = failed.estate!;
  expect(later).toEqual(prior);
  expect(failed.stones).toBe(before.stones);
  expect(failed.injury).toBe(before.injury);
  expect(failed.qiJourney.volume!.last).toContain("拓纹");
  const again = act(failed, "back", "paths");
  expect(quote(again, "heavenScale").notes.join("")).toContain(
    "余下2印初次免押",
  );
  const repeat = act(again, "visit-heavenScale", "reviewSeal");
  expect(choice(repeat, "verify")!.hint).toContain("上品");
  const passed = solve(ready);
  expect(passed.high!.marks).toContain("unsealed-balance");
  expect(choice(passed, "study")!.hint).toContain("免押");
  expect(choice(passed, "study")!.text).toContain("步罡");
});
it("金丹循潮取拓，缺押石也能当月试排，山河图不再多算半年代押", () => {
  const broke = structuredClone(at.forgeRace!);
  transfer(broke, -broke.stones);
  const start = act(broke, "paths");
  expect(quote(start, "undercurrent").notes.join("")).toContain("改押神念");
  const direct = act(start, "visit-undercurrent");
  const room = act(direct, "sideRoom");
  const plan = tracePlan(room)!;
  const sequence = ["回潮", "二潮", "初潮", "二潮"]
    .map((x) => plan.objects.indexOf(x))
    .join("");
  const taken = act(room, "rubbing-undercurrent-" + sequence);
  expect(taken.month).toEqual(direct.month);
  const back = act(taken, "back", "paths");
  const route = quote(back, "undercurrent");
  const next = solve(act(back, "visit-undercurrent", "study"));
  expect(next.month).toBe(back.month + route.months + 1);
  expect(route.notes.join("")).toContain("第 " + next.month + " 月到潮口");
  expect(route.notes.join("")).not.toContain("改押神念");
});
it("图上看路不走路，传闻、勘明和亲至分开，氏族约定与勘路不重掷", () => {
  const s = act(at.gate!, "paths"),
    copy = structuredClone(s);
  expect(quote(s, "heavenScale").label).toBe("传闻");
  expect(s).toEqual(copy);
  const a = act(s, "scout-heavenScale");
  expect(a.month).toBe(s.month);
  expect(a.seed).toBe(s.seed);
  expect(a.qiJourney.volume!.trail!.heavenScale).toBeUndefined();
  expect(quote(a, "heavenScale").months).toBe(6);
  expect(one(a, "scout-heavenScale")).toBe(a);
  const n = act(a, "visit-heavenScale");
  expect(n.month - a.month).toBe(6);
  expect(n.qiJourney.volume!.trail!.heavenScale).toBe(n.month);
  expect(n).toEqual(act(a, "visit-heavenScale"));
});
it("古渡潮窗按实际赶路、代押和落印计算，与抵达时一致", () => {
  const s = act(at.forgeRace!, "work4", "paths");
  const q = quote(s, "undercurrent");
  let n = act(s, "visit-undercurrent", "study");
  n = act(n, ...solutions(n.high!.drafts![0]!)[0]!.map((i) => "set" + i));
  if (highView(n).list.find((a) => a.id === "verify")!.blocked)
    n = act(n, "fund");
  n = act(n, "verify");
  const wait = highView(n).list.find((a) => a.id === "awaitTide")!.months;
  expect(q.notes.join("")).toContain(
    "第 " + n.month + " 月到潮口，候潮 " + wait + " 月",
  );
  expect(act(n, "awaitTide").month).toBe(n.month + wait);
});
it("药谷或洞府的传闻可花钱、守候或循迹直往，灵石不足不能买图", () => {
  const s = act(funded(at.assembly!), "paths");
  const k = "inkstone";
  const buy = act(s, "scout-" + k);
  expect(s.stones - buy.stones).toBe(200);
  expect(buy.month).toBe(s.month);
  const poor = structuredClone(s);
  poor.stones = 0;
  expect(one(poor, "scout-" + k)).toBe(poor);
  expect(act(poor, "watch-" + k).month).toBe(s.month + 1);
  expect(quote(buy, k).months).toBe(quote(s, k).months - 1);
  expect(act(s, "visit-" + k).high!.trip!.place).toBe(k);
});
it("旁室过期只失拓片。旧迹、练过的招、付过的代价不会随退场重置", () => {
  const s = act(
    at.gate!,
    "paths",
    "scout-heavenScale",
    "back",
    "work36",
    "paths",
    "visit-heavenScale",
    "sideRoom",
  );
  expect(one(s, "artPass")).toBe(s);
  const n = act(s, "readAsh", "study");
  expect(n.high!.drafts![0]!.hint).toBe(false);
  expect(n.high!.routes!.heavenScale!.path).toBe("late");
  expect(act(n, "back", "paths", "visit-heavenScale").high!.drafts).toEqual(
    n.high!.drafts,
  );
});
it("两界河与天衡分取有约，回访仍须守诺，败则不能重领", () => {
  for (const place of ["twinRiver", "heavenScale"]) {
    const start = place === "twinRiver" ? at.seals! : at.gate!;
    let s = act(
      funded(start),
      "paths",
      "visit-" + place,
      "sideRoom",
      "allyPass",
      "back",
      "paths",
      "visit-" + place,
    );
    for (let i = 0; i < (place === "twinRiver" ? 2 : 3); i++) {
      s = act(s, "study");
      expect(s.high!.drafts![0]!.hint).toBe(true);
      s = solve(s);
    }
    expect(one(s, "soloGuard")).toBe(s);
    const lost = act(s, "joinGuard", "withdraw", "paths");
    expect(quote(lost, place)).toBeUndefined();
    expect(historyRows(lost).find((r) => r.id === place)?.label).toBe(
      "传承已失",
    );
  }
});
it("六处天外旧路记住已过地点和阵心手序，已走过的路不再逐段耗月", () => {
  const start = act(at.gate!, "paths");
  for (const { id } of mapRoutes(start, highView(start).list)) {
    if (!isSkySite(id)) continue;
    const travel = act(start, "visit-" + id),
      seq = secretAt(id).path.map((i) => "sign" + i);
    let n = act(travel, seq[0]!, "back", "paths");
    const months = quote(n, id).months,
      before = n.month;
    n = act(n, "visit-" + id);
    expect(n.high!.trip!.step).toBe(1);
    expect(n.month - before).toBe(months);
    const draft = act(n, ...seq.slice(1), "study");
    const a = highView(draft).list.find((a) => a.id.startsWith("set"))!.id;
    const resume = act(draft, a, "back", "paths", "visit-" + id);
    expect(resume.high!.trip!.step).toBe(seq.length);
    expect(resume.high!.drafts![0]!.moves).toHaveLength(1);
    expect(resume.qiJourney.volume!.trail![id]).toBe(travel.month);
  }
});
it("同名雪线不覆盖筑基雪冢，旧地观察、答案左右和回访一致", () => {
  const s = act(at.gate!, "paths", "visit-snow", "inspect", "measure");
  const a = act(s, "back", "paths", "visit-snow");
  expect(a.high!.trip).toEqual(s.high!.trip);
  expect(a.qiJourney.volume!.trail?.shadowPeak).toBe(s.month);
  expect(a.qiJourney.volume!.trail?.snow).toBe(
    at.gate!.qiJourney.volume!.trail?.snow,
  );
  const n = act(a, "try" + a.high!.trip!.side, "study");
  expect(n.high!.drafts![0]!.key).toBe("snow");
});
it("旧档不补足迹，拒绝未来勘查日期、非法旁室和越界脚印", () => {
  const old = beforeChart(at.gate!);
  const s = migrateSave({ ...old, version: 187 })!;
  expect(s.high!.routes).toBeUndefined();
  expect(s.qiJourney.volume!.trail).toEqual(old.qiJourney.volume!.trail);
  const n = act(s, "paths", "visit-starSea", "sign2");
  const r = n.high!.routes!.starSea!;
  r.since = n.month + 1;
  expect(validState(n)).toBe(false);
  r.since = n.month;
  r.step = 4;
  expect(validState(n)).toBe(false);
  r.step = 1;
  n.high!.trip!.detour = true;
  expect(validState(n)).toBe(false);
  expect(() => migrateSave({ ...n, version: 187 })).toThrow();
});
it("御器须有可用的法宝，取拓后离场不能再次开旁室", () => {
  const s = act(at.gate!, "paths", "visit-starSea", "sideRoom");
  const bare = structuredClone(s);
  bare.treasures.artifacts = [];
  expect(highView(bare).list.some((a) => a.id === "relicPass")).toBe(false);
  const n = act(s, "relicPass", "back", "paths", "visit-starSea");
  expect(n.high!.routes!.starSea!.path).toBe("relic");
  expect(n.high!.trip!.step).toBe(1);
  expect(one(n, "sideRoom")).toBe(n);
});
it("初御剑不漏段厉或药乡，四十五处足迹在桌面图上各有落点", () => {
  const s = structuredClone(at.gate!);
  delete s.high;
  delete s.second;
  s.qiJourney.volume!.scene = "flight";
  const buttons = ["pei", "cart", "study", "duan", "home"].map((id) => ({
    id,
    text: id,
  }));
  const rows = mapRoutes(s, buttons);
  expect(rows.map((r) => r.id)).toEqual(buttons.map((b) => b.id));
  expect(rows.find((r) => r.id === "home")?.point).not.toEqual(points.home);
  const all = Object.values(points);
  expect(all).toHaveLength(45);
  for (const [i, [x, y]] of all.entries())
    for (const [u, v] of all.slice(i + 1))
      expect(
        Math.hypot((x - u) * 4.5, ((y - v) * 4.5 * 9) / 16),
      ).toBeGreaterThan(30);
});
