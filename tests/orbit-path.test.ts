import { expect, it } from "vitest";
import { createGame, dispatch, validState, migrateSave, type State } from "../src/core";
import { foundationStep } from "../tools/foundation-playthrough";
import { orbitPath } from "../src/qi-journey/orbit-path";
import { qiQuote } from "../src/qi-journey/rules";
import { actionReceipt } from "../src/action-feedback";

function firstOrbit() {
  let s = createGame("疏桐", "wood", 42, "insightful", "male");
  for (let i=0; i<200 && !s.qiJourney.cultivation.middle; i++) {
    s = dispatch(s, { ...foundationStep(s), id: "road-" + i });
  }
  expect(validState(s)).toBe(true);
  return s;
}

it("出山实用长春诀，留下一株药，实耗一月且还要亲自护篓", () => {
  let s = firstOrbit();
  const act = (action: "person:scout" | "prep:medicine:prepare" | "prep:medicine:orbit") =>
    dispatch(s, { type:"qiJourney", action, id:action });
  expect(act("prep:medicine:orbit")).toBe(s);
  s = dispatch(s, {type:"supplies",id:"restock"});
  s = act("person:scout");
  expect(qiQuote(s, "prep:medicine:prepare").error).toBe("");
  s = act("prep:medicine:prepare");
  expect(s.qiJourney.last).toContain(orbitPath(s)!.discovery);
  expect(qiQuote(s, "prep:medicine:orbit").error).toBe("");
  const n = act("prep:medicine:orbit");
  expect(n.month).toBe(s.month+1);
  expect(n.herbs).toBe(s.herbs-1);
  expect(n.qiJourney.preparations[0]!.medicine).toBe(2);
  expect(n.qiJourney.last).toContain("第二株草");
  expect(n).toEqual(act("prep:medicine:orbit"));
  const receipt = actionReceipt(s,n,{type:"qiJourney",action:"prep:medicine:orbit"});
  expect(receipt?.title).toContain("一根引百草");
  expect(receipt?.notes.join()).toContain("第二株草");
  expect(validState(n)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(n)))?.qiJourney.preparations[0]?.medicine).toBe(2);
  expect(dispatch(n,{type:"qiJourney",action:"prep:medicine:orbit",id:"again"})).toBe(n);
});

it.each([
  ["spring", "medicine", "herbs", 1],
  ["blade", "sect", "stones", 2],
  ["breath", "wander", "herbs", 1],
] as const)("只允许已研修的主修 %s 在对应路段运转小周天", (main, route, material, cost) => {
  const s:State = firstOrbit();
  s.journey.main = main;
  s.growth.training[main] = 1;
  s[material] = cost;
  s.qiJourney.preparations[0]![route] = 1;
  const action = `prep:${route}:orbit` as const;
  const play = () => dispatch(s, {type:"qiJourney", action,id:"apply"});
  expect(qiQuote(s,action).settlement.cost).toEqual({[material]:cost});
  const after = play();
  expect(after[material]).toBe(0);
  expect(after.injury).toBe(s.injury);
  expect(after.qiJourney.preparations[0]![route]).toBe(2);
  expect(orbitPath(after)).toBeUndefined();
  s[material]--;
  expect(play()).toBe(s);
  s[material]++;
  s.growth.training[main] = 0;
  expect(play()).toBe(s);
  s.growth.training[main] = 1;
  s.qiJourney.cultivation.middle = false;
  expect(play()).toBe(s);
});

it("归元息勘路只提示当前可用的听隙法，备药和勘路分开结算", () => {
  const s = firstOrbit();
  s.journey.main = "breath";
  s.growth.training.breath = 1;
  s.stones = 4;
  s.herbs = 1;
  s.study = 2;
  const prepare = () => dispatch(s, {type:"qiJourney", action:"prep:wander:prepare", id:"prep"});
  const prepared = prepare();
  expect(prepared.stones).toBe(0);
  expect(prepared.herbs).toBe(1);
  expect(prepared.qiJourney.last).toContain("归元息");
  expect(prepared.qiJourney.last).not.toContain("先选辨阵绕行或强破");
  const crossed = dispatch(prepared, {type:"qiJourney", action:"prep:wander:orbit", id:"orbit"});
  expect(crossed.herbs).toBe(0);
  expect(crossed.injury).toBe(s.injury);
  s.growth.training.breath = 0;
  expect(prepare().qiJourney.last).not.toContain("归元息");
});

it("过涧用过的草根留到护药首合，撤退重试仍在，老档不凭空补招", () => {
  let s = firstOrbit();
  s = dispatch(s,{type:"supplies",id:"pack"});
  for (const action of ["person:scout","prep:medicine:prepare"] as const)
    s = dispatch(s,{type:"qiJourney", action, id:action});
  const free = dispatch(s,{type:"qiJourney", action:"prep:medicine:origin",id:"free"});
  const paid = dispatch(s,{type:"qiJourney", action:"prep:medicine:orbit",id:"paid"});
  expect(free.qiJourney.orbitSetups).toBeUndefined();
  expect(paid.qiJourney.orbitSetups).toEqual(["medicine"]);
  expect(() => migrateSave({...paid,version:138})).toThrow();
  const old = migrateSave({...free,version:138});
  expect(old.qiJourney.orbitSetups).toBeUndefined();
  for (const orbitSetups of [["medicine","medicine"],["sect"], [], null])
    expect(validState({...paid,qiJourney:{...paid.qiJourney,orbitSetups}})).toBe(false);
  const enter = (state:State,id:string)=>dispatch(state,{type:"qiJourney",action:"prep:medicine:trial",id});
  const started = enter(migrateSave(JSON.parse(JSON.stringify(paid))),"trial");
  expect(started.qiJourney.trialProgress).toBe(1);
  const left = dispatch(started,{type:"qiJourney",action:"withdraw",id:"back"});
  const again = enter(left,"again");
  expect(again.qiJourney.trialProgress).toBe(1);
  const see = (x:State)=>dispatch(x,{type:"qiJourney",action:"discern",id:"read"});
  const protectedTurn=see(again), normal=see(enter(old,"trial"));
  expect(protectedTurn.qiJourney.duel!.hp).toBeGreaterThan(normal.qiJourney.duel!.hp);
  const won=dispatch(protectedTurn,{type:"qiJourney",action:"guard",id:"guard"});
  expect(won.qiJourney.preparations[0]!.medicine).toBe(3);
  expect(won.qiJourney.orbitSetups).toBeUndefined();
  expect(validState(won)).toBe(true);
});
