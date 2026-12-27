import type { State } from "../world";
import { resolveTurn, startRealmBattle, type Move, type BattleOutcome } from "../combat";
import { readiness } from "../combat/game";
import { artifactReady } from "../equipment/control";
import { qinLife } from "./history";

export type Fight="blades"|"shadow"|"grudge";
type Tell = readonly [Move,string];
const patterns:Record<Fight,readonly Tell[]>={
  blades:[
    ["guard","刀背先动，长刀自下撩起，直奔双膝。"],
    ["discern","刀光分作三道，只有一道带着水珠。"],
    ["guard","她换手压刀，青砖在脚下裂开。"],
    ["discern","她等着你使折锋诀。刀下还藏着第二道影子！"],
    ["strike","刀锋钉入青砖，她抬肘拔刀，肋下空了。"],
    ["strike","听雪脱手，趁她还未接住！"],
  ],
  shadow:[
    ["discern","红衣掠过。岸上三个脚印，只有一处沙粒还在下陷。"],
    ["guard","两枚透骨钉贴着水面齐至。"],
    ["strike","他俯身摸向箭囊，空门大开。"],
    ["guard","袖弩机簧一响，弩箭已到胸前。"],
    ["discern","烟里现出两条退路，细线正从你脚下绷紧。"],
    ["strike","他弃弩翻身，背心尽露。"],
  ],
  grudge:[
    ["discern","雪上有两行足印，鞘口却在身后响了一声。"],
    ["strike","听雪离鞘半寸，趁她尚未拔刀！"],
    ["guard","飞雪齐断，刃风正压向心口。"],
    ["discern","她反握刀柄，余光落在你的后手上。"],
    ["guard","一线红光穿过雪幕，直取咽喉。"],
    ["strike","她踏碎山石，脚下失了根。"],
  ],
};

export function qinFight(s:State, kind:Fight, moves:readonly Move[]) {
  const pattern=patterns[kind];
  if(!Array.isArray(moves) || moves.length>pattern.length) return;
  const force=readiness(s,1), main=s.journey.main;
  const entries=s.proofChronicle?.entries??[];
  const has=(key:string)=>entries.some(e=>e.fact===key);
  const elder=s.realm===3 && (kind==="shadow" || qinLife(entries,s.month).stage!=="元婴");
  const enemy=kind==="grudge"?188:kind==="shadow"?136:155;
  let battle=startRealmBattle(s,readiness(s).hp,enemy,elder?2:s.realm);
  let outcome:BattleOutcome="ongoing", note="";
  const unit=battle.combatScale!;
  const sword=s.journey.equipped==="sword", vial=s.journey.equipped==="vial";
  const charm=s.treasures.artifacts.some(t=>artifactReady(s,t));
  for(const [i,move] of moves.entries()){
    if(outcome!=="ongoing" || !["guard","strike","discern"].includes(move))return;
    const counter=kind!=="shadow" && i===3 && move==="strike" && moves[i-1]==="guard" && has("bloodEdge");
    const correct=!counter && (pattern[i]![0]===move || elder);
    const edge=correct && main==="blade" && move==="strike";
    const read=correct && main==="breath" && move==="discern";
    const heal=correct && main==="spring" && move==="guard";
    const aid=kind==="shadow" && i===0;
    const lesson=i===0 && kind==="blades" && has("qinLesson");
    const bonus=(edge?14:0)+(read?10:0)+(sword && move==="strike"?6:0)+(lesson?8:0);
    const damage=correct ? 31+Math.min(9,Math.floor(force.damage/7))+bonus : 2;
    const incoming=aid ? 0 : correct ? Math.max(1,(kind==="grudge"?12:8)-Math.floor(force.armor/8)-(charm?2:0)) :
      (counter?43:32)+(kind==="grudge"?10:0);
    const healing=heal?Math.min((vial?14:8)*unit,battle.maxHp!-battle.hp):0;
    const step=resolveTurn(battle,{damage:damage*unit,incoming:incoming*unit,healing,herbs:0},
      {turnLimit:pattern.length,resolution:"journey"});
    battle=step.battle;
    outcome=step.outcome;
    const effect=counter?"听雪截断折锋诀":elder?"分念制敌":aid?"秦照晚替你截下暗器":
      !correct?"失招":lesson?"逆水刀旧招":edge?"剑气抢锋":read?"听息辨影":heal?"长春护脉":"破招";
    note=effect+" · 削势 "+step.damage+" · 承伤 "+step.incoming+(step.healing?" · 回气 "+step.healing:"");
  }
  const next=pattern[battle.turn];
  return {battle,outcome,note,tell:next?.[0],clue:elder?"分出一念，即可制住对手。":next?.[1]??""};
}
