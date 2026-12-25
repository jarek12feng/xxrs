import type { Intent } from "../src/core";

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
