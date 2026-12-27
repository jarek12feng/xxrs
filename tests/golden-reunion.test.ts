import {actionReceipt} from "../src/action-feedback";
import {gifts} from "../src/golden-reunion/gifts";
import {tideBanks} from "../src/tide-survey/reading";
import {tideQuote} from "../src/tide-survey";
import {resume} from "../src/retreat-rift/rules";
import {tell} from "../src/retreat-rift/encounter";
import { materialStock } from "../src/economy/realm";
import { beforeCrossing, withoutChronicle } from './legacy-world';
import { beforeAll, describe, expect, it } from "vitest";
import {
  dispatch,
  validState,
  migrateSave,
  createGame,
  type State,
} from "../src/core";
import { goldenLateCheckpoint } from "../tools/golden-completion-checkpoint";
import { goldenStoryQuote, runGoldenStory } from "../src/golden-story/rules";
import {
  reunionQuote,
  reunionSupport,
  type ReunionAction,
} from "../src/golden-reunion";
import { freshReunion } from "../src/golden-reunion/state";
import { messageSources } from "../src/correspondence/sources";
import { SAVE_VERSION } from "../src/save-version";
import { revisitView } from "../src/world-revisits/projection";
let base: State;
let serial=0;
beforeAll(() => {
  base = goldenLateCheckpoint();
  expect(base.goldenStory.companionGoldenAt).not.toBeNull();
}, 30000);
function act(
  s: State,
  action: ReunionAction,
  id = `reunion:${++serial}:${JSON.stringify(action)}`,
) {
  const command = {
    type: "goldenStory" as const,
    action: { kind: "reunion" as const, action },
    id,
  };
  const next = dispatch(s, command);
  expect(
    next,
    JSON.stringify(action) + ":" + goldenStoryQuote(s, command.action).error,
  ).not.toBe(s);
  expect(dispatch(s, command)).toEqual(next);
  expect(dispatch(next, command)).toBe(next);
  expect(validState(next)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(next)))).toEqual(next);
  return next;
}
describe("金丹重逢与同行", () => {
  it("实测批注只减相应问法核验，不跳过亲习或叠加折扣", () => {
    let s = act(act(act(base, { kind: "invite" }), { kind: "meet" }), {
      kind: "plan",
      approach: "ward",
    });
    s = act(act(s, { kind: "anchor" }), { kind: "cross" });
    s.goldenStory.teachings = [];
    s.goldenStory.teachingSources = [];
    s.goldenStory.teachingPracticeResults = [];
    s.goldenStory.rubbings = [];
    expect(
      goldenStoryQuote(s, { kind: "ask", topic: "ground", source: "public" })
        .months,
    ).toBe(0);
    expect(
      goldenStoryQuote(s, { kind: "ask", topic: "spirit", source: "public" })
        .months,
    ).toBe(1);
    const next = dispatch(s, {
      type: "goldenStory",
      action: { kind: "ask", topic: "ground", source: "public" },
      id: "reunion-teaching",
    });
    expect(next.goldenStory.practice?.topic).toBe("ground");
    expect(next.goldenStory.teachings).toEqual([]);
    expect(validState(next)).toBe(true);
  });

  it("可靠来信只解锁相约；读信不赴约，回信不传送", () => {
    const no = structuredClone(base);
    no.goldenStory.companionGoldenAt = null;
    no.goldenStory.companionConfirmedAt = null;
    no.goldenStory.companionLetters = no.goldenStory.companionLetters.filter(
      (v) => v !== 4,
    );
    expect(reunionQuote(no, { kind: "invite" }).error).toBeTruthy();
    expect(messageSources(no).some((l) => l.id === "reunion:invitation")).toBe(
      false,
    );
    const letter = base.correspondence.letters.find(
      (l) => l.id === "reunion:invitation",
    );
    expect(letter).toBeTruthy();
    let s = dispatch(base, {
      type: "correspondence",
      action: { kind: "read", letter: letter!.id },
      id: "read-reunion",
    });
    expect(s.goldenStory.reunion.stage).toBe("none");
    s = dispatch(s, {
      type: "correspondence",
      action: { kind: "accept", letter: letter!.id },
      id: "accept-reunion",
    });
    expect(s.goldenStory.reunion.stage).toBe("invited");
    expect(s.month).toBe(base.month);
    expect(s.outerSea.location).toBe(base.outerSea.location);
    expect(validState(s)).toBe(true);
    s.outerSea.location = "home";
    expect(reunionQuote(s, { kind: "meet" }).error).toContain("海路");
  });
  it.each(["ward", "survey", "edge"] as const)(
    "%s 可恢复误判、保存续做、仅领一次、不同来信",
    (approach) => {
      let s = act(base, { kind: "invite" });
      s = act(s, { kind: "meet" });
      const relation = structuredClone(s.social);
      s = act(s, { kind: "plan", approach });
      const month = s.month;
      s = act(s, { kind: "cross" });
      expect(s.goldenStory.reunion.stage).toBe("planned");
      expect(s.goldenStory.reunion.mistakes).toBe(1);
      expect(s.injury).toBe(base.injury);
      const q = reunionQuote(s, { kind: "anchor" });
      s = act(s, { kind: "anchor" });
      s = act(s, { kind: "cross" });
      expect(s.month - month).toBe(q.months + 2);
      expect(revisitView(s, "ferry")?.change).toContain("还等你们议定");
      const sharing = approach === "survey" ? "private" : "public";
      const stock = materialStock(s,2);
      const stones = s.stones,
        herbs = s.herbs;
      s = act(s, { kind: "share", sharing });
      const posted = revisitView(s, "ferry")?.change;
      expect(posted).toContain(sharing === "public" ? "公开的安全落点" : "勘界堂的险点");
      expect(s.stones).toBe(stones + (sharing === "private" ? 800 : 0));
      expect(s.herbs).toBe(herbs);
      expect(materialStock(s,2)).toBe(stock + (sharing === "public" ? 4 : 0));
      expect(
        dispatch(s, {
          type: "goldenStory",
          action: { kind: "reunion", action: { kind: "share", sharing } },
          id: "again",
        }),
      ).toBe(s);
      s = act(s, { kind: "depart" });
      expect(revisitView(s, "ferry")?.change).toBe(posted);
      expect(s.social).toEqual(relation);
      expect(
        s.correspondence.letters.find((l) => l.id === "reunion:followup")?.body,
      ).toContain(sharing === "public" ? "新图拓入玉简" : "整图且不急着刻");
    },
  );
  it("无特定宝物仍可行，已掌握的法门或出战宝物节约布锚时间", () => {
    let s = act(act(act(base, { kind: "invite" }), { kind: "meet" }), {
      kind: "plan",
      approach: "survey",
    });
    const ordinary = structuredClone(s);
    ordinary.spirit.manual = "none";
    ordinary.treasures.artifacts = [];
    expect(reunionSupport(ordinary, "survey")).toBe("");
    expect(reunionQuote(ordinary, { kind: "anchor" }).months).toBe(2);
    expect(reunionSupport(s, "survey")).toBeTruthy();
    expect(reunionQuote(s, { kind: "anchor" }).months).toBe(1);
    const snapshot = structuredClone(s);
    reunionQuote(s, { kind: "anchor" });
    expect(s).toEqual(snapshot);
  });
  it("合署的公图让外桩先有阵印，普通布锚少一月；独自抄录与封存沿用原价", () => {
    const sealed = structuredClone(base);
    expect(sealed.foundationJourney.heroine.map).not.toBe("none");
    sealed.treasures.artifacts = sealed.treasures.artifacts.filter(id => id !== "tideBlade");
    const published = structuredClone(sealed);
    const delivery = published.proofChronicle!.entries.find(e => e.fact === "sealCharts");
    expect(delivery).toBeDefined();
    delivery!.fact = "shareCharts";
    const compare = (s: State) => act(act(act(s, { kind: "invite" }), { kind: "meet" }), { kind: "plan", approach: "edge" });
    const first = compare(published);
    const other = compare(sealed);
    expect(reunionQuote(first, { kind: "anchor" }).months).toBe(1);
    expect(reunionQuote(other, { kind: "anchor" }).months).toBe(2);
    expect(reunionQuote(first, { kind: "useAbility" }).error).toContain("尚无");
    const next = act(first, { kind: "anchor" });
    expect(next.month - first.month).toBe(1);
    expect(next.goldenStory.reunion.last).toContain("苏婉宁自阵外");
    expect(next.herbs).toBe(first.herbs);
    expect(act(next, { kind: "cross" }).goldenStory.reunion.stage).toBe("resolved");
    const solo = structuredClone(first);
    solo.foundationJourney.heroine.map = "none";
    expect(reunionQuote(solo, { kind: "anchor" }).months).toBe(2);
  });
  it("中断不推进测读，寿尽/事件/交锋拒绝，满库存不吞成果", () => {
    let s = act(act(act(base, { kind: "invite" }), { kind: "meet" }), {
      kind: "plan",
      approach: "ward",
    });
    const interrupted = runGoldenStory(
      s,
      { kind: "reunion", action: { kind: "anchor" } },
      "interrupted",
      (n) => ({ ...n, status: "dead" }),
    );
    expect(interrupted.goldenStory.reunion).toEqual(s.goldenStory.reunion);
    expect(
      goldenStoryQuote(
        { ...s, status: "dead" },
        { kind: "reunion", action: { kind: "anchor" } },
      ).error,
    ).toBeTruthy();
    expect(
      goldenStoryQuote(
        { ...s, age: s.limit - 1 },
        { kind: "reunion", action: { kind: "anchor" } },
      ).error,
    ).toBeTruthy();
    s = act(act(s, { kind: "anchor" }), { kind: "cross" });
    s.materials = {...s.materials!, golden:1e9};
    expect(
      reunionQuote(s, { kind: "share", sharing: "public" }).error,
    ).toContain("腾出四株的位置");
    expect(reunionQuote({ ...s, stones: 1e9 }, { kind: "share", sharing: "private" }).error).toContain("腾出八枚中品灵石的位置");
    expect(
      dispatch(s, {
        type: "goldenStory",
        action: {
          kind: "reunion",
          action: { kind: "share", sharing: "public" },
        },
        id: "full",
      }),
    ).toBe(s);
  });
  it("v48保守迁移、跨阶段字段和未来版本保护", () => {
    const old: any = structuredClone(withoutChronicle(base));
    old.version = 48;
    delete old.goldenStory.reunion;
    const snapshot = structuredClone(old);
    const upgraded = migrateSave(old);
    expect(upgraded.version).toBe(SAVE_VERSION);
    expect(upgraded.goldenStory.reunion).toEqual(freshReunion());
    expect(old).toEqual(snapshot);
    expect(upgraded.correspondence).toEqual(snapshot.correspondence);
    const broken = structuredClone(base);
    broken.goldenStory.reunion.stage = "departed";
    expect(validState(broken)).toBe(false);
    expect(() => migrateSave({ ...base, version: SAVE_VERSION + 1 })).toThrow();
    expect(validState(createGame("初行", "wood", 1))).toBe(true);
  });
});

