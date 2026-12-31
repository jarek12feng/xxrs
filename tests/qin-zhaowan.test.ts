import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State, type Intent } from "../src/core";
import { goldenFighter, nascentFighter } from "./realm-fixtures";
import { lastWinter } from "../src/sect-return/mentor";
import { qinOffer, type QinAction } from "../src/qin-zhaowan/rules";
import { qinFight } from "../src/qin-zhaowan/fight";
import { beforeCrossing } from "./legacy-world";
import type { Move } from "../src/combat";
import { journeyCheckpoint } from "../tools/foundation-journey-checkpoint";
import type { HallKey } from "../src/sect-return/records";
import { nextPage, qinLife } from "../src/qin-zhaowan/history";

function play(s: State, a: Intent, id: string) {
  const n = dispatch(s, {...a,id});
  if (n === s) throw Error("Blocked " + id);
  expect(validState(n), id).toBe(true);
  return n;
}
const choose = (s:State,choice:QinAction["choice"],moves?:Move[]) =>
  play(s,{type:"proofChronicle",action:{kind:"qin",choice,moves}}, "qin-"+choice);
// 只移动场景日期以检查相约间隔，不重放境界突破或外海行程。
function dated(s: State, month: number): State {
  return { ...s, month, age: s.age + month - s.month };
}
function ferry(){
  const s = dated(goldenFighter(),1980);
  expect(validState(s)).toBe(true);
  return s;
}
const blood = (s:State,choice:"bloodEdge"|"bloodHand"|"bloodInk") => play(s,
  {type:"proofChronicle",action:{kind:"blood",choice,moves:choice==="bloodHand"?[]:["discern","guard","strike"]}},choice);
function respond(s: State) {
  const moves:Move[]=[];
  const fight=qinOffer(s)!.fight!;
  for(let i=0;i<6;i++) {
    const r=qinFight(s,fight,moves)!;
    if(r.outcome!=="ongoing")break;
    moves.push(r.tell!);
  }
  expect(qinFight(s,fight,moves)!.outcome).toBe("win");
  return moves;
}
it.each([["blades","逆水撩刀"],["shadow","红影潜沙"],["grudge","踏雪藏刀"]] as const)(
  "故人刀 %s 依出招序列重算两方灵力和上手，旧规则不补招",
  (kind, opening) => {
    const s = journeyCheckpoint();
    const start = qinFight(s,kind,[])!;
    const after = qinFight(s,kind,[start.tell!])!;
    expect(after.note).toContain(opening);
    expect(after.battle.rival).toMatchObject({history:start.tell![0],pools:{focus:1,mana:start.battle.rival!.pools.mana-1}});
    expect(qinFight(s,kind,[start.tell!])).toEqual(after);
    expect(qinFight(Object.assign(beforeCrossing(s), {version:163}),kind,[start.tell!])?.battle.rival).toBeUndefined();
  });
it("故人刀交手耗灵，基础招回灵，重算拒绝未学术法和旧版施法",()=>{
  const s=journeyCheckpoint("male",false,"wood","blade");
  const strike=qinFight(s,"blades",["swordRush"])!;
  expect(strike.battle.rival?.pools.playerMana).toBe(4);
  expect(qinFight(s,"blades",["swordRush","discern"])?.battle.rival?.pools.playerMana).toBe(5);
  expect(qinFight(s,"blades",["vialStream"])).toBeUndefined();
  expect(qinFight(s,"blades",["mirrorRay"])).toBeUndefined();
  expect(qinFight(Object.assign(beforeCrossing(s), {version:163}),"blades",["swordRush"])).toBeUndefined();
});
it("伏弩客识破蓄势并耗灵，先前一次出招即可改变对手应对", () => {
  const s = journeyCheckpoint();
  const plain = qinFight(s, "shadow", ["discern", "guard"])!;
  const trick = qinFight(s, "shadow", ["drawEdge", "guard"])!;
  expect(plain.note).toContain("埋线扣弦");
  expect(trick.note).toContain("缚灵线");
  expect(trick.battle.rival!.pools.mana).toBeLessThan(plain.battle.rival!.pools.mana);
  expect(qinFight(s, "shadow", ["discern", "guard", "strike"])!.note).toContain("连机袖弩");
});
it("炉边认识俞枭，不能重领或污染旧版",()=>{
  const s=journeyCheckpoint();
  const n=choose(s,"qinOre");
  expect(n.workshop.iron).toBe(s.workshop.iron+1);
  expect(qinOffer(n)).toBeUndefined();
  expect(()=>migrateSave({...beforeCrossing(s),version:157})).toThrow();
  expect(()=>migrateSave({...beforeCrossing(n),version:157})).toThrow();
  expect(dispatch(n,{type:"proofChronicle",action:{kind:"qin",choice:"qinOre"},id:"again"})).toBe(n);
  expect(qinOffer(journeyCheckpoint("female"))).toBeUndefined();
});
it("交托和留供均不得写成杀人，斩刀意也不引来寻仇",()=>{
  const s=ferry();
  for(const key of ["bloodInk","bloodHand","bloodEdge"] as const){
    const n=blood(s,key);
    expect(qinOffer(n)).toBeUndefined();
    const later={...n,month:n.month+4,age:n.age+4};
    expect(qinOffer(later)?.page).toBe(key==="bloodEdge"?"question":key==="bloodInk"?"testimony":"search");
  }
});

