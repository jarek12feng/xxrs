import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, roadError, validState, type State } from "../src/core";
import { demoJourney } from "../tools/demo-journey";
import { firstAnswer, lastAnswer } from "../src/qi-journey/first-answer";
import { preparationEnemy, preparationTrialStep, qiTrialObjective } from "../src/qi-journey/preparation";

it("渡口立志争第一，突破与结尾记住回答，旧档不得伪造", () => {
  let s = createGame("阿玄", "sword", 127, "perceptive", "male");
  for (const action of ["entry:unload","entry:steady"] as const)
    s=dispatch(s,{type:"qiJourney",action,id:action});
  const before = structuredClone(s);
  const choice = { type:"qiJourney",action:"origin:peak",id:"peak" } as const;
  const after = dispatch(s,choice);
  expect(after.qiJourney.narrative.motive).toBe("peak");
  expect(after).toEqual(dispatch(before,choice));
  expect([after.month,after.seed]).toEqual([s.month,s.seed]);
  expect(firstAnswer(after.qiJourney.narrative.motive,"foundation")).toContain("剑");
  expect(lastAnswer(after.qiJourney.narrative.motive,"ascend")?.now).toContain("第一");
  expect(migrateSave(JSON.parse(JSON.stringify(after)))).toEqual(after);
  expect(migrateSave({...s,version:156})).toEqual(s);
  expect(()=>migrateSave({...after,version:156})).toThrow();
  expect(dispatch(after,{...choice,id:"again"})).toBe(after);
});

it("只在亲手翻开引荐帖之后记下抄帖人",()=>{
  const s=dispatch(createGame("沈行舟","sword",127,"perceptive","male"),{type:"qiJourney",action:"entry:unload",id:"unload"});
  const read={type:"proofChronicle",action:{kind:"readCopy",choice:"sangCopy"},id:"read"} as const;
  const n=dispatch(s,read);
  expect(n.proofChronicle?.entries.some(e=>e.fact==="sangCopy")).toBe(true);
  expect(n.month).toBe(s.month);
  expect(migrateSave(n)).toEqual(n);
  expect(()=>migrateSave({...n,version:156})).toThrow();
  expect(dispatch(n,{...read,id:"again"})).toBe(n);
});

function pass() {
  const s=structuredClone(demoJourney("spring").steps.find(({input})=>input.type==="wayfaring"&&input.action.kind==="study")!.game);
  Object.assign(s.qiJourney.narrative,{company:"alone",method:"body",phase:"applied",retreatMarked:true,mixture:"balanced",notes:"claimed",pursuit:"yielded"});
  const camp=dispatch(s,{type:"road",action:"camp",id:"to-camp"});
  expect(roadError(camp,"reclaimNotes")).toBeTruthy();
  return dispatch(camp,{type:"road",action:"scoutPass",id:"to-duan"});
}
it.each([["reclaimNotes","reclaimed"],["returnNotes","returned"]] as const)("筑基再遇段厉，%s 只结一次", (action,result)=>{
  const s=pass();
  expect(validState(s)).toBe(true);
  const next=dispatch(s,{type:"road",action,id:"take"});
  expect(next.qiJourney.narrative.pursuit).toBe(result);
  expect(next.adventure.road.result).toContain("段厉");
  expect([next.month,next.seed]).toEqual([s.month,s.seed]);
  expect(validState(next)).toBe(true);
  expect(migrateSave(JSON.parse(JSON.stringify(next)))).toEqual(next);
  expect(()=>migrateSave({...next,version:156})).toThrow();
  expect(dispatch(next,{type:"road",action:"returnNotes",id:"again"})).toBe(next);
  for (const pursuit of ["none","captured","escaped","escorted","warned"] as const) {
    const other: State=structuredClone(s);
    other.qiJourney.narrative.pursuit=pursuit;
    expect(roadError(other,action)).toBeTruthy();
  }
});
it("宗门两次历练均以自身破招为目标",()=>{
  const s=createGame("沈行舟","sword",127,"perceptive","male");
  for (const gate of [0,1] as const) {
    s.qiJourney.gates=gate;
    s.qiJourney.trial="sect";
    expect(qiTrialObjective(s)).toContain("破招");
    expect(preparationTrialStep(s,"sect")).not.toContain("护送");
    expect(preparationEnemy(s).trait).not.toMatch(/药车|山门|送入/);
  }
});