function surveyDone() {
  let s = act(act(base, {kind:"invite"}), {kind:"meet"});
  s = act(s, {kind:"plan", approach:"ward"});
  return act(act(s, {kind:"anchor"}), {kind:"cross"});
}

it.each(["seal","lamp"] as const)("互赠 %s 只付一次，离堤后归潮结与两人术法均可兑现", gift => {
  const shared = act(surveyDone(), {kind:"share",sharing:"private"});
  const paid = act(shared,{kind:"give",gift});
  expect(actionReceipt(shared,paid,{type:"goldenStory",action:{kind:"reunion",action:{kind:"give",gift}}}))
    .toMatchObject({sceneLocal:true,title:"侧堤赠礼 · "+gifts[gift].name});
  expect(paid.month).toBe(shared.month);
  expect(paid.stones).toBe(shared.stones - gifts[gift].price);
  expect(reunionQuote(paid,{kind:"give",gift:gift==="seal"?"lamp":"seal"}).error).toBeTruthy();
  expect(() => migrateSave({...beforeCrossing(paid),version:141})).toThrow();
  const leave = act(paid,{kind:"depart"});
  expect(leave.goldenStory.reunion.returnKnot).toBe(true);
  expect(leave.correspondence.letters.find(l=>l.id==="reunion:followup")?.body).toContain(gifts[gift].name);
  const s = {...leave,seed:gift==="lamp"?1:23};
  const step = (from:State, move:"guard"|"strike"|"discern"|"pearlReflect",index:number) => {
    const cmd = {type:"rift",action:{step:move,index},id:"gift-combat-"+index} as const;
    const next = dispatch(from,cmd);
    expect(next).not.toBe(from);
    expect(dispatch(migrateSave(structuredClone(from)),cmd)).toEqual(next);
    expect(validState(next)).toBe(true);
    return next;
  };
  const before = step(s,gift==="lamp"?"discern":"guard",0);
  if(gift==="lamp")expect(tell(resume(before)!.run)).toBe("guard");
  else expect(resume(before)!.run.sealReady).toBe(true);
  const next = step(before,gift==="lamp"?"strike":"pearlReflect",1);
  const r = resume(next)!.run;
  expect(r.line).toContain(gifts[gift].name);
  expect(r).toMatchObject({usedLink:true,sealReady:false,returnKnot:true,parried:true});
  const banks = tideBanks(leave.month);
  const bank = banks.find(b=>b.calm===(gift==="lamp"))!.bank;
  const quote = tideQuote(leave,"deep",bank);
  const bare = tideQuote(act(shared,{kind:"depart"}),"deep",bank);
  expect(quote.effectiveSense-bare.effectiveSense).toBe(4);
  expect(quote.reading.text).toContain(gifts[gift].name);
});

