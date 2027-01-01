import { solutions } from "../paths-1229/solve";
import { writeFileSync } from "node:fs";
import { run } from "../high-1229/play";
import { journey } from "../second-volume-1228/play";
import { play } from "../first-volume-1228/play";
import {
  dispatch,
  validState,
  migrateSave,
  type State,
} from "../../../src/core";
import { highView } from "../../../src/high-realms/rules";
import { view } from "../../../src/second-volume/rules";
import { offers } from "../../../src/first-volume/rules";
import { guardianFor } from "../../../src/combat/guardians";
import { rivals } from "../../../src/first-volume/encounters";

const seen = new Set<string>();
const dir = process.argv[2] ?? __dirname;
function step(s: State, action: string) {
  const id = "check-" + s.qiJourney.volume!.step;
  const n = dispatch(s, {
    type: "volume",
    step: s.qiJourney.volume!.step,
    id,
    action,
  });
  if (n === s || !validState(n)) throw Error(action);
  return n;
}
const observe = (s: State) => {
  const b = s.qiJourney.volume!;
  const d = s.high?.duel ?? s.second?.duel;
  const scene = s.high?.scene ?? s.second?.scene ?? b.scene;
  const active = !!d || (!s.second && scene === "duel");
  if (!active) {
    if (seen.has(scene)) return;
    seen.add(scene);
    if (scene === "snow" && !s.high) observe(step(s, "trace"));
    if ((scene === "lands" || scene === "late") && s.high) {
      let side = s;
      for (const id of [
        ...Array(5).fill("work36"),
        "paths",
        "visit-starRuins",
        "study",
      ])
        side = step(side, id);
      for (const n of solutions(side.high!.drafts!.at(-1)!)[0]!)
        side = step(side, "set" + n);
      if (highView(side).list.find((a) => a.id === "verify")?.blocked)
        side = step(side, "fund");
      side = step(step(side, "verify"), "disk");
      observe(side);
      while (side.high!.duel) side = step(side, "auto");
      if (highView(side).list.some((a) => a.id === "takeDisk")) {
        side = step(side, "takeDisk");
        if (scene === "late") observe(step(side, "openVault"));
      }
    }
    const rows = s.high
      ? highView(s).list
      : s.second
        ? view(s).list
        : offers(s);
    for (const id of ["wander", "testGate", "share"]) {
      if (!rows.some((a) => a.id === id && !a.blocked)) continue;
      const n = dispatch(s, {
        type: "volume",
        step: b.step,
        action: id,
        id: "verify-" + b.step,
      });
      if (
        n !== s &&
        (n.high?.duel || n.second?.duel || n.qiJourney.volume!.scene === "duel")
      )
        observe(n);
    }
    return;
  }
  const frame = s.high
    ? highView(s).frame
    : s.second
      ? view(s).frame
      : undefined;
  const actor = frame?.actor ?? rivals[b.foe][0];
  const key =
    actor === "兕面铜卫"
      ? "bronze"
      : (guardianFor(actor)?.art.split("/")[1] ??
        (actor === "定标关" ? "mark" : ""));
  const tag = "#" + actor + (actor === "回星阵" ? scene : "");
  if (!key || seen.has(tag)) return;
  seen.add(tag);
  if (!validState(s) || !migrateSave(JSON.parse(JSON.stringify(s))))
    throw Error(actor);
  console.log(key, scene, actor, frame?.title, frame?.tell);
  writeFileSync(dir + "/" + key + "-" + scene + ".json", JSON.stringify(s));
};
for (const [main, seed] of [
  ["blade", 7142],
  ["breath", 1937],
  ["spring", 5123],
] as const) {
  try {
    play(main, seed, "give", observe);
    journey(main, seed, "give", observe, true);
    const a = run(main, seed, "fair", observe);
    console.log(main, seed, a.end, a.wins, a.losses, a.month);
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  }
}
