import { tideBanks } from "../src/tide-survey/reading";
import { beforeCrossing, withoutChronicle } from './legacy-world';
import { beforeAll, expect, it } from "vitest";
import { goldenLateCheckpoint } from "../tools/golden-completion-checkpoint";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import {
  tideQuote,
  tideSchedule,
  runTideSurvey,
  freshTideSurvey,
} from "../src/tide-survey";
import { actionSound } from "../src/action-sound";
import { actionReceipt } from "../src/action-feedback";
import { messageThreads } from "../src/correspondence/view";
let base: State;
beforeAll(() => {
  base = goldenLateCheckpoint();
}, 30000);
function ready() {
  const s = structuredClone(base);
  const at = Math.ceil(s.month / 120) * 120;
  s.age += at - s.month;
  s.month = at;
  s.stones = Math.max(s.stones, 12);
  s.herbs = Math.max(s.herbs, 4);
  s.injury = 0;
  expect(validState(s)).toBe(true);
  return s;
}
it("丹光辨潮按当月落叶判读，顺逆两岸的门槛、取材与阵资均可复验", () => {
  const s = ready();
  s.stones = Math.max(600, s.stones);
  s.sense = 18;
  s.treasures.artifacts = [];
  s.treasures.equipped = [];
  s.spirit.trauma = 0;
  const normal = tideQuote(s, "deep");
  expect(normal.success).toBe(false);
  const banks = tideBanks(s.month);
  expect(banks.filter(b => b.calm)).toHaveLength(1);
  expect(tideBanks(s.month + 2)[0]!.calm).not.toBe(banks[0]!.calm);
  for (const { bank, calm, name } of banks) {
    const cmd = { type: "tideSurvey", action: "deep", bank, id: "bank-" + bank } as const;
    expect(tideQuote(s, "careful", bank).error).toBeTruthy();
    expect(dispatch(s, { ...cmd, action: "careful" })).toBe(s);
    expect(tideQuote(s, "deep", bank)).toMatchObject({ success: calm, cost: { stones: 600, herbs: 2 }, months: normal.months });
    const n = dispatch(s, cmd);
    expect(n.month).toBe(s.month + normal.months);
    expect(n.stones).toBe(s.stones - 600);
    expect(n.tideSurvey.outcome).toBe(calm ? "deep" : "retreated");
    expect(n.injury).toBe(calm ? 0 : 1);
    expect(n.outerSea.last).toContain(name);
    expect(n.growth.medicines.spirit).toBe(s.growth.medicines.spirit + Number(calm));
    const strong = {...s, sense:36};
    const paid = dispatch(strong, cmd);
    expect(paid.materials!.golden).toBe((s.materials?.golden ?? 0) + (calm ? 6 : 30));
    const poor = {...s, stones:599};
    expect(dispatch(poor, cmd)).toBe(poor);
    expect(tideQuote(poor,"careful").error).toBe("");
    expect(dispatch(migrateSave(s), cmd)).toEqual(n);
    expect(dispatch(n, { ...cmd, id: "again" })).toBe(n);
    expect(validState(n)).toBe(true);
  }
});

