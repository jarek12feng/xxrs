import { starBeat } from "../field-signs/master-beats";
import { learnedCounter } from "../field-signs/masters";
import { frontierResponses, frontierHint, frontierAdjustment } from "./frontier-current";
import { answeredLineMark } from "./rescue-line";
import { retreatWindow } from "./sword-pursuit";
import { rawEnemy } from "../combat";
import { snowResponse, snowAdjustment } from "./snow-encounter";
import type { CombatEffect } from "../combat";
import type { State } from "../world";
import type { Move } from "../expedition/content";
import { rivalIntent } from "../combat/rivals";
import { challenges, isGuestBout } from "./content";
import { wellOpening, wellOpeningWindow } from "./well-entry";

export function guestSkill(d: NonNullable<State["foundationJourney"]["duel"]>) {
  const e = challenges[d.id];
  return rivalIntent(d, e.foe, d.maxEnemy ?? e.hp)?.skill;
}

// Shared by cues and settlement. Existing v17 battles finish with their original rules.
export function expectedMove(s: State): Move {
  const d = s.foundationJourney.duel!;
  const e = challenges[d.id];
  if (isGuestBout(d.id) || (d.id === "exit" && d.rival)) return guestSkill(d)?.response ?? e.pattern[d.turn % e.pattern.length]!;
  if (wellOpeningWindow(s)) return "strike";
  if (d.id === "frontier") return frontierResponses(s)?.[0] ?? e.pattern[d.turn % e.pattern.length]!;
  if (d.ruleset === 2 && d.id === "deer") return snowResponse(s);
  if(d.id === "application") return ({spring:["guard","guard","strike"],blade:["discern","strike","guard"],breath:["discern","strike","discern"]} as const)[s.foundationJourney.inheritance === "none" ? "breath" : s.foundationJourney.inheritance][d.turn%3]!;
  if (d.ruleset === 2 && d.id === "culmination")
    return rawEnemy(d) > (e.hp * 2) / 3
      ? "guard"
      : rawEnemy(d) > e.hp / 3
        ? "discern"
        : "strike";
  // Unit-one saves predate reactive footwork. Finish those bouts on the old cadence.
  if (d.ruleset === 2 && d.id === "rank5" && !d.combatScale && rawEnemy(d) <= e.hp / 2)
    return (["strike", "guard", "discern"] as const)[d.turn % 3]!;
  if (d.ruleset === 2 && d.id === "rank5")
    return starBeat(d.turn, d.effect, rawEnemy(d) <= e.hp / 2).move;
  return e.pattern[d.turn % e.pattern.length]!;
}
// A fresh set of marks can be read again even after a missed response.
export function fadedWellMarks(s: State, move: Move) {
  const d = s.foundationJourney.duel;
  if (d?.ruleset !== 2 || d.id !== "well" || d.effect !== "discern" ||
      move !== "discern" || expectedMove(s) === "discern") return;
  const damage = 4, incoming = 3;
  return {
    damage: -damage, incoming,
    note: `阵纹已暗，再辨就迟了。伤害 −${damage}、承伤 +${incoming}。`,
  };
}

