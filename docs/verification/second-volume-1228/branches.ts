// Check every available next action at the visited states. This does not walk the entire tree.
import { journey } from "./play";
import { view } from "../../../src/second-volume/rules";
import { validState, dispatch, type State } from "../../../src/core";

const errors = new Set<string>();
let count = 0;
function check(s: State, depth = 1) {
  const { v, b, list } = view(s);
  for (const a of list) {
    if (a.blocked) continue;
    const name = v.scene + " " + (v.duel?.foe ?? "") + " " + a.id;
    const next = dispatch(s, {
      type: "volume",
      step: b.step,
      id: "alt-" + b.step,
      action: a.id,
    });
    count++;
    if (next === s || !validState(next)) {
      errors.add(name + " " + (next === s ? "rejected" : "invalid"));
      continue;
    }
    if (
      next.second?.scene === "end" ||
      next.status !== "alive" ||
      next.qiJourney.volume!.scene !== "done"
    )
      continue;
    if (!view(next).list.some((x) => !x.blocked)) errors.add(name + " stuck");
    if (
      depth > 0 &&
      !v.duel &&
      !a.side &&
      [
        "publish",
        "traceSeal",
        "bidmirror",
        "bidmedicine",
        "bidcrystal",
        "reprint",
        "tamper",
        "skip",
        "solo",
        "echo",
        "steal",
        "defend",
        "trade",
        "yield",
        "grudge",
        "shard",
        "sealCharts",
        "buyWard",
        "snow",
        "later",
        "gift",
        "sell",
        "parts",
        "pass",
        "up20",
        "up80",
        "vow",
        "withdraw",
      ].includes(a.id)
    )
      check(next, depth - 1);
  }
}
for (const main of ["blade", "breath", "spring"])
  for (const style of ["fair", "give", "cold"])
    journey(main, 3571, style, (s) => check(s, 2));
console.log({ count, errors: [...errors] });
if (errors.size) process.exitCode = 1;