it("周期边界和回程余量：开窗可进，未开/临界/已耗用拒绝", () => {
  const s = ready();
  expect(tideQuote(s, "careful").error).toBe("");
  expect(tideSchedule(s.month + 12).edition).toBe(
    tideSchedule(s.month).edition + 1,
  );
  const early = { ...s, month: s.month - 1 };
  expect(tideQuote(early, "careful").error).toContain("还需等1个月");
  const shallowOnly = { ...s, month: s.month + 8 };
  expect(tideQuote(shallowOnly, "careful").error).toBe("");
  expect(tideQuote(shallowOnly, "deep").error).toContain("赶不及涨潮前返渡");
  const late = { ...s, month: s.month + 9 };
  expect(tideQuote(late, "careful").error).toContain("赶不及涨潮前返渡");
  const wrong = structuredClone(s);
  wrong.outerSea.location = "home";
  expect(tideQuote(wrong, "careful").error).toContain("古渡");
});
it.each(["careful", "deep"] as const)(
  "%s公开命令真耗月、一次结算，旧府宝物不重发，往来与读档留存",
  (action) => {
    const s = ready(),
      q = tideQuote(s, action);
    const cmd = { type: "tideSurvey" as const, action, id: "tide-visit" };
    const n = dispatch(s, cmd);
    expect(n).not.toBe(s);
    expect(validState(n)).toBe(true);
    expect(n.month).toBe(s.month + q.months);
    expect(n.stones).toBe(s.stones - 6);
    expect(n.herbs).toBe(s.herbs - 2 + q.reward.herbs);
    expect(n.treasures).toEqual(s.treasures);
    expect(n.outerSea.cleared).toBe(2);
    expect(n.outerSea.seal).toBe(s.outerSea.seal);
    expect(dispatch(s, cmd)).toEqual(n);
    expect(dispatch(n, cmd)).toBe(n);
    expect(dispatch(n, { ...cmd, id: "repeat" })).toBe(n);
    expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
    expect(
      n.correspondence.letters.some(
        (l) => l.id === `tide:${q.edition}:result` && !l.read,
      ),
    ).toBe(true);
    expect(
      messageThreads(n.correspondence.letters).filter(
        (t) => t.id === `tide:${q.edition}`,
      ),
    ).toHaveLength(1);
  },
);
it("神识不足明确败退，耗材与轻伤可预估；中断不发奖励且消耗本期机会", () => {
  const s = ready();
  s.sense = 12;
  s.treasures.artifacts = [];
  s.treasures.equipped = [];
  expect(validState(s)).toBe(true);
  const q = tideQuote(s, "deep");
  expect(q.success).toBe(false);
  const n = dispatch(s, {
    type: "tideSurvey",
    action: "deep",
    id: "low-sense",
  });
  expect(n.injury).toBe(s.injury + 1);
  expect(n.herbs).toBe(s.herbs);
  expect(n.tideSurvey.outcome).toBe("retreated");
  expect(validState(n)).toBe(true);
  const death = runTideSurvey(s, "careful", "interrupted", (x) => ({
    ...x,
    month: x.month + 1,
    age: x.age + 1,
    status: "dead",
  }));
  expect(death.month).toBe(s.month + 1);
  expect(death.tideSurvey.outcome).toBe("interrupted");
  expect(death.herbs).toBe(s.herbs - 2);
  expect(death.stones).toBe(s.stones - 6);
});
it("v49迁移不补经历和奖励，未来版本及损坏记录拒绝", () => {
  const s = ready(),
    old = JSON.parse(JSON.stringify(withoutChronicle(s)));
  old.version = 49;
  delete old.tideSurvey;
  const n = migrateSave(old);
  expect(n.tideSurvey).toEqual(freshTideSurvey());
  expect(n.outerSea).toEqual(s.outerSea);
  expect(n.stones).toBe(s.stones);
  expect(() => migrateSave({ ...s, version: s.version + 1 })).toThrow();
  expect(
    validState({
      ...s,
      tideSurvey: { edition: 99999, finished: s.month, outcome: "deep" },
    }),
  ).toBe(false);
});

it("识海创伤影响深入辨纹，下次潮期开放后可再探但不补发旧奖励", () => {
  const s = ready();
  s.sense = 24;
  s.treasures.artifacts = [];
  s.treasures.equipped = [];
  s.spirit.trauma = 0;
  expect(tideQuote(s, "deep").success).toBe(true);
  s.spirit.trauma = 1;
  expect(tideQuote(s, "deep").success).toBe(false);
  const n = dispatch(s, {
    type: "tideSurvey",
    action: "careful",
    id: "first-cycle",
  });
  const next = structuredClone(n);
  next.month = s.month + 120;
  next.age += next.month - n.month;
  expect(validState(next)).toBe(true);
  expect(tideQuote(next, "careful").error).toBe("");
  const done = dispatch(next, {
    type: "tideSurvey",
    action: "careful",
    id: "next-cycle",
  });
  const intent = { type: "tideSurvey", action: "careful" } as const;
  expect(actionSound(next, done, intent)).toBe("discovery");
  expect(actionReceipt(next, done, intent)?.title).toContain("浅廊采药");
  expect(done.herbs).toBe(next.herbs - 2);
  expect(done.materials!.golden).toBe((next.materials?.golden ?? 0) + 4);
  expect(done.tideSurvey.edition).toBe(n.tideSurvey.edition + 1);
  expect(
    done.correspondence.letters.filter((l) => /^tide:.*:result$/.test(l.id)),
  ).toHaveLength(2);
});

