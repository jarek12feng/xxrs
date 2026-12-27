import { chair,passedSeat,warden,gateKeeper,gateEcho } from "../../timeline/council";
import { flagBearer } from "./flag";
import { invitationChoices, invitationTerms, keeperMove } from "./invitations";
import type { State } from "../../world";
import { knowsChannel, traces } from "./discoveries";
import { northernFavor, northernVoices, guardVoice } from "./dialogue";
import { fieldSign } from "./omens";
import { foe, rounds, masterArt } from "./bout";
import { contract } from "./contract";
import { prize, payment } from "./rules";
import {
  frontAt,
  isGuest,
  fronts,
  occupied,
  pendingHe,
  FEUD_MONTHS,
  spoils,
  sides,
  warMoves,
  suAbsentAtDuel,
  type WarMove,
} from "./record";

export function councilTitle(s: State) {
  const j = s.nascentJourney,
    w = j.war;
  if (w?.fight && isGuest(w.fight.field)) return j.location === "gate" ? "五桩问法" : "古渡问剑";
  if (j.location === "gate" && invitationChoices(s).length) return "问化神 · 界闸";
  if (pendingHe(w) && j.location === "ferry")
    return northernFavor(s) ? "北台 · 贺崇的战帖" : "北台 · 最后一战";
  if (j.location === "gate" && j.pilgrimage.monument && spoils(w).length)
    return "天门石台 · 三宗争渡";
  const k = frontAt(j.location);
  return k ? "三宗争渡 · " + fronts[k].name : "古渡约战 · 归舟议席";
}
export function warLabel(s: State, k: WarMove) {
  if (k === "honorHe" && suAbsentAtDuel(s)) return "交盘撤阵，登台决斗";
  if (k === "challengeHe" && northernFavor(s)) return "接下贺兄的生死帖";
  if (k === "banishHe" && northernFavor(s)) return "让出头筹，送贺兄渡海";
  return k === "recoverSite"
    ? traces[frontAt(s.nascentJourney.location)!].action
    : k === "house" && s.journey.branch === "none"
      ? "受青岳宗太上长老印"
      : k === "banishHe"
        ? "让出头筹，永不相见"
        : warMoves[k];
}

