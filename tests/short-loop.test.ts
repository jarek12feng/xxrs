import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { expect, it } from "vitest";
import {
  dispatch,
  migrateSave,
  repairShortLoopSave,
  roadGoal,
  validState,
  type State,
} from "../src/core";
import { SAVE_VERSION } from "../src/save-version";
import {
  currentFatigue,
  freshShortLoops,
  SHORT_LOOP_FATIGUE_MAX,
  validShortLoops,
} from "../src/short-loop/state";
import { shortLoopQuote, runShortLoop } from "../src/short-loop/rules";
import { loopDefs } from "../src/short-loop/content";
import { shortLoopView } from "../src/short-loop/view";
const ids = loopDefs.map((d) => d.id);
let n = 0;
const send = (s: State, action: Parameters<typeof runShortLoop>[1]) =>
  dispatch(s, { id: `loop-${++n}`, type: "shortLoop", action });
/** A current save rewound to the v61 layout, which predates short-loop fatigue. */
function v61(s: State): State {
  const old = structuredClone(s) as unknown as {
    version: number;
    shortLoops: {
      completed: Record<string, number>;
      availableAt: Record<string, number>;
      work: State["shortLoops"]["work"];
      last: string;
      fatigue?: number;
      fatigueAt?: number;
    };
  };
  old.version = 61;
  delete old.shortLoops.fatigue;
  delete old.shortLoops.fatigueAt;
  return old as unknown as State;
}
function market() {
  const s = createGame("坊市短工", "wood", 42, "insightful", "male");
  Object.assign(s.adventure, {
    step: "done",
    clue: true,
    method: "medicine",
    ready: true,
    attempts: 1,
    rescueChoice: "supplies",
  });
  s.adventure.road.stage = "market";
  s.adventure.road.thanked = true;
  s.adventure.road.met = true;
  s.adventure.road.commission = true;
  return s;
}
it("接一桩、走完两步、领报酬，活计随即可以再接", () => {
  const start = market();
  const month = start.month;
  const took = send(start, "accept:ledger");
  expect(took.shortLoops.work).toEqual({ def: "ledger", step: 0, strain: 0 });
  expect(took.shortLoops.last).toContain("兴和堂");
  const first = send(took, "step:ledger:source");
  expect(first.shortLoops.work).toEqual({ def: "ledger", step: 1, strain: 0 });
  expect(first.month).toBe(month + 1);
  const done = send(first, "step:ledger:omit");
  expect(done.shortLoops.work).toBeNull();
  expect(done.shortLoops.completed.ledger).toBe(1);
  expect(done.stones).toBe(took.stones + 6);
  expect(done.study).toBe(took.study + 1);
  expect(done.shortLoops.last).toContain("药单誊清");
  expect(shortLoopQuote(done, "accept:ledger").error).toBe("");
  expect(validState(done)).toBe(true);
});
it("冒险那一步省掉一月，稳妥一路多花一月；省月要先垫灵石，心得至多补到四点", () => {
  const start = market();
  const took = send(start, "accept:ledger");
  const fast = send(took, "step:ledger:guess");
  expect(fast.month).toBe(took.month);
  expect(fast.stones).toBe(took.stones - 1);
  expect(fast.shortLoops.work?.strain).toBe(2);
  expect(fast.shortLoops.fatigue).toBe(2);
  const done = send(fast, "step:ledger:omit");
  expect(done.month).toBe(start.month + 1);
  expect(done.stones).toBe(took.stones + 5);
  expect(done.shortLoops.fatigue).toBe(1);
  const capped = market();
  capped.study = 4;
  let s = send(capped, "accept:ledger");
  s = send(s, "step:ledger:source");
  s = send(s, "step:ledger:omit");
  expect(s.study).toBe(4);
  expect(s.stones).toBe(capped.stones + 6);
});
it.each([0, 3, 4])("药单完成回执按实际心得增量生成（原有 %i）", (study) => {
  const start = market();
  start.study = study;
  const finish = () => {
    let s = start;
    for (const action of ["accept:ledger", "step:ledger:source", "step:ledger:omit"] as const)
      s = dispatch(s, { type: "shortLoop", action, id: `study-${study}-${action}` });
    return s;
  };
  const done = finish();
  const gain = Math.min(4, study + 1) - study;
  expect(done.study - start.study).toBe(gain);
  expect(done.shortLoops.last).toContain(gain ? `心得 +${gain}` : "心得已满");
  if (!gain) expect(done.shortLoops.last).not.toContain("心得 +1");
  expect(done.log[0]?.text).toBe(done.shortLoops.last);
  expect(done.stones - start.stones).toBe(6);
  expect(done.month - start.month).toBe(2);
  expect(done.seed).toBe(start.seed);
  expect(validState(done)).toBe(true);
  expect(migrateSave(done)).toEqual(done);
  expect(finish()).toEqual(done);
});

