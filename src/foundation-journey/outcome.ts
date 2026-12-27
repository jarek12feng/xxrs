import { estateChangedHands, nextEstate } from "./estate-shift";
import {late} from "./moon/record";
import { gateSkill } from "./tide-cliff/preparation";
import {aftermath} from "./tide-cliff/story";
import { wellForms } from "./ferry-passage";
import { activeCombatScale } from "../combat";
import { surveyTerms } from "../companion-voice";
import type { State } from "../world";
import { resolvePactBattle } from "../secret-pact/rules";
import { foundationCap } from "./growth-state";
import { sideTrialResult } from "./narrative";
import { laterGate, snowHandedOver } from "./snow-reunion";
import { isGuestBout, challenges, rankIds, rankPrizeStep } from "./content";
import { foundationPower } from "./combat";
import { grantMarginReward } from "../battle-margin";
import { firstTrialCultivation } from "./spring-appointments";

// Chapter consequences stay outside the reusable battle engine.
export function completeChallenge(s: State) {
  const q = s.foundationJourney,
    d = q.duel!,
    e = challenges[d.id];
  // Only the first clear of a challenge pays; re-matches keep their rank outcome alone.
  const margin =
    !q.won.includes(d.id) && d.id !== "pactRival" && d.id !== "sluice" && d.id!=="moon"
      ? grantMarginReward(s, d, foundationPower(s).hp, 12)
      : "";
  const sideGain = d.id === "estate" || d.id === "snow" ? firstTrialCultivation(s, d.id) : null;
  q.won.push(d.id);
  if(d.id==="moon"){
    const m=q.moon!;
    m.wonAt=s.month;
    q.last="衔月灵虺潜入深潭。"+(m.pulled?"苏婉宁掌心还缠着断索。":"")+(late(m,s.month)?"贺崇已从铜镜上取走镜心。":"贺崇的船尚在雾里，镜心还在。")+"苏婉宁弯下腰。「过来。这水底下，还有一重天。」";
    q.duel=null;
    return;
  }
  if(d.id==="sluice"){
    const skill=gateSkill(s);
    if(skill && q.cliff?.spring && q.cliff.entry==="amendSeal")q.cliff.skill=skill;
    q.last="鼍将沉入药泉，铁锚扯塌了半边闸台。贺崇一把推开苏婉宁，右臂被石板压住。她攥着药工的绳头，朝你连敲两下。断潮崖的水在涨。";
    q.duel=null;
    return;
  }
  if (d.id === "pactRival") {
    q.last = d.choice === "splitFlow" ? "你截住剑诀，拉起叶照。" : d.choice === "saveYe" ? "叶照攥稳归绳，贺崇收剑退开。" : d.choice === "breakSword" ? "你破开剑诀，贺崇退下石台。" : "贺崇收剑退开。";
    resolvePactBattle(s, true);
    q.duel = null;
    return;
  }
  s.stones += e.prize;
  if (d.id === "steady")
    q.growth.steady =
      q.growth.steadyStudy === "medicine" ? "medicine" : "practice";
  const gain = d.id === "application" || d.id === "steady" || isGuestBout(d.id) ? 0 : sideGain ?? firstTrialCultivation(s, d.id);
  q.cultivation += gain;
  const rewards = [e.prize > 0 ? `首胜灵石 +${e.prize}` : '', gain > 0 ? `筑基修行 +${gain}` : ''].filter(Boolean);
  let result = d.id === "steady" ? "你将最后一股逆流引回周天" : `击败${e.foe}`;
  if (d.id === "rankBlood") result = "殷烬拢掌熄了灯，向你一揖。榜外战帖已销，名次不变";
  if (d.id === "rankBeast") result = "桑岫一招手，灵貂衔着战帖落回他肩头。此战不计名次";
  if (d.id === "rescue") {
    const name = q.target === "party" ? "闻岑" : s.social.gender === "male" ? "苏婉宁" : "尹照川";
    result = `出口的禁制松开，${name}和队员们都回到了渡口`;
  }
  q.last = `${result}。${rewards.length ? `${rewards.join('，')}。` : ''}`;
  if (rankIds.includes(d.id)) {
    const old = ["未入榜", "第三十", "第十五", "第八", "第三"][
      q.board.wins.length
    ];
    q.board.wins.push(d.id);
    q.board.best[d.id] = d.turn;
    const rank = ["第三十", "第十五", "第八", "第三", "魁首"][
      q.board.wins.length - 1
    ];
    s.stones += q.board.wins.length * rankPrizeStep;
    const onBoard = d.enemy>0 && d.id==="rank3" ? "孟照野攥住最后一枚阵钉，退过白线。「这局我认输。」"
      : d.enemy>0 && d.id==="rank4" ? "江问荷把玉盏扣在掌心，收剑一揖。「我认输。第三名的榜签归你。」"
      : d.id === "rank3" ? "孟照野把最后一枚阵石拾起，给你的榜签让了位置。"
      : d.id === "rank4" ? "江问荷松开剑诀，等你把这口长息吐尽，才将第三名的榜签递到你手里。"
      : `${e.foe}认下这一场，记名执事当面更换榜签。`;
    q.last = `听松试剑榜 · 筑基组：${old} → ${rank}。${onBoard}${d.turn} 合获胜，首胜灵石 +${e.prize + q.board.wins.length * rankPrizeStep}、筑基修行 +${gain}（当前上限 ${foundationCap(s)}）。`;
    if (q.board.wins.length === 3) {
      s.growth.medicines.healing += 2;
      q.last += "回春散 2 瓶已入储物袋。记名执事另留了一张前八补给签，凭签可择一份行装。";
    }
    if (q.board.wins.length === 5) {
      s.growth.medicines.clarity += 2;
      q.last +=
        "邱星罗收起阵盘：“我把整套阵步都使出来了。好，这回我服了！”本届筑基魁首记入履历，清心丹 2 瓶已入袋。金丹组另设于诸宗会。顾沧遥的护印也有一道逆纹，登台时可试着辨一辨。";
    }
  }
  if (rankIds.includes(d.id)) q.board.last = q.last;
  if (d.id === "well") {
    q.ferry = 2;
    q.last +=
      "筑基灵元托住了井底寒压。石偶垂下手臂，身后的传承室亮了起来。你跨过曾被它封住的石阶，壁上运功痕迹触手可及。";
  }
  if (d.id === "exit") {
    q.ferry = 3;
    q.last +=
      "你将井中所学运过最后一处滞涩，执卫的枪尖被灵流荡开。祝庭伸手去按渡牌，牌上的禁光却熄了。他看向你，终于收回那张空名籍。船上的人还在等谁先迈出一步。";
  }
  if (d.id === "estate" || d.id === "snow") {
    q.sides[d.id].step = 2;
    q.last += d.id === "snow" && snowHandedOver(s) ? laterGate.tested
      : d.id === "estate" && estateChangedHands(s) ? nextEstate.tested : sideTrialResult[d.id];
    if (!gain && q.cultivation < 200) q.last += "入中期前，两地行功所得只计一次；本地历练与旧事仍照常记下。";
  }
  if (d.id === "frontier" && q.rescue === 2) {
    q.heroine.supplied = true;
    q.last +=
      "踏罡彪跃上崖顶时，一名同行者从岩缝里爬出，将另一端归绳交到你手中。你们把补给逐包送进石室，内侧敲了两下石壁，示意收到了。你松手才发现，掌心已被绳勒白；程砚叫你过来，先把那股冲进腕脉的逆流化开。";
  }
  if (d.id === "frontier" && q.rescue === 0)
    q.last += "踏罡彪退入云里，归元阵髓已可取用。阵路渐次亮起，通向古道深处。";
  if (d.id === "application") {
    q.last += q.inheritance !== "none" && q.inheritance === s.journey.main
      ? `你按「${wellForms[q.inheritance].name}」的行功路线收息，阵里的水纹渐渐平了。`
      : "你沿自己熟悉的心法收息，井里的另一道传承仍记在拓纸上。";
    q.last += "收功时，灵元仍循周天平稳流转。可积累至 399 修为；达到 200 时晋入中期。";
  }
  if (d.id === "steady")
    q.last += `稳脉已成，后续筑基交锋减伤 ${2 * activeCombatScale(s)}、吐纳基础收益 +1。`;
  if (d.id === "salamander")
    q.last +=
      "玄鳞螈沿水道退去，你采得一份养元药心。" + (q.growth.refined ? "你的灵元已经凝练。回庄调匀药性，便可替岑霁镇住护圃阵下的灵涡。" : "回庄调匀药性，再将药力引入经脉，便能凝练灵元。");
  if (d.id === "deer")
    q.last += "霜角鹿退上雪脊，你取出一份寒髓晶，需先消去寒性再用于灵元凝练。";
  if (d.id === "rescue") {
    q.rescue = 4;
    q.last += aftermath(s);
    if (q.target === "companion") q.whereabouts = "rescued";
    q.last +=
      (q.target === "companion"
        ? s.social.gender === "male"
          ? "苏婉宁沿着内侧的路标引众人上了绳桥。你从外侧拆下支点，一块路标石被回流掀走。她循着备用的记号绕回桥头，扣紧你腰间的绳：“图还能重画。先走。”"
          : "尹照川在内侧轮换备用节点，你按节奏截断外部回流。最后一人退出后，旧阵盘卡进了裂缝。他伸手去取，你手中的归绳猛地一紧。他看了你一眼，松开阵盘，踏上绳桥：“记下接法就够了。”"
        : "闻岑在内侧牵绳，你从外侧断开支点；一名队员在断阶前迟疑，闻岑折回接住他的手，将自己的行囊留在石上。你稳住外侧，直到陶泊的船把最后两人接走。") +
      (q.target === "companion" && s.social.gender === "male"
        ? surveyTerms(s) === "unsettled"
          ? "回到棚下，苏婉宁把副图推到你面前，指尖停在断潮崖那一笔上。"
          : "回到棚下，苏婉宁在图上添了一条细线：“这条退路也得画上。”"
        : "") +
      (q.condensation
        ? "程砚把落脚点交回药队，又替伤者添了些热水。"
        : "伤者安顿下来后，程砚叫住你：“方才拆桩时，腕里那股逆流还在么？试试能不能让它走完一周天。”");
  }
  if (d.id === "culmination")
    q.last +=
      `三股乱流归于一息，长风归流已成。${q.rescue >= 2 ? "程砚收起护阵旗：“气息稳了，回山吧。”" : "你沿石阶走下风口，脚步与气息依旧相合。"}待修至圆满，便可回听松行前居歇脚。`;
  if (margin) {
    q.last += margin;
    if (rankIds.includes(d.id)) q.board.last = q.last;
  }
  q.duel = null;
}
