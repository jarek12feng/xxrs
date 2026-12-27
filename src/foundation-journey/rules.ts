import {recordRhythm} from "../combat";
import { settleFieldPrize } from "../field-signs/field-prize";
import { gatePlan, passGate } from "./pass-gate";
import { commitChoice } from "../turning-point/encounter";
import { adultAgeMonths } from "../hero-age";
import {validMoon} from "./moon/record";
import {validCliff} from "./tide-cliff/record";
import { rescueExchangeReading } from "./rescue-line";
import { pursuitReading } from "./sword-pursuit";
import { startRealmBattle, freshSpirit, validSpirit } from "../combat";
import { advanceMonths } from "../timeline";
import { completeChallenge } from "./outcome";
import { preferredTravelMode, runTravel } from "../wayfaring/rules";
import { resolvePactBattle } from "../secret-pact/rules";
import { foundationCap, resourceRoutes } from "./growth-state";
import { growthQuote, applyGrowth, isGrowthAction, routeInfo } from "./growth";
import {
  isHeroineAction,
  applyHeroine,
  sharedJourneyDone,
  maleMainline,
} from "./heroine";
import type { State } from "../world";
import { battlePreparationMonths, challenges, isGuestBout, rankIds, sideChoices } from "./content";
import {
  foundationDefeatInjury,
  foundationPower,
  foundationTurn,
} from "./combat";
import { wakeCore } from "./old-core";
import { journeyActionError } from "./progression";
import { advancePlot } from "./plot";
import type { JourneyAction } from "./state";
import { completeSpringAppointment, springAppointmentQuote, watchSpringAppointments } from "./spring-appointments";
import { lineHeldAtWell, validWellApproach } from "./well-entry";
import { foundationExchangeContact } from "./battle-cues";
export function runFoundationJourney(
  input: State,
  action: JourneyAction,
  id: string,
  tick: (s: State) => State,
) {
  if (action?.kind === "travel")
    return runTravel(
      input,
      action.destination,
      action.mode ?? preferredTravelMode(input),
      id,
      tick,
    );
  if (!action || journeyActionError(input, action)) return input;
  let s = structuredClone(input);
  const appointment = action.kind === "springAppointment" ? springAppointmentQuote(input, action.site, action.month) : null;
  const months = appointment ? 1 : isGrowthAction(action)
    ? growthQuote(input, action).months
    : isHeroineAction(action)
      ? action.kind === "journeyPurpose"
        ? 0
        : 1
      : action.kind === "battle" || action.kind === "passGate"
        ? battlePreparationMonths
        : action.kind === "supply"
        ? 1
        : 0;
  const elapsed = advanceMonths(s, months, {
    tick,
    interrupt: s => s.status !== "alive" || s.pending ? "interrupted" : "",
  });
  s = elapsed.state;
  if (elapsed.stopped) {
    s.foundationJourney.last = appointment
      ? "这次春约被眼前要事打断，已用年月照记。未领取谢礼，原有历练仍可再做。"
      : s.status === "dead"
        ? "行前准备耗去最后一月寿元，此生已经结束。未扣挑战补给，也未开始交锋或领取奖励。"
        : "行前准备耗去一月，眼前之事打断了出发。尚未扣挑战补给，原处仍在；先处理眼前之事。";
    return accept(input, s, id);
  }
  const q = s.foundationJourney;
  if (action.kind === "passGate") {
    const plan = gatePlan(input, action.form);
    if (s.stones < plan.stones) return input;
    passGate(s, action.form, plan.stones);
  } else if (action.kind === "pactChoice") {
    if (!commitChoice(s, action.choice)) return input;
  } else if (action.kind === "wakeCore") {
    if (!wakeCore(s, action)) return input;
  } else if (action.kind === "springAppointment" && appointment) {
    completeSpringAppointment(s, action.site, action.month, appointment.cultivation);
  } else if (action.kind === "springAppointmentWatch") {
    watchSpringAppointments(s);
  } else if (action.kind === "battle") {
    const e = challenges[action.battle];
    const cost =
      action.battle === "frontier" &&
      q.growth.routes.frontier.choice === "careful"
        ? 0
        : e.cost;
    s.stones -= cost;
    q.duel = {
      ...openRival(s.version,e.foe),
      ...(s.realm===3 ? {spirit:freshSpirit()}:{}),
      ruleset: 2,
      id: action.battle,
      ...startRealmBattle(s, foundationPower(s).hp, e.hp, e.realm),
      effect: "none",
      aid: q.aid,
      ...(action.wellApproach ? { wellApproach: action.wellApproach } : {}),
    };
    q.aid = false;
    const opening = action.wellApproach === "rope"
      ? "苏婉宁将绳从白槽里绕过来，另一头扣在你腰间。"
      : action.wellApproach === "measure"
        ? "苏婉宁把尺沉向井底。‘水一退，我敲两声。你看石偶的右臂。’"
        : "";
    q.last = `${opening}${e.purpose} 行前一月、灵石 −${cost}。最多交锋 12 合，失败新增伤势 ${foundationDefeatInjury(s)}；主动撤退不新增伤势，已用时间与补给不退。`;
  } else if (action.kind === "withdraw") {
    const pactDuel = q.duel!.id === "pactRival";
    const ranked = rankIds.includes(q.duel!.id);
    const heldRope = lineHeldAtWell(s);
    q.duel = null;
    q.last = heldRope
      ? "你扯了一下归绳。苏婉宁在井栏收紧绳索，你借力跃回井沿。没有新增伤势，已用补给不退。"
      : "你按原定退路撤回，没有新增伤势；已用补给不退，传承、线索与已完成的小关保留。";
    if (pactDuel) resolvePactBattle(s, false);
    if (ranked) q.board.last = q.last + "既有名次与首胜奖励保留。";
  } else if (action.kind === "move") {
    const d = q.duel!;
    const turn = foundationTurn(s, action.move, action.art, action.order);
    if (!turn) return input;
    const p = turn.exchange;
    const contact = isGuestBout(d.id) && p.resultText ? p.resultText + "。"
      : p.counter === "旧招被识破 · 回劲反噬"
      ? `旧劲反噬 · 伤敌 ${p.damage}，承伤 ${p.incoming}${p.healing ? "，回春 +" + p.healing : ""}。`
      : foundationExchangeContact(s, action.move, p.correct, p.incoming);
    const reading = pursuitReading(input, action.move, action.art, turn.outcome === "win");
    const rope = rescueExchangeReading(d, action.move);
    if(d.id==="moon"&&q.moon&&"pulled" in p&&p.pulled)q.moon.pulled=true;
    Object.assign(d, turn.battle);
    if(s.version>=145 && (s.realm>0 || s.qi>=120)) recordRhythm(d,action.move,action.art);
    if(p.spirit)d.spirit=p.spirit;
    s.herbs = turn.remainingHerbs;
    q.last = `${contact}第 ${d.turn} 合：伤敌 ${p.damage}，承伤 ${p.incoming}${p.herbs ? `，耗草 ${p.herbs}` : ""}${p.healing ? `，回复 ${p.healing}` : ""}。${reading}${rope}${p.note}`;
    d.effect = action.move;
    if (turn.outcome === "win") {
      completeChallenge(s);
      q.last = settleFieldPrize(input, s, p.correct) + q.last;
      if (reading) {
        q.last += reading;
        if (d.id === "rank2") q.board.last = q.last;
      }
      if(p.spirit) q.last+=`收势时神念余${p.spirit.points}。`;
    }
    else {
      if (turn.outcome === "loss") {
        if (rankIds.includes(d.id)) q.board.losses++;
        const heldRope = lineHeldAtWell(s);
        const injury = foundationDefeatInjury(s);
        s.injury = Math.min(6, s.injury + injury);
        q.duel = null;
        const loss = heldRope
          ? "井水刚漫过脚背，苏婉宁收紧归绳，将你拉上石阶。你避开了石偶后半掌，败退伤势 +1，静养后仍可再试。"
          : (d.hp <= 0 ? "气势耗尽，" : "十二合已尽，") +
            "本场败退，伤势 +2。可免费静养，" +
            (d.hp <= 0 ? "再战时先护住气势。" : "再战时抓住破绽反击。");
        q.last = loss + q.last;
        if (d.id === "pactRival") resolvePactBattle(s, false);
        if (rankIds.includes(d.id)) q.board.last = q.last;
      }
    }
  } else if (isGrowthAction(action)) {
    if (!applyGrowth(s, action)) return input;
  }
  else if (isHeroineAction(action)) applyHeroine(s, action);
  else advancePlot(s, action);
  return accept(input, s, id);
}
function accept(input: State, s: State, id: string) {
  s.seen = [...input.seen, id].slice(-512);
  s.log.unshift({
    month: s.month,
    kind: "story",
    text: s.foundationJourney.last,
  });
  s.log = s.log.slice(0, 180);
  return s;
}
import {openRival,validRival} from "../combat/rivals";
export function validFoundationJourney(
  s: State,
  legacy = false,
  previousGrowth = false,
) {
  const q = s.foundationJourney,
    integer = (v: unknown, max = 1e9) =>
      Number.isSafeInteger(v) && Number(v) >= 0 && Number(v) <= max;
  if (
    !q ||
    !integer(q.cultivation, 600) ||
    !["home", "ferry", "estate", "snow", "inn", "frontier"].includes(
      q.location,
    ) ||
    !integer(q.ferry, 4) ||
    !["none", "spring", "blade", "breath"].includes(q.inheritance) ||
    !["none", "promised", "reunited"].includes(q.sister) ||
    typeof q.consent !== "boolean" ||
    !["none", "open", "escort", "break"].includes(q.ferryOutcome) ||
    !["none", "promised", "covenant"].includes(q.bond) ||
    !["none", "letters", "station"].includes(q.contact) ||
    !["home", "away", "returned", "missing", "shelter", "rescued"].includes(
      q.whereabouts,
    ) ||
    typeof q.reunion !== "boolean" ||
    !integer(q.rescue, 4) ||
    !["none", "party", "companion"].includes(q.target) ||
    typeof q.oldFriend !== "boolean" ||
    typeof q.aid !== "boolean" ||
    typeof q.condensation !== "boolean" ||
    typeof q.last !== "string" ||
    q.last.length > 3000
  )
    return false;
  if (!previousGrowth && (!q.growth || !q.heroine)) return false;
  if (q.departedAt !== null && !integer(q.departedAt, s.month)) return false;
  if (
    !Array.isArray(q.evidence) ||
    q.evidence.length > 3 ||
    new Set(q.evidence).size !== q.evidence.length ||
    !q.evidence.every((e) => ["paper", "registry", "control"].includes(e))
  )
    return false;
  if (
    !Array.isArray(q.won) ||
    new Set(q.won).size !== q.won.length ||
    q.won.length > (legacy ? 11 : Object.keys(challenges).length) ||
    !q.won.every(
      (id) =>
        Object.hasOwn(challenges, id) && (s.version >= 161 || !isGuestBout(id)) && (!legacy || id !== "culmination"),
    )
  )
    return false;
  if (
    !q.board ||
    typeof q.board.last !== "string" ||
    q.board.last.length > 3000 ||
    !integer(q.board.losses) ||
    !Array.isArray(q.board.wins) ||
    q.board.wins.length > 5 ||
    !q.board.wins.every((id, i) => id === rankIds[i] && q.won.includes(id)) ||
    !q.board.best ||
    Array.isArray(q.board.best) ||
    typeof q.board.best !== "object" ||
    !Object.entries(q.board.best).every(
      ([id, n]) =>
        q.board.wins.includes(id as never) && integer(n, 12) && Number(n) > 0,
    ) ||
    q.board.wins.some((id) => !q.board.best[id])
  )
    return false;
  if (
    !q.sides ||
    !(["estate", "snow", "inn"] as const).every((k) => {
      const v = q.sides[k];
      return (
        v &&
        integer(v.step, 3) &&
        typeof v.outcome === "string" &&
        (v.step === 3
          ? Object.hasOwn(sideChoices[k], v.outcome)
          : v.outcome === "") &&
        (k === "inn" || v.step < 2 || q.won.includes(k))
      );
    })
  )
    return false;
  if (
    (q.ferry >= 2 && !q.won.includes("well")) ||
    (q.ferry >= 3 && !q.won.includes("exit")) ||
    (q.ferry === 4 && q.ferryOutcome === "none") ||
    (q.ferry < 4 && q.ferryOutcome !== "none")
  )
    return false;
  if (
    q.inheritance !== "none" &&
    (q.ferry < 2 || !s.journey.known.includes(q.inheritance))
  )
    return false;
  if (
    (q.sister === "reunited" && q.ferry < 2) ||
    (q.consent && q.sister !== "reunited") ||
    (q.ferryOutcome === "open" && (!q.consent || q.evidence.length !== 3))
  )
    return false;
  if (
    q.bond !== "none" &&
    (!s.social.bonded ||
      q.contact === "none" ||
      (!previousGrowth
        ? !sharedJourneyDone(s)
        : s.companionship.stage !== "done"))
  )
    return false;
  if (
    q.contact !== "none" &&
    (!s.social.met ||
      (!maleMainline(s) && s.age < adultAgeMonths) ||
      (!previousGrowth
        ? !sharedJourneyDone(s)
        : s.companionship.stage !== "done"))
  )
    return false;
  if (q.whereabouts !== "home" && q.departedAt === null) return false;
  if (
    (q.reunion && q.departedAt === null) ||
    (q.whereabouts === "away" && q.reunion)
  )
    return false;
  if (q.target === "none" ? q.rescue !== 0 : q.rescue === 0 || q.ferry < 4)
    return false;
  if (
    q.target === "companion" &&
    ((!previousGrowth && maleMainline(s)
      ? !q.heroine.expedition
      : q.bond !== "covenant") ||
      !q.reunion)
  )
    return false;
  if (
    (q.rescue >= 3 && !q.won.includes("frontier")) ||
    (q.rescue === 4 && !q.won.includes("rescue")) ||
    (q.condensation &&
      (previousGrowth
        ? q.rescue !== 4 || q.cultivation !== 600
        : q.cultivation < 500 || !q.growth.refined))
  )
    return false;
  if (
    s.realm === 0 &&
    (q.cultivation !== 0 ||
      q.ferry !== 0 ||
      q.location !== "home" ||
      q.won.length ||
      q.rescue ||
      q.contact !== "none")
  )
    return false;
  if (q.won.filter((id) => rankIds.includes(id)).length !== q.board.wins.length)
    return false;
  if (
    q.won.includes("well") !== q.ferry >= 2 ||
    q.won.includes("exit") !== q.ferry >= 3
  )
    return false;
  if (q.ferry >= 3 && q.inheritance === "none") return false;
  if (q.evidence.includes("control") && q.ferry < 2) return false;
  if (
    (q.won.includes("frontier") &&
      q.rescue < 2 &&
      (previousGrowth || !q.growth.routes.frontier.choice)) ||
    (q.won.includes("rescue") && q.rescue !== 4)
  )
    return false;
  if (
    q.aid &&
    (!s.social.met ||
      (!previousGrowth
        ? !sharedJourneyDone(s)
        : s.companionship.stage !== "done") ||
      ["away", "missing", "shelter"].includes(q.whereabouts))
  )
    return false;
  if (q.whereabouts === "returned" && !q.reunion) return false;
  if (
    ["missing", "shelter", "rescued"].includes(q.whereabouts) &&
    q.target !== "companion"
  )
    return false;
  if (
    q.target === "companion" &&
    q.whereabouts !==
      (q.rescue === 1 ? "missing" : q.rescue === 4 ? "rescued" : "shelter")
  )
    return false;
  if (
    !legacy &&
    (typeof q.epilogue !== "boolean" ||
      typeof q.sharedMoment !== "boolean" ||
      !q.aftermath ||
      typeof q.aftermath !== "object" ||
      Array.isArray(q.aftermath) ||
      !(["estate", "snow", "inn"] as const).every(
        (k) =>
          typeof q.aftermath[k] === "boolean" &&
          (!q.aftermath[k] || q.sides?.[k]?.step === 3),
      ) ||
      (q.sharedMoment && q.bond !== "covenant") ||
      (q.won.includes("culmination") && !q.condensation) ||
      (q.epilogue && !q.won.includes("culmination")) ||
      (q.duel?.id === "culmination" && !q.condensation))
  )
    return false;
  if(!validMoon(s))return false;
  if (!validCliff(s)) return false;
  if (!previousGrowth && !validGrowthProgress(s)) return false;
  if (q.duel) {
    const d = q.duel,
      e = challenges[d.id];
    if (
      (!legacy && ![1, 2].includes(d.ruleset)) ||
      (d.wellApproach !== undefined && (d.ruleset !== 2 || d.id !== "well" || !validWellApproach(s, d.wellApproach))) ||
      (d.spirit!==undefined && (s.realm!==3 || !validSpirit(d.spirit) || d.spirit.field!==0)) ||
      (legacy && d.id === "culmination") ||
      !Object.hasOwn(challenges, d.id) ||
      (isGuestBout(d.id) && (s.version < 161 || s.realm !== 1 || d.ruleset !== 2 || !d.rival)) ||
      !validRival(s.version,d,e.foe,d.effect) ||
      s.status !== "alive" ||
      s.pending ||
      s.social.scene ||
      s.social.arena.duel ||
      s.expedition.duel ||
      q.won.includes(d.id) ||
      !integer(d.hp, 1000) ||
      d.hp === 0 ||
      !integer(d.enemy, e.hp) ||
      d.enemy === 0 ||
      !integer(d.turn, 11) ||
      !["none", "guard", "strike", "discern"].includes(d.effect) ||
      typeof d.aid !== "boolean"
    )
      return false;
  } else if (q.duel !== null) return false;
  return true;
}