export function cast(s: State) {
  const j = s.nascentJourney,
    w = j.war,
    k = frontAt(j.location);
  if (k && !w?.side)
    return {
      name: "守桩人",
      art: "foundation-journey/ferry-guard",
      voice: "见过归舟上的几位掌事了么？这封山令上的大印，便是他们盖的。",
      su: "",
      text:
        "界桩上挂着一封送往古渡归舟的急帖。" +
        (pendingHe(w)
          ? "北台的约期还剩 " + (w!.opened! + FEUD_MONTHS - s.month) + " 月。"
          : "三方还在归舟上等你的答复。"),
    };
  if (w && pendingHe(w)) {
    const time =
      w.north === "first"
        ? "他早已结婴，袖口的婴火凝成了三重。"
        : w.north === "late"
          ? "他的婴火还未结稳。"
          : "两座雷台在同一夜亮了灯。";
    return {
      name: "贺崇",
      art: "secret-pact/he-chong-field-v1",
      ...northernVoices(s),
      text:
        time +
        " 定界后只等三年，还剩 " +
        (w.opened! + FEUD_MONTHS - s.month) +
        " 月。逾期他取头筹，澄渊宗先占铸天炉。",
    };
  }
  if (k === "gate" && j.pilgrimage.monument && spoils(w).length) {
    return {
      name: w?.siege==="broke"?"碎印遗迹":gateKeeper(s),
      art: masterArt,
      voice: w?.siege
        ? ""
        : gateEcho(s)?"主人在时，过闸要缴渡钱。主人不在，规矩照旧。": w?.side === "league"
          ? "七家合雇一条船，只出一份渡钱？小友，算盘带了么，咱们当面拨一拨。"
          : j.boat.inscription
            ? "那十一个人的名字，你都拓下来了？最底下那个，是老夫亲笔。"
            : "这本账传了六百多年，还没见过哪件宝物能白过渡的。道友，渡钱呢？",
      su: "",
      text: w?.siege
        ? "封门之争已了。回到门石前，可查看三关。"
        : (gateEcho(s)?"掌簿人的手穿过了纸。五桩翻转，背后是沈渡虚的讣告。还在记账的，只是印中旧影。":"掌簿人搁下笔，三宗长老齐齐跪倒。五根界桩翻转，桩底同刻「沈渡虚」。") +
          (spoils(w).length === 5
            ? "他抬手一招，五根界桩竟无一回应。"
            : "还有 " + (5 - spoils(w).length) + " 处为他供阵。") +
          (flagBearer(w, s.month)?.sign ?? "") +
          (!w?.claims.gate
            ? "定界神石尚在"+warden(s,false).name+"手里。" + traces.gate.hint
            : ""),
    };
  }
  if (k && w) {
    const a = fronts[k],
      ice = a.sect === "照霜门",
      claimed = w.claims[k];
    return {
      ...warden(s,ice),
      su: "",
      voice: guardVoice(s, k),
      text: claimed
        ? a.name + "已取。" + a.benefit + "。"
        : fieldSign(w, k, s.month) +
          traces[k].hint +
          (occupied(w, k, s.month)
            ? " 去路已封，守阵增援已至。"
            : " 再过 " +
              (w.opened! + a.deadline - s.month) +
              " 月，守阵人就会封路。"),
    };
  }
  return {
    name: chair(s)+" · 衡璇院",
    art: passedSeat(s)?"scene-people/lu-yanhui-standing-v1":"conclave/ye-wenling-v1",
    voice: w?.side
      ? {
          house: "掌印的先别走。你门下递来的岗哨图，少画了澄渊一条船。",
          league: "七家掌船的都在舱里。最小那家只来个孩子，印比他的手还大。",
          wander: "你这客牌给我瞧瞧。唔，背面这道暗纹，行商认得。",
          force: "好端端的帖，折了还有什么用？拿去垫图吧，案脚底下正缺一角。",
        }[w.side]
      : "当年归潮秘境的阵图，衡璇院留着呢。你看，澄渊和照霜各占一头。七家小宗的渡口，今早全给抹去了。",
    su: "",
    text: (passedSeat(s)?"阵盘背面刻着一行小字。「问苓手校，传与后学。」":"")+(w?.side
      ? sides[w.side] +
        "。各宗已遣人先行，闭关时也不会停下。循各地界桩可夺回失地。"
      : "三方把印、盟书和一块无名客牌推到你面前。立场一经选定便不能更改。你也可离席，自走原有的道途。"),
  };
}
export function terms(s: State, k: WarMove) {
  if (isGuest(k) || keeperMove(k)) return invitationTerms(s,k);
  if (k === "reconcileHe") return "两人收剑，撤销生死帖。贺崇保留长老印，澄渊宗不抢先封炉。此后不能再约这场决斗。";
  const j = s.nascentJourney,
    w = j.war,
    price = payment(s, k);
  const cost = price ? "灵草 −" + price + " 株。" : "";
  const field =
    k === "raidSite"
      ? frontAt(j.location)
      : k === "fightSiege"
        ? "siege"
        : ["challengeHe", "ambushHe", "honorHe","borrowHe"].includes(k)
          ? "he"
          : undefined;
  if (field && w) {
    const enemy = foe(s, field);
    const cover =
      field === "siege"
        ? [
            w.scout !== undefined &&
              flagBearer(w, s.month)!.name + "首合挡去12点冲击",
            w.claims.valley && "灵脉每合减伤4",
            w.claims.gate && "神石守势减伤16",
            w.claims.furnace && "源晶追击多削20",
            w.claims.trialBank && "雷髓辨身多削18、减伤5",
          ]
            .filter(Boolean)
            .join("，")
        : "";
    const stakes =
      field === "he"
        ? (k === "honorHe"
            ? suAbsentAtDuel(s) ? "双方撤阵。胜则贺崇身亡，守渡人收存阵盘。" : "双方撤阵。胜则贺崇身亡，苏婉宁往后只与你交接渡务。"
            : k === "ambushHe"
              ? "抢攻首合多削 62 气势，少受 16 点冲击。胜则贺崇身亡，" + (suAbsentAtDuel(s) ? "北台留下借阵的案卷。" : "苏婉宁与你断绝私交。")
              : k === "borrowHe" ? "借阵首合多削 62，少受 16。胜则贺崇身亡，阵钉留案。"
              : "胜则贺崇身亡。") +
          "败退则他取头筹封关，铸天炉先归澄渊宗。此战不可重来。"
        : field === "siege"
          ? "胜得三印，三关各 +2。败退须交出" + fronts[prize(w)].name + "。"
          : "胜得" + fronts[field].name + "。败退受伤，敌宗增援，仍可再战。";
    return (
      enemy.name +
      "气势 " +
      enemy.hp +
      "，限 " +
      rounds(field) +
      " 合，可自动斗法。" +
      (cover ? cover + "。" : "") +
      stakes
    );
  }
  const details: Partial<Record<WarMove, string>> = {
    hearCouncil: "从今日起，五处封山期限按月计算。早前的年月不追算。",
    banishHe: northernFavor(s)
      ? "收剑送行。贺崇此去不返。澄渊宗立即占铸天炉。"
      : "贺崇取头筹后渡海，双方恩怨到此为止。澄渊宗立即占铸天炉。",
    house: "门下弟子助守，每次守势少受 9 点冲击。可调弟子接管一处敌营。",
    league:
      "敌阵初始气势减 10。首合多削 18 气势，少受 12 点冲击。夺得两处后，可出阵资请七家共开侧门。每多一地，少备一阵。",
    wander: "行商认客牌。五地换契时，行商替你出一半阵资。",
    force: "每合多削 8、自身多受 3。敌阵初始气势减 20，不能再出资换契。",
    recoverSite: "循旧地留下的线索取宝。无需交药，也不会惊动守阵人。",
    tendScout:
      "救下旗手，顾沧遥会撤去一班岗。此地守阵气势减 24，界源晶仍须另取。",
    takeSite: "须先完成本地实证，可免战领走此宝。",
    tradeSite: "凭阵契取宝，不伤门人。",
    secretSite: knowsChannel(s)
      ? "将沧澜会馆潮图与太虚古图重合，借退潮遗迹旧道潜入，不耗灵草。仅够穿过一处敌营。"
      : "须有分念诀或神识 38。图中密道只够潜入一处。",
    aidSite: "门人接管此地，此令只能用一次。",
    cedeSiege:
      w && spoils(w).length
        ? "交出" + fronts[prize(w)].name + "，失去其加成。其余所得随你入门。"
        : "",
    shareSiege:

      "七宗共守侧门。你保留全部宝物，放弃老祖的三印。",
  };
  return cost + contract(s,k).text + (details[k] ?? "");
}