export function tacticalCue(s: State): string {
  const d = s.foundationJourney.duel;
  if (!d || d.ruleset !== 2) return "";
  switch (d.id) {
    case "rankBlood": return "血焰两重时赤灯将爆。辨影截断回流，趁他换气抢攻。";
    case "rankBeast": return "辨清铃音可破合印。若已合围，守住两路来势，待灵貂回身再出手。";
    case "pactRival": return "贺崇剑势沉紧，换气时右腕微颤。护住正面，辨清虚招再反击。";
    case "application": return "新法须亲手运转：长春护体时也须换招转气，剑经辨明窗口后出剑，归元辨出假阵眼再换招。";
    case "salamander": return "水面鼓起先护住药床，水落时反击，回水交错时辨清落点；逼退即可取药。";
    case "deer": return "留意鹿群如何回应你的上一招。可先稳住落脚处或辨出实地，再利用侧面空隙；连续追击会撞上寒壳。旧门的三种亲习各有帮助，不要求全做。";
    case "steady": return "护住经脉，再辨清逆流；连用同一招容易将灵力推回旧处。";
    case "exit":
      return "先辨清执卫换位，再反击，可打散前后接应。";
    case "rank2":
      return "她可以只让上身，也可以整个撤步。回锋要从落地的后脚借力。";
    case "rank3":
      return "辨过一次，孟照野就会把亮纹移到空石上。看石影收拢时守住，等他移石再反击。";
    case "rank4":
      return expectedMove(s) === "strike"
        ? "这一息已尽，换气时正可截断长息。"
        : "长息不断，连守会被压住；留意她换气的一刻。";
    case "estate":
      return "引水阵会沿你上合的灵流回卷，换一种运功可避开旧渠。";
    case "snow":
      return "风雪逐合压重；先守住落脚处，下合便能借力击开门轴。";
    case "moon": return s.foundationJourney.moon?.pulled?"归索已断。辨影后反击，可破月纹。":"辨影后反击可破月纹。气势将跌至一半时苏婉宁会拉绳卸力一次。";
    case "sluice": return "水下石扣时隐时现，辨影后反击可截断回水。";
    case "frontier":
      return frontierHint(s) ?? "辨出岩壁支点后，下合反击可截断踏罡彪的借力。";
    case "rescue":
      return d.effect === "guard"
        ? "归绳已经稳住，内侧亮起回讯，辨清灯讯便能同时拆掉支点。"
        : "先稳住归绳，再辨清内侧灯讯，双方才好同时发力。";
    case "rank5":
      return rawEnemy(d) <= challenges.rank5.hp / 2
        ? "邱星罗翻转阵盘，后半场阵步已变；连续沿旧招走，会被他封住。"
        : "他记着你的上一招，同招连用会被阵盘截住。";
    case "culmination":
      return {
        guard: d.effect === "guard"
          ? "第一重：风还压着石阶。刚守过一合，可趁这口气还在，用破绽反击。"
          : "第一重：枯叶贴地，先用守势化劲稳住腕脉，蓄力再反击。",
        discern: d.effect === "discern"
          ? "第二重：风路已明，趁它们还没合拢，沿着刚才的风路反击。"
          : "第二重：叶子翻了面，草尖却没动。用凝神辨影找出哪股风在逆行。",
        strike: d.effect === "guard"
          ? "最后一重：两股风合流了。趁这一息，用破绽反击送出蓄住的劲。"
          : d.effect === "discern"
            ? "最后一重：借刚辨出的风路，趁枯叶悬停时用破绽反击。"
            : d.effect === "strike"
              ? "最后一重：这口劲已经送出去了。用守势化劲接住回风，再蓄一口气。"
              : "最后一重：枯叶悬停，正好用破绽反击。",
      }[expectedMove(s)];
    default:
      return "";
  }
}
export function tacticalAdjustment(s: State, move: Move) {
  const d = s.foundationJourney.duel!;
  let damage = 0,
    incoming = 0,
    note = "";
  const effects: CombatEffect[] = [];
  if (d.ruleset !== 2) return { damage, incoming, note, effects };
  if (move === "guard") {
    damage -= 3;
    incoming -= 5;
    note += "收势护脉：伤害 −3、承伤 −5。";
  }
  if (
    s.journey.main === "blade" &&
    move === "strike" &&
    (d.effect === "guard" || d.effect === "discern")
  ) {
    damage += 2;
    incoming -= 5;
    effects.push("blade-counter");
    note += "剑经循隙：承接守势或辨影反击，伤害 +2、承伤 −5。";
  }
  if (s.journey.main === "spring" && move === "guard" && d.effect !== "guard") {
    incoming -= 4;
    effects.push("spring-guard");
    note += "长春固护：转入守势承伤 −4；有草时仍可回春。";
  }
  const same = d.effect === move;
  if (same && move === "guard" && s.journey.main === "spring") {
    damage -= 8;
    incoming += 10;
    note += "连守失去腾挪：伤害 −8、承伤 +10；换招后可重新稳住。";
  }
  switch (d.id) {
    case "well": {
      const faded = fadedWellMarks(s, move);
      if (faded) {
        damage += faded.damage;
        incoming += faded.incoming;
        note += faded.note;
      }
      if (move === "strike" && wellOpeningWindow(s)) {
        damage += wellOpening.damage;
        incoming -= wellOpening.protection;
        note += wellOpening.note;
      }
      break;
    }
    case "exit":
      if (d.effect === "discern" && move === "strike") {
        damage += 12;
        incoming -= 4;
        note += "看穿换位，截断接应，伤害 +12、承伤 −4。";
      }
      break;
    case "rank2": {
      const window = retreatWindow(s);
      if (move === "strike" && (window === "feint" || (same && !window))) {
        incoming += 7;
        note += "追剑撞上回锋，承伤 +7。";
      }
      if (d.effect === "discern" && move === "strike") {
        damage += 8;
        note += "看清回身后截剑，伤害 +8。";
      }
      break;
    }
    case "rank3":
      if (same && move === "discern" && expectedMove(s) !== "discern") {
        damage -= 6;
        incoming += 4;
        note += "追着旧纹辨影，踩中空石，伤害 −6、承伤 +4。";
      }
      break;
    case "rank4":
      if (same && move === "guard") {
        damage -= 6;
        incoming += 3;
        note += "连守被长息压住，伤害 −6、承伤 +3。";
      }
      if (expectedMove(s) === "strike" && move === "strike") {
        damage += 12;
        incoming -= 6;
        note += "截住换气，伤害 +12、承伤 −6。";
      }
      break;
    case "estate":
      if (same) {
        damage -= 5;
        incoming += 2;
        note += "旧渠回卷，伤害 −5、承伤 +2。";
      }
      break;
    case "snow":
      incoming += Math.floor(d.turn / 3) * 2;
      if (d.turn >= 3)
        note += `积雪压重，承伤 +${Math.floor(d.turn / 3) * 2}。`;
      if (d.effect === "guard" && move === "strike") {
        damage += 6;
        note += "借稳住的落脚处破门，伤害 +6。";
      }
      break;
    case "sluice":
      if(d.turn===0 && s.foundationJourney.cliff?.entry==="amendSeal"){
        damage+=6;note+="原图标出闸心，伤害 +6。";
      }
      if(d.effect==="discern"&&move==="strike"){
        damage+=7;note+="闸心回水截断，伤害 +7。";
      }
      break;
    case "frontier": {
      const surge = frontierAdjustment(s, move);
      if (surge) {
        damage += surge.damage;
        incoming += surge.incoming;
        note += surge.note;
      }
      if (d.effect === "discern" && move === "strike") {
        damage += 8;
        note += "截断岩壁借力，伤害 +8。";
      }
      break;
    }
    case "rescue":
      if (d.effect === "guard" && move === "discern") {
        damage += 12;
        incoming -= 4;
        note += `${answeredLineMark}，伤害 +12、承伤 −4。`;
      }
      break;
    case "rank5": {
      if (d.combatScale && rawEnemy(d) <= challenges.rank5.hp / 2 && d.effect==="discern" && move==="strike") {
        damage += 6;
        note += "踏入空枢，阵石一齐撞向盘心，伤害 +6。";
      } else if (d.combatScale && rawEnemy(d) <= challenges.rank5.hp / 2 && same) {
        damage -= 10;
        incoming += 6;
        note += "阵石封住上合的落脚处，伤害 −10、承伤 +6。";
      } else if (same) {
        damage -= 6;
        incoming += 3;
        note += "灵流截住旧招，伤害 −6、承伤 +3。";
      }
      break;
    }
    case "steady":
    case "culmination":
      if (same) {
        damage -= 6;
        incoming += 3;
        note += "灵流截住旧招，伤害 −6、承伤 +3。";
      }
      break;
  }
  if (s.foundationJourney.condensation && d.effect !== "none" && !same) {
    damage += 5;
    incoming -= 2;
    effects.push("circulation");
    note += "周天贯流：换招伤害 +5、承伤 −2。";
  }
  const footwork = learnedCounter(s,"qiu",d.effect,move,d.turn,false);
  if (footwork) {
    damage += footwork.damage;
    incoming += footwork.incoming;
    note += footwork.note;
  }
  const growth=s.foundationJourney.growth;
  if(growth.refined && s.foundationJourney.cultivation >= 400 && (d.id === "frontier" || d.id === "rescue") && d.turn < 2) {
    incoming -= 3;
    note += "凝练灵元抵住古道初涌：前两合承伤 −3。";
  }
  if(d.id === "deer") {
    incoming += growth.routes.snow.choice === "careful" ? -2 : 2;
    note += growth.routes.snow.choice === "careful" ? "缓坡落脚稳，承伤 −2。" : "风口抢行，承伤 +2。";
    const snow = snowAdjustment(s, move);
    damage += snow.damage; incoming += snow.incoming; note += snow.note;
  }
  if (d.id === "salamander" && move === "discern" && expectedMove(s) === "discern") {
    damage += 6;
    incoming -= 4;
    note += "辨清回水落点，伤害 +6、承伤 −4。";
  }
  if(d.id === "salamander" && d.effect === "guard" && move === "strike") {damage+=8;note+="水落借势，伤害 +8。";}
  if(d.id === "rescue" && s.social.gender === "male") {
    if(s.foundationJourney.heroine.map === "public" && move === "discern") {damage+=3;note+="公共干道标记回应，辨影伤害 +3。";}
    if(s.foundationJourney.heroine.map === "detour" && d.effect === "guard") {incoming-=2;note+="备用路线卸去回流，承伤 −2。";}
  }
  // Optional earlier choices provide finite, situational help, never a mainline key.
  const q = s.foundationJourney;
  const turns = q.cliff?.turns;
  if(d.id==="rescue"&&d.turn===0){
    if(turns?.includes("rope")&&move==="guard"){const bonus=q.cliff?.word==="wait"&&turns[0]==="rope"?8:6;damage+=bonus;note+="双点归绳，苏婉宁牵住回流，伤害 +"+bonus+"。";}
    if(turns?.includes("he")&&move==="discern"){damage+=6;note+="贺崇托住闸石，伤害 +6。";}
    if(turns?.[0]==="scroll"){incoming+=4;note+="取卷时潮水涨了一截，承伤 +4。";}
  }
  if(d.id==="culmination"&&turns?.includes("scroll")&&d.turn===1&&d.effect==="discern"&&move==="strike"){
    damage+=8;note+="折潮诀截断回风，伤害 +8。";
  }
  if (q.aftermath.snow && d.id === "rescue" && d.turn === 0) {
    if (q.sides.snow.outcome === "protect") {
      incoming -= 3;
      note += "备用引绳稳住外缘，首合承伤 −3。";
    }
  }
  if (q.aftermath.snow && d.id === "rescue") {
    if (q.sides.snow.outcome === "public" && d.turn < 2 && move === "discern") {
      damage += 3;
      note += "辨痕应援，伤害 +3。";
    }
    if (
      q.sides.snow.outcome === "repair" &&
      d.effect === "guard" &&
      move === "strike"
    ) {
      damage += 3;
      note += "稳守破障，伤害 +3。";
    }
  }
  if (s.secretPact?.manual && d.effect === "guard" && move === "discern") {
    damage += 6;
    incoming -= 3;
    effects.push("pact-manual");
    note += "照玄护脉：守势后接辨影，伤害 +6、承伤 −3。";
  }
  if(d.id === "pactRival" && d.turn === 0) {
    if(s.secretPact.aggressor === "rival" && s.secretPact.preparation === "anchor") {incoming-=4;note+="叶照护住预留阵钉，首合承伤 −4。";}
    if(s.secretPact.preparation === "light") {incoming+=3;note+="退路阵钉未稳，首合承伤 +3。";}
  }
  return { damage, incoming, note, effects };
}
