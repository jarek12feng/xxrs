import type { State } from '../world';
import type { TeachingMove, TeachingPractice } from './teaching';
export interface SpiritPractice { anchored:boolean; echoes:0|1|2; pressure:0|1|2 }
export const freshSpiritPractice = (step:0|1=0):SpiritPractice => ({anchored:false,echoes:0,pressure:step===1?2:0});
export function validSpiritPractice(x:unknown):x is SpiritPractice {
 const v=x as SpiritPractice;
 return !!v && typeof v.anchored==='boolean' && [0,1,2].includes(v.echoes) && [0,1,2].includes(v.pressure);
}
export const spiritChoices:readonly {move:TeachingMove;label:string}[] = [
 {move:'anchor',label:'守住本念'},
 {move:'listen',label:'逐股听辨'},
 {move:'split',label:'运分念诀 · 识压上升'},
 {move:'ease',label:'收息缓压'},
 {move:'herb',label:'灵草护神 · 灵草2'},
 {move:'close',label:'收念重来 · 放下线索，重新稳住本念'},
 {move:'confirm',label:'放开试阵 · 检验护神与听辨'},
];
/** Quote and settlement share this resolver; local manipulations consume no world months. */
export function spiritPracticeQuote(s:State,move:TeachingMove) {
 const p=s.goldenStory.practice;
 const current=p?.spirit;
 let error='',herbs=0,failed=false,passed=false;
 let note='';
 const next:SpiritPractice={...(current??freshSpiritPractice())};
 if(!p || p.topic!=='spirit' || !current || !spiritChoices.some(c=>c.move===move)) error='当前没有这项听潮操作';
 else if(move==='split' && s.spirit.manual!=='learned') error='须先研修分念诀';
 else if(move==='herb' && next.anchored && next.pressure===0) error='本念已稳，识压已散，无须再耗灵草';
 else if(move==='herb' && s.herbs<2) error='需灵草2；也可收息缓压，不耗物资';
 if(error)return {error,herbs,next,failed,passed,note};
 switch(move){
 case 'anchor':next.anchored=true;next.pressure=Math.max(0,next.pressure-1) as 0|1|2;note='中央细光稳住，识压缓下一层；已辨回声仍留在案上。';break;
 case 'listen':
  if(!next.anchored || next.pressure===2){
   note=!next.anchored ? '你循回声探过去，石心的细光跟着偏了，原处也失了响。' : '石心的光还定着，横潮却已压到耳边；再听时，回声被潮响盖了过去。';
   failed=true;next.pressure=2;next.echoes=Math.max(0,next.echoes-1) as 0|1;note+=`还剩${next.echoes}股可辨。`;
  }
  else {next.echoes=Math.min(2,next.echoes+1) as 1|2;next.pressure=Math.min(2,next.pressure+(p!.step===1?1:0)) as 0|1|2;note=p!.step===1?'你记下一股横潮回声，横潮也添了一层识压。':'一股回声的来去显在石案上，另一股仍可接着听辨。';}break;
 case 'split':next.echoes=2;next.pressure=Math.min(2,next.pressure+1) as 1|2;note='两缕神念同时追到两股回声，线索齐了；识压也随分念上升，中心仍须有人守住。';break;
 case 'ease':next.pressure=0;note='你缓下呼吸，让识压散去；本念与已辨线索都还在。';break;
 case 'herb':herbs=2;next.anchored=true;next.pressure=0;note='灵草护住中央一念，识压散去；两侧已辨的线索没有丢失。';break;
 case 'close':next.anchored=true;next.pressure=0;next.echoes=0;note='你收回神念，石案两侧线索消去，中心重新稳住；可以另换办法。';break;
 case 'confirm':
  passed=next.anchored && next.echoes===2 && next.pressure<=1;
  if(passed)note=p!.step===0?'初试中，你护住自身也辨清了两股回声。传讲人转动听潮石：横潮压来，逐股听辨时识压会随之增加，再亲手接住这次变化。':'横潮穿过石案，你守住本念，两股回声仍清楚可辨。护神与运神，这回都由你自己接住了。';
  else {
   note=!next.anchored ? '闸一放，石心的细光先被推离原位。'
    : next.pressure===2 ? '你在横潮抵住耳门时放了闸，两股潮声叠在一起，盖过了石里的回响。'
    : '闸已放开，一侧石纹仍暗着。潮过去时，那一侧没有回声应和。';
   failed=true;next.pressure=2;next.echoes=Math.max(0,next.echoes-1) as 0|1;note+=`还剩${next.echoes}股可辨。`;
  }break;
 }
 return {error,herbs,next,failed,passed,note};
}
export function spiritPracticeView(p:TeachingPractice) {
 return {title:p.step===0?'听潮石':'横潮实测',clue:p.step===0?'石心一豆细光，两侧各有一列暗纹。放开试阵时，要稳住石心、照见两侧回纹。':'横潮从石案一侧扫来。石心还看得见，两侧的细响却时断时续。',visual:'本念与双声'};
}
