import { createCultivator as createGame } from "../tools/cultivator-fixture";
import { actionReceipt } from "../src/action-feedback";
import { expect, it } from "vitest";
import {
dispatch,
migrateSave,
validState,
type State,
} from "../src/core";
import { foundationStep } from "../tools/foundation-playthrough";
import { mistCheckpoint } from "../tools/mist-checkpoint";
import {
recognitionQuote,
currentOffice,
eligibleOffice,
type RecognitionAction,
runRecognition,
} from "../src/recognition/rules";
import { playerSalutation, recognitionGreeting } from "../src/recognition/greeting";
import { advancementChanges, recognitionView } from "../src/recognition/view";
import { validRecognition } from "../src/recognition/state";
import { growthQuote } from "../src/foundation-journey/growth";
const send = (
  s: State,
  action: RecognitionAction,
  id = `recognition-${s.seen.length}-${action.kind}`,
) => dispatch(s, { type: "recognition", action, id });
let cached: State | undefined;
function mid() {
  if (cached) return structuredClone(cached);
  let s = createGame("任用验收", "wood", 42);
  for (let i = 0; i < 450; i++) {
    if (eligibleOffice(s) && !recognitionQuote(s, { kind: "appoint" }).error) {
      cached = s;
      return structuredClone(s);
    }
    s = dispatch(s, {
      ...foundationStep(s, true, "wander"),
      id: `progress-${i}`,
    });
  }
  throw Error("No earned invitation");
}
it("requires cultivation and real experience, while appointment is optional and reversible", () => {
  const fresh = createGame("初入山门", "wood");
  expect(eligibleOffice(fresh)).toBe(0);
  const s = mid();
  expect(s.realm).toBe(0);
  expect(validState(s)).toBe(true);
  const deferred = send(s, { kind: "defer" });
  expect(deferred.recognition.deferred).toBe(true);
  const appointed = send(deferred, { kind: "appoint" });
  expect(currentOffice(appointed)).toBe(1);
  expect(appointed.stones).toBe(s.stones);
  expect(appointed.month).toBe(s.month);
  const resigned = send(appointed, { kind: "resign" });
  expect(currentOffice(resigned)).toBe(0);
  const again = send(resigned, { kind: "appoint" });
  expect(again.recognition.appointments).toHaveLength(1);
  expect(again.stones).toBe(s.stones);
  expect(validState(again)).toBe(true);
  const noDeed = structuredClone(s);
  noDeed.expedition.cleared = 0;
  noDeed.qiJourney.preparations.forEach((p) => {
    p.medicine = 0;
    p.sect = 0;
    p.wander = 0;
  });
  expect(eligibleOffice(noDeed)).toBe(0);
});
it.each(["none", "dan", "jian"] as const)(
  "%s 暂缓领队、领牌后各有应答，旧差事不盖过新选择",
  branch => {
    const s = mid();
    s.journey.branch = branch;
    if (branch !== "none") s.journey.duties = 1;
    const deferred = send(s, { kind: "defer" });
    expect(recognitionView(deferred).speech).toMatch(/另找人|行牌先放|不催你/);
    const active = recognitionView(send(deferred, { kind: "appoint" }));
    expect(active.salutation).toMatch(/药单|领了行牌|车马/);
    expect(active.speech).toMatch(/药单|行牌已经|车都套好/);
  },
);
it.each(["none", "dan", "jian"] as const)(
  "%s has paid work with finite first rewards and repeatable earned work",
  (branch) => {
    let s = mid();
    s.journey.branch = branch;
    s.herbs = 20;
    s = send(s, { kind: "appoint" });
    const action = { kind: "undertake", tier: 0, method: "supplies" } as const;
    const q = recognitionQuote(s, action);
    expect(q.error).toBe("");
    const a = send(s, action, "first"),
      b = send(s, action, "first");
    expect(a).toEqual(b);
    expect(validState(a)).toBe(true);
    const resigned = send(a, { kind: "resign" });
    expect(recognitionView(resigned).speech).toContain("行牌我收好了");
    expect(recognitionView(send(resigned, { kind: "appoint" })).speech).not.toContain("行牌我收好了");
    expect(a.month).toBe(s.month + 1);
    expect(a.herbs).toBe(s.herbs - q.herbs);
    expect(a.stones).toBe(s.stones + q.stones);
    expect(a.recognition.deeds).toHaveLength(1);
    expect(send(a, action, "first")).toEqual(a);
    expect(send(a, action, "duplicate")).toEqual(a);
    const routine = { ...action, kind: "routine" } as const;
    expect(recognitionQuote(a, routine).stones).toBeLessThan(q.stones);
    const c = send(a, routine, "repeat");
    expect(c.recognition.deeds).toHaveLength(1);
    expect(c.month).toBe(a.month + 1);
    expect(s.recognition.deeds).toHaveLength(0);
  },
);
it("earned ability replaces supplies and work cannot proceed under unresolved events", () => {
  let s = send(mid(), { kind: "appoint" });
  s.sense = 1;
  s.study = 0;
  s.herbs = 0;
  const action = { kind: "undertake", tier: 0, method: "skill" } as const;
  expect(recognitionQuote(s, action).error).toContain("神识");
  const practiced = structuredClone(s);
  practiced.sense = 8;
  practiced.study = 2;
  expect(send(practiced, action).recognition.last).toContain("辨清山口灵流");
  s.qi = 240;
  expect(recognitionQuote(s, action).error).toBe("");
  expect(recognitionView(s).next).toContain("已可凭本领");
  const escorted = send(s, action);
  expect(escorted.herbs).toBe(0);
  expect(escorted.recognition.last).toContain("以自身灵息");
  s.status = "dead";
  expect(send(s, action)).toEqual(s);
});
it("interrupted travel never pays or consumes supplies", () => {
  const s = send(mid(), { kind: "appoint" });
  s.herbs = 20;
  const a = runRecognition(
    s,
    { kind: "undertake", tier: 0, method: "supplies" },
    "interrupted",
    (x) => ({ ...x, status: "dead", month: x.month + 1 }),
  );
  expect(a.stones).toBe(s.stones);
  expect(a.herbs).toBe(s.herbs);
  expect(a.recognition.deeds).toHaveLength(0);
});
it("foundation proof earns inner access, its actual discount and senior responsibility", () => {
  let s = mistCheckpoint();
  s.qiJourney.preparations[0].medicine = 3;
  s.journey.branch = "dan";
  s = send(s, { kind: "inner" });
  expect(s.recognition.innerMonth).toBe(s.month);
  expect(validState(s)).toBe(true);
  expect(
    growthQuote(s, { kind: "routeProcess", route: "estate", method: "sect" })
      .contribution,
  ).toBe(6);
  s = send(s, { kind: "appoint" });
  s.herbs = 20;
  s = send(s, { kind: "undertake", tier: 1, method: "supplies" });
  expect(s.recognition.deeds.some((d) => d.tier === 1)).toBe(true);
  expect(eligibleOffice(s)).toBe(1);
  s.foundationJourney.cultivation = 200;
  s.foundationJourney.growth.refined = true;
  expect(eligibleOffice(s)).toBe(2);
  s = send(s, { kind: "appoint" });
  expect(currentOffice(s)).toBe(2);
  s.journey.contribution = 0;
  expect(currentOffice(s)).toBe(2);
  expect(send(s, { kind: "resign" }).recognition.innerMonth).toBe(
    s.recognition.innerMonth,
  );
});
it("saves preserve earned history; v23 migration creates no fictitious appointment", () => {
  const s = send(mid(), { kind: "appoint" });
  expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  const old: any = structuredClone(s);
  old.version = 23;
  delete old.recognition;
    expect(() => migrateSave(old)).toThrow();
    const migrated = migrateSave(s);
    expect(migrated.recognition.appointments).toEqual(s.recognition.appointments);
  expect(migrated.cultivationRemainder).toBe(s.cultivationRemainder);
  expect(old.version).toBe(23);
  expect(() => migrateSave({ ...s, version: 999 })).toThrow();
  for (const bad of [
    { ...s.recognition, appointments: [null] },
    { ...s.recognition, deeds: [null] },
    { ...s.recognition, office: 2 },
  ]) {
    expect(
      validRecognition(bad as any, s.month, s.realm, s.journey.branch),
    ).toBe(false);
    expect(() => migrateSave({ ...s, recognition: bad })).toThrow();
  }
});