it("疲累会带进下一桩活计，闲置的月份每月自愈一点", () => {
  const start = market();
  let s = send(start, "accept:ledger");
  s = send(s, "step:ledger:guess");
  s = send(s, "leave");
  expect(s.shortLoops.work).toBeNull();
  expect(s.shortLoops.fatigue).toBe(2);
  expect(s.shortLoops.fatigueAt).toBe(s.month);
  expect(send(s, "accept:ledger").shortLoops.work?.strain).toBe(2);
  const rested = structuredClone(s);
  rested.month += 1;
  expect(currentFatigue(rested)).toBe(1);
  expect(send(rested, "accept:ledger").shortLoops.work?.strain).toBe(1);
  rested.month += 4;
  expect(currentFatigue(rested)).toBe(0);
});
it("暂放差事跨月后疲累与压力同步自愈，续做按恢复后的压力判定", () => {
  let s = send(market(), "accept:ledger");
  s = send(s, "step:ledger:guess");
  expect(s.shortLoops.work).toEqual({ def: "ledger", step: 1, strain: 2 });
  const rested = structuredClone(s);
  rested.month += 2;
  expect(currentFatigue(rested)).toBe(0);
  const view = shortLoopView(rested);
  expect(view.fatigue).toBe(0);
  expect(view.active?.strain).toBe(0);

  const continued = send(rested, "step:ledger:fill");
  expect(continued.shortLoops.completed.ledger).toBe(1);
  expect(continued.shortLoops.work).toBeNull();
  expect(continued.shortLoops.fatigue).toBe(3);
  expect(continued.shortLoops.fatigueAt).toBe(rested.month);
});
it("暂放后交还按当月恢复值留下疲累，不把旧压力带回", () => {
  let s = send(market(), "accept:ledger");
  s = send(s, "step:ledger:guess");
  const rested = structuredClone(s);
  rested.month += 2;
  const left = send(rested, "leave");
  expect(left.shortLoops.work).toBeNull();
  expect(left.shortLoops.fatigue).toBe(0);
  expect(left.shortLoops.fatigueAt).toBe(rested.month);
  expect(send(left, "accept:ledger").shortLoops.work?.strain).toBe(0);
});
it("疲累高时赶工会失手，失手后封顶，稳妥做工逐月卸压", () => {
  const s = market();
  s.shortLoops.fatigue = 3;
  s.shortLoops.fatigueAt = s.month;
  const took = send(s, "accept:ledger");
  expect(took.shortLoops.work?.strain).toBe(3);
  const failed = send(took, "step:ledger:guess");
  expect(failed.shortLoops.work).toBeNull();
  expect(failed.shortLoops.completed.ledger ?? 0).toBe(0);
  expect(failed.shortLoops.fatigue).toBe(SHORT_LOOP_FATIGUE_MAX);
  expect(failed.shortLoops.last).toContain("原签上的剂量是三钱");
  const rested = structuredClone(failed);
  rested.month += 2;
  expect(currentFatigue(rested)).toBe(2);
  const next = send(rested, "accept:ledger");
  expect(next.shortLoops.work?.strain).toBe(2);
  const calmed = send(next, "step:ledger:source");
  expect(calmed.shortLoops.fatigue).toBe(1);
  expect(calmed.shortLoops.fatigueAt).toBe(calmed.month);
});
it("灵石不足时省月选项不能开始，稳妥步骤仍可走", () => {
  const s = market();
  s.stones = 0;
  const took = send(s, "accept:ledger");
  const quote = shortLoopQuote(took, "step:ledger:guess");
  expect(quote.cost.stones).toBe(1);
  expect(quote.error).toContain("灵石 1");
  const blocked = send(took, "step:ledger:guess");
  expect(blocked).toBe(took);
  const safe = send(took, "step:ledger:source");
  expect(safe.shortLoops.work?.step).toBe(1);
  expect(safe.stones).toBe(0);
});
it("护车失手不发工钱且带伤，账房失手不添伤势", () => {
  const start = market();
  let s = send(start, "accept:cart");
  s = send(s, "step:cart:rush");
  s = send(s, "step:cart:squeeze");
  expect(s.shortLoops.work).toBeNull();
  expect(s.stones).toBe(start.stones - 2);
  expect(s.injury).toBe(start.injury + 1);
  expect(s.shortLoops.last).toContain("伤势+1");
  let desk = send(market(), "accept:ledger");
  desk = send(desk, "step:ledger:guess");
  desk = send(desk, "step:ledger:fill");
  expect(desk.injury).toBe(0);
});
it.each([
  ["spring", "青木缚形", 1, 0],
  ["blade", "追风连剑", 0, 1],
  ["breath", "归元气刃", 0, 1],
] as const)("装配 %s 后可当场稳车，并亲辨背风刻线", (main, name, herbs, strain) => {
  const start = market();
  start.herbs = 4;
  start.journey.known.push(main);
  const learned = send(start, "accept:cart");
  const action = `step:cart:${main}` as const;
  expect(send(learned, action)).toBe(learned);
  const equipped = dispatch(learned, { id: "cart-equip", type: "equip", technique: main });
  expect(shortLoopView(equipped).active?.options[0]).toMatchObject({
    label: expect.stringContaining(name),
    error: "",
  });
  if (herbs) {
    expect(shortLoopQuote({ ...equipped, herbs: 0 }, action).error).toContain("灵草 1");
  }
  const saved = send(equipped, action);
  expect(saved.shortLoops.work).toEqual({ def: "cart", step: 1, strain });
  expect(saved.herbs).toBe(equipped.herbs - herbs);
  expect(saved.month).toBe(equipped.month);
  expect(saved.seed).toBe(equipped.seed);
  const resumed = migrateSave(JSON.parse(JSON.stringify(saved)));
  expect(shortLoopView(resumed).active?.prompt).toContain("三道短线");
  const done = send(resumed, "step:cart:wait");
  expect(done.shortLoops.completed.cart).toBe(1);
  expect(done.injury).toBe(equipped.injury);
  expect(done.month).toBe(equipped.month + 1);
  expect(done.stones).toBe(equipped.stones + 10);
  expect(done.shortLoops.last).toContain("山口也有三道短线");
  expect(validState(done)).toBe(true);
});
it("压力到五就失手：不发报酬、不留活计，也不改已完成次数", () => {
  let s = send(market(), "accept:ledger");
  s = send(s, "step:ledger:guess");
  expect(s.shortLoops.work?.strain).toBe(2);
  const before = s.stones;
  s = send(s, "step:ledger:fill");
  expect(s.shortLoops.work).toBeNull();
  expect(s.shortLoops.completed.ledger ?? 0).toBe(0);
  expect(s.stones).toBe(before - 1);
  expect(s.shortLoops.last).toContain("两处不同的署名");
});
it("不在坊市、手头有活、选错步骤都会给出可见原因", () => {
  const away = createGame("行路", "wood", 42, "insightful", "male");
  expect(shortLoopQuote(away, "accept:ledger").error).toContain("坊市");
  const s = market();
  expect(shortLoopQuote(s, "step:ledger:source").error).toContain("没有接下");
  const took = send(s, "accept:ledger");
  expect(shortLoopQuote(took, "accept:sort").error).toContain("手头还有");
  expect(shortLoopQuote(took, "step:ledger:fill").error).toContain("做不了");
  const cooling = structuredClone(took);
  cooling.shortLoops.availableAt.ledger = cooling.month + 6;
  cooling.shortLoops.work = null;
  expect(shortLoopQuote(cooling, "accept:ledger").error).toContain("第");
});
it("护车是郁青委托期间的可选短差：未接委托只列不接，接下才派得出", () => {
  const before = market();
  before.adventure.road.commission = false;
  expect(shortLoopQuote(before, "accept:cart").error).toContain("委托");
  expect(
    shortLoopView(before).here.find((job) => job.id === "cart")?.locked,
  ).toContain("委托");
  expect(shortLoopQuote(market(), "accept:cart").error).toBe("");
});

