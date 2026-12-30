import { beforeChart } from "./before-atlas";
import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { view } from "../src/second-volume/rules";
import { highView } from "../src/high-realms/rules";
import { run } from "../docs/verification/high-1229/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { transfer } from "../src/economy/holdings";
import { active, change } from "../src/economy/peers/house";
import { beforeRetreat, lotusTime } from "../src/abode/seasons";
import { plantAge } from "../src/abode/garden";
import { greeting } from "../src/abode/visits";

const at: Record<string, State> = {};
function cmd(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", step, id: "court-" + step, action });
}
function act(base: State, ...actions: string[]) {
  let s = base;
  for (const action of actions) {
    const next = cmd(s, action);
    if (s === next || !validState(next))
      throw Error(
        action +
          " at " +
          (s.high ?? s.second)!.scene +
          (s === next ? " blocked" : " invalid"),
      );
    s = migrateSave(JSON.parse(JSON.stringify(next)));
  }
  return s;
}
function fund(stage: string) {
  const s = structuredClone(at[stage]!);
  transfer(s, 90000);
  return s;
}
function sow(stage: string) {
  const s = fund(stage);
  s.estate!.history!.lot.seed = "me";
  return act(s, "build-garden", "sowLotus");
}
const wait = (s: State, n: number) => act(s, ...Array(n).fill("work36"));
beforeAll(() => {
  journey("breath", 3571, "cold", (s) => {
    if (!s.second!.duel) at[s.second!.scene] ??= s;
    if (view(s).list.some((a) => a.id === "practice" && !a.blocked))
      at.practice ??= s;
  });
  run(
    "blade",
    56231,
    "friend",
    (s) => {
      if (!s.high!.duel) at[s.high!.scene] ??= s;
    },
    {
      ford: ["sail"],
      oldBlade: ["leaveSword"],
      separateTide: ["ownWay"],
      stele: ["readWithSu", "work4"],
    },
  );
  run("spring", 31897, "friend", (s) => {
    if (s.high!.scene === "lands" && s.high!.marks.includes("spring"))
      at.snowfield ??= s;
  });
});
it("旧档不编造泉契，辨旗不重掷，买、争、分时和下山取舍互斥", () => {
  const base = act(fund("peak"), "home");
  expect(migrateSave({ ...beforeChart(base), version: 184 }).second?.claim).toBeUndefined();
  let real: State | undefined, fake: State | undefined;
  for (let seed = 1; seed < 64 && (!real || !fake); seed++) {
    const s = act({ ...base, seed: seed * 630013 }, "inspect-breath");
    if (s.second!.claim!.genuine) real = s;
    else fake = s;
  }
  expect(real).toBeTruthy();
  expect(fake).toBeTruthy();
  expect(cmd(real!, "inspect-breath")).toBe(real);
  expect(cmd(fake!, "buySpring")).toBe(fake);
  expect(() => migrateSave({ ...beforeChart(real!), version: 184 })).toThrow();
  expect(act(fake!, "liftFlag").second!.home).toBe("breath");
  expect(act(real!, "skip").second!.home).toBe("plain");
  const bought = act(real!, "buySpring"),
    shared = act(real!, "shareSpring");
  expect(shared.stones - bought.stones).toBe(120);
  expect(cmd(bought, "shareSpring")).toBe(bought);
  expect(act(real!, "breath", "withdraw").second!.home).toBe("plain");
  const forged = structuredClone(fake!);
  forged.second!.claim!.deal = "shared";
  expect(validState(forged)).toBe(false);
  const start = fund("practice");
  start.second!.home = "breath";
  start.second!.flags.wind = true;
  const full = act(start, "practice");
  start.second!.claim = shared.second!.claim;
  const half = act(start, "practice");
  expect(half.month).toBeGreaterThan(full.month);
  expect(half.foundationJourney.cultivation).toBeGreaterThanOrEqual(200);
});
it("开花时停长，跨过花期不白得寿元。旧档已有药力保留，失守不重领", () => {
  const s = sow("assembly");
  expect(beforeRetreat(s, 1500)).toContain("止于六十年");
  const a = wait(s, 40);
  expect(plantAge(a)).toBe(60);
  expect(lotusTime(a)).toContain("护住莲根");
  expect(a.abode!.fruit).toBe(3);
  expect(act(a, "pickLotus").limit).toBe(a.limit);
  const lost = act(a, "guardLotus", "withdraw");
  expect(plantAge(lost)).toBe(0);
  expect(cmd(lost, "pickLotus")).toBe(lost);
  const old = structuredClone(a);
  old.estate!.history!.age = 1440;
  const kept = act(migrateSave({ ...beforeChart(old), version: 184 }), "work12");
  expect(plantAge(kept)).toBe(120);
  expect(act(kept, "pickLotus").limit - kept.limit).toBe(96);
});
it("过了骆清商的旧期限，纪闻霜仍可按自己的行迹分守，莲心只入本人账", () => {
  const s = wait(sow("snowfield"), 10);
  expect(s.month).toBeGreaterThan(3960);
  expect(active(s, "ji")).toBe(true);
  const a = act(s, "shareBlossom");
  expect(change(a, "ji") - change(s, "ji")).toBe(12000);
  expect(change(a, "sect")).toBe(change(s, "sect"));
  expect(cmd(a, "guardLotus")).toBe(a);
  expect(cmd(a, "shareBlossom")).toBe(a);
  const b = wait(a, 10);
  expect(plantAge(b)).toBe(120);
  expect(cmd(b, "cropBarter")).toBe(b);
});
it("砚舟守园要让出一年修行，封洞后不再同时守夜", () => {
  let s = act(sow("emerge"), "apprentice", "sponsor");
  const c = act(s, "steward");
  expect(c.high!.lives!.student!.due - s.high!.lives!.student!.due).toBe(12);
  expect(cmd(c, "steward")).toBe(c);
  for (let i = 0; i < 15 && s.high!.lives!.student!.stage !== "retreat"; i++)
    s = act(s, "work12");
  expect(s.high!.lives!.student!.stage).toBe("retreat");
  expect(cmd(s, "steward")).toBe(s);
  expect(greeting(s, "mat", () => false)).toContain("闭关");
  expect(beforeRetreat(s, 1200)).toContain("砚舟");
});
it("开门先辨影。败退只失一次阵石，旧迹接入残经，无第二次叫门", () => {
  const s = act(fund("keys"), "build-array");
  expect(cmd(s, "homeEcho")).toBe(s);
  const seen = act(s, "listenDoor");
  expect(seen.month).toBe(s.month);
  expect(seen.seed).toBe(s.seed);
  expect(cmd(seen, "listenDoor")).toBe(seen);
  expect(highView(act(seen, "home-stranger")).frame.title).toContain("影下墨迹");
  const lost = act(seen, "homeEcho", "withdraw");
  expect(cmd(lost, "homeEcho")).toBe(lost);
  expect(highView(lost).list.find((a) => a.id === "paths")?.hint).toContain(
    "残经",
  );
  const chase = act(lost, "home-stranger");
  const viaMap = act(lost, "paths", "visit-stranger");
  expect(chase.high!.trip).toEqual(viaMap.high!.trip);
  expect(chase.seed).toBe(viaMap.seed);
  expect(highView(chase).frame.title).toContain("山外");
  expect(viaMap.qiJourney.volume!.last).toContain("山外");
  const seal = act(viaMap, "follow");
  expect(highView(seal).frame.story).toContain("叩门那一刻");
  expect(highView(act(seal, "study")).frame.title).toContain("回看门影");
});
it("分泉给照霜门的五年间，不能换回行功或再次分租", () => {
  let s = act(
    fund("valley"),
    "work36",
    "work36",
    "focus",
    "focus",
    "focus",
    "focus",
    "vein",
  );
  while (s.high!.duel) s = act(s, "auto");
  s = act(s, "sellHarvest", "build-array");
  expect(s.abode!.mode).toBe("rest");
  expect(cmd(s, "spring-train")).toBe(s);
  expect(cmd(s, "spring-sell")).toBe(s);
  expect(
    act(s, "work36", "work12", "work4", "work1", "work1", "spring-train").abode!
      .mode,
  ).toBe("train");
});
it("移炉后能与照晚商定头火，同一炉不重用。各守一府不能远隔千里合淬", () => {
  let home: State | undefined;
  run("blade", 81305, "friend", (s) => {
    if (s.high!.scene === "forgeHome") home ??= structuredClone(s);
  });
  transfer(home!, 90000, 12);
  const prepared = act(home!, "refine-tideSeal2", "temper-tideSeal");
  const separate = act(prepared, "separate");
  expect(cmd(separate, "quench-mine")).toBe(separate);
  const stove = act(prepared, "moveForge");
  expect(stove.abode!.built).toContain("forge");
  expect(cmd(stove, "build-forge")).toBe(stove);
  expect(
    greeting(stove, "forge", (id) =>
      highView(stove).list.some((a) => a.id === id),
    ),
  ).toContain("听雪");
  const mine = act(stove, "quench-mine");
  const saber = act(stove, "quench-saber");
  expect(mine.high!.focus - saber.high!.focus).toBe(1);
  expect(change(saber, "qin") - change(mine, "qin")).toBe(10000);
  expect(mine.estate!.upper).toBe(stove.estate!.upper - 1);
  expect(cmd(mine, "quench-saber")).toBe(mine);
  expect(cmd(saber, "quench-mine")).toBe(saber);
});
it("炉下雷声和游历入口落在同一道题，不重抽、不多走一月", () => {
  const s = fund("assembly");
  const a = act(s, "home-forgeEcho", "listen");
  const b = act(s, "paths", "visit-forgeEcho", "listen");
  expect(a.month).toBe(b.month);
  expect(a.high!.trip).toEqual(b.high!.trip);
  expect(a.seed).toBe(b.seed);
});