it("minor breakthroughs report the actual newly usable ability", () => {
  const before = mid();
  const early = structuredClone(before);
  early.qi = 119;
  early.qiJourney.cultivation.middle = false;
  expect(advancementChanges(early, before).join("")).toContain("药队委托");
  before.qi = 239;
  const after = structuredClone(before);
  after.qi = 240;
  after.month++;
  const receipt = actionReceipt(before, after, {
    type: "advance",
    activity: "cultivate",
    months: 1,
  })!;
  expect(receipt.title).toContain("炼气后期");
  expect(receipt.notes.join("")).toContain("省下护脉草药");
  expect(receipt.notes.join("")).toContain("遇上内府逆流，也可行气穿过");
  expect(before.journey.branch).toBe("none");
  const appointed = send(before, { kind: "appoint" });
  expect(
    actionReceipt(before, appointed, {
      type: "recognition",
      action: { kind: "appoint" },
    })?.returnTo,
  ).toBe("caravan");
  const disciple = mid();
  disciple.journey.branch = "jian";
  const accept = {kind:"appoint"} as const;
  expect(actionReceipt(disciple,send(disciple,accept),{type:"recognition",action:accept})?.returnTo).toBe("sect");
});

it.each(['stones', 'contribution'] as const)('rejects work before spending time or herbs when %s rewards overflow', (resource) => {
  let s = mid();
  s.journey.branch = 'dan';
  s.herbs = 20;
  s = send(s, { kind: 'appoint' });
  if (resource === 'stones') s.stones = 1e9;
  else s.journey.contribution = 1e9;
  const action = { kind: 'undertake', tier: 0, method: 'supplies' } as const;
  const snapshot = structuredClone(s);
  const quote = recognitionQuote(s, action);
  expect(quote.error).toBe('资源超过可保存上限');
  expect(send(s, action, 'capacity-work')).toBe(s);
  expect(s).toEqual(snapshot);
  if (resource === 'stones') s.stones -= quote.stones;
  else s.journey.contribution--;
  const n = send(s, action, 'capacity-work');
  expect(n.recognition.deeds).toHaveLength(1);
  expect(n.herbs).toBe(s.herbs - quote.herbs);
  expect(n.stones).toBe(s.stones + quote.stones);
  expect(n.journey.contribution).toBe(s.journey.contribution + 1);
  expect(validState(n)).toBe(true);
});