it("备药按行囊和辨药本领提示；拿到图角后护车收起", () => {
  const s = market();
  expect(roadGoal({...s, herbs: 4})).toContain("伤药已齐");
  expect(roadGoal({...s, herbs: 1, sense: 2})).toContain("还缺 3 株");
  expect(roadGoal({...s, herbs: 0, sense: 6, study: 2})).toContain("替郁青辨药");
  expect(roadGoal(s)).not.toContain("才会把图角");
  s.adventure.road.map = true;
  expect(shortLoopView(s).here.map((job) => job.id)).toEqual([
    "ledger",
    "sort",
  ]);
});
it("交还活计不领工钱，也不占用手头", () => {
  const took = send(market(), "accept:cart");
  const left = send(took, "leave");
  expect(left.shortLoops.work).toBeNull();
  expect(left.stones).toBe(took.stones);
  expect(left.shortLoops.last).toContain("交还");
  expect(shortLoopQuote(left, "accept:cart").error).toBe("");
});
it("同一命令不重放，视图只读不改状态", () => {
  const s = send(market(), "accept:ledger");
  const again = dispatch(s, { id: `loop-${n}`, type: "shortLoop", action: "leave" });
  expect(again).toBe(s);
  const before = JSON.stringify(s);
  const view = shortLoopView(s);
  expect(view.active?.options).toHaveLength(2);
  expect(view.here.map((j) => j.id)).toEqual(ids);
  expect(JSON.stringify(s)).toBe(before);
});
it("v60 旧档迁到当前版本时补上空的短差记录，原有进度不变", () => {
  const old = { ...market(), version: 60 } as unknown as State;
  delete (old as unknown as Record<string, unknown>).shortLoops;
  const next = migrateSave(old);
  expect(next.version).toBe(SAVE_VERSION);
  expect(next.shortLoops).toEqual(freshShortLoops());
  expect(next.stones).toBe(old.stones);
  expect(validState(next)).toBe(true);
  expect(() =>
    migrateSave({ ...market(), shortLoops: { work: null } }),
  ).toThrow();
});
it("存档校验拒绝不认识、越界或缺失疲累字段的短差记录", () => {
  expect(validShortLoops(freshShortLoops(), loopDefs)).toBe(true);
  expect(validShortLoops({ ...freshShortLoops(), work: { def: "nope", step: 0, strain: 0 } }, loopDefs)).toBe(false);
  expect(validShortLoops({ ...freshShortLoops(), work: { def: "ledger", step: -1, strain: 0 } }, loopDefs)).toBe(false);
  expect(validShortLoops({ ...freshShortLoops(), completed: { ledger: -1 } }, loopDefs)).toBe(false);
  expect(validShortLoops({ ...freshShortLoops(), fatigue: -1 }, loopDefs)).toBe(false);
  expect(validShortLoops({ ...freshShortLoops(), fatigue: SHORT_LOOP_FATIGUE_MAX + 1 }, loopDefs)).toBe(false);
  expect(validShortLoops({ ...freshShortLoops(), fatigueAt: -1 }, loopDefs)).toBe(false);
  const missing = { ...freshShortLoops() } as Record<string, unknown>;
  delete missing.fatigue;
  expect(validShortLoops(missing, loopDefs)).toBe(false);
  expect(validShortLoops(missing, loopDefs, false)).toBe(false);
  delete missing.fatigueAt;
  expect(validShortLoops(missing, loopDefs, false)).toBe(true);
});
it("进行中的步骤必须落在差事步骤内，压力必须仍在失手线以下", () => {
  const at = (step: number, strain: number) => ({
    ...freshShortLoops(),
    work: { def: "ledger", step, strain },
  });
  expect(validShortLoops(at(1, 4), loopDefs)).toBe(true);
  expect(validShortLoops(at(2, 0), loopDefs)).toBe(false);
  expect(validShortLoops(at(99, 0), loopDefs)).toBe(false);
  expect(validShortLoops(at(1, 5), loopDefs)).toBe(false);
});
it("v60 已拿图角的旧档不补造护车凭据，目标仍指向补全航图", () => {
  const old = { ...market(), version: 60 } as unknown as State;
  old.adventure.road.map = true;
  delete (old as unknown as Record<string, unknown>).shortLoops;
  const next = migrateSave(old);
  expect(next.version).toBe(SAVE_VERSION);
  expect(next.shortLoops.completed.cart).toBeUndefined();
  expect(roadGoal(next)).toContain("航图补全");
  expect(roadGoal(next)).not.toContain("药车");
  expect(validState(next)).toBe(true);
});
it("旧档读取时不补造护车凭据，也不改原对象", () => {
  const s = market();
  s.adventure.road.map = true;
  expect(s.shortLoops.completed.cart).toBeUndefined();
  expect(roadGoal(s)).toContain("航图补全");
  expect(roadGoal(s)).not.toContain("药车");
  expect(repairShortLoopSave(s)).toBe(s);
  expect(s.shortLoops.completed.cart).toBeUndefined();
});
it("当前版本中无法继续的活计在读取时交还，不让整档无法加载", () => {
  for (const work of [
    { def: "ledger", step: 2, strain: 0 },
    { def: "ledger", step: 0, strain: 5 },
    { def: "removed", step: 0, strain: 0 },
  ]) {
    const s = market();
    s.shortLoops.work = work;
    expect(validState(s)).toBe(false);
    const next = migrateSave(s);
    expect(next.shortLoops.work).toBe(null);
    expect(next.shortLoops.last).toContain("已替你交还");
    expect(validState(next)).toBe(true);
    expect(s.shortLoops.work).toEqual(work);
  }
});
it("v61 旧档迁到当前版本时补上疲累字段，短差进度不变", () => {
  const s = market();
  s.shortLoops.completed.ledger = 2;
  s.shortLoops.availableAt.ledger = s.month + 3;
  const old = v61(s);
  const next = migrateSave(old);
  expect(next.version).toBe(SAVE_VERSION);
  expect(next.shortLoops.fatigue).toBe(0);
  expect(next.shortLoops.fatigueAt).toBe(next.month);
  expect(next.shortLoops.completed.ledger).toBe(2);
  expect(next.shortLoops.availableAt.ledger).toBe(s.month + 3);
  expect(validState(next)).toBe(true);
});
it("v61 里无法继续的活计在迁移时交还并补上疲累字段", () => {
  const old = v61(market());
  old.shortLoops.work = { def: "ledger", step: 2, strain: 0 };
  const next = migrateSave(old);
  expect(next.shortLoops.work).toBe(null);
  expect(next.shortLoops.last).toContain("已替你交还");
  expect(next.shortLoops.fatigue).toBe(0);
  expect(next.shortLoops.fatigueAt).toBe(next.month);
  expect(validState(next)).toBe(true);
});

