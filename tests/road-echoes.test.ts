import { expect, it } from "vitest";
import { dispatch, validState, migrateSave } from "../src/core";
import { createCultivator } from "../tools/cultivator-fixture";
import { openingScene } from "../src/scene2d/opening";
import { expeditionSession } from "../tools/expedition-simulation";
import { exchangePreview, expeditionTell } from "../src/expedition/combat";
import { deliverChronicleEchoes } from "../src/proof-chronicle/settlement";
import { mistQuote } from "../src/mist";
import { shrineSeasons, siteSeasons } from "../src/world-revisits/seasons";

it("无人备妥时能在林中按石纹调息，不强换已经选定的救人手法", () => {
  let s = createCultivator("松影", "wood", 42);
  for (const action of ["inspect","depart","depart"] as const)
    s = dispatch(s,{type:"adventure",action,id:action+s.seen.length});
  const cmd = {type:"adventure",action:"traceBell",id:"echo"} as const;
  expect(openingScene(s.adventure).objects.find(o=>o.id==="moss")?.options[0]?.action).toBe("traceBell");
  const next = dispatch(s,cmd);
  expect(next.adventure).toMatchObject({ready:true,method:"ward",step:"forest"});
  expect(next.month).toBe(s.month);
  expect(validState(next)).toBe(true);
  expect(migrateSave(next)).toEqual(next);
  expect(dispatch(next,{...cmd,id:"again"})).toEqual(next);
  s.adventure.method = "guide";
  expect(dispatch(s,cmd)).toEqual(s);
});

it.each(["strike","discern"] as const)("护送首合 %s 改变下一合，存读后预报与实战相符", action=>{
  const p=expeditionSession();
  p.send({type:"expedition",action:"accept"});
  p.send({type:"expedition",action:"enter"});
  const first = dispatch(p.state,{type:"expedition",action,id:"turn-one"});
  expect(first.expedition.cargo).toBe("scattered");
  expect(first.expedition.effect).toBe(action);
  expect(migrateSave(first)).toEqual(first);
  expect(expeditionTell(first)).toContain(action==="strike"?"车轴":"账页");
  const follow = action==="strike"?"strike":"guard";
  const quote=exchangePreview(first,follow)!;
  const plain=structuredClone(first);
  plain.expedition.effect="hurt";
  expect(quote.damage).toBeGreaterThan(exchangePreview(plain,follow)!.damage);
  const next=dispatch(first,{type:"expedition",action:follow,id:"turn-two"});
  expect(next.expedition.duel?.enemy ?? 0).toBe(Math.max(0,first.expedition.duel!.enemy-quote.damage));
  expect(validState(next)).toBe(true);
  if(next.expedition.duel) expect(expeditionTell(next)).not.toMatch(/车轴|账页/);
});

it("旧药圃沿用去留，旧档不补写选择，港口从分药时起算",()=>{
  const s=createCultivator("归客","wood",42);
  s.adventure.rescueChoice="legacy";
  expect(shrineSeasons(s)).toBe("");
  s.adventure.rescueChoice="roots";
  const first=shrineSeasons(s);
  s.month=240;
  expect(shrineSeasons(s)).not.toBe(first);
  s.adventure.rescueChoice="supplies";
  expect(shrineSeasons(s)).toContain("四株");
  expect(siteSeasons(s,"lizhao")).toBeNull();
  s.proofChronicle={entries:[{fact:"lizhaoShare",month:238,realm:2}]};
  expect(siteSeasons(s,"lizhao")?.years).toBe(0);
  s.month+=240;
  expect(siteSeasons(s,"lizhao")?.years).toBe(20);
});

