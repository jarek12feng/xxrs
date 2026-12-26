// @vitest-environment happy-dom
import "./rival-policy";
import { beforeAll, expect, it } from "vitest";
import { createApp, h, nextTick, shallowRef } from "vue";
import { dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { conclavePlayer } from "../tools/conclave-checkpoint";
import { goldenCompletionPlayer } from "../tools/golden-completion-checkpoint";
import { peiPath } from "../src/arena/pei-path";
import { ringsideRumour } from "../src/arena/rumours";
import { result, release, trueBank, type DebtMove } from "../src/conclave/old-debt/record";
import { debtScene } from "../src/conclave/old-debt/story";
import { presentTidePartner, tidePartner } from "../src/conclave/old-debt/paired-tide";
import { keeper } from "../src/conclave/old-debt/bell";
import { conclaveRound } from "../src/conclave/rules";
import Panel from "../src/conclave/ConclavePanel.vue";

let court: State;
beforeAll(() => {
  const p = conclavePlayer();
  p.arrive(); p.herbs(24); p.work(20);
  p.act({ kind:"training", style:"ward" });
  p.battle("contest"); p.battle("contest");
  court = p.state;
}, 30000);

// Overlay the two dated arena rumours and bridge outcome on a court checkpoint.
// Vault entry and all subsequent decisions use the normal commands.
function enter(move?: "wait" | "hold" | "late", later = false, peaceful = false) {
  const s = structuredClone(court);
  if (move) {
    const a=s.social.arena;
    a.flag={ opened:68, won:69 };
    for (const i of [0,1]) {
      a.scouted.push(i);
      a.wins++;
      s.correspondence.letters.push({
        id:"arena:qi:"+a.wins, received:69+i, ...ringsideRumour(s), kind:"rumor", sender:"听松擂台看客",
        destination:"arena", reliability:"hearsay", expires:null, read:false, followed:false, response:"none",
      });
    }
    s.correspondence.letters.sort((x,y)=>x.received-y.received);
    a.races={ bridge:{move, month:move==="late" ? 105 : 90} };
  }
  if (peaceful) { s.secretPact.settled=true; s.secretPact.pursuit="closed"; }
  const p = goldenCompletionPlayer(s);
  if (later) p.send({type:"advance",activity:"work",months:12});
  p.act({kind:"route",route:later ? "shelter" : "current"});
  p.act({kind:"prepare"}); p.act({kind:"enter"});
  expect(validState(p.state)).toBe(true);
  return p.state;
}

function take(s:State, ...moves:DebtMove[]) {
  const p=goldenCompletionPlayer(s);
  for (const action of moves) p.send({type:"rivalDebt",action});
  expect(validState(p.state)).toBe(true);
  return p.state;
}

it("只认初入外殿时已结丹且赴会的裴逐风，不因重读或后来突破改判",()=>{
  const plain=enter();
  expect(tidePartner(plain)).toBeUndefined();
  expect(debtScene(plain).trace).not.toContain("裴逐风");
  expect(tidePartner(enter("hold",false,true))).toBeUndefined();
  const late=enter("late");
  const goldenAt=peiPath(late)!.goldenAt;
  expect(tidePartner(late)).toBe("peer");
  late.conclave.rival!.arrived=goldenAt-1;
  expect(tidePartner(late)).toBeUndefined();
  expect(trueBank(late)).toBe("wake");
  late.conclave.rival!.arrived=goldenAt;
  expect(tidePartner(late)).toBe("peer");
  const win=take(enter("hold"), "lamp","sink");
  expect(result(migrateSave(JSON.parse(JSON.stringify(win))))).toBe("won");
  expect(result({...win,month:6000})).toBe("won");
});

it.each([false,true])("断桥拓本的归属决定两人在哪一手合力，单双灯保留差别 %s", later=>{
  const solo=enter(undefined,later), foot=enter("hold",later), sword=enter("wait",later);
  expect(trueBank(foot)).not.toBe(trueBank(solo));
  expect(release(foot)).toBe(release(solo));
  expect(trueBank(sword)).toBe(trueBank(solo));
  expect(release(sword)).not.toBe(release(solo));
  expect(result(take(foot,trueBank(solo)))).toBe("lost");
  expect(result(take(sword,trueBank(solo),release(solo)))).toBe("lost");
  for(const s of [foot,sword]){
    const caught=take(s,trueBank(s));
    expect(debtScene(caught).trace).toContain(release(s)==="lift"?"缺口":"窄缝");
    const p=goldenCompletionPlayer(caught);
    p.act({kind:"withdraw"});
    p.send({type:"advance",activity:"work",months:12});
    p.act({kind:"enter"});
    const won=take(migrateSave(JSON.parse(JSON.stringify(p.state))),release(s));
    expect(result(won)).toBe("won");
    expect(keeper(won)).toBe("player");
  }
});

it.each([["hold",false],["wait",false],["hold",true],["wait",true]] as const)(
  "断桥 %s、双灯 %s，裴逐风寿尽时仍可循旧结辨清铜符", (move,later) => {
    const original = enter(move,later);
    const end = (500-18)*12;
    const bank = trueBank(original), opening = release(original);
    for (const month of [end-1,end,end+1]) {
      const s = { ...structuredClone(original), month };
      expect(tidePartner(s)).toBe(tidePartner(original));
      expect(presentTidePartner(s)).toBe(month < end ? tidePartner(original) : undefined);
      expect(trueBank(s)).toBe(bank);
      expect(release(s)).toBe(opening);
      if (month < end) continue;
      expect(debtScene(s).trace).toContain("当年打的旧结");
      expect(debtScene(s).trace).toContain(bank === "lamp" ? "绷得笔直" : "逆流而上");
      s.conclave.rival!.bank = bank;
      expect(debtScene(s).trace).toContain(opening === "lift" ? "上沿露出" : "下方的石槽");
      for (const claim of [opening,"split","pass"] as const) {
        s.conclave.rival!.claim = claim;
        expect(result(s)).toBe(claim === "split" ? "shared" : claim === "pass" ? "passed" : "won");
        expect(debtScene(s).trace + debtScene(s).say).not.toContain("逐风");
      }
    }
  },
);

it("独取、分拓、失手或直接迎战分别决定实战承伤和深殿符权",()=>{
  const s=enter("hold");
  for(const [outcome, moves, delta, owner] of [
    ["won",["lamp","sink"],-600,"player"], ["shared",["lamp","split"],-300,"both"],
    ["lost",["wake"],600,"he"], ["passed",[],600,"he"],
  ] as const) {
    const p=goldenCompletionPlayer(take(s,...moves));
    p.act({kind:"fight"});
    const before=structuredClone(p.state);
    delete before.conclave.rival;
    const q=conclaveRound(p.state,"strike",false)!;
    expect(q.exchange.incoming-conclaveRound(before,"strike",false)!.exchange.incoming).toBe(delta);
    expect(keeper(p.state)).toBe(owner);
    expect(result(p.state)).toBe(outcome);
    p.act({kind:"move",move:"strike",useHerbs:false});
    expect(p.state.conclave.duel?.hp).toBe(q.battle.hp);
  }
});

it("当面问两人不消耗先手，灯下有铜屑，分拓后两船各留一纹",async()=>{
  const state=shallowRef(enter("hold"));
  const host=document.createElement("div");
  let calls=0;
  const app=createApp({render:()=>h(Panel,{game:state.value,busy:false,
    onAct:(intent:Intent)=>{ state.value=dispatch(state.value,{...intent,id:"pair-"+ ++calls}); },
  })});
  app.mount(host);
  async function click(selector:string){
    const button=host.querySelector<HTMLButtonElement>(selector);
    expect(button,selector).toBeTruthy(); button!.click(); await nextTick();
  }
  try{
    await click("[data-hotspot=old-debt]");
    expect(host.querySelector(".cord.lamp i")).toBeTruthy();
    expect(host.querySelector(".pei img")?.getAttribute("data-pose")).toBe("step");
    await click("button.pei");
    expect(host.textContent).toContain("给药队腾条外道");
    await click("button.he");
    expect(calls).toBe(0);
    await click("button.lamp");
    await click("button.split");
    expect(host.textContent).toContain("阳纹");
    expect(result(state.value)).toBe("shared");
    expect(calls).toBe(2);
  } finally {app.unmount();}
});