function validGrowthProgress(s: State) {
  const q = s.foundationJourney,
    g = q.growth,
    h = q.heroine;
  if (
    !g ||
    !h ||
    !g.routes ||
    typeof g.refined !== "boolean" ||
    typeof g.rankGift !== "boolean" ||
    !["none", "mentor", "medicine", "practice"].includes(g.steady) ||
    !["none", "medicine", "practice"].includes(g.steadyStudy)
  )
    return false;
  if (
    !resourceRoutes.every((r) => {
      const p = g.routes[r];
      return (
        p &&
        typeof p.prepared === "boolean" &&
        ["", "careful", "swift"].includes(p.choice) &&
        typeof p.processed === "boolean" &&
        typeof p.revisited === "boolean" &&
        (!p.choice || p.prepared) &&
        (!p.processed || (p.choice && q.won.includes(routeInfo[r].foe))) &&
        (!p.revisited || p.processed)
      );
    })
  )
    return false;
  if (
    g.refined !== resourceRoutes.some((r) => g.routes[r].processed) ||
    q.cultivation > foundationCap(s)
  )
    return false;
  if (g.rankGift && q.board.wins.length < 3) return false;
  if (g.steady === "mentor" && q.rescue < 3) return false;
  if (
    ["medicine", "practice"].includes(g.steady) &&
    (!q.won.includes("steady") || g.steadyStudy !== g.steady)
  )
    return false;
  if (q.won.includes("steady") && !["medicine", "practice"].includes(g.steady))
    return false;
  if (q.won.includes("application") && q.inheritance === "none") return false;
  if (
    q.won.includes("salamander") &&
    (!g.routes.estate.choice || !q.won.includes("estate"))
  )
    return false;
  if (q.won.includes("deer") && !g.routes.snow.choice) return false;
  if (
    !["none", "strength", "insight", "supplies"].includes(h.meeting) ||
    !["none", "longevity", "strength", "private"].includes(h.purpose) ||
    !["none", ...resourceRoutes].includes(h.route) ||
    !["none", "public", "detour"].includes(h.map) ||
    typeof h.expedition !== "boolean" ||
    typeof h.supplied !== "boolean"
  )
    return false;
  if (
    h.meeting !== "none" &&
    (!maleMainline(s) ||
      !s.social.met ||
      s.social.answers.meet !== "bridge" ||
      !s.adventure.road.surveyed)
  )
    return false;
  if (h.purpose !== "none" && h.meeting === "none") return false;
  if (h.route !== "none" && !g.routes[h.route].processed) return false;
  if (h.map !== "none" && h.route === "none") return false;
  if (h.expedition && (!q.reunion || h.map === "none" || q.cultivation < 400))
    return false;
  if (h.supplied && (!q.won.includes("frontier") || q.rescue < 2)) return false;
  if (q.rescue >= 3 && !h.supplied) return false;
  if (q.epilogue && q.cultivation !== 600) return false;
  if (maleMainline(s) && q.ferry > 0 && h.meeting === "none") return false;
  if (
    s.realm === 0 &&
    (h.meeting !== "none" ||
      g.refined ||
      g.steadyStudy !== "none" ||
      g.rankGift ||
      resourceRoutes.some((r) => g.routes[r].prepared))
  )
    return false;
  return true;
}