it("筑基剑院从受职到回访都认得剑阵，旧日山口只回访一次", () => {
  const base = mistCheckpoint();
  base.qiJourney.preparations[0].wander = 3;
  base.journey.branch = "jian";
  base.herbs = 30;
  expect(playerSalutation(base, null)).toContain("旧路已经走通");
  const s = send(send(base, {kind: "inner"}), {kind: "appoint"});
  expect(playerSalutation(s, null)).toContain("主阵");
  expect(s.recognition.last).toContain("剑光");
  const tested = send(s, {kind: "undertake", tier: 1, method: "supplies"});
  expect(tested.recognition.last).toContain("旧阵试剑");
  expect(tested.log.slice(0, 2).some(x=>x.text.includes("筑基委托"))).toBe(true);
  expect(playerSalutation(tested, null)).toContain("最后那道剑光");
  const visited = send(tested, {kind: "undertake", tier: 0, method: "supplies"});
  expect(visited.recognition.last).toContain("山口交给后辈");
  expect(visited.recognition.last).not.toContain("熟路简办");
  expect(recognitionQuote(visited, {kind: "routine", tier: 0, method: "skill"}).error).toContain("后辈接手");
  expect(recognitionGreeting(visited, null)).toContain("第三道剑光");
  expect(recognitionGreeting({...visited, realm: 2}, null)).toContain("丹元");
  expect(recognitionGreeting({...visited, realm: 3}, null)).toContain("元婴神识");
});
