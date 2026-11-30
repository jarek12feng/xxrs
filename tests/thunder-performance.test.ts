import { expect, it } from 'vitest';
import { thunderSequence, type ThunderMoment } from '../src/nascent-soul/thunder-performance';
const base: ThunderMoment = { kind:'tribulation',wave:0,channelingPhase:undefined,serial:1,outcome:'ongoing',cleared:false,emerged:false,month:3543,alive:true,hero:'male',realm:2,power:{hp:100,damage:50,armor:20},limit:6000 };
it('正式开劫与换重有各自演出；试雷和普通合不播放高潮',()=>{
  const channeling = {...base,kind:undefined,channelingPhase:2,month:3537};
  expect(thunderSequence(channeling,base).map(b=>b.stage)).toEqual(['gather','body']);
  expect(thunderSequence({...base,kind:undefined,realm:3},{...base,wave:2})).toEqual([]);
  expect(thunderSequence(base,{...base,wave:1,serial:2})).toMatchObject([{stage:'mind'}]);
  expect(thunderSequence({...base,wave:1},{...base,wave:2})).toMatchObject([{stage:'unity'}]);
  expect(thunderSequence(base,{...base,serial:2})).toEqual([]);
  expect(thunderSequence({...base,kind:'practice'},{...base,kind:undefined})).toEqual([]);
});
it('成功、退劫、存活败退和死亡严格分开；重载相同成果不重放',()=>{
  const won: ThunderMoment = {...base,kind:undefined,cleared:true,realm:3,serial:2,outcome:'win'};
  expect(thunderSequence(base,won).map(b=>b.stage)).toEqual(['silence','dawn','rise']);
  expect(thunderSequence(won,won)).toEqual([]);
  expect(thunderSequence(base,{...won,serial:22})).toEqual([]);
  expect(thunderSequence(base,{...won,month:3552,emerged:true})).toEqual([]);
  expect(thunderSequence(base,{...base,kind:undefined})[0]?.title).toBe('撤阵退劫');
  expect(thunderSequence(base,{...base,kind:undefined,serial:2,outcome:'loss'})[0]?.title).toContain('暂退养伤');
  expect(thunderSequence(base,{...base,kind:undefined,alive:false,outcome:'loss'})).toEqual([]);
});

it('突破所得只读真实快照，不重放旧突破或为失败制造收益',async()=>{
 const {thunderGrowth}=await import('../src/nascent-soul/thunder-performance');
 const after={...base,realm:3 as const,cleared:true,limit:12000,power:{hp:200,damage:100,armor:50}};
 expect(thunderGrowth(base,after)).toEqual([
  {label:'下场交锋气势',before:100,after:200},
  {label:'基础伤害',before:50,after:100},
  {label:'基础减伤',before:20,after:50},
  {label:'寿元上限（年）',before:500,after:1000},
 ]);
 expect(thunderGrowth(after,after)).toEqual([]);
 expect(thunderGrowth(base,{...after,alive:false})).toEqual([]);
});