it("温蘅依山祠选择寄信，陆迟重逢时记得归绳，旧档不虚构",()=>{
  const s=createCultivator("归客","wood",42);
  s.adventure.rescueChoice="roots";
  s.adventure.method="guide";
  s.proofChronicle={entries:[{fact:"pouch",month:5,realm:0}]};
  s.month=5;
  deliverChronicleEchoes(s);
  const letters=()=>s.correspondence.letters.filter(l=>l.id==="proof:pouch");
  expect(letters()).toHaveLength(0);
  s.month=6;
  deliverChronicleEchoes(s);
  deliverChronicleEchoes(s);
  expect(letters()).toHaveLength(1);
  expect(letters()[0]).toMatchObject({sender:"温蘅",received:6});
  expect(letters()[0]?.body).toContain("分株");
  s.adventure.mist.stage="camp";
  expect(mistQuote(s)).toContain("两下");
  s.correspondence.letters=[];
  s.adventure.rescueChoice="legacy";
  deliverChronicleEchoes(s);
  expect(letters()).toHaveLength(0);
});

it("未装主修时，守车保药、追身抢快、辨意省气各有用处",()=>{
  const route = expeditionSession(42);
  route.send({type:"expedition",action:"accept"});
  route.send({type:"expedition",action:"enter"});
  const fight = (first:"guard"|"strike"|"discern", second:"guard"|"strike") => {
    const p = route.fork();
    let loss = 0, rounds = 0;
    for (const action of [first,second,"discern","guard"] as const) {
      if (!p.state.expedition.duel) break;
      const quote = exchangePreview(p.state,action)!;
      loss += quote.incoming - quote.healing;
      p.send({type:"expedition",action});
      rounds++;
    }
    expect(p.state.expedition.cleared).toBe(1);
    return {cargo:p.state.expedition.cargo, loss, rounds};
  };
  const safe = fight("guard","strike"), fast = fight("strike","strike"), read = fight("discern","guard");
  expect(safe.cargo).toBe("guarded");
  expect(fast.rounds).toBeLessThan(safe.rounds);
  expect(fast.loss).toBeGreaterThan(safe.loss);
  expect(read.loss).toBeLessThan(safe.loss);
  expect(read.rounds).toBe(safe.rounds);
});

it("护车只在弃篓后立即追身补回护体卸去的一点，旧档两合仍按原有伤害",()=>{
  const p = expeditionSession(42);
  p.send({type:"expedition",action:"accept"});
  p.send({type:"expedition",action:"enter"});
  const fresh = p.state;
  const old = structuredClone(fresh);
  delete old.expedition.duel!.rival;
  const legacy = migrateSave({...old,version:161});
  const strike = (state:typeof fresh) => dispatch(state,{type:"expedition",action:"strike",id:"chase"});
  const chase = strike(fresh);
  const prior = strike(legacy);
  expect(prior.expedition.duel).not.toHaveProperty("rival");
  expect(chase.expedition.duel!.enemy).toBe(prior.expedition.duel!.enemy + 1);
  expect(exchangePreview(prior,"strike")?.damage).toBe(28);
  expect(exchangePreview(chase,"strike")?.damage).toBe(29);
  expect(exchangePreview(chase,"guard")?.damage).toBeLessThanOrEqual(exchangePreview(prior,"guard")!.damage);
});

it("开场环境声随场景与救援状态切换，调息完成才响铃", async()=>{
  const {gameAudioScene} = await import("../src/audio-scene");
  const {actionSound} = await import("../src/action-sound");
  let s = createCultivator("听雨","wood",42);
  const room = () => gameAudioScene(s,"","", "opening").ambient;
  expect(room()).toBe("ferry-rain");
  const act = (action: import("../src/adventure").AdventureAction) =>
    s=dispatch(s,{type:"adventure",action,id:action+s.seen.length});
  act("inspect");act("depart");
  expect(room()).toBe("rain-shelter");
  act("depart");
  expect(room()).toBe("mountain-wind");
  const before = s;
  act("traceBell");
  const intent = {type:"adventure",action:"traceBell"} as const;
  expect(actionSound(before,s,intent)).toBe("apothecary-bell");
  expect(actionSound(s,s,intent)).not.toBe("apothecary-bell");
  act("trail");
  expect(room()).toBe("mountain-wind");
  act("challenge");
  expect(room()).toBe("wind-chimes");
});
