import type { State } from "../world";
import { techniqueCombatProfile } from "../techniques";
import { combatTools } from "../equipment/effects";
import { victoryStyle } from "../conclave/victories";
import {
  accordTool,
  flank,
  replyTell,
  pursuitSchools as schools,
  type AccordTool,
  type BattleState,
  type Move,
  type BattleField as Field,
  type Pursuit,
} from "../combat";

const marks = { tideSeal: "印痕", spiritPearl: "珠光", tideBlade: "剑潮" };
const traces = { strike: "迎击", guard: "卸力", discern: "探路" };

// A human can have seen the bouts. Water, stone and thunder follow the
// cultivator's own habitual movement; they do not know about distant events.
function terrain(s: State, field: Exclude<Field, "sea" | "rift">) {
  switch (field) {
    case "duel":
      return s.outerSea.pact === "share"
        ? { rush: false, cue: "对方照着两宗共绘的潮图，踩住回水位" }
        : { rush: true, cue: "你脚下暗换潮步，对方贴身抢进" };
    case "vault":
      return s.conclave.route === "shelter"
        ? { rush: false, cue: "背潮石壁把劲力兜了回来" }
        : { rush: true, cue: "主流推着阵纹迎面撞来" };
    case "furnace":
      return s.lizhao.route === "cooperate"
        ? { rush: false, cue: "合图上的支渠正往回抽水" }
        : { rush: true, cue: "独勘的暗槽猛然倒灌" };
    case "storm":
      if (s.lizhao.allocation === "seize" && s.lizhao.pursuit !== "settled")
        return { rush: true, cue: "劫光中，那张未偿的药签猛地裂开" };
      return s.nascentSoul.protection === "friends"
        ? { rush: true, cue: "护法诸人的气机牵下雷光" }
        : { rush: false, cue: "护阵旧痕里蓄满游雷" };
  }
}

function activeTool(s: State, recent: string, main: string) {
  const ready = combatTools(s);
  const learned = s.victoryArts?.filter(
    (v) => v.main === main && ready.includes(v.tool),
  );
  const cast = accordTool(recent);
  const tool =
    cast && ready.includes(cast)
      ? cast
      : (learned?.at(-1)?.tool ??
        ready.find((id): id is AccordTool => Object.hasOwn(marks, id)));
  return { tool, trained: !!tool && !!learned?.some((v) => v.tool === tool) };
}

// An aggressive style is anticipated immediately. Other styles take a beat
// to reveal unless the opening gives them away. Only committed actions count.
// Thunder retains cadence between waves, but each wave tests its own opener.
export function fieldRead(s: State, b: BattleState, field: Field) {
  if (b.flanks !== "watch" || !b.cadence || field === "sea" || field === "rift")
    return;
  const trap = flank(b, field);
  if (!trap && (b.turn < 1 || b.turn > 3)) return;
  const { main, mainActive } = techniqueCombatProfile(s);
  if (
    !mainActive ||
    (main !== "blade" && main !== "spring" && main !== "breath")
  )
    return;
  const history = b.cadence.split(".").slice(-b.turn);
  const opening = trap ? history.at(-1)! : history[0]!;
  const kit = activeTool(s, opening, main);
  const victory = s.conclave.victories?.at(-1);
  if (!victory && !kit.trained) return;
  const school = schools[main];
  const ground = terrain(s, field);
  const style = victory && victoryStyle(victory);
  const habit: Move =
    style === "reading"
      ? "discern"
      : style === "steady"
        ? "guard"
        : style === "assault"
          ? "strike"
          : school.move;
  const shown = !!kit.tool && accordTool(opening) === kit.tool;
  const watched = shown && kit.trained ? school.move : habit;
  const test = shown || style === "assault" || history[0] === habit ? 1 : 2;
  if (
    !trap &&
    b.turn !== test &&
    !(b.turn === test + 1 && history[test] === watched)
  )
    return;
  const phase = trap
    ? trap.gap === watched
      ? "lure"
      : "cross"
    : b.turn === test
      ? "read"
      : "chase";
  return {
    ...kit,
    ...ground,
    watched,
    phase,
    main,
    shown,
  } satisfies Pursuit & { cue: string; shown: boolean };
}

export function fieldTell(s: State, b: BattleState | null, field: Field) {
  const base = replyTell(b, field);
  const read = b && fieldRead(s, b, field);
  if (!read) return base;
  const { cue, watched, phase, tool, rush, main, shown, trained } = read;
  if (phase === "chase")
    return (
      cue +
      "，余劲追过了头。" +
      (tool ? marks[tool] : schools[main].trace) +
      (rush ? "旁闪过一道空隙，迎锋有反震。" : "旁卷起一股回流。")
    );
  const old =
    tool && (shown || !s.conclave.victories.length) && trained
      ? marks[tool] + "后的" + schools[main].trace
      : (s.conclave.victories.at(-1)?.kind === "vault" ? "归潮" : "会谷") +
        traces[watched] +
        "的旧势";
  if (phase === "lure")
    return (
      base + old + "一动，空隙里便涌起" + (rush ? "反震。" : "卸力的回流。")
    );
  if (phase === "cross") return base + old + "仍有余劲追来。";
  return base + cue + "，正封住" + old + "。";
}
