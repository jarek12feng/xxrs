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
  return updated;
}

export function readFoundationRows(rows: { intent: Intent; id: string }[]) {
  const revised = readFoundationLines(rows.map((r) => r.intent));
  return rows.map((r, i) => ({ ...r, intent: revised[i]! }));
}
