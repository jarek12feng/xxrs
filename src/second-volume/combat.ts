import { trialResistance } from "../progression/trial-strength";
import { pulseCombo } from "../progression/trial-preparation";
import { bindExchange } from "../combat/volume-feedback";
import { mirrorReading } from "./mirror";
import { guardianFor, inOreMine } from "../combat/guardians";
import { counterPattern, pivot, openingText } from "../insights/turning";
import { schoolResponse } from "../progression/school-response";
import { foundationEcho, weakness, threat } from "../insights/encounter";
import { secretBeat, breakWard } from "../combat";
import { counterTurn, decisiveFight, requireCounter, autoCurrentHint, crossCurrent, meetCurrent } from "../combat/cross-current";
import { missedWard, wardOpening, type WardTarget } from "../combat/ward-opening";
import { formPlan } from "../insights/combat";
import { knows } from "../economy/holdings";
import {
  readExchange, recordRead,
  defeatNote,
  autoDecision,
  executeBattleAction,
  moves, readSigns,
  combatArtHerbs,
  rivalIntent, visibleCast,
  type Move,
  type CombatAdjustment,
  type CombatArt,
} from "../combat";
import {
  rivalExchange,
  gameArtContext,
  gameArts,
  chainWindow,
} from "../combat/game";
import { moonArt } from "../foundation-journey/moon/combat";
import { foundationPower } from "../foundation-journey/power";
import { waterForm } from "../puzzles/water-legacy";
import { realmPressure } from "../realm-pressure";
import { duelTitle } from "./peer-realm";
import type { Page } from "./page";
import { opponents } from "./opponents";