it("酬谢超限不吞奖励，赠礼可跳过，已作别的旧档不补发",()=>{
  const done=surveyDone();
  const full={...done,materials:{...done.materials!,golden:1e9-3}};
  expect(reunionQuote(full,{kind:"share",sharing:"public"}).error).toContain("上限");
  const shared=act(done,{kind:"share",sharing:"public"});
  expect(reunionQuote({...shared,stones:0},{kind:"give",gift:"seal"}).error).toBeTruthy();
  const left=act(shared,{kind:"depart"});
  expect(left.goldenStory.reunion.given).toBeUndefined();
  const turn=dispatch(left,{type:"rift",action:{step:"guard",index:0},id:"knot"});
  expect(resume(turn)!.run.line).toContain("归潮结");
  expect(resume(turn)!.run.returnKnot).toBe(false);
  const old = beforeCrossing(left);
  delete old.goldenStory.reunion.returnKnot;
  expect(migrateSave({...old,version:141}).goldenStory.reunion.returnKnot).toBeUndefined();
});

it.each(["lamp","seal"] as const)("再勘时携带 %s，寄草只敷手，当面确认测图后方可抵阵资", gift => {
  const shared = act(surveyDone(), {kind:"share",sharing:"private"});
  const leave = act(act(shared,{kind:"give",gift}), {kind:"depart"});
  const tick = (s:State, months:number) => {
    for (let i=0;i<months;i++) s=dispatch(s,{type:"advance",activity:"work",months:1,id:"gift-trip-"+s.month});
    return s;
  };
  const start = tick(leave, 2);
  expect(start.friendJourney.carried).toBe(gift);
  const old = beforeCrossing(start);
  expect(()=>migrateSave({...old,version:142})).toThrow();
  delete old.friendJourney.carried;
  expect(migrateSave({...old,version:142}).friendJourney.carried).toBeUndefined();
  for (const assist of [true,false]) {
    const packed = assist ? dispatch(start,{type:"correspondence",action:{kind:"supplyFriend"},id:"wrap"}) : start;
    expect(packed.stones).toBe(start.stones);
    expect(packed.herbs).toBe(start.herbs - (assist ? 2 : 0));
    const back = tick(packed,12);
    const letters = back.correspondence.letters.map(l=>l.body).join("");
    expect(letters).toContain(gift==="lamp" ? "终于让我拓全" : "能避开风口的暗槽");
    expect(letters).toContain(assist ? "虎口已经不疼" : "握尺的手还有些酸");
    expect(tideQuote(back,"deep","right").cost.stones).toBe(600);
    const met = dispatch(back,{type:"correspondence",action:{kind:"visitFriend"},id:"chart"});
    expect(met.friendJourney.visitedAt).toBe(back.month);
    expect(tideQuote(migrateSave(met),"deep","right").cost.stones).toBe(300);
    expect(tideQuote(met,"careful").cost.stones).toBe(6);
  }
});
