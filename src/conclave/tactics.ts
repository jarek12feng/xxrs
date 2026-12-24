import { roadEcho } from "./road-omens";
import { studyExchange } from "./tide-study";
import { learnedCounter } from "../field-signs/masters";
import type { State } from '../world';
import type { Move, CombatAdjustment } from '../combat';
import { deepBell, deepTell } from "./old-debt/bell-combat";
import { snowTell } from "./shadow-trail/combat";
import { conclavePhase } from './phases';
/** Visible phase, prior move and preparation feed both the quote and resolution. */
export function conclaveTactics(s:State,move:Move){
 const d=s.conclave.duel,phase=conclavePhase(s),adjustments:CombatAdjustment[]=[];
 if(!d || !phase)return {cue:'',adjustments};
 const add=(damage:number,incoming:number,note:string)=>adjustments.push({phase:'exchange',damage,incoming,note});
 if(s.conclave.preparation==='ward' && move==='guard' && d.effect==='discern')add(0,-5,'守势演练：辨后接守，承伤 −5。');
 if(s.conclave.preparation==='insight' && move==='strike' && d.effect==='discern')add(8,0,'潮阵推演：辨后抢攻，伤害 +8。');
 const road=roadEcho(s,phase);
 if(road && road.move===move)add(road.damage,road.incoming,road.note);
 const lesson=studyExchange(s,move);
 if(lesson)adjustments.push(lesson);
 const tide = learnedCounter(s,"gu",d.effect,move,d.turn,false);
 if(tide)add(tide.damage,tide.incoming,tide.note);
 if(d.kind==='contest' && d.index===0){
  if(!d.turn && move==="discern" && s.foundationJourney.board.wins.includes("rank5"))
    add(9,-4,"试剑榜争魁时见过这道逆纹，你抢在合印前踏住阵脚。");
  if(!phase.late){
   if(d.effect==="guard") {
     if(move==="guard")add(-12,8,"暗潮绕到背后，两臂收得太迟。");
     if(move==="discern")add(0,0,"你看见倒流的水，侧身让过暗潮。");
     if(move==="strike")add(4,4,"你抢在暗潮近身前出手，后腰也挨了一击。");
   } else if(move==='strike')add(d.effect==='discern'?16:-12,d.effect==='discern'?-4:3,d.effect==='discern'?'沿辨出的印隙抢攻。':'护势卸力，贸然抢攻受阻。');
   if(move==='guard')add(-2,-3,'稳守消磨护势。');
  }else{
   if(move==='guard')add(-4,-8,'接住散印推掌，收敛攻势以待反击。');
   if(move==='strike')add(d.effect==='guard'?16:8,d.effect==='guard'?-4:5,d.effect==='guard'?'借上合接掌反击。':'护印已散，近身抢攻也承受掌劲。');
   if(move==='discern')add(0,-2,'辨清推掌方向，略减承伤。');
  }
 }else if(d.kind==='contest' && d.index===1){
  if(phase.mode==='windup'){
   if(move==='strike')add(7,3,'抢先打断蓄势，下合剑势减弱。');
   if(move==='discern')add(-3,-3,'辨明真剑，为下一合留出破绽。');
  }else if(phase.mode==='release'){
   add(d.effect==='discern' && move==='strike'?18:0,d.effect==='strike'?-6:d.effect==='discern'?-4:7,'霜剑落势，上一合的应对改变这一击。');
   if(move==='guard')add(-3,-8,'以守势接住蓄势剑光。');
  }else if(phase.mode==='quick'){
   if(move==='guard')add(-4,-8,'接住近身短剑，保留气势。');
   if(move==='strike')add(8,5,'与近身剑争先，以伤换攻。');
  }else if(phase.mode==='recover'){
   if(move==='strike')add(12,-2,'趁回剑调息追击。');
   if(move==='discern')add(3,-5,'追踪剑影，稳住下合应对。');
  }else{
   if(move==='strike')add(-8,5,'追逐虚影，攻势落空。');
   if(move==='discern')add(5,-5,'分清霜影，下一合仍可沿影拆招。');
   if(move==='guard')add(-3,-5,'不随虚影进退，守住自身。');
  }
 }else if(d.kind==='contest' && d.index===3){
  if(phase.mode==='surge')add(0,(d.effect==='discern'?-10:8)+(move==='guard'?-8:0),'先前辨露能削弱引潮掌劲，守势可接住余潮。');
  else if(move==='strike')add(10,4,'趁凝露未成抢攻，也须承受近身潮劲。');
  else if(move==='discern')add(2,-4,'辨出露纹流向，为下一合接潮留出余地。');
 }else if(d.kind==='contest'){
  if(phase.seal){
   if(move===phase.seal.move)add(-10,5,phase.seal.form.caught);
   else add(5,-2,phase.seal.form.opening);
  }
 }else if(d.index===1){
  if(phase.mode==='surge'){
   const read=d.effect==='discern';
   const pressure=(s.conclave.attuned?8:16)-(read?8:0)-(move==='guard'?8:0);
   const cue=s.conclave.attuned?'定神珠挡去一层阵压。':'阵压直冲识海。';
   add(0,pressure,cue+(read?'你已辨清阵路，避开了正面一击。':'先辨阵路或当面守势，可以卸力。'));
   if(read && move==='strike')add(6,0,'顺着亮起的暗纹，一击打在阵隙上。');
   if(read && move==='discern')add(-10,0,'多看了一眼，阵隙已经合拢。');
  }
  if(move==='strike' && d.effect!=='discern')add(6,4,'抢攻阵枢，承担额外反震。');
 }else if(phase.mode==='surge'){
  if(move==='guard')add(-2,-5,'稳守接住潮击。');
  if(move==='strike' && d.effect!=='discern')add(5,4,'迎潮抢攻，以承伤换推进。');
 }
 if(phase.window?.move === move)add(phase.window.damage,phase.window.incoming,phase.window.note);
 const bell=deepBell(s,move);
 if(bell)add(bell.damage,bell.incoming,bell.note);
 const echo = d.kind === "contest" ? snowTell(s.conclave.snowCase?.art,d) : deepTell(s);
 return {cue:`${phase.title}。${phase.next}${echo}${road?.cue??""}`,adjustments};
}