const stance = ["guard", "strike", "discern"] as const;
export function combat(p: Page) {
  const { v, s, q, b, f, frame, main, pact, add } = p,
    d = v.duel!,
    key = d.foe,
    e = opponents[key];
  const source = p.list.find((x) => x.id === d.source && x.foe === key);
  p.list.length = 0;
  if (!source?.finish) return;
  const plan = rivalIntent(d, e.name, d.maxEnemy!);
  const guard = guardianFor(e.name, d.source);
  const beat=plan?undefined:secretBeat(1,key,d.turn);
  const expected = plan?.skill.response ?? (beat?.impact?beat.answer:stance[d.roll % 3]!);
  const power = foundationPower(s);
  const resistance = trialResistance(s, key);
  const combo = key === "pulse" || key === "flow" ? pulseCombo(s) : undefined;
  const context = gameArtContext(s, {
    previous: d.effect,
    opponent: e.kind,
    tell: expected,
    chain: chainWindow(d),
    terrain: ["moon", "well", "gateflow"].includes(key) ? "wet" : "plain",
    dueling: d.rival?.pools,
  });
  const trialKey = decisiveFight(d.source) ? d.source : key;
  const challenge = decisiveFight(trialKey);
  const retry = challenge ? 0 : Math.min(v.lost[key] ?? 0, 4);
  const lead =
    (f.trace && key === "fire") ||
    (f.wrist && key === "he") ||
    (f.spot && key === v.route) ||
    (f.anchor && key === "escape") ||
    (key === "moon" && (f.measured || v.mirror === "me")) ||
    (key === "flow" && f.before);
  const concealed =
    !counterTurn(trialKey, d.turn) && !beat?.impact && (!lead || d.turn > 1) &&
    d.roll < e.veil - retry * 14 - (main === "breath" ? 9 : 0);
  const edge =
    main === "spring" ? "guard" : main === "blade" ? "strike" : "discern";
  const fourth = key === "pei" && f.fourth && d.turn === 3;
  const nail = key === "ye" && !f.lostStake && (f.array || f.heldStake) && f.caughtYe && d.turn === 2;
  const extra = fourth || nail
    ? { move: "discern" as const, name: fourth ? "雪下听锋" : "听空响" }
    : pivot(s,key,e.kind,d.turn,d.effect);
  const encounter = { ...e, ...counterPattern(expected, extra) };
  const planForm = formPlan(s,d,d.effect,beat,key,e.kind);
  const flank = crossCurrent(beat, d.roll, d.effect);
  function option(
    id: string,
    name: string,
    move: Move,
    art?: CombatArt,
    useHerbs = false,
    aim?: WardTarget,
  ) {
    const adjustments: CombatAdjustment[] = [];
    const tide = waterForm(s, d.turn, move);
    if (tide) adjustments.push(tide);
    const correct=move===expected || move===extra?.move;
    function shift(damage: number, incoming: number, note: string) {
      adjustments.push({ phase: "exchange", damage, incoming, note });
    }
    if (key === "well" && b.shallows?.well?.result === "won" && d.turn < 2)
      shift(4, -5, "水镜归一");
    if (key === "well" && b.shallows?.well?.result === "lost" && !d.turn)
      shift(0, 6, "暗涌倒灌");
    if (key === "moon" && b.shallows?.pool?.result === "won" && d.turn < 2)
      shift(7, -5, "锁潮钉影");
    if (key === "moon" && b.shallows?.pool?.result === "lost" && !d.turn)
      shift(0, 7, "惊虺");
    if (knows(s, "seeded") && !d.turn && move === edge)
      shift(5, -4, "洞府旧学");
    if (d.turn < retry && correct) shift(3, -4, "识破旧招");
    if (main === q.inheritance && move === edge) shift(4, -2, "沉井传承");
    if (key === "well" && d.turn < 2) shift(6, -6, "灵元破水");
    if (key === "pulse" && f.batch) shift(2, -5, "药气入脉");
    // An aimed counter follows the ward's own sequence, even when that
    // answer differs from the school's preferred attack.
    if (combo && correct && d.turn && d.effect !== move &&
        (aim ? !aim.missed : combo.move === move))
      shift(combo.damage, combo.incoming, combo.name);
    if (key === "wood" && f.guide) shift(4, -4, "探明母根");
    if (lead && d.turn < 2) shift(4, -4, "先辨来势");
    if (f.sword && d.effect === "strike" && move === "guard")
      shift(7, -5, "落剑回锋");
    if (f.flame && main === "blade" && move === "strike")
      shift(4, 0, "地火淬剑");
    if (f.flame && main === "breath" && move === "discern")
      shift(3, -3, "离火阵眼");
    if (f.study && d.effect === "discern" && move === "strike")
      shift(6, -3, "折潮诀");
    if (pact.manual && d.effect === "guard" && move === "discern")
      shift(7, -6, "照玄护脉");
    if (
      ((f.pan && f.partner) || v.mirror === "me") &&
      ["trial", "gateflow", "moon"].includes(key) &&
      d.turn === 0
    )
      shift(6, -6, "镜光照水");
    if (key === "escape" && f.caughtYe && d.turn === 0)
      shift(0, -8, "叶照回接归绳");
    if (key === "gateflow" && pact.outcome === "yield" && d.turn === 0)
      shift(0, -10, "贺崇履约截锚");
    if (key === "gateflow" && b.flags.beltKnot && move === "guard" && !d.turn)
      shift(3, -5, "巩砚活扣卸力");
    if (key === "flow" && q.sides.snow.outcome === "repair" && !d.turn)
      shift(0, -7, "西门留引");
    if (key === "escape" && pact.outcome === "yield" && !d.turn)
      shift(0, -10, "贺崇右手截潮");
    if (
      key === "escape" &&
      f.saved &&
      (pact.aggressor === "none" ||
        (f.heldStake && pact.aggressor !== "player")) &&
      d.turn < 2
    )
      shift(3, -6, "叶照稳住后阵");
    if ((key === "he" || key === "final") && f.forged && d.turn === 0)
      shift(0, 4, "矿晶淬刃");
    if (key === "final" && f.cured) shift(-2, 3, "右手截潮剑");
    if (key === "final" && f.late && !f.scar && d.turn === 1)
      shift(-4, 8, "贺崇施出照月锋");
    if (key === "qin" && f.furnace && d.turn < 3) shift(-2, 5, "听雪引火");
    if (key === "su" && (f.pan || v.mirror === "su") && d.turn < 3)
      shift(-4, 3, "回照双月");
    if (key === "pei" && b.economy.iron === "pei" && d.turn < 3)
      shift(0, 4, "旧铁磨锋");
    if (key === "flow" || v.scene === "ring")
      adjustments.push(...moonArt(s, move, d));
    if (key === "pei" && b.flags.taught && d.turn === 1)
      shift(-5, 3, "半步截锋");
    if (fourth) {
      if (move === "discern") shift(6, -6, "雪下听锋，破第四剑");
      else shift(-4, 6, "第四剑自足下挑起");
    }
    if (
      key === "ye" &&
      !f.lostStake &&
      (f.array || f.heldStake) &&
      d.turn === 2
    ) {
      if (f.caughtYe && move === "discern") shift(5, -6, "听空响，辨末钉");
      else shift(-3, 5, "第七钉");
    }
    if (key === "guard" && f.coal && d.turn < 2)
      shift(-3, 4, "罗砺用矿晶淬过飞刀");
    if (key === "final" && f.closedDebt && d.turn === 0)
      shift(0, 6, "照玄旧怨，截潮抢攻");
    if (key === "final" && f.scar && move === "guard")
      shift(5, -3, "左手回剑慢半拍");
    if (f.reserve) shift(2, -4, "护身符");

    const ward=aim?.missed ? undefined : breakWard(beat,1,d.effect,move);
    if(ward)adjustments.push(ward);
    if(aim)adjustments.push(aim.exchange);
    if(extra && move===extra.move && !fourth && !nail)shift(0,0,extra.name);
    const chain = schoolResponse(s,d.effect,move,correct);
    if (chain) adjustments.push(chain);
    const foundation=foundationEcho(s,d,d.effect,move,correct);
    if(foundation)adjustments.push(foundation);
    const intent = planForm?.(move,art);
    const echo = intent?.resolve(correct);
    if(echo)adjustments.push(echo);
    const surge = meetCurrent(flank, context, move, aim && !aim.missed);
    if (surge) adjustments.push(surge);
    if (resistance) adjustments.push(resistance);
    const quote = rivalExchange(s, e.name, {
      battle: d,
      encounter,
      power,
      move,
      effect: d.effect,
      adjustments,
      arrayCore: e.kind === "array",
      useHerbs,
      rules: "prepared",
      pressure: realmPressure(s, e),
      counterplay: { foe: e.kind, realm: 1, exposedArray: e.kind === "array" },
      art: art ? { id: art, context } : undefined,
    });
    if (!quote) return;
    const result = executeBattleAction(
      d,
      s.herbs,
      { resolution: "journey", turnLimit: 12 },
      () => quote,
      { move, art },
    );
    if (!result) return;
    const { damage, incoming, healing, herbs, outcome } = result;
    return {
      id,
      name,
      move,
      result,
      formHint: intent?.hint,
      missed: aim?.missed,
      setup: intent?.setup,
      concealed,
      notes: [
        e.kind === "human" && quote.resultText ? e.name + " · " + quote.resultText : "",
        ...adjustments.filter(x => x !== chain || !chain?.recovery || healing).map(x => x.note),
      ].filter(Boolean).join(" · "),
      forecast: {
        damage,
        incoming,
        healing,
        herbs,
        outcome,
        counterRisk: !!quote.counter,
      },
    };
  }
  const choices: NonNullable<ReturnType<typeof option>>[] = [];
  for (const move of stance) {
    const a = option(move, moves[move], move);
    if (a) choices.push(a);
  }
  for (const a of gameArts(context)) {
    if (!a.error) {
      const c = option(a.id, a.name, a.move, a.id, combatArtHerbs(a.id) > 0);
      if (c) choices.push(c);
    }
  }
  if (main === "spring" && s.herbs) {
    const c = option("herb", "化药回春", "guard", undefined, true);
    if (c?.forecast.herbs) choices.push(c);
  }
  const decision = autoDecision(choices.filter(c=>v.useHerbs||!c.forecast.herbs), d.hp, "style", v.useHerbs?s.herbs:0, undefined, {
    commitToEnd: true,
    heavy: !concealed && expected === "guard",
    playerMax: d.maxHp!,
    enemy: d.enemy,
    enemyMax: d.maxEnemy!,
    main,
    previous: d.effect,
    units: d,
    rules: { recover: false, defend: false, pursue: false },
  });
  frame.title = duelTitle(s, guard ? { ...e, name: guard.name } : e);
  frame.actor = e.name;
  if (key === "flow") frame.current = concealed ? "hidden" : expected;
  frame.motion = plan?.style.motion ?? "";
  if (fourth) frame.motion = "fourthSword";
  if (key === "qin" && f.furnace && d.turn < 3) frame.motion = "furnaceBlades";
  if (key === "ye" && f.lostStake) frame.motion = "sixPins";
  if (key === "su" && (f.pan || v.mirror === "su") && d.turn < 3) frame.motion = "doubleMoon";
  if (key === "final" && f.late && !f.scar && d.turn === 1) frame.motion = "moonEdge";
  frame.publicTell = concealed ? undefined : expected;
  frame.cast = visibleCast(plan, concealed);
  Object.assign(frame, readSigns(e.kind, expected, concealed, plan?.skill.name, beat, guard, plan?.skill.sign, e.name, frame.cast));
  if(!d.turn)frame.reading += "。可用"+weakness(threat(key,e.kind)).hint+"。";
  if (fourth)
    frame.tell = "第四剑 · 足下霜动，辨影可截。" + frame.tell;
  if (nail)
    frame.tell = "末钉前少了一响，辨影可破。" + frame.tell;
  if (key === "ye" && f.lostStake && !d.turn)
    frame.reading += "她只余六枚定潮钉。";
  if(extra && !fourth && !nail)frame.tell=openingText(extra)+" · "+frame.tell;
  if (flank) {
    frame.tell += " · " + flank.tell;
    frame.reading += "。" + flank.hint;
  }
  const insight = readExchange(
    choices, concealed, d.turn, Math.max(retry, lead ? 2 : 0),
    s.growth.training[main] >= 2 || s.mastery >= 6,
    main === "breath" || s.sense >= 36,
    !!d.reads?.includes(expected),
  );
  frame.outlook = insight.outlook;
  frame.story = source.hint;
  if (resistance) frame.tell = resistance.note + " · " + frame.tell;
  const mirror = mirrorReading(s);
  if (mirror) frame.reading += " · " + mirror;
  function finish(win: boolean, withdraw = false) {
    v.duel = null;
    delete f.reserve;
    if (win) v.wins++;
    else if (!withdraw) {
      v.losses++;
      v.lost[key] = (v.lost[key] ?? 0) + 1;
      if (v.scene !== "ring" && d.source !== "spar")
        s.injury = Math.min(6, s.injury + 1);
    }
    const before = v.scene;
    b.last = "";
    source!.finish!(win, withdraw);
    b.cue = win ? "minor-break" : withdraw ? "stone-echo" : "failure";
    b.last =
      (win ? "胜。" : withdraw ? "收势。" : "败。") +
      (!win && resistance ? "回静室重铸二阶灵器，研修本脉或携筑基秘法再来。" :
        !win && !withdraw && key==="trial" ? "先辨影再反击，别让两道灵力合拢。" :
        !win && !withdraw && key==="pulse" ? combo ? combo.hint + "。" :
          main === "blade" && !f.chill ? "先守再截逆流。雪岭寒髓附二阶剑，可借势追击。" :
          main === "spring" && !f.root && !f.keptRoot ? "带二阶灵瓶去药谷护参根，回身转守可续脉。" :
          "先守再辨影，迟一步就会伤及心脉。" : "") +
      (b.last ||
        (before === v.scene
          ? withdraw
            ? "退回阵外。"
            : challenge ? "调息后再看招路，换式应敌。" : s.injury ? "养好伤再来，已记住一式。" : "再战时更易看清变招。"
          : ""));
  }
  const exchangeChoice = bindExchange(add, play);
  function play(c: (typeof choices)[number]) {
    const attack = plan?.skill.name ?? (guard && (beat?.impact ? beat.name : guard.signs[expected][0]));
    const { result: r } = c;
    Object.assign(d, r.battle);
    recordRead(d, expected, r.exchange.correct, concealed);
    d.roll = p.roll();
    d.effect = c.move;
    s.herbs = r.remainingHerbs;
    b.cue = c.missed ? "failure" : c.move;
    const log =
      (guard && attack ? attack + " · " : "") +
      c.name +
      (c.missed ? " · 截空反噬" : r.exchange.counter ? " · " + r.exchange.counter : r.exchange.correct ? " · 破招" : "") +
      " · 破敌 " +
      r.damage +
      "　承伤 " +
      r.incoming +
      (r.healing ? "　回气 " + r.healing : "");
    if (r.outcome !== "ongoing") {
      finish(r.outcome === "win");
      const note = r.outcome === "win" ? "" : c.missed ? missedWard(key) : defeatNote(d,r.exchange.correct,expected, attack);
      const move = log + (c.notes ? "　" + c.notes : "");
      b.last = (note ? note + " " : "") + (inOreMine(d.source)
        ? b.last + "\n末招 · " + move + "\n"
        : move + "　" + b.last);
    } else b.last = log + (c.notes ? "　" + c.notes : "");
  }
  const auto =
    choices.find((c) => c.id === decision?.id) ??
    choices.find((c) => !c.forecast.herbs);
  const autoHint = "随功法 · " + (autoCurrentHint(trialKey, flank) || "战至胜负");
  if (auto && (v.useHerbs || !auto.forecast.herbs))
    Object.assign(exchangeChoice("auto", "自动斗法", autoHint, auto), {
      advice: concealed ? "" : auto.name, pauseForAim: flank?.ready,
    });
  else {
    const basic = choices.find((c) => !c.forecast.herbs);
    if (basic) exchangeChoice("auto", "自动斗法", autoHint, basic);
  }
  for (const a of wardOpening(beat,d.effect,d.roll,main)) {
    const c = option(a.id,a.name,a.move,undefined,false,a);
    if (c) exchangeChoice(a.id,a.text,a.hint,c);
  }
  for (const c of choices) {
    const preview = insight.describe(c.forecast, c.move, "", c.id);
    const prefix = c.formHint ? c.formHint + " · " : "";
    const entry = exchangeChoice(c.id, c.name, prefix + preview.hint, c);
    entry.prediction = preview.prediction && prefix + preview.prediction;
    entry.advice = !concealed && c.result.exchange.correct ? "破招" : "";
  }
  requireCounter(p.list, trialKey, d.turn);
  add(
    "withdraw",
    "撤招",
    d.source === "seekShard" || d.source === "seekRoot" ? "放弃取物 · 此行三月已过" :
    inOreMine(d.source) ? "退出矿道 · 未取髓，不付炉钱" : v.scene === "ring" ? "认负离台" : "收势退开 · " + source.hint,
    () => finish(false, true),
  );
}
