import { pactCompensation, pactManualEffect, pactSupplies, promisedSupplies } from "./values";
import {
  quoteSettlement,
  settleResources,
  type ResourceAmounts,
} from "../economy";
import { inspectInteraction } from "../story-interactions";
import type { State } from "../world";
import {
  revisionActions,
  revisionQuote,
  applyRevision,
  hasPactMaterial,
  type PactRevisionAction,
} from "./revision";
export { pactDestinationError, arrivePactSite } from "./revision";
export { pactTrialComplete, pactActivity } from "./state";
export type PactAction =
  | PactRevisionAction
  | "exitSite"
  | "promise"
  | "decline"
  | "enterAnchor"
  | "enterLight"
  | "exchange"
  | "yield"
  | "insist"
  | "seize"
  | "leave"
  | "settle"
  | "supplies";
export const pactEarnedTrust = (s: State) =>
  ["exchange", "yield", "won"].includes(s.secretPact.outcome);
export function pactFightError(s: State) {
  const p = s.secretPact;
  return p.site !== "zhaoxuan"
    ? "先抵达照玄遗府"
    : p.settled
      ? "双方已了结此怨"
      : (p.trial === "division" && p.stage === "betrayed") ||
          (["escape", "complete"].includes(p.trial) && p.outcome === "retreated" && !p.hazard)
        ? ""
        : "此时没有夺宝之争";
}
export function pactQuote(s: State, a: PactAction) {
  const p = s.secretPact,
    q = s.foundationJourney;
  let error =
      s.status !== "alive" ||
      s.pending ||
      s.social.scene ||
      s.social.arena.duel ||
      s.expedition.duel ||
      s.foundationJourney.duel ||
      s.wayfaring.trip ||
      s.wayfaring.passage ||
      s.qiJourney.node ||
      s.goldenCore.duel ||
      s.goldenCore.expedition !== "idle" ||
      s.outerSea.location === "ruins" ||
      s.conclave.duel ||
      s.conclave.location === "vault" ||
      s.sectContest.duel
        ? "先处理眼前之事或结束交锋"
        : "",
    herbs = 0,
    stones = 0,
    months = 0;
  error ||= s.realm !== 1 ? "筑基后再赴此约" : "";
  if (revisionActions.includes(a)) {
    const r = revisionQuote(s, a as PactRevisionAction);
    error ||= r.error;
    herbs = r.herbs;
    stones = r.stones;
    months = r.months;
  } else if (a === "exitSite") {
    error ||=
      p.site === "away" || p.hazard
        ? "先撤回安全石台"
        : p.trial === "division"
          ? "先决定分宝或退出争夺"
          : "";
  } else if (a === "exchange") {
    error ||= "贺崇不肯以药资换此传承；欲得玉简，须争过这一场";
  } else if (a === "promise" || a === "decline") {
    error ||= !["none", "declined"].includes(p.stage)
      ? "约定已记下"
      : q.location !== "ferry" && !hasPactMaterial(s)
        ? "在无名渡与两位道友相识"
        : "";
    if (a === "decline" && p.stage === "declined") error ||= "已谢绝此行";
  } else if (a === "enterAnchor" || a === "enterLight") {
    herbs = a === "enterAnchor" ? 2 : 0;
    months = 1;
    error ||=
      p.stage !== "promised"
        ? "先与两位道友约定同行"
        : q.cultivation < 200
          ? "罡风须持续护体，至少筑基中期方可入内"
          : p.site !== "zhaoxuan"
            ? "先从地图前往照玄遗府"
            : q.ferry < 4
              ? "先走通无名渡"
              : !hasPactMaterial(s)
                ? "药庄、雪线或古道择一路完成取材，再与道友会合"
                : s.injury > 2
                  ? "先将伤势养至 2 或以下"
                  : "";
  } else if (["yield", "insist", "seize"].includes(a)) {
    error ||=
      p.stage !== "inside" || p.trial !== "division"
        ? "先一同进入遗府"
        : p.site !== "zhaoxuan"
          ? "回照玄内府再商议分宝"
          : "";
  } else if (a === "leave") {
    error ||=
      !["inside", "betrayed"].includes(p.stage) || p.trial !== "division"
        ? "此番已经退出内府"
        : p.site !== "zhaoxuan"
          ? "回到照玄交代此事"
          : "";
  } else if (a === "settle") {
    error ||=
      p.stage !== "resolved" ||
      !["won", "seized", "retreated"].includes(p.outcome)
        ? "此时无夺宝旧怨可了结"
        : p.settled
          ? "此怨已了结"
          : "";
    if (p.manual && p.aggressor === "player") {
      herbs = 6;
      stones = pactCompensation;
    }
  } else if (a === "supplies") {
    error ||= !promisedSupplies(p)
      ? "贺崇只向守约协商的旧友寄送补给"
      : p.supplies
        ? "补给已经收下"
        : "";
  } else error ||= "未知赴约事项";
  if (
    p.hazard &&
    !["guardFlow", "readFlow", "breakFlow", "withdrawFlow"].includes(a)
  )
    error ||= "先结束眼前险阵";
  error ||=
    s.herbs < herbs
      ? `需灵草 ${herbs}`
      : s.stones < stones
        ? `需灵石 ${stones}`
        : "";
  const reward: ResourceAmounts =
    a === "yield" ? { stones: pactCompensation } : a === "supplies" ? pactSupplies : {};
  const settlement = { cost: { herbs, stones }, reward };
  error ||= quoteSettlement(s, settlement.cost, settlement.reward).error;
  return { error, herbs, stones, months, settlement };
}
export function runPact(
  input: State,
  a: PactAction,
  id: string,
  tick: (s: State) => State,
) {
  const { quote } = inspectInteraction(input, a, pactQuote);
  if (quote.error) return input;
  let s = structuredClone(input);
  if (quote.months) {
    s = tick(s);
    if (s.status !== "alive" || s.pending || s.social.scene) {
      s.secretPact.last =
        s.status === "alive"
          ? "行前来信，暂缓赴约。药材未动，两位道友仍按原约等候。"
          : "寿元已尽，未能赴约。";
      return finish();
    }
  }
  const p = s.secretPact;
  if (settleResources(s, quote.settlement.cost, quote.settlement.reward).error)
    return input;
  if (revisionActions.includes(a)) {
    applyRevision(s, a as PactRevisionAction);
  } else if (a === "exitSite") {
    p.last =
      "你退至府外安全石台，未完成的险阵记录保留。可就地静养，离开仍须走地图行程。";
  } else if (a === "promise") {
    p.stage = "promised";
    p.promisedMonth = s.month;
    p.last =
      "叶照把拓图翻过来，在背面写下三个人的名字：“散财平分。若只得一门法，三人当面议价，谈妥再动手。”贺崇从袖里取出澄渊宗内门的腰牌。背面刻着一行小字「贺氏护潮房」。他用左手签了字，右手一直按着腕脉：“我去，就是为这只手。”叶照圈出古道支脉的会合处，约在筑基中期再见。";
  } else if (a === "decline") {
    p.stage = "declined";
    p.last = "你把笔搁回阵盘旁。叶照折起没署名的拓图：“也好。哪天想去了，再来找我。”";
  } else if (a === "enterAnchor" || a === "enterLight") {
    p.stage = "inside";
    p.trial = "crossing";
    p.hazard = { hp: 100, progress: 0, turn: 0 };
    p.preparation = a === "enterAnchor" ? "anchor" : "light";
    p.last =
      (a === "enterAnchor"
        ? "你将两株灵草碾出药屑。药屑贴上石缝，叶照照着那一线流向打入阵钉，把归绳拴牢。"
        : "你收住药袋。叶照把没打下的阵钉插回腰间，将归绳递过来：“那就拿稳，风上来别松手。”") +
      " 贺崇按住旧伤，仍替你挡住门侧回流；叶照守归绳，他与你隔绳站定，等你看清门前动静再走。";
  } else if (a === "yield") {
    p.stage = "resolved";
    p.outcome = "yield";
    p.trial = "escape";
    p.hazard = { hp: 100, progress: 0, turn: 0 };
    p.last =
      "贺崇把钱推过来，等你收下才去取简。玉上的字顺着他右腕一行行黯了。他仍用左手在分取簿上签名：“等这只手能提药箱，我给你捎些药。”叶照先出门，把归绳拴到外桩。";
  } else if (a === "insist" || a === "seize") {
    p.stage = "betrayed";
    p.aggressor = a === "insist" ? "rival" : "player";
    p.last =
      a === "insist"
        ? "你请他依约继续商议。贺崇忽然扣住玉简，剑锋横在石台前：“你耗得起，我这只手耗不起。”叶照护住退路，厉声喝止。你可夺回玉简，也可保全自身退出；败退不丢此前取得的晋升主材。"
        : "你的指尖才碰到玉简，贺崇的剑便横在了石台上。叶照收起阵盘，把绳头搁在台边：“说好了一起进退，你怎么能趁人验阵的时候抢？出去这段路，你自己走吧。”";
  } else if (a === "leave") {
    p.stage = "resolved";
    p.outcome = p.aggressor === "none" ? "left" : "retreated";
    p.trial = "escape";
    p.hazard = { hp: 100, progress: 0, turn: 0 };
    if (p.aggressor !== "none") p.pursuit = "pending";
    p.last =
      p.outcome === "left"
        ? "你把分取簿推回石台：“你们慢慢商量吧，我先去探探出路。”玉简还在原处。你拿起自己的行囊走到内门，门外的风正往里灌。"
        : "你收手退到内门。贺崇扣着玉简让开一步，叶照把谁先动手记进旧约。随身主材还在，出口的回风仍须你自己走过。";
  } else if (a === "settle") {
    p.settled = true;
    p.pursuit = "closed";
    p.last =
      p.aggressor === "rival"
        ? "叶照寄来旧约副本，贺崇在自己先动手的那一行押了字。双方就此止争，无需赔偿。" +
          (p.manual ? "你已经学得的照玄护脉法仍然保留。" : "玉简留在贺崇手里，你也收回了追索的口信。")
        : ["won", "seized"].includes(p.outcome)
          ? "你寄去六株灵草与二百四十枚下品灵石，补偿贺崇另寻治伤之法。他回信应下止争，叶照也记下此约。传承仍归你，旧怨暂了；双方不再追索，也不恢复同行补给。"
          : "你传信言明不再追索玉简，贺崇在回信里写道：「照玄府这笔账，到此为止。」此后双方不再同行。";
  } else if (a === "supplies") {
    p.supplies = true;
    p.last =
      "贺崇托药队送来两份回春散：“我说过给你捎药。手还得养一阵，药先到了，你收好。”补给已收下，此信不另占行程。";
  }
  return finish();
  function finish() {
    s.seen = [...s.seen, id].slice(-512);
    s.log.unshift({ month: s.month, kind: "story", text: s.secretPact.last });
    s.log = s.log.slice(0, 180);
    return s;
  }
}
export function resolvePactBattle(s: State, victory: boolean) {
  const p = s.secretPact;
  p.stage = "resolved";
  p.outcome = victory
    ? p.aggressor === "player"
      ? "seized"
      : "won"
    : "retreated";
  p.manual = victory;
  const completed = p.trial === "complete";
  p.trial = completed ? "complete" : victory ? "stabilize" : "escape";
  p.hazard = null;
  p.pursuit = "pending";
  p.last = victory
    ? (p.aggressor === "player"
        ? "你击退贺崇，取走照玄玉简。叶照收起阵盘独自离去：“如你所愿。往后再要找人替你守着退路，可别来找我了。”"
        : "你击落贺崇的剑，夺回玉简。叶照作证，是他先毁约。贺崇收剑离去，此怨尚未了结。") +
      "照玄护脉法已领悟：" + pactManualEffect(s)
    : "贺崇把玉简护在身后。你先收剑，摸了摸腰间的材料袋，扣子还好。养伤后仍可追索，也可传信止争。";
  p.last += completed ? " 先前已完成的逆流历练保留，不必重走通路。" :
    p.aggressor === "rival" ? " 叶照已去外桩替你接绳。离府的逆流，你仍要亲自走通。" : " 离府还有一道逆流。外桩无人接绳，须亲自走通。";
  const choice = s.foundationJourney.duel?.choice;
  if (victory && (choice === "saveYe" || choice === "splitFlow")) {
    p.savedYe = true;
    p.trial = "complete";
    p.last = "剑尖离了绳头。叶照翻过外桩，一把接住你的手。「你拉我那一下，绳子都勒进肉里了。轮到我了，走！」你循她手里的绳劲逆转灵元，两人一同踏出石门。照玄逆流历练已成。叶照在拓图上写下贺崇先毁约的经过。照玄护脉法已领悟：" + pactManualEffect(s);
  }
  s.foundationJourney.last += " " + p.last;
}