function reachBend(main: "blade" | "spring" | "breath") {
  const s = market();
  s.herbs = 4;
  s.journey.known.push(main);
  const equipped = dispatch(s, {type:"equip",technique:main,id:"bend-equip"});
  return send(send(equipped, "accept:cart"), `step:cart:${main}`);
}

it.each([
  ["blade", "cut", "mastery", "剑意 +1", 0, 10, 1, 3],
  ["spring", "nurse", "herbs", "灵草 +2", 1, 10, 2, 0],
  ["breath", "listen", "study", "心得 +1", 0, 9, 1, 1],
] as const)("初次过窄弯，%s 的行法、代价与读档后的收获一致", (main, route, stat, benefit, months, stones, gain, fatigue) => {
  const s = migrateSave(JSON.parse(JSON.stringify(reachBend(main))));
  const action = `step:cart:${route}` as const;
  const choices = shortLoopView(s).active!.options;
  expect(choices.map(o=>o.id)).toEqual(["cart:"+route, "cart:wait","cart:squeeze"]);
  expect(choices[0]).toMatchObject({benefit,months,willFail:false});
  const cmd = {id:"cart-finish",type:"shortLoop",action} as const;
  const next = dispatch(s,cmd);
  expect(validState(next)).toBe(true);
  expect(next).toEqual(dispatch(s,cmd));
  expect(dispatch(next,cmd)).toBe(next);
  expect(next.month).toBe(s.month+months);
  expect(next[stat]).toBe(s[stat]+gain);
  expect(next.stones).toBe(s.stones+stones);
  expect(next.shortLoops.last).toContain(benefit);
  expect(next.shortLoops.fatigue).toBe(fatigue);
  expect(next.shortLoops.completed.cart).toBe(1);
  const again = send(send(next,"accept:cart"), `step:cart:${main}`);
  expect(send(again,action)).toBe(again);
  expect(shortLoopView(again).active?.options.map(o=>o.id)).toEqual(["cart:wait","cart:squeeze"]);
});

