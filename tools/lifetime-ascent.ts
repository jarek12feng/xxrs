import { dispatch, validState, type Intent, type State } from "../src/core";
import { arrayRetreat, retreatPlan } from "../src/retreat";
import { proofGate } from "../src/proof-chronicle/reflection";
import { nascentJourneyQuote, type NascentJourneyMove } from "../src/nascent-journey/rules";
import { monthlyWorkIncome } from "../src/preparation-rates";
import { watchCost, type WitnessMove } from "../src/nascent-journey/gate-witness";
import { trialChoices, trialOperation } from "../src/nascent-journey/ending-state";

interface GateTest {
  move: WitnessMove;
  endow?: boolean;
  spendMark?: boolean;
  misstep: 0 | 1 | 2;
  observe?: (step: "surge" | "keeper" | "guard" | "misstep", state: State) => void;
}

/** Start with a migrated save immediately after the first crossing, still at the ferry.
 * Age, remaining life, work, surveys and retreat are months. Money is in lower stones.
 * Stage balances are snapshots; stage income, costs and durations are deltas.
 */
export function lifetimeAscent(initial: State, paid = false, test?: GateTest) {
  let s = initial;
  const totals = { work: 0, surveys: 0, retreat: 0, fee: 0, earned: 0, spent: 0 };
  const snapshot = () => ({
    month: s.month, age: s.age, remaining: s.limit - s.age, stones: s.stones,
    cultivation: s.nascentJourney.growth.cultivation,
  });
  const stages: (ReturnType<typeof snapshot> & typeof totals & { stage: string; months: number })[] = [];
  let previous = { ...totals }, lastMonth = s.month, serial = 0;
  function fail(step: string, reason: string): never {
    throw new Error(`${step} (月${s.month}，余寿${s.limit - s.age}月，灵石${s.stones})：${reason}`);
  }
  function mark(stage: string) {
    if (!validState(s)) fail(stage, "结算后存档校验失败");
    const delta = { ...totals };
    for (const k of Object.keys(delta) as (keyof typeof totals)[]) delta[k] -= previous[k];
    stages.push({ stage, ...snapshot(), months: s.month - lastMonth, ...delta });
    previous = { ...totals };
    lastMonth = s.month;
  }
  function send(action: Intent) {
    const before = s;
    s = dispatch(s, { ...action, id: `ascent-${initial.month}-${++serial}` });
    if (s === before || s.status === "dead" || s.pending)
      fail(JSON.stringify(action), s.log[0]?.text ?? "命令未生效");
    const months = s.month - before.month;
    if (s.age - before.age !== months || s.stones < 0) fail(action.type, "时间或余额异常");
    const net = s.stones - before.stones;
    totals.earned += Math.max(0, net);
    totals.spent += Math.max(0, -net);
    if (action.type === "advance") {
      if (action.activity === "work") totals.work += months;
      if (action.activity === "cultivate") totals.retreat += months;
      if (action.spiritArray) totals.fee -= net;
    }
    if (action.type === "nascentJourney" && ["surveyWorks", "surveyFull"].includes(action.action.kind))
      totals.surveys += months;
  }
  function go(...moves: NascentJourneyMove[]) {
    for (const kind of moves) {
      const q = nascentJourneyQuote(s, kind);
      if (q.error) fail(kind, q.error);
      send({ type: "nascentJourney", action: { kind } });
    }
  }
  function practice(target: number) {
    while (s.nascentJourney.growth.cultivation < target) {
      const array = paid ? arrayRetreat(s, "long", target) : null;
      if (array?.work) {
        const before = s.stones;
        send({ type: "advance", activity: "work", months: array.work });
        if (s.stones <= before) fail("筹资", "劳作未获得收入");
        continue;
      }
      const plan = array?.plan ?? retreatPlan(s, "long", target);
      if (!plan.batchMonths) fail("闭关", `无法继续积累至${target}`);
      const before = s.month;
      send({ type: "advance", activity: "cultivate", months: plan.batchMonths, ...(paid ? { spiritArray: true } : {}) });
      if (s.month <= before) fail("闭关", "未经过月份");
    }
  }
  if (s.realm !== 3 || s.nascentSoul.ability !== "done" || s.nascentJourney.growth.cultivation !== 0)
    fail("首渡", "需要刚完成元婴首渡的存档");
  mark("首渡");
  go("visitFerry", "rubNames", "flyFurnace", "readVein", "turnSea", "traceRune", "recall", "returnFerry",
    "flySteles", "turnStone", "tieCord", "enterStone", "readStars", "recallStone", "returnFerry",
    "flyValley", "surveyPeaks", "holdRoots", "lureBeast", "tendSeed", "returnFerry", "returnHome");
  practice(599);
  go("advanceMiddle");
  mark("三地实证与元婴中期");
  go("visitFerry", "pairForgeRoot", "chooseRidge", "readNear", "launchBoat", "followBoat",
    "readFar", "divertVein", "receiveBoat", "returnFerry", "returnHome");
  practice(1199);
  go("advanceLate");
  mark("两岸试航与元婴后期");
  const watchPrice = watchCost(s);
  if (test?.endow && s.stones < watchPrice) {
    const months = Math.ceil((watchPrice - s.stones) / monthlyWorkIncome(s));
    send({type:"advance", activity:"work", months});
  }
  go("visitFerry", "visitGate", "halfOpen");
  test?.observe?.("surge", s);
  go(test?.move ?? "haulGateBoat", "liftRidgePilot");
  test?.observe?.("keeper", s);
  if(test?.endow) go("endowWatch");
  go("readGateArchive", "returnFerry", "readGateNear");
  if(test?.move === "rootCradle") go("recoverLampLog");
  go("followBoat", "readGateFar");
  if(!test) go("salvageBoatGauge");
  go("returnFerry", "flyValley",
    "soundSideVein", "returnFerry", "visitGate", "traceSideVein", "returnFerry", "planLamp");
  if (nascentJourneyQuote(s, "fundWorks").error) go("surveyWorks");
  go("fundWorks", "buildWorks", "visitOrchard", "closeLampValve", "graftNear", "graftFar", "returnFerry", "returnHome");
  mark("守灯小试");
  practice(1799);
  go("prepareUnity");
  mark("归一准备");
  go("visitFerry", "reviseNear");
  if (nascentJourneyQuote(s, "fundFull").error) go("surveyFull");
  go("fundFull", "buildFull", "visitOrchard", "cutTrunk", "returnFerry", "visitEstate",
    "feedBeds", "yieldRoots", "returnFerry", "returnHome");
  mark("守灯全域");
  practice(2399);
  go("visitFerry", "visitEstate", "gatherUnity", "raiseMonument", "returnFerry", "returnHome");
  mark("圆满立碑");
  go("visitFerry", "visitGate");
  for (let proof = proofGate(s); proof.next; proof = proofGate(s)) {
    send({ type: "proofChronicle", action: { kind: "reflect", fact: proof.next.fact, keep: !proof.byIntent } });
  }
  go("startKnock");
  // Equipment and earlier choices change which actions work in each trial.
  for (const choices of trialChoices) {
    const { snapshot, rounds } = s.nascentJourney.ending;
    const best = choices.map(kind => ({
      kind, operation: trialOperation(snapshot!, rounds.length, kind, rounds[0]) ?? -1,
    })).sort((a, b) => b.operation - a.operation)[0]!;
    if (best.operation < 0) fail("叩天门", "未找到可用招式");
    const useMark = rounds.length === 1 && test?.spendMark && test.misstep === 2;
    if (!useMark && rounds.length !== test?.misstep) go(best.kind);
    else {
      const wrong = choices.find(kind => kind !== "guardDraught" &&
        trialOperation(snapshot!,rounds.length,kind,rounds[0]) === null);
      if (!wrong) fail("叩天门","此关没有可重现的误判");
      if (useMark) test?.observe?.("guard", s);
      go(wrong);
      if (useMark) go("recoverTrace");
      else {
        test?.observe?.("misstep", s);
        go(nascentJourneyQuote(s, "callWitness").error ? "abandonTrace" : "callWitness");
      }
    }
  }
  const { outcome, rounds } = s.nascentJourney.ending;
  if (outcome === "ascend") go("landBeyond", "sendRoot", "receiveSkyReply");
  else if (outcome === "teach") go("teachArchive", "seeTeaching");
  if (s.status !== "complete") fail("结局", s.nascentJourney.note);
  mark(outcome === "ascend" ? "飞升归信" : "留法");
  return { state: s, stages, ...totals, outcome, rounds };
}
