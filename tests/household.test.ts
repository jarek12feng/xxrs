import { beforeInsights } from "./before-atlas";
import { remains } from "../src/household/after";
import { lives } from "../src/timeline/cultivators";
import { solutions } from "../docs/verification/paths-1229/solve";
import { welcome, luRetires, headName } from "../src/household/head";
import { view } from "../src/second-volume/rules";
import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { counter } from "../docs/verification/counter";
import { highView } from "../src/high-realms/rules";
import { run } from "../docs/verification/high-1229/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { transfer } from "../src/economy/holdings";
import { play } from "../docs/verification/first-volume-1228/play";
import { offers } from "../src/first-volume/rules";
import { identity } from "../src/recognition/rules";
import { hasAct, homestead, oldSchool } from "../src/household/record";
import { wenEnd } from "../src/household/lifetime";
import { active } from "../src/economy/peers/house";
import { bySpot } from "../src/abode/visits";
import { plotNote } from "../src/household/grove";
import { attunement } from "../src/equipment/attunement";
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
  transfer(s, 90000, 12);
  return s;
}
const wait = (s: State, n: number) => act(s, ...Array(n).fill("work36"));
beforeAll(() => {
  play("breath", 64229, "cold", (s) => {
    if (offers(s).some((a) => a.id === "refineCash")) at.cash ??= s;
  });
  journey("breath", 64229, "cold", (s) => {
    if (!s.second!.duel) at[s.second!.scene] ??= s;
  });
  run(
    "blade",
    56231,
    "friend",
    (s) => {
      if (!s.high!.duel) at[s.high!.scene] ??= s;
    },
    {},
    (_, p) =>
      p.list.some((a) => a.id === "pledgeSea") ? "pledgeSea" : undefined,
  );
  run("spring", 31897, "friend", (s) => {
    if (!s.high!.duel) at["herb" + s.high!.scene] ??= s;
  });
});
it("自备炉资保留贡献，筑基直接入内门，试错能补救，真传另授", () => {
  const c = structuredClone(at.cash!);
  transfer(c, 100);
  c.herbs += 2;
  const x = act(c, "refineCash"),
    y = act(c, "refine");
  expect(y.stones - x.stones).toBe(8);
  expect(x.journey.contribution - y.journey.contribution).toBe(4);
  const f = at.ferry!;
  expect(identity(f)).toBe("内门弟子");
  expect(f.journey.rank).toBe(0);
  const retry = act(f, "school-rush", "school-guard");
  expect(hasAct(retry, "repaired")).toBe(true);
  expect(cmd(retry, "school-guard")).toBe(retry);
  const earned = act(
    retry,
    "school-practice",
    "school-practice",
    "school-vocation",
  );
  const learned = act(earned, "school-teach");
  expect(earned.journey.contribution - learned.journey.contribution).toBe(6);
  expect(identity(learned)).toBe(identity(f));
  const seed = act(learned, "school-retell", "school-root");
  expect(cmd(seed, "school-root")).toBe(seed);
  expect(hasAct(seed, "gift")).toBe(true);
});
it("开坊、留传承前后改修均可存读；旧档沿用原设施", () => {
  const s = structuredClone(at.ferry!);
  transfer(s, 500);
  const offer = act(
    s,
    "school-guard",
    "school-practice",
    "school-practice",
    "school-vocation",
    "school-teach",
    "openShop",
  );
  const a = act(offer, "keepShop"),
    b = act(offer, "main-spring", "keepShop");
  expect(b.abode!.built).toEqual(["stars"]);
  expect(act(a, "main-spring", "main-breath").abode!.built).toEqual(["stars"]);
  const old = structuredClone(a);
  delete old.qiJourney.volume!.house;
  const migrated = migrateSave({ ...beforeInsights(old), version: 188 });
  expect(oldSchool(act(migrated, "main-spring"))).toBe("breath");
  expect(() => migrateSave({ ...a, version: 188 })).toThrow();
  homestead(b)!.shop = "spring";
  expect(validState(b)).toBe(false);
});
it("掌印与另赴一方任职不能同时答应", () => {
  const s = at.emerge!,
    m = act(s, "acceptSeal");
  expect(cmd(m, "duty-free")).toBe(m);
  expect(cmd(m, "duty-elder")).toBe(m);
  const free = act(s, "duty-free");
  expect(cmd(free, "acceptSeal")).toBe(free);
});
it("雷前叩关仍可护莲，退守留根", () => {
  const s = fund("petition");
  s.estate!.history!.lot.seed = "me";
  const r = wait(act(s, "build-garden", "sowLotus"), 20);
  const fight = act(r, "guardLotus");
  expect(fight.high!.duel).toBeTruthy();
  expect(act(fight, "withdraw").high!.duel).toBeFalsy();
});
it("紫参引泉、分株及赠药互斥，温蘅只延寿一次", () => {
  const s = act(
    fund("herbassembly"),
    "build-garden",
    "plant-root",
    "nurse-dew",
  );
  expect(bySpot("root-Wen")).toBe("garden");
  const r = wait(s, 2);
  expect(plotNote(r)).toContain("搭在腕上");
  const gift = act(r, "root-Wen");
  expect(wenEnd(gift) - wenEnd(r)).toBe(96);
  expect(cmd(gift, "gather-root")).toBe(gift);
  const kept = act(r, "seedAgain", "plant-root", "nurse-dew");
  const next = wait(kept, 2);
  expect(cmd(next, "seedAgain")).toBe(next);
  expect(homestead(act(next, "gather-market"))!.bed).toBeUndefined();
  const invalid = structuredClone(s);
  homestead(invalid)!.bed!.age = 181;
  expect(validState(invalid)).toBe(false);
  expect(active({ ...gift, month: wenEnd(r) }, "wen")).toBe(true);
  expect(active({ ...gift, month: wenEnd(gift) }, "wen")).toBe(false);
});
it("剑心草留锋与售药二择一，首合抢攻反映在共用战斗规则", () => {
  const s = fund("assembly");
  s.estate!.history!.lot.seed = "me";
  const r = wait(
    act(
      s,
      "build-pool",
      "build-garden",
      "spring-crop",
      "sowLotus",
      "plant-sedge",
    ),
    20,
  );
  const sword = act(r, "omen-open", "omen-save");
  expect(sword.high!.focus - r.high!.focus).toBe(1);
  expect(cmd(sword, "omen-break")).toBe(sword);
  const bonus = (id: string) => {
    const f = act(r, id, "guardLotus"),
      names: string[] = [];
    attunement(f, "strike", "strike", "", (_, __, name) => names.push(name));
    return names;
  };
  expect(bonus("gather-market")).not.toContain("剑心草淬锋");
  expect(bonus("gather-sedge")).toContain("剑心草淬锋");
});
function solve(s: State) {
  s = act(s, "study");
  const d = s.high!.drafts!.at(-1)!;
  s = act(s, ...solutions(d)[0]!.map((i) => "set" + i));
  if (highView(s).list.find((a) => a.id === "verify")?.blocked)
    s = act(s, "fund");
  return act(s, "verify");
}
function win(s: State, id: string) {
  while (
    highView(s).list.some((a) => a.id === "focus" && !a.blocked) &&
    s.high!.focus < 4
  )
    s = act(s, "focus");
  s = act(s, id);
  while (s.high!.duel) s = act(s, counter(highView(s).list));
  return s;
}
it("天衡取图、霜殿得卷后可栽凝神花和玄霜果", () => {
  const g = fund("gate");
  let t = act(g, "paths", "visit-heavenScale");
  for (let i = 0; i < 3; i++) t = solve(t);
  t = win(t, "joinGuard");
  const bed = act(t, "build-garden", "plant-star");
  const ready = wait(bed, 4);
  const star = act(ready, "omen-open", "omen-save", "gather-star");
  expect(star.high!.focus - ready.high!.focus).toBe(1);
  expect(hasAct(star, "spirit")).toBe(true);
  expect(cmd(star, "plant-star")).toBe(star);
  const f = solve(act(fund("assembly"), "paths", "visit-palace"));
  const page = act(win(f, "frost"), "keepPage");
  const fruit = act(page, "build-garden", "plant-frost", "nurse-dew");
  const cold = wait(fruit, 2);
  const saved = act(cold, "omen-open", "omen-save", "gather-frost");
  expect(saved.herbs - cold.herbs).toBe(3);
  expect(hasAct(saved, "frostWard")).toBe(true);
});
it("掌门与旧卷只问一次，凝婴残图能实地辨路，交印后由后人相迎", () => {
  const s = at.peak!;
  expect(view(s).frame.story).toContain("陆怀真");
  const a = act(s, "askHead");
  expect(a.month).toEqual(s.month);
  expect(cmd(a, "askHead")).toBe(a);
  const r = at.return!,
    lamp = act(r, "home");
  expect(welcome(lamp)).toContain("道友");
  const z = act(lamp, "showScroll");
  expect(cmd(z, "showScroll")).toBe(z);
  expect(headName({ ...s, month: luRetires })).toBe("继任掌门");
  const sea = fund("forgeRace");
  sea.qiJourney.volume!.house = structuredClone(homestead(z)!);
  const route = act(sea, "paths");
  expect(
    highView(route).list.find((t) => t.id === "scout-undercurrent")?.text,
  ).toContain("掌门");
  expect(act(route, "scout-undercurrent").stones).toBe(route.stones);
});
it("筑基答卷只能留一份，v189 不倒填师问，不接收未来选择", () => {
  const a = act(at.ferry!, "school-guard");
  const old = migrateSave({ ...beforeInsights(a), version: 189 })!;
  expect(hasAct(old, "vowGuard")).toBe(false);
  const n = act(old, "school-guardVow");
  expect(cmd(n, "school-seekVow")).toBe(n);
  expect(() => migrateSave({ ...n, version: 189 })).toThrow();
});
it("季衡伤前试剑、伤后走阶、身后读信，谈话途中读回不能跳走或多领", () => {
  const s = structuredClone(at.ash!);
  s.journey.branch = "jian";
  const meeting = act(s, "visitTutor");
  expect(highView(meeting).list.map((a) => a.id)).toEqual([
    "returnForm",
    "keepForm",
  ]);
  expect(cmd(meeting, "work36")).toBe(meeting);
  const n = act(meeting, "returnForm");
  expect(n.journey.contribution).toBe(s.journey.contribution + 2);
  expect(cmd(n, "keepForm")).toBe(n);
  expect(cmd(n, "visitTutor")).toBe(n);
  expect(highView(n).frame.background).toBe("snow-gates");
  const out = act(n, "farewellTutor", "trace");
  expect(out.high!.scene).toBe("sea");
  expect(remains(n)[0]!.title).toContain("雪阶");
  const frame = (month: number) => highView({ ...meeting, month }).frame;
  expect(frame(900).story).toContain("剑尖");
  expect(frame(1100).story).toContain("丹田已裂");
  expect(frame(lives.ji.end).actor).toBe("");
  expect(frame(lives.ji.end).story).toContain("纸背");
});
it("药庐无人时不让温蘅现身，存档兼容旧针囊", () => {
  const s = structuredClone(at.ash!);
  s.journey.branch = "dan";
  const m = act(s, "visitTutor");
  expect(highView({ ...m, month: wenEnd(m) }).frame.actor).toBe("");
  expect(highView({ ...m, month: wenEnd(m) }).frame.story).toContain("针谱");
  expect(remains(act(m, "returnForm"))[0]!.title).toContain("针囊");
});
it("元婴分念归宗不占月，不改职，散修与本门礼数不同", () => {
  const s = at.tea!,
    guest = act(s, "returnHall");
  expect(guest.month).toBe(s.month);
  expect(guest.qiJourney.volume!.last).toContain("前辈");
  const local = structuredClone(s);
  local.journey.branch = "dan";
  expect(act(local, "returnHall").qiJourney.volume!.last).toContain("老祖");
  const peak = act(guest, "openPeak");
  expect(peak.herbs - s.herbs).toBe(4);
  expect(cmd(peak, "keepPath")).toBe(peak);
  expect(peak.estate!.history!.duty).toBe(s.estate!.history!.duty);
  expect(remains(peak).some((r) => r.body.includes("散修"))).toBe(true);
  expect(act(peak, "farewellHall", "open").high!.scene).toBe("north");
});
it("听错参脉只损两年药力，补足可采，成功后分株不再得异象", () => {
  const r = wait(
    act(fund("herbassembly"), "build-garden", "plant-root", "nurse-dew"),
    2,
  );
  const s = act(r, "omen-open");
  expect(plotNote(s)).toContain("脉搏");
  expect(cmd(s, "seedAgain")).toBe(s);
  const closed = act(s, "omen-close");
  expect(cmd(closed, "omen-open")).toBe(closed);
  const bad = act(s, "omen-break");
  expect(homestead(bad)!.bed!.age).toBe(156);
  expect(cmd(bad, "gather-market")).toBe(bad);
  const ready = act(bad, "work12");
  expect(cmd(ready, "omen-open")).toBe(ready);
  expect(homestead(act(ready, "gather-market"))!.bed).toBeUndefined();
  const good = act(s, "omen-save");
  expect(good.herbs).toBe(s.herbs + 6);
  expect(cmd(good, "omen-save")).toBe(good);
  const retry = wait(act(good, "seedAgain", "plant-root", "nurse-dew"), 2);
  expect(cmd(retry, "omen-open")).toBe(retry);
  expect(() => migrateSave({ ...s, version: 189 })).toThrow();
});
it("同砚舟合画阵图，夜茶与阵图互斥；传府印后只能留下一道嘱托", () => {
  const s = act(fund("emerge"), "build-garden", "apprentice");
  const n = act(s, "house-chart");
  expect(n.high!.focus - s.high!.focus).toBe(1);
  expect(cmd(n, "house-tea")).toBe(n);
  const w = act(fund("gate"), "build-garden", "will-school", "house-dew");
  expect(cmd(w, "house-lamp")).toBe(w);
  expect(remains(w).at(-1)!.body).toContain("取药留根");
  const forged = structuredClone(w);
  homestead(forged)!.acts.push("lampGift");
  expect(validState(forged)).toBe(false);
});

it("三人合署阵图，阵资实交，砚舟闭关不会同时来赴茶", () => {
  run("spring", 31897, "late", (s) => {
    if (!s.high!.duel && s.high!.scene === "emerge") at.together ??= s;
  });
  const s = act(fund("together"), "build-garden", "apprentice", "house-chart");
  const c = s.high!.lives!.student!;
  const next = act(s, "house-copy");
  expect(next.high!.lives!.student!.cash - c.cash).toBe(600);
  expect(s.stones - next.stones).toBe(600);
  expect(cmd(next, "house-copy")).toBe(next);
  expect(remains(next).some((r) => r.body.includes("三个名字"))).toBe(true);
  const away = structuredClone(s);
  away.high!.lives!.student!.stage = "retreat";
  expect(highView(away).list.some((a) => a.id === "house-copy")).toBe(false);
});
