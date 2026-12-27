import { techniqueCombatProfile } from "../techniques";
import { cordWindow } from "./old-debt/return-cord";
import { tideBeat } from "../field-signs/master-beats";
import { chengSeal } from "./cheng-seal";
import { flank, rawEnemy } from "../combat";
import { currentConclaveFoe } from './tournament';
import type { State } from '../world';
import type { Move } from '../combat';
import { wardens } from './content';
export function conclavePhase(s: State) {
  const d=s.conclave.duel;
  if(!d)return null;
  const foe = d.kind === 'contest' ? currentConclaveFoe(s) : wardens[d.index]!, late = rawEnemy(d) <= foe.hp / 2;
  const seal = d.kind === 'contest' && d.index === 2 ? chengSeal(d, late) : undefined;
  let title='',next='',responses:Move[]=['guard','discern'],mode='',sealed='';
  if(d.kind==='contest' && d.index===0){
    mode=late?'palm':d.effect==='guard'?'undertow':'seal';
    const open=d.effect===(late?'guard':'discern');
    title=late?(open?'掌势已接住':'散印推掌'):(open?'印隙已明':'护势未散');
    next=late?(open?'方才接住的掌风从你两肩分开，他收掌时肘下露了一线。':`护印散落在台面，${foe.name}的掌根却已经压到身前。`):(open?`护印缝里透出了一线天光，${foe.name}提腕仍未补上。`:`${foe.name}抬腕，印光一层层合拢，贴在两臂之间。`);
    responses=open?['strike','guard']:late?['guard','strike']:['guard','discern'];
    if (!late && d.effect==='guard') {
      const undertow=tideBeat(d.effect,late);
      title=undertow.title;
      next=undertow.tell;
      responses=['discern','strike'];
    }
    if(d.turn===0 && s.foundationJourney.board.wins.includes("rank5"))
      next=`${foe.name}拱手。「筑基榜首，今日也来移我的阵脚？」`+next;
  }else if(d.kind==='contest' && d.index===1){
    mode=late?(['quick','recover','feint'][d.turn%3]!):(d.turn%2===0?'windup':'release');
    const rows:Record<string,[string,string,Move[]]>={
      windup:['霜剑蓄势',`${foe.name}的剑尖还低着，霜线从石砖上往剑脊收。`,['strike','discern']],
      release:['剑光落下',d.effect==='strike'?'剑脊上的霜不及聚齐，落到半途已有一段散开。':d.effect==='discern'?'几道剑光一齐落下，只有你刚认出的那一道在砖上留了影。':'霜线在剑脊连成一股，照亮正对你肩头的石砖。',d.effect==='discern'?['strike','guard']:['guard']],
      quick:['短剑近身',`霜还没染上剑尖，${foe.name}已带着短剑跨进半步。`,['guard','strike']],
      recover:['回剑调息',`${foe.name}将剑收至腰间，肩头随着换气放低了一寸。`,['strike','discern']],
      feint:['霜影试探','一缕霜影飘到你面前，两脚间的尘却还没被剑势带起来。',['discern','guard']],
    };[title,next,responses]=rows[mode]!;
  }else if(d.kind==='contest' && d.index===3){
    mode=d.turn%(late?2:3)===(late?1:2)?'surge':'gather';
    title=mode==='surge'?'引潮掌将至':'凝露织纹';
    next=mode==='surge'?'盘沿的露珠滚进同一道槽，叶问苓的掌风顺着水线压了过来。':'叶问苓指下的露珠一粒粒沿盘聚拢，靠近你的一侧还露着干纹。';
    responses=mode==='surge'?['guard','discern']:['strike','discern'];
  }else if(d.kind==='contest'){
    mode=late && d.effort?'study':'repeat';
    sealed=seal?.move ?? '';
    title=seal ? `封锁${seal.form.name}` : '试探起手';
    next=seal?.tell ?? '程砚舟两指悬在石台上，等你先落一招。';
    responses=(['guard','strike','discern'] as Move[]).filter(m=>m!==sealed);
  }else{
    const period=late?2:3,surge=d.turn%period===period-1;
    mode=surge?'surge':'gather';
    title=surge?(d.index?'阵压将至':'潮击将至'):`${d.index?'阵压':'潮击'}前还有 ${period-1-d.turn%period} 合`;
    next=surge?(d.index?'石槽里一滴水也没动，阵枢的震声却已抵在额前。':'蜃母合壳，浅槽里的白沫一齐倒卷，水面抬成一道横脊。'):(d.index?'回声还未传到额前，阵枢底下露出一截暗纹。':'蚌壳微张，水沿长腕流回浅槽，尚未漫过脚踝。');
    if(d.index && surge && d.effect==='discern')next='方才辨出的暗纹只亮一瞬。趁隙反击，或收神守住眉心，再看一眼就迟了。';
    responses=surge?(d.effect==='discern'?['guard','strike']:['guard','discern']):['strike','discern'];
  }
  // Once the wave rises the approach matters. Give the cue before the
  // choice, and feed these exact responses to the art and turn previews.
  if (d.combatScale && d.kind === "vault" && mode === "surge" && d.effect !== "guard") {
    if (!cordWindow(s) && (d.index === 0 || d.effect !== "discern")) {
      responses=["guard"];
      const opening = flank(d,"vault");
      if (opening && opening.gap !== "guard") {
        next += d.index ? "正面阵压未消，斜后方的石枢却露了出来。" : "横潮封住正面，蜃母壳后的阵枢却露了出来。";
      } else {
        next += d.index ? "暗纹已没入石底，护住眉心。" : "横潮封住两侧，先卸正面这一下。";
      }
    }
  }
  if (d.combatScale && !d.tournament && d.kind === "contest") {
    if (d.index === 0 && late && d.effect !== "guard") {
      responses = ["guard"];
      next += "掌根封死了近路，先卸这一掌。";
    } else if (d.index === 1 && mode === "feint") {
      responses = ["discern"];
      next += "身后还有一道脚步，须先辨真身。";
    } else if (d.index === 3 && mode === "surge") {
      responses = ["guard"];
      next += "露水已经合成整道掌印，抢先卸力。";
    }
  }
  if(d.effect==="guard" && s.qiJourney.shadows?.gu?.best)
    next+="还潮劲蓄在掌根，反击可借力。";
  // Only the opening two moves can be reconstructed exactly from effort.
  // Later opportunities depend solely on the current rhythm and last stance.
  let window: { move: Move; damage: number; incoming: number; note: string } | undefined;
  if (d.tournament && d.combatScale && d.kind === "contest") {
    if (d.index === 0 && !d.turn) next += "水沿袖口倒卷，在你身后绕了个圈。";
    if (d.index === 0 && d.turn === 1 && mode === "undertow") next += "倒影中，他的肘尖先动了一下。";
    if (d.index === 0 && d.turn === 2 && d.effect === "discern" && d.effort?.moves.guard === 1 && !late) {
      const { main, mainActive } = techniqueCombatProfile(s);
      if (mainActive && main === "spring") {
        title = "引潮回春";
        next = "第一股水劲绕回身前。你稍稍收臂，掌心的青气便沿着水线往回走。";
        window = { move: "guard", damage: 3, incoming: -12, note: "你收势拢起青气，回潮替你托住了掌劲。" };
      } else if (mainActive && main === "breath") {
        title = "循潮照印";
        next = "第一股水劲绕回身前。水中有两道肘影，只有一道逆着波纹在动。";
        responses = ["strike", "discern", "guard"];
        window = { move: "discern", damage: 11, incoming: -7, note: "你看准逆行的肘影，一缕真息透过了护印。" };
      } else if (mainActive && main === "blade") {
        title = "借暗潮破印";
        next = "你守下的第一股水劲恰好回转。倒影中那一点肘尖，正落在浪头上。";
        window = { move: "strike", damage: 10, incoming: -10, note: "你借回潮托起他的肘尖，护印从内侧裂开。" };
      }
    } else if (d.index === 1 && mode === "quick" && d.effect === "discern") {
      title = "踏影截剑";
      next = "你盯住的那道影子先越过砖缝。短剑尚在她身后，握剑的手腕却露出来了。";
      window = { move: "strike", damage: 5, incoming: -14, note: "你踩进剑影里，先一步截住她的手腕。" };
    } else if (d.index === 3 && mode === "surge" && d.effect === "discern") {
      title = "分水截掌";
      next = "你认出的那条干纹还在。两股掌劲将合未合，只容一剑穿过。";
      responses = ["guard", "strike", "discern"];
      window = { move: "strike", damage: 9, incoming: 4, note: "你从干纹抢入，截断掌势，肩头仍扫过一缕余潮。" };
    }
  }
  const tide = d.kind==="contest" && d.index===0 ? tideBeat(d.effect,late):undefined;
  const guardBeat = tide && window ? { ...tide, move: window.move } : tide;
  return {late,title,next,responses,mode,sealed,seal,guardBeat,window};
}