it("缠绳失手不领剑意，未学不能借招，听风不能预支工钱，已满不虚报",()=>{
  const s=reachBend("blade");
  s.shortLoops.work!.strain=s.shortLoops.fatigue=3;
  expect(shortLoopView(s).active!.options[0]!.willFail).toBe(true);
  expect(send(s,"step:cart:listen")).toBe(s);
  const lost=send(s,"step:cart:cut");
  expect(lost.injury).toBe(s.injury+1);
  expect(lost.mastery).toBe(s.mastery);
  expect(lost.stones).toBe(s.stones);
  expect(lost.shortLoops.completed.cart).toBeUndefined();
  const r=reachBend("breath");
  r.stones=0;
  expect(send(r,"step:cart:listen")).toBe(r);
  r.stones=1;r.study=4;
  expect(shortLoopView(r).active!.options[0]!.benefit).toBe("心得已满");
  expect(send(r,"step:cart:listen").study).toBe(4);
  const b=reachBend("blade");b.mastery=12;
  expect(shortLoopView(b).active!.options[0]!.benefit).toBe("剑意已满");
  expect(send(b,"step:cart:cut").mastery).toBe(12);
});

it.each([1,2,3] as const)("已有行路图时境界 %i 不再接坊市杂务，旧委托可以结清或退出", realm => {
  const s = market();
  const old = send(s,"accept:ledger");
  for (const state of [s,old]) {
    state.realm = realm;
    state.adventure.road.map = true;
    expect(shortLoopView(state).here).toEqual([]);
    for (const id of ids) expect(send(state,`accept:${id}`)).toBe(state);
  }
  expect(send(old,"leave").shortLoops.work).toBeNull();
  expect(send(send(old,"step:ledger:source"),"step:ledger:omit").shortLoops.completed.ledger).toBe(1);
  s.adventure.road.map = false;
  expect(shortLoopView(s).here.length).toBeGreaterThan(0);
});
