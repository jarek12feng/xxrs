import type { Intent } from "../src/core";
import { adaptQiRecordings } from "./qi-route-update";

// Adapt recorded battles at their original positions, before playing them.
// No turn is skipped or inserted, and historical recordings stay immutable.
export function readFoundationLines(steps: Intent[]) {
  const updated = steps.slice();
  for (let i = 0; i < steps.length; i++) {
    const c = steps[i]!;
    if (c.type !== "foundationJourney" || c.action.kind !== "battle") continue;
    const battle = c.action.battle;
    if (battle !== "rescue" && battle !== "frontier") continue;
    let pattern = "";
    for (let j = i + 1; j < steps.length; j++) {
      const next = steps[j]!;
      if (
        next.type !== "foundationJourney" ||
        next.action.kind !== "move" ||
        next.action.art
      )
        break;
      pattern += next.action.move[0];
    }
    const seq =
      battle === "rescue" && pattern === "gdgdgs"
        ? "gdsgds"
        : battle === "frontier" && pattern === "gdgds"
          ? "gdsdg"
          : "";
    for (const [offset, letter] of [...seq].entries()) {
      const move =
        letter === "s" ? "strike" : letter === "g" ? "guard" : "discern";
      updated[i + offset + 1] = {
        type: "foundationJourney",
        action: { kind: "move", move },
      };
    }
  }
  return varyRecordedMoves(updated);
}

// Match whole recorded encounters, including the command after victory.
// A different choice, an explicit art/order or a partial replay must stay intact.
function adaptRivalExchanges(steps: Intent[], updated: Intent[]) {
  function basics(start: number, type: "foundationJourney" | "conclave", pattern: string) {
    return [...pattern].every((letter, offset) => {
      const c = steps[start + offset];
      return c?.type === type && c.action.kind === "move" &&
        Object.keys(c.action).length === 2 && c.action.move[0] === letter;
    });
  }
  let studied = false;
  let sevenTurnShell = false;
  for (const [i, c] of steps.entries()) {
    if (c.type === "tideStudy") studied = true;
    if (c.type === "foundationJourney" && c.action.kind === "battle" && c.action.battle === "pactRival") {
      const choice = steps[i + 2], next = steps[i + 8];
      if (basics(i + 1, c.type, "g") &&
          choice?.type === c.type && choice.action.kind === "pactChoice" && choice.action.choice === "splitFlow" &&
          basics(i + 3, c.type, "ssgdg") &&
          next?.type === c.type && next.action.kind === "travel" && next.action.destination === "home")
        updated[i + 7] = { type: c.type, action: { kind: "move", move: "strike" } };
    }
    if (c.type !== "conclave") continue;
    // 未修候会篇的两路首考。长春诀第三合辨后以伤换势，保留两次用草。
    if (c.action.kind === "contest" && !studied) {
      const next = steps[i + 6];
      if (next?.type !== c.type || next.action.kind !== "contest") continue;
      if (basics(i + 1, c.type, "gdsgs"))
        updated[i + 3] = { type: c.type, action: { kind: "move", move: "strike", art: "offerBlood" } };
      else if (basics(i + 1, c.type, "dsdgg"))
        updated[i + 5] = { type: c.type, action: { kind: "move", move: "strike" } };
    }
    // 抱珠蜃母第六合后紧接整备，不能改到深殿的照神阵枢。
    if (c.action.kind === "fight") {
      const next = steps[i + 7];
      if (next?.type === c.type && next.action.kind === "prepare" && basics(i + 1, c.type, "ddggsg"))
        updated[i + 6] = { type: c.type, action: { kind: "move", move: "strike" } };
      // 早期长春路线末合以伤换势，破开蜃珠回护。
      if (next?.type === c.type && next.action.kind === "prepare" && basics(i + 1,c.type,"dsgsds"))
        updated[i+6] = { type:c.type,action:{kind:"move",move:"strike",art:"offerBlood"} };
      const handoff = steps[i + 8];
      // 六合过蜃母的旧路线原可守稳阵枢，改成反击还会改变后续雷劫读势。
      if (handoff?.type === c.type && handoff.action.kind === "prepare")
        sevenTurnShell = basics(i+1,c.type,"dsgsdgg");
      if (sevenTurnShell && handoff?.type === "goldenStory" && handoff.action.kind === "rubbing" &&
          handoff.action.recipient === "hengxuan" && basics(i + 1, c.type, "dsgsdgg"))
        updated[i + 7] = { type: c.type, action: { kind: "move", move: "strike" } };
    }
  }
}

// Older recordings sometimes repeated the same two basics for an entire
// encounter. Keep the original command IDs, turn counts and resource checks.
export function varyRecordedMoves(steps: Intent[]) {
  const updated = steps.slice();
  for (let i = 0; i < steps.length;) {
    const c = steps[i]!;
    if (c.type !== "conclave" && c.type !== "lizhao") {
      i++;
      continue;
    }
    let pattern = "";
    const first = i;
    while (i < steps.length) {
      const next = steps[i]!;
      if (
        next.type !== c.type ||
        next.action.kind !== "move" ||
        next.action.art
      )
        break;
      pattern += next.action.move[0];
      i++;
    }
    if (!pattern) {
      i++;
      continue;
    }
    const exchanges: Record<string, string> =
      c.type === "conclave"
        ? { gsgsg: "gdsgs", sgsgs: "sgsss", sgsgsg: "ggsgds" }
        : { sgsgsgsgsgsg: "sgsssgsssgss", sgsgsgsgsgs: "sgsssgsssgs" };
    const alternate = exchanges[pattern];
    if (!alternate) continue;
    [...alternate].forEach((k, j) => {
      const original = steps[first + j]!;
      if (
        (original.type === "conclave" || original.type === "lizhao") &&
        original.action.kind === "move"
      )
        updated[first + j] = {
          ...original,
          action: {
            ...original.action,
            move: k === "s" ? "strike" : k === "g" ? "guard" : "discern",
          },
        } as Intent;
    });
  }
  adaptQiRecordings(steps, updated);
  adaptRivalExchanges(steps, updated);
  return updated;
}

export function varyRecordedRows<T extends { intent: Intent }>(rows: T[]) {
  const moves = varyRecordedMoves(rows.map((r) => r.intent));
  return rows.map((row, i) => ({ ...row, intent: moves[i]! }));
}

export function readFoundationRows(rows: { intent: Intent; id: string }[]) {
  const revised = readFoundationLines(rows.map((r) => r.intent));
  return rows.map((r, i) => ({ ...r, intent: revised[i]! }));
}
