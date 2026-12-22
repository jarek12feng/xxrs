import { it, expect } from 'vitest';
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from '../src/core';
import { actionSound } from '../src/action-sound';
import sword from '../docs/verification/lifetime-1222/blade127.json';
import spring from '../docs/verification/two-paths-1222/spring277.json';
import breath from '../docs/verification/two-paths-1222/breath541.json';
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
    if(c.type==="goldenStory" && c.action.kind==="practice" && /^(method-|ground-)/.test(c.action.move)) continue;
    act(c);
    if(c.type!=="goldenStory"||c.action.kind!=="ask")continue;
    const topic=c.action.topic;
    if(topic!=="ground" && topic!=="method")continue;
    function tryMove(move:TeachingMove){act({type:'goldenStory',action:{kind:'practice',move}})}
    const cast=`${topic}-cast-${form}` as TeachingMove;
    const premature=()=>dispatch(s,{type:'goldenStory',action:{kind:'practice',move:cast},id:"blocked"});
    expect(premature()).toBe(s);
    if(topic==="method"){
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
  expect(casts).toBe(2);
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
  const yard=visit(s,"visitSwordyard","readJiWatch","old-lamp-inspect");
  expect(nascentJourneyQuote(yard,"teachLampWatch").error).toContain("肩高");
  const ready=visit(yard,"old-lamp-measure");
  const trained=migrateSave(visit(ready,"teachLampWatch"));
  expect(trained.month).toBe(ready.month+1);
  expect(nascentJourneyQuote(trained,"teachLampWatch").error).toBeTruthy();
  const aid=(state:State)=>visit(state,"returnHome","visitFerry","visitGate","halfOpen","carryInjured");
  expect(aid(ready).nascentJourney.oldSites?.bank).toBe("dark");
  expect(aid(trained).nascentJourney.oldSites?.bank).toBe("both");
});
