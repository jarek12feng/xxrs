import {expect,it} from 'vitest';import {dispatch,type Intent} from '../src/core';import {lateFailureCheckpoint} from '../docs/remaining-task-failures-20261118/late-checkpoint';import {lizhaoSetbackFeedback} from '../src/lizhao/setback-feedback';
it('离照残毒与排毒后回应跨离返重载保留，再开战截断',()=>{
 let s=lateFailureCheckpoint(),serial=0;const send=(intent:Intent)=>{const n=dispatch(s,{...intent,id:`lizhao-return-${++serial}`});expect(n).not.toBe(s);s=n;};
 send({type:'lizhao',action:{kind:'fight'}});while(s.lizhao.duel)send({type:'lizhao',action:{kind:'move',move:'guard'}});
 expect(lizhaoSetbackFeedback(s)?.speech.join()).toContain('潮毒还没散');expect(lizhaoSetbackFeedback(s)?.detail).toContain('耗灵草2');expect(lizhaoSetbackFeedback(s)?.detail).toContain('当前伤势 2');
 send({type:'lizhao',action:{kind:'leave'}});send({type:'lizhao',action:{kind:'visit'}});s=JSON.parse(JSON.stringify(s));expect(lizhaoSetbackFeedback(s)?.detail).toContain('调息三月');
 send({type:'lizhao',action:{kind:'recover'}});expect(lizhaoSetbackFeedback(s)?.title).toContain('残毒已清');
 send({type:'lizhao',action:{kind:'leave'}});send({type:'lizhao',action:{kind:'visit'}});expect(lizhaoSetbackFeedback(s)?.title).toContain('残毒已清');
 send({type:'lizhao',action:{kind:'enter'}});send({type:'lizhao',action:{kind:'fight'}});expect(lizhaoSetbackFeedback(s)).toBeNull();send({type:'lizhao',action:{kind:'withdraw'}});expect(lizhaoSetbackFeedback(s)?.title).toContain('收势归港');
});
it('不足材料清楚显示缺口，无残毒无明确恢复史不虚构',()=>{
 const s=lateFailureCheckpoint();expect(lizhaoSetbackFeedback(s)).toBeNull();s.lizhao.location='harbor';s.lizhao.recovery=true;s.herbs=0;expect(lizhaoSetbackFeedback(s)?.detail).toContain('还缺2草');s.lizhao.recovery=false;s.log=[];expect(lizhaoSetbackFeedback(s)).toBeNull();
});
