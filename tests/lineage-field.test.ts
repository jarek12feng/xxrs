import { varyRecordedMoves } from "../tools/foundation-route-update";
import { surveyAlreadyFunded } from "../tools/legacy-survey";
import { nightWatchLead } from "../src/nascent-journey/lesson-lead";
import { watchSpeech } from "../src/nascent-journey/witness-scenes";
import { it, expect } from 'vitest';
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from '../src/core';
import { roadMemories } from "../src/nascent-journey/road-memories";
import { actionReceipt } from "../src/action-feedback";
import { teachingGreeting } from "../src/golden-story/teaching";
import { actionSound } from '../src/action-sound';
import rawBlade from '../docs/verification/lifetime-1222/blade127.json';
const sword=varyRecordedMoves(rawBlade as Intent[]);
import { readSpring as spring, readBreath as breath } from "./read-thunder-routes";
import type { TeachingMove } from '../src/golden-story/teaching';

const paths = [
  ['blade',sword,createGame("沈青禾","sword",127,"perceptive","male"),"sword-parry"],
  ['spring',spring,createGame("林知远","wood",277,"sturdy","male"),"vein-flow"],
  ['breath',breath,createGame("江望舒","wood",541,"insightful","male"),"tide-still"],
] as const;
for (const [form,route,initial,sound] of paths) it(form+" 在会谷用本门功法接流护药，石案结算后原道途仍可走通",()=>{
  let s:State=initial;
  let serial=0, casts=0;
  function act(c:Intent) {
    if(s.outerSea.duel?.depth===2 && !s.outerSea.duel.turn) {
      const press=(from:State,i:number)=>dispatch(from,{type:"outerSea",action:{kind:"move",move:"discern"},id:"loop"+i});
      const first=press(s,1), second=press(first,2);
      expect(second.outerSea.duel).toBeTruthy();
      expect(actionSound(first,second,{type:"outerSea",action:{kind:"move",move:"discern"}})).toBe("false-pivot");
      const bait = structuredClone(first);
      Object.assign(bait.outerSea.duel!, {
        flanks: true, flow: "open", cadence: "discern.guard.sealAnchor.discern", turn: 4,
      });
      const sidestep = press(bait, 3);
      expect(sidestep).not.toBe(bait);
      expect(actionSound(bait,sidestep,{type:"outerSea",action:{kind:"move",move:"discern"}})).not.toBe("false-pivot");
      const safe=dispatch(second,{type:"outerSea",action:{kind:"withdraw"},id:"escape"});
      expect(safe.outerSea).toMatchObject({location:"ferry",cleared:1,prepared:true,duel:null});
      expect(safe.injury).toBe(s.injury);
      expect(validState(safe)).toBe(true);
      let risky=second;
      for(let j=3;j<=16 && risky.outerSea.duel;j++) risky=press(risky,j);
      expect(risky.outerSea.cleared).toBe(1);
    }
    const b=s.nascentSoul.thunder.battle;
    if(b?.kind==="tribulation" && !b.turn && !b.wave && !b.effect){
      let spam=s;
      for(let i=0;i<40 && spam.nascentSoul.thunder.battle;i++)
        spam=dispatch(spam,{type:"nascentSoul",action:{kind:"thunderMove",move:"discern",useHerbs:true},id:"repeat"+i});
      expect(spam.nascentSoul.thunder.battle).toBeFalsy();
      expect(spam.nascentSoul.thunder.cleared).toBe(false);
    }
    const n=dispatch(s,{...c,id:"trial"+serial++});
    expect(n).not.toBe(s);
    if(c.type==="nascentJourney"){
      const e=n.nascentJourney.ending;
      if(c.action.kind==="startKnock") expect(actionSound(s,n,c)).toBe("gate-awake");
      if(e.rounds.length>s.nascentJourney.ending.rounds.length && e.rounds.at(-1)?.operation){
        if(e.rounds.length===1 && e.snapshot?.breach) expect(actionSound(s,n,c)).toBe(form==="blade"?"gate-edge":"gate-flow");
        if(e.rounds.length===2 && e.snapshot?.guardPulse) expect(actionSound(s,n,c)).toBe("gate-pulse");
      }
    }
    if(c.type==="goldenStory" && c.action.kind==="practice" && n.goldenStory.teachings.length>s.goldenStory.teachings.length) {
      expect(actionReceipt(s,n,c)?.sceneLocal).toBe(true);
      const source=s.goldenStory.practice!.source;
      expect(teachingGreeting(n,source,n.goldenStory.teachingPracticeResults.at(-1))).not.toEqual(teachingGreeting(n,source));
    }
    if(c.type==="goldenStory" && c.action.kind==="practice" && c.action.move.includes("-cast-")){
      expect(actionSound(s,n,c)).toBe(sound);
      expect(n.month).toBe(s.month);
      expect(n.herbs).toBe(s.herbs);
      expect(validState(n)).toBe(true);
      s=migrateSave(JSON.parse(JSON.stringify(n)));
      casts++;
    } else s=n;
  }
  for(const c of route as Intent[]){
    if(c.type==="goldenStory" && c.action.kind==="practice" && /^(method-|ground-|pill)/.test(c.action.move)) continue;
    if (surveyAlreadyFunded(s, c)) continue;
    act(c);
    if(c.type!=="goldenStory"||c.action.kind!=="ask")continue;
    const topic=c.action.topic;
    if(topic==="spirit")continue;
    function tryMove(move:TeachingMove){act({type:'goldenStory',action:{kind:'practice',move}})}
    const cast=`${topic}-cast-${form}` as TeachingMove;
    const premature=()=>dispatch(s,{type:'goldenStory',action:{kind:'practice',move:cast},id:"blocked"});
    expect(premature()).toBe(s);
    if(topic==="pill"){
      tryMove("pillWarm");tryMove("pillVent");tryMove("pillCollect");
      expect(premature()).toBe(s);
      tryMove(form==="spring"?"pillHold":"pillWarm");
      if(form==="breath") tryMove("pillVent");
      tryMove(cast);
      if(form==="breath") tryMove("pillVent");
      tryMove("pillCollect");
    }else if(topic==="method"){
      tryMove("method-right");tryMove("method-release");
      tryMove(form==="spring"?"method-left":"method-right");
      if(form==='spring'){
        const without={...s,journey:{...s.journey,equipped:null}} as State;
        const used=dispatch(without,{type:"goldenStory",action:{kind:"practice",move:cast},id:"cutting"});
        expect(used.herbs).toBe(s.herbs-1);
      }
      tryMove(cast);tryMove('method-release');
    }else{
      tryMove("ground-inner");tryMove("ground-test");
      tryMove(form==="blade"?"ground-outer":form==="spring"?"ground-inner":"ground-open");
      tryMove(cast);
      if(form==="blade")tryMove('ground-transfer');
      tryMove('ground-test');
    }
    expect(s.goldenStory.teachings).toContain(topic);
  }
  expect(casts).toBe(3);
  const pages=roadMemories(s);
  expect(pages.at(-1)?.title).toBe(({blade:"半枚铜齿",spring:"抽芽的担架",breath:"船帮上两声回响"})[form]);
  expect(roadMemories(migrateSave(s))).toEqual(pages);
  expect(s.nascentJourney.ending.outcome).toBe(({blade:"ascend",spring:"stay",breath:"teach"})[form]);
  expect(validState(s)).toBe(true);
});

