import type { State } from "../world";
import {
  applyCombatArt, combatArts, combatArtHerbs, resolveTurn, startRealmBattle,
  type Move, type BattleOutcome, type BattleState, type CombatArt,
} from "../combat";
import { gameArtContext, gameArtError, gameArts, readiness } from "../combat/game";
import { duelExchange } from "../combat/duel";
import { nextRival, openRival, rivalIntent } from "../combat/rivals";
import { artifactReady } from "../equipment/control";
import { qinLife } from "./history";

export type Fight="blades"|"shadow"|"grudge";
export type QinMove = Move | CombatArt;
const opponents = { blades: "秦照晚", shadow: "伏弩客", grudge: "秦照晚（生死战）" };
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

// This six-move path is replayed before settlement. Only expend resources local to the bout.
function artContext(s: State, kind: Fight, battle: BattleState, previous?: Move) {
  return gameArtContext(s, {
    dueling: battle.rival?.pools, previous: previous ?? "none", opponent: "human",
    tell: patterns[kind][battle.turn]![0], terrain: kind === "grudge" ? "frost" : "wet",
    chain: { hp: battle.hp, maxHp: battle.maxHp!, turn: battle.turn },
  }, false);
}
export function qinArts(s: State, kind: Fight, battle: BattleState, previous?: Move) {
  if (!battle.rival || !battle.hp || !battle.enemy || battle.turn >= patterns[kind].length) return [];
  return gameArts(artContext(s, kind, battle, previous)).filter(a => !combatArtHerbs(a.id));
}

export function qinFight(s:State, kind:Fight, moves:readonly QinMove[]) {
  const pattern=patterns[kind];
  if(!Array.isArray(moves) || moves.length>pattern.length) return;
  const force=readiness(s,1), main=s.journey.main;
  const entries=s.proofChronicle?.entries??[];
  const has=(key:string)=>entries.some(e=>e.fact===key);
  const elder=s.realm===3 && (kind==="shadow" || qinLife(entries,s.month).stage!=="元婴");
  const enemy=kind==="grudge"?188:kind==="shadow"?136:155;
  const opponent = opponents[kind];
  let battle = { ...startRealmBattle(s, readiness(s).hp, enemy, elder ? 2 : s.realm), ...openRival(s.version, opponent) };
  let outcome:BattleOutcome="ongoing", note="";
  let previous: Move | undefined, art: CombatArt | undefined, answered: boolean | undefined;
  let healing = 0;
  const unit=battle.combatScale!;
  const sword=s.journey.equipped==="sword", vial=s.journey.equipped==="vial";
  const charm=s.treasures.artifacts.some(t=>artifactReady(s,t));
  for(const [i,id] of moves.entries()){
    if(outcome!=="ongoing" || typeof id !== "string") return;
    const plan = rivalIntent(battle, opponent, battle.maxEnemy!);
    art = Object.hasOwn(combatArts, id) ? id as CombatArt : undefined;
    const move = art ? combatArts[art].move : id as Move;
    if (!["guard","strike","discern"].includes(move)) return;
    const context = art && plan ? artContext(s, kind, battle, previous) : null;
    if (art && (combatArtHerbs(art) || gameArtError(context, move, art))) return;
    const counter=kind!=="shadow" && i===3 && move==="strike" && previous==="guard" && has("bloodEdge");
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
    const hit = art && context ? applyCombatArt(context, art, damage, incoming, {
      hp: battle.hp / unit, max: battle.maxHp! / unit,
    }) : { damage, incoming, healing: 0, note: "" };
    const contact = (power: number, armor: number) => ({
      damage: Math.max(1, hit.damage - armor) * unit,
      incoming: aid ? 0 : Math.max(0, hit.incoming + (correct ? Math.min(0, power) : power)) * unit,
      healing: Math.min((hit.healing + (heal ? vial ? 14 : 8 : 0)) * unit, battle.maxHp! - battle.hp),
      herbs: 0, note: hit.note,
    });
    const duel = plan && duelExchange(plan, battle, {move, art, answered: correct, intercept: false},
      ({power, armor}) => contact(power, armor));
    if (plan && !duel) return;
    const exchange = duel && battle.rival
      ? { ...duel, rival: nextRival(battle.rival, duel.dueling, move, art) }
      : contact(0, 0);
    const step=resolveTurn(battle,exchange,
      {turnLimit:pattern.length,resolution:"journey"});
    battle=step.battle;
    outcome=step.outcome;
    previous=move;
    answered=correct;
    healing=step.healing;
    const effect=counter?"听雪截断折锋诀":elder?"分念制敌":aid?"秦照晚替你截下暗器":
      !correct?"失招":lesson?"逆水刀旧招":edge?"剑气抢锋":read?"听息辨影":heal?"长春护脉":"破招";
    note=(duel ? duel.resultText + " · " : "") + (art ? combatArts[art].name + " · " : "") +
      effect+" · 削势 "+step.damage+" · 承伤 "+step.incoming+(step.healing?" · 回气 "+step.healing:"");
  }
  const next=pattern[battle.turn];
  return {battle,outcome,note,opponent,previous,art,answered,healing,tell:next?.[0],clue:elder?"分出一念，即可制住对手。":next?.[1]??""};
}
