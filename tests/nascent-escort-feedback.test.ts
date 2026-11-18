import {it,expect} from 'vitest';
import {dispatch,validState,type State} from '../src/core';
import {escortCheckpoint} from '../docs/nascent-escort-feedback-20261118/checkpoint';
import {crossingQuote,crossingView,type CrossingMove} from '../src/nascent-soul/crossing';
let id=0;
function player(initial:State){let s=initial;return {get state(){return s;},move(move:CrossingMove){s=dispatch(s,{type:'nascentSoul',action:{kind:'crossing',move},id:`escort-test-${++id}`});expect(validState(s)).toBe(true);}};}
it.each(['near','eddy'])('%s收势零成本，数据回放后保留舟位并能续行',run=>{
 const s=escortCheckpoint(run),p=player(s);
 if(run==='near')p.move('main');p.move('release');
 expect(p.state.month).toBe(s.month);expect(p.state.stones).toBe(s.stones);expect(p.state.injury).toBe(0);
 const saved=structuredClone(p.state);expect(saved.nascentSoul.crossing.position).toBe(run==='near'?'near':'eddy');
 expect(crossingQuote(saved,'advance').error).not.toBe('');
 const resumed=player(saved);resumed.move(run==='near'?'main':'shore');resumed.move('advance');
 if(run==='near'){resumed.move('shore');resumed.move('advance');}
 expect(resumed.state.nascentSoul.ability).toBe('done');expect(resumed.state.month).toBe(s.month+(run==='near'?2:1));
});
it('广域两段四月；镇潮印与侧岸连续引航两月，无额外实物奖',()=>{
 for(const run of ['near','seal']){const s=escortCheckpoint(run),p=player(s);
 if(run==='near')p.move('wide');else{p.move('seal');p.move('shore');}
 p.move('advance');if(run==='near')p.move('advance');
 expect(p.state.nascentSoul.ability).toBe('done');expect(p.state.month-s.month).toBe(run==='near'?4:2);expect(p.state.stones).toBe(s.stones);expect(crossingQuote(p.state,'advance').error).toContain('不必重做');}
});
it('缺镇潮印不能施印，收回器物使原镇流失效，可改分段继续',()=>{
 expect(crossingQuote(escortCheckpoint('near'),'seal').error).toContain('装配镇潮印');
 const s=escortCheckpoint('seal-detached');expect(s.nascentSoul.crossing.seal).toBe(true);expect(crossingView(s).fixed).toBe(false);expect(crossingQuote(s,'advance').error).toContain('主潮');
 const p=player(s);p.move('release');p.move('main');p.move('advance');p.move('shore');p.move('advance');expect(p.state.nascentSoul.ability).toBe('done');
});