it("探潮首月遇到待答旧约，扣行装并保留中断记录，回应后须等下期", () => {
  // Valid compatibility state with an outstanding chapter appointment.
  const s = ready();
  s.story.stage = "waiting";
  s.journey.settled = false;
  expect(validState(s)).toBe(true);
  const n = dispatch(s, { type: "tideSurvey", action: "deep", id: "appointment-at-sea" });
  expect(n.pending?.kind).toBe("departure");
  expect(n.tideSurvey).toEqual({ edition: tideSchedule(s.month).edition, finished: s.month + 1, outcome: "interrupted" });
  expect([n.stones, n.herbs, n.workshop.iron]).toEqual([s.stones - 6, s.herbs - 2, s.workshop.iron]);
  expect(n.log.some(l => l.month === n.month && l.text.includes("沿石道探潮"))).toBe(true);
  expect(n.outerSea.last).toContain("1个月");
  const loaded = migrateSave(n);
  const done = dispatch(loaded, { type: "choose", instanceId: loaded.pending!.id, option: "stay", id: "answer-at-sea" });
  expect(done.pending).toBeNull();
  expect(actionReceipt(loaded, done, { type: "choose", instanceId: loaded.pending!.id, option: "stay" })?.person?.relation).toContain("渡口辞行 · 陆迟独行");
  expect(tideQuote(done, "deep").error).toContain("这一趟探潮已中止");
  expect(dispatch(done, { type: "tideSurvey", action: "careful", id: "no-reentry" })).toBe(done);
});

it("金丹补录和探潮均按境界取材，溢出时不扣物资、不花月份",()=>{
  const s=ready();
  s.journey.branch="dan";
  s.journey.duties=3;
  s.journey.mentor=false;
  const cmd={type:"mentor",answer:"care",id:"mentor-plant"} as const;
  const n=dispatch(s,cmd);
  expect(n.herbs).toBe(s.herbs);
  expect(n.materials!.golden).toBe((s.materials?.golden??0)+4);
  s.materials={foundation:0,golden:1e9-3,nascent:0};
  expect(dispatch(s,cmd)).toBe(s);
  expect(tideQuote(s,"careful").error).toContain("上限");
  expect(dispatch(s,{type:"tideSurvey",action:"careful",id:"full-stock"})).toBe(s);
});

it("潮纹与阵眼各管下一趟，存读保留，旧档不补发",()=>{
  const s=ready();
  s.sense=36;
  s.stones=3000;
  const side=(state:State, calm:boolean)=>tideBanks(state.month).find(b=>b.calm===calm)!.bank;
  const enter=(state:State,calm:boolean)=>dispatch(state,{type:"tideSurvey",action:"deep",bank:side(state,calm),id:"chart-"+state.month});
  const wait=(n:State)=>{
    const dt=tideSchedule(n.month).opens+120-n.month;
    return migrateSave({...n,month:n.month+dt,age:n.age+dt});
  };
  const pattern=enter(s,true);
  expect(pattern.tideSurvey.finding).toBe("pattern");
  expect(()=>migrateSave({...beforeCrossing(pattern),version:142})).toThrow();
  const next=wait(pattern);
  const plain={...next,tideSurvey:{...next.tideSurvey}};
  delete plain.tideSurvey.finding;
  expect(migrateSave({...beforeCrossing(plain),version:142}).tideSurvey.finding).toBeUndefined();
  const bank=side(next,false);
  expect(tideQuote(next,"deep",bank).effectiveSense-tideQuote(plain,"deep",bank).effectiveSense).toBe(6);
  const eye=wait(enter(next,false));
  expect(eye.tideSurvey.finding).toBe("eye");
  expect(tideQuote(eye,"deep",side(eye,false)).cost.stones).toBe(600);
  const returned=enter(eye,true);
  expect(eye.stones-returned.stones).toBe(400);
  expect(returned.tideSurvey.finding).toBe("pattern");
});
