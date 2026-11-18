import {expect,it} from 'vitest';import {lizhaoSetbackFeedback} from '../src/lizhao/setback-feedback';import {dispatch} from '../src/core';import {innerFeedbackCheckpoint} from '../docs/late-inner-feedback-20261118/checkpoint';
it.each(['inner','assay','han','han-won'])('公开命令可达%s检查点',mode=>{const s=innerFeedbackCheckpoint(mode);expect(s.status).toBe('alive');expect(s.lizhao.duel).toBeNull();expect(s.lizhao.location).toBe(mode==='inner'?'inner':mode==='assay'?'chamber':mode==='han'?'harbor':'bay');});
it('内层开战后撤回不加伤、不重发辅药，外层仍开通',()=>{
 let s=innerFeedbackCheckpoint(),i=0;const act=(action:Extract<Parameters<typeof dispatch>[1],{type:'lizhao'}>['action'])=>{s=dispatch(s,{type:'lizhao',action,id:`inner-retreat-${++i}`});};act({kind:'fight'});act({kind:'move',move:'guard'});const herbs=s.herbs,injury=s.injury;act({kind:'withdraw'});expect(s.status).toBe('alive');expect(s.injury).toBe(injury);expect(s.herbs).toBe(herbs);expect(s.lizhao.outerCleared).toBe(true);expect(s.lizhao.reagent).toBe(0);expect(s.lizhao.location).toBe('harbor');expect(s.lizhao.last).toContain('定性药池');expect(s.lizhao.last).not.toContain('伏潮湾');expect(lizhaoSetbackFeedback(s)?.speech.join()).toContain('还没取到定性辅药');act({kind:'leave'});act({kind:'visit'});s=JSON.parse(JSON.stringify(s));expect(lizhaoSetbackFeedback(s)?.detail).toContain('内层辅药未取');act({kind:'enter'});expect(s.lizhao.location).toBe('inner');
});
it('内层与韩战可按实时预览安全取胜，致死分支不可重试',async()=>{
 const {chooseLizhaoMove}=await import('../tools/lizhao-fixture');
 for(const mode of ['inner','han']){
  let s=innerFeedbackCheckpoint(mode),i=0;const act=(action:Extract<Parameters<typeof dispatch>[1],{type:'lizhao'}>['action'])=>{const next=dispatch(s,{type:'lizhao',action,id:`plan-${mode}-${++i}`});expect(next).not.toBe(s);s=next;};
  if(mode==='han')act({kind:'respond',response:'ambush'});act({kind:'fight'});while(s.lizhao.duel){const move=chooseLizhaoMove(s);act({kind:'move',move});}expect(s.status).toBe('alive');expect(mode==='inner'?s.lizhao.cleared:s.lizhao.pursuit==='defeated').toBe(true);
 }
 let s=innerFeedbackCheckpoint(),i=0;s=dispatch(s,{type:'lizhao',action:{kind:'fight'},id:'lethal-start'});while(s.lizhao.duel&&s.status==='alive'&&i<30)s=dispatch(s,{type:'lizhao',action:{kind:'move',move:'guard'},id:`lethal-${++i}`});expect(s.status).toBe('dead');expect(dispatch(s,{type:'lizhao',action:{kind:'recover'},id:'no-resurrection'})).toBe(s);
});
it('十八合辨影存活超时说明耗损，不将零毒说成残毒，疗程不变',()=>{
 let s=innerFeedbackCheckpoint(),i=0;const act=(action:Extract<Parameters<typeof dispatch>[1],{type:'lizhao'}>['action'])=>{s=dispatch(s,{type:'lizhao',action,id:`timeout-${++i}`});};act({kind:'fight'});for(let n=0;n<18;n++)act({kind:'move',move:'discern'});
 expect(s.status).toBe('alive');expect(s.lizhao.recovery).toBe(true);expect(s.lizhao.last).toContain('十八合未破阵');expect(s.lizhao.last).not.toContain('需排出残毒');expect(lizhaoSetbackFeedback(s)?.speech.join()).toContain('丹元已经耗损');
 s.log[0]!.text='你循退路回港，伤势 +2，需排出残毒。已通道路、主药、辅药、法门都保留；治伤后可再作选择。';expect(lizhaoSetbackFeedback(s)?.speech.join()).toContain('丹元已经耗损');const month=s.month,herbs=s.herbs;act({kind:'recover'});expect(s.month).toBe(month+3);expect(s.herbs).toBe(herbs-2);expect(s.injury).toBe(0);expect(lizhaoSetbackFeedback(s)?.title).toContain('丹元已稳');
});

it('胜后带药回港会失去当场处置雇契的机会', async () => {
 const { lizhaoOptions } = await import('../src/lizhao/view');
 const before = innerFeedbackCheckpoint('han-won');
 const retreat = lizhaoOptions(before).find(row => row.action.kind === 'withdraw');
 expect(retreat?.label).toContain('须重新赴约');
 const after = dispatch(before, { type: 'lizhao', action: { kind: 'withdraw' }, id: 'leave-after-winning' });
 expect(after.lizhao.pursuit).toBe('warned');
 expect(after.lizhao.last).toContain('带着雇契脱身');
 expect(after.month).toBe(before.month);
 expect(after.lizhao.reagent).toBe(before.lizhao.reagent);
});

it.each(['ambush', 'company'] as const)('韩战按%s的实际行动说明首合攻守', response => {
  let state = innerFeedbackCheckpoint('han');
  const act = (action: Extract<Parameters<typeof dispatch>[1], {type:'lizhao'}>['action']) => {
    state = dispatch(state, {type:'lizhao', action, id:'han-feedback-'+action.kind});
  };
  act({kind:'respond', response});
  act({kind:'fight'});
  expect(state.lizhao.last).not.toContain('积毒');
  act({kind:'move', move:'discern'});
  expect(state.lizhao.last).toContain(response === 'company' ? '横桨挡开刀背' : '在浅礁错了半步');
  expect(state.lizhao.last).not.toContain('积毒');
});
