import { counterPattern, pivot, openingText } from "../insights/turning";
import { secretBeat, breakWard } from "../combat";
import { wardOpening, type WardTarget } from "../combat/ward-opening";
import { formPlan } from "../insights/combat";
import {
  autoDecision,
  executeBattleAction,
  moves,
  combatArtHerbs,
  type Move,
  type CombatAdjustment,
  type CombatArt,
  type BattleState,
} from "../combat";
import {
  tacticalPreview,
  gameArtContext,
  gameArts,
  readiness,
  chainWindow,
} from "../combat/game";
import { openingLesson, repeatTrial } from "./lessons";
import { schoolResponse } from "../progression/school-response";
import { waterForm } from "../puzzles/water-legacy";
import { evaluateEquipment } from "../equipment/effects";
import type { Page } from "./actions";
import { changing, familiar, opponent, responses } from "./encounters";
import { chasingYan } from "./yan-rematch";

export function exchangeOptions(p: Page) {
  const { v, s, f, main } = p;
  const { foe } = v;
  const target = opponent(v);
  const beat=secretBeat(0,foe,v.turn);
  const expected = beat?.impact ? beat.answer : responses[v.roll % 3]!;
  const power = readiness(s, 1);
  const battle: BattleState = {
    hp: v.hp,
    enemy: v.enemy,
    turn: v.turn,
    maxHp: power.hp,
    maxEnemy: target.hp,
    combatScale: 1,
    enemyScale: 1,
  };
  const extra=pivot(s,foe,target.kind,v.turn,v.prev);
  const encounter = {
    ...target,
    ...counterPattern(expected, extra),
  };
  const arrayCore = target.kind === "array";
  const context = gameArtContext(s, {
    previous: v.prev,
    opponent: target.kind,
    tell: expected,
    chain: chainWindow(battle),
    terrain: foe === "yan" || foe === "snake" ? "wet" : "plain",
  });
  const adjustments: CombatAdjustment[] = [];
  if ((foe === "idol" || foe === "lord") && beat?.impact) {
    if (f.oldRoad || (f.latch && foe === "lord"))
      adjustments.push({phase:"exchange",damage:4,incoming:f.stoneEcho?-15:-7,note:"循声避开石轴"});
  }
  const lesson = openingLesson(s);
  const repeat = !v.turn ? repeatTrial(s, v.route) : undefined;
  const knownMove = repeat?.foe === foe ? repeat.receipt : "";
  const rematch = !v.turn && chasingYan(s) ? "凝元分劲，截住袖剑" : "";
  if (rematch) adjustments.push({
    phase: "exchange", whenCorrect: true, damage: 10, incoming: -6, note: rematch,
  });
  if (knownMove) adjustments.push({
    phase: "exchange", whenCorrect: true, damage: 36, incoming: 0, note: knownMove,
  });
  if (lesson) adjustments.push({
    phase: "exchange",
    damage: 22,
    incoming: 0,
    note: lesson.benefit,
  });
  const current = v.shallows?.sluice?.result;
  if (foe === "duan" && !v.turn && current)
    adjustments.push({
      phase: "exchange",
      damage: 0,
      incoming: current === "won" ? -5 : 3,
      note: current === "won" ? "倒流卸刀" : "碎石惊刀",
    });
  const water = v.shallows?.spring?.result;
  if (foe === "snake" && water === "won" && v.turn < 2)
    adjustments.push({
      phase: "exchange",
      damage: 3,
      incoming: -2,
      note: "倒泉锁尾",
    });
  if (foe === "snake" && water === "lost" && !v.turn)
    adjustments.push({
      phase: "exchange",
      damage: 0,
      incoming: 3,
      note: "惊蟒",
    });
  if (p.cord)
    adjustments.push({ phase: "power", armor: 2, note: "缚风索稳住身形。" });
  if (f.guard && expected === "guard")
    adjustments.push({
      phase: "exchange",
      whenCorrect: true,
      incoming: -2,
      damage: 0,
      note: "试阵护身。",
    });
  const opening = Math.max(lesson || knownMove || rematch ? 1 : 0, familiar(v, main));
  const learned =
    v.turn < opening ||
    (f.clue && foe === "badger") ||
    (foe === "duan" && f.tunnel && !f.lied && !f.cut);
  const concealed =
    !beat?.impact && !learned &&
    changing(v) &&
    !(expected === "discern" && (f.ready || (arrayCore && f.trace)));
  const planForm = formPlan(s,battle,v.prev,beat,foe,target.kind);
  function option(
    id: string,
    name: string,
    move: Move,
    art?: CombatArt,
    useHerbs = false,
    aim?: WardTarget,
  ) {
    const correct=move===expected || move===extra?.move;
    const blocked = !!(!lesson && f.shield && !correct);
    const intent = planForm?.(move,art);
    const echo = intent?.resolve(correct);
    const strike=aim?.exchange;
    const ward=aim?.missed ? undefined : breakWard(beat,0,v.prev,move);
    const chain = schoolResponse(s,v.prev,move,correct);
    const tide = waterForm(s, v.turn, move);
    const preview = (stats: typeof power) => tacticalPreview(s, {
      battle,
      encounter,
      power: stats,
      move,
      effect: v.prev,
      adjustments: [...adjustments,...(ward?[ward]:[]),...(echo?[echo]:[]),...(chain?[chain]:[]),...(strike?[strike]:[]),...(tide?[tide]:[])],
      arrayCore,
      useHerbs,
      counterplay: { foe: target.kind, realm: 0, exposedArray: arrayCore },
      interrupted: blocked ? "护腕碎裂，挡下这一击。" : lesson?.opening,
      art: art ? { id: art, context } : undefined,
    });
    const quote = preview(power);
    if (!quote) return;
    const result = executeBattleAction(
      battle,
      s.herbs,
      { resolution: "journey", turnLimit: 10 },
      () => quote,
      { move, art },
    );
    if (!result) return;
    const { damage, incoming, healing, herbs } = result;
    return {
      id,
      missed: aim?.missed,
      // Compare only the committed opening exchange. Keep the same technique,
      // temper and roll, removing just the weapon's base damage or protection.
      relic() {
        const item = s.journey.equipped;
        if (battle.turn || !item) return "";
        const base = evaluateEquipment(s, {kind:"base"}).sources.find(x => x.source === item);
        if (!base) return "";
        const plain = executeBattleAction(battle, s.herbs, {resolution:"journey", turnLimit:10},
          () => preview({...power, damage:power.damage-base.damage, armor:power.armor-base.armor}), {move,art});
        if (!plain) return "";
        if (item === "sword" && damage > plain.damage) return "听松灵剑 · 伤敌 +" + (damage - plain.damage);
        if (item === "vial" && incoming < plain.incoming) return "归元灵瓶 · 承伤 −" + (plain.incoming - incoming);
        return "";
      },
      echo:[result.exchange.correct && (knownMove || rematch),strike?.note,ward?.note,echo?.note, chain && (!chain.recovery || healing) && chain.note,tide?.note].filter(Boolean).join(" · "), formHint:extra && move===extra.move?openingText(extra):intent?.hint, setup: intent?.setup,
      name,
      move,
      blocked,
      result,
      concealed,
      forecast: {
        damage,
        incoming,
        healing,
        herbs,
        outcome: result.outcome,
        counterRisk: !!quote.counter,
      },
    };
  }
  const choices = [];
  for (const move of responses) {
    const row = option(move, moves[move], move);
    if (row) choices.push(row);
  }
  const unavailable = [];
  for (const art of gameArts(context)) {
    if (art.error) {
      unavailable.push({ id: art.id, disabled: true, detail: art.error });
      continue;
    }
    const row = option(
      art.id,
      art.name,
      art.move,
      art.id,
      combatArtHerbs(art.id) > 0,
    );
    if (row) choices.push(row);
  }
  if (main === "spring" && s.herbs) {
    const guard = option("herb", "化药回春", "guard", undefined, true);
    if (guard?.forecast.herbs) choices.push(guard);
  }
  const decision = autoDecision(
    [...choices, ...unavailable],
    battle.hp,
    "style",
    0,
    undefined,
    {
      commitToEnd: true,
      heavy: !concealed && expected === "guard",
      playerMax: power.hp,
      enemy: battle.enemy,
      enemyMax: target.hp,
      main,
      previous: v.prev,
      units: battle,
      rules: { recover: false, defend: false, pursue: foe === "race" },
    },
  );
  return {
    choices,
    openings: wardOpening(beat,v.prev,v.roll,main).flatMap(a => {
      const row = option(a.id,a.name,a.move,undefined,false,a);
      return row ? [{ ...a, row }] : [];
    }),
    lesson,
    automatic: (beat && f.stoneEcho && (foe==="idol" || foe==="lord") && v.turn<2
      ? choices.find(c=>c.id===expected && c.result.outcome!=="loss")
      : undefined) ?? choices.find((c) => c.id === decision?.id),
    opening,
  };
}
