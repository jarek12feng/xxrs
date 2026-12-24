import {it,expect} from 'vitest';
import {remainingSetbackCheckpoint} from '../docs/remaining-setback-review-20261118/checkpoint';
import {journeyPlayer} from '../tools/foundation-journey-checkpoint';
import {foundationSetback} from '../src/foundation-journey/setback-feedback';
import {migrateSave, validState} from '../src/core';
it.each([
  [["strike", "guard"], "held"],
  [["strike", "guard", "discern"], "answered"],
] as const)("回合前有来势描写时仍能辨认归绳 %j", (moves, expected) => {
  const p = journeyPlayer(remainingSetbackCheckpoint("rescue"));
  p.act({ kind: "battle", battle: "rescue" });
  for (const move of moves) p.act({ kind: "move", move });
  if (expected === "answered") {
    expect(p.state.foundationJourney.last).toContain("归绳稳住");
    expect(p.state.foundationJourney.last).not.toContain("支点重新没了进去");
  }
  p.act({ kind: "withdraw" });
  const restored = migrateSave(JSON.parse(JSON.stringify(p.state)));
  expect(foundationSetback(restored)?.rescueLine).toBe(expected);
});
it.each(['rescue','deer-zero','deer'])('%s公开检查点败退、离返与恢复重试',run=>{
 const p=journeyPlayer(remainingSetbackCheckpoint(run)),battle=run==='rescue'?'rescue':'deer';
 if(run==='deer-zero')expect(p.state.herbs).toBe(0);
 p.act({kind:'battle',battle});let count=0;
 while(p.state.foundationJourney.duel&&count++<12)p.act({kind:'move',move:'strike'});
 expect(p.state.injury).toBe(2);expect(p.state.status).toBe('alive');
 expect(p.state.foundationJourney.last).toMatch(/^(气势耗尽|十二合已尽)/);
 const result=foundationSetback(p.state)!;expect(result.outcome).toBe('loss');
 if(battle==='deer'){expect(result.scene).toContain('寒髓还没有取出');expect(result.scene).toContain('旧门已有的决定');expect(result.speech).not.toContain('阵口');}
 if(run==='deer-zero')expect(result.recovery).toContain('无灵草');
 p.act({kind:'travel',destination:'inn',mode:'land'});p.act({kind:'travel',destination:battle==='deer'?'snow':'frontier',mode:'land'});
 expect(foundationSetback(structuredClone(p.state))?.battle).toBe(battle);
 p.send({type:'advance',activity:'rest',months:2});if(p.state.stones<40)p.send({type:'advance',activity:'work',months:1});
 p.act({kind:'battle',battle});
 const moves=run==='rescue'?['guard','discern','strike','guard','guard','discern']:run==='deer-zero'?['guard','strike','discern','strike','discern']:['discern','strike','guard','strike','discern'];
 for(const move of moves as ('guard'|'strike'|'discern')[])p.act({kind:'move',move});
 expect(p.state.foundationJourney.won).toContain(battle);expect(foundationSetback(p.state)).toBeUndefined();expect(validState(p.state)).toBe(true);
});
it('鹿群前主动撤退回应采髓，保留旧门结局',()=>{
 const p=journeyPlayer(remainingSetbackCheckpoint('deer'));p.act({kind:'battle',battle:'deer'});p.act({kind:'move',move:'guard'});p.act({kind:'withdraw'});
 expect(p.state.injury).toBe(0);expect(foundationSetback(p.state)?.speech).toContain('鹿群');expect(p.state.foundationJourney.sides.snow.outcome).toBe('protect');
});

it('古道归绳只记最近一次接应，能从保存的战况认出真正收到的回讯', () => {
 const p = journeyPlayer(remainingSetbackCheckpoint('rescue'));
 p.act({kind:'battle', battle:'rescue'});
 p.act({kind:'move', move:'guard'});
 p.act({kind:'move', move:'discern'});
 while(p.state.foundationJourney.duel) p.act({kind:'move', move:'strike'});
 expect(foundationSetback(p.state)?.rescueLine).toBe('answered');
 expect(foundationSetback(p.state)?.scene).toContain('白布结在你掌边轻轻跳了两下');
 p.act({kind:'travel',destination:'inn',mode:'land'});
 p.act({kind:'travel',destination:'frontier',mode:'land'});
 expect(foundationSetback(JSON.parse(JSON.stringify(p.state)))?.rescueLine).toBe('answered');
 p.send({type:'advance',activity:'rest',months:2});
 p.send({type:'advance',activity:'work',months:1});
 p.act({kind:'battle', battle:'rescue'});
 p.act({kind:'move', move:'guard'});
 p.act({kind:'withdraw'});
 expect(foundationSetback(p.state)?.rescueLine).toBe('held');
 p.act({kind:'battle', battle:'rescue'});
 p.act({kind:'withdraw'});
 expect(foundationSetback(p.state)?.rescueLine).toBe('slack');
});