import { nascentJourneyQuote, type NascentJourneyMove } from '../src/nascent-journey/rules';
it("从旧剑院传脚谱，先救伤员能保住灯架。没看灯位不能传法，没架索仍要摸黑接人",()=>{
  let s=paths[0][2];
  for(const [i,c] of (sword as Intent[]).slice(0,622).entries())s=dispatch(s,{...c,id:'road'+i});
  function visit(start:State,...moves:NascentJourneyMove[]) {
    return moves.reduce((g,kind,i)=>{
      expect(nascentJourneyQuote(g,kind).error,kind).toBe("");
      const n=dispatch(g,{type:"nascentJourney",action:{kind},id:kind+i});
      expect(validState(n),kind).toBe(true);
      return n;
    },start);
  }
  expect(nightWatchLead(s)).toBeUndefined();
  const yard=visit(s,"visitSwordyard","readJiWatch","old-lamp-inspect");
  expect(nightWatchLead(yard)).toContain("背人过桩");
  expect(watchSpeech(yard)).toContain("木桩");
  expect(nascentJourneyQuote(yard,"teachLampWatch").error).toContain("肩高");
  const ready=visit(yard,"old-lamp-measure");
  const trained=migrateSave(visit(ready,"teachLampWatch"));
  expect(trained.month).toBe(ready.month+1);
  expect(nightWatchLead(trained)).toBeUndefined();
  expect(watchSpeech(trained)).toContain("副索");
  expect(nascentJourneyQuote(trained,"teachLampWatch").error).toBeTruthy();
  const aid=(state:State)=>visit(state,"returnHome","visitFerry","visitGate","halfOpen","carryInjured");
  expect(aid(ready).nascentJourney.oldSites?.bank).toBe("dark");
  expect(aid(trained).nascentJourney.oldSites?.bank).toBe("both");
});