function hall(s:State,choice:HallKey) {
  return play(s,{type:"proofChronicle",action:{kind:"hall",choice,
    moves:choice==="judgeInk"?["discern","guard","strike","discern","guard","strike"]:undefined}}, "hall-"+choice);
}
const ties=(s:State)=>[s.social,s.ties,s.foundationJourney.bond,s.nascentSoul.covenant,s.nascentSoul.ceremony];
it("从古渡到北岭，结契才有茶，拒谈才发战帖，刀下生死可以读档",()=>{
  let s=ferry();
  s.outerSea.location="home";
  s=hall(hall(hall(s,"goldWard"),"saveWen"),"takeSeat");
  s.outerSea.location="ferry";
  s=blood(s,"bloodEdge");
  const visit=(page:string,months:number)=>{
    expect(qinOffer(dated(s,s.month+months-1))).toBeUndefined();
    s=dated(s,s.month+months);
    expect(qinOffer(s)?.page).toBe(page);
  };
  visit("question",3);
  s=choose(s,"qinWords");
  const lost=choose(s,"qinLost",["strike","strike","strike"]);
  expect(lost.injury).toBe(Math.min(6,s.injury+1));
  expect(dispatch(s,{type:"proofChronicle",action:{kind:"qin",choice:"qinStop",moves:["strike"]},id:"cheat"})).toBe(s);
  const won=respond(s);
  expect(qinOffer(choose(s,"qinKilled",won))).toBeUndefined();
  s=choose(s,"qinStop",won);
  visit("fire",2);
  const scar=choose(s,"qinScar");
  expect(qinLife(scar.proofChronicle!.entries,3000).stage).toBe("金丹");
  expect(nextPage(scar.proofChronicle!.entries,6000,3)).toBe("late");
  const both=choose({...s,workshop:{...s.workshop,ward:1},journey:{...s.journey,equipped:null}},"qinBoth");
  expect(both.workshop.ward).toBe(0);
  s=choose(s,"qinSave");
  visit("shadow",3);
  s=choose(s,"qinPaid",respond(s));
  visit("repair",2);
  s=choose(s,"qinMend");
  visit("parcel",2);
  s=choose(s,"qinGift");
  visit("sunset",1);
  expect(qinOffer(choose(s,"qinPart"))).toBeUndefined();
  expect(ties(choose(s,"qinFriends"))).toEqual(ties(s));
  s=choose(s,"qinSunset");
  // 元婴场景只沿用上方实际选择写下的见闻。
  const elder=nascentFighter();
  elder.proofChronicle=structuredClone(s.proofChronicle);
  elder.outerSea.location="home";
  expect(validState(elder)).toBe(true);
  s=hall(hall(elder,"soulWard"),"wenReunion");
  expect(qinOffer(s)).toBeUndefined();
  s=play(s,{type:"goldenStory",action:{kind:"companion"}},"confirm-golden");
  expect(qinOffer(s)).toBeUndefined();
  const pair=structuredClone(s);
  pair.foundationJourney.bond="covenant";
  pair.social.bonded=true;
  pair.social.answers!.pledge="yes";
  expect(validState(pair)).toBe(true);
  expect(qinOffer(pair)?.page).toBe("tea");
  const tea=choose(pair,"qinTea");
  expect(ties(tea)).toEqual(ties(pair));
  expect(qinOffer(tea)).toBeUndefined();
  expect(validState({...s,proofChronicle:tea.proofChronicle})).toBe(false);
  pair.foundationJourney.whereabouts="away";
  expect(qinOffer(pair)).toBeUndefined();
  s=hall(hall(hall(dated(s,lastWinter),"wenIncense"),"sendGuard"),"judgeInk");
  const end=choose(choose(s,"qinAdmit"),"qinFar");
  expect(ties(end)).toEqual(ties(s));
  expect(qinOffer(migrateSave(end))).toBeUndefined();
  const duel=choose(s,"qinRefuse");
  expect(qinOffer(duel)?.fight).toBe("grudge");
  expect(choose(duel,"qinSpare",respond(duel)).status).toBe("alive");
  const death=choose(duel,"qinFall",["strike","strike","strike","strike"]);
  expect(migrateSave(death).death?.cause).toBe("listeningSnow");
  expect(qinOffer(death)).toBeUndefined();
});
