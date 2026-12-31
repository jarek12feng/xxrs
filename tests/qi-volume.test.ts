import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, type State } from "../src/core";
import { play } from "../docs/verification/first-volume-1228/play";
import { offers } from "../src/first-volume/rules";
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
  expect(()=>migrateSave({...s,version:156})).toThrow();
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

it("段厉夺札可当即追到青嶂，错过转卖之期首飞须循收据找书商", () => {
  let door!: State, sky!: State;
  const result = play("blade", 7553, "yieldNotes", s => {
    const v = s.qiJourney.volume!;
    if (!door && v.scene === "door" && v.book === "duan") door = s;
    if (v.scene === "flight") sky = s;
  });
  const act = (s: State, action: string) => dispatch(s, {
    type: "volume", action, step: s.qiJourney.volume!.step, id: "check-" + s.seen.length,
  });
  expect(door.realm).toBe(0);
  expect(door.qiJourney.volume!.last).toContain("青嶂关");
  expect(offers(door).find(o => o.id === "chase")?.text).toContain("青嶂关");
  const duel = act(migrateSave(JSON.parse(JSON.stringify(door))), "chase");
  expect(duel.month).toBe(door.month + 2);
  expect(duel.qiJourney.volume).toMatchObject({ scene: "duel", foe: "duan" });
  expect(act(duel, "chase")).toBe(duel);
  expect(sky.realm).toBe(1);
  expect(sky.month).toBeGreaterThanOrEqual(door.qiJourney.volume!.economy.bookSale);
  expect(sky.qiJourney.volume!.book).toBe("vendor");
  expect(act(sky, "duan")).toBe(sky);
  expect(offers(sky).find(o => o.id === "debts")?.hint).toContain("书商");
  expect(offers(act(sky, "debts")).some(o => o.id === "redeem")).toBe(true);
  expect(result.state.second?.scene).toBe("peak");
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
