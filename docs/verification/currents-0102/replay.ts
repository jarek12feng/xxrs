import { arena } from "../qi-gates-0102/arena";
import { journey } from "../second-volume-1228/play";
import { run } from "../high-1229/play";
import { dispatch, type State } from "../../../src/core";
import {
  secretBeat,
  trialBeat,
  trialCurrent,
  returningWave,
} from "../../../src/combat";
import { wardSide } from "../../../src/combat/ward-opening";

const foes = [
  "rank",
  "pulse",
  "flow",
  "seals",
  "test",
  "storm1",
  "storm2",
  "storm3",
  "domain",
  "fourth",
  "testSky",
  "split",
  "protect",
  "mark",
];
const modes = [
  "bareRead",
  "auto",
  "read",
  "misread",
  "lowGear",
  "lowArt",
] as const;

function fight(
  snapshot: State,
  key: string,
  k: number,
  mode: (typeof modes)[number],
) {
  let s = structuredClone(snapshot);
  const duel = () =>
    s.realm === 0
      ? s.qiJourney.volume!
      : s.realm === 1
        ? s.second!.duel
        : s.high!.duel;
  const wins = () =>
    !s.realm
      ? Number(!!s.qiJourney.volume!.flags.win2)
      : s.realm === 1
        ? s.second!.wins
        : s.high!.wins;
  const before = wins();
  // Counterfactual loadout on a disposable clone. Keep main, support, training,
  // current HP, combat memories, opponent and starting rolls the same.
  if (mode === "bareRead") {
    s.journey.equipped = null;
    s.treasures.equipped = [];
    s.treasures.artifacts = [];
    if (s.treasures.ascendant) s.treasures.ascendant.active = null;
  }
  if (mode === "lowGear") {
    if (s.journey.equipped) s.journey.relics[s.journey.equipped] = 1;
    s.treasures.artifacts = [];
    s.treasures.equipped = [];
    if (s.treasures.ascendant) s.treasures.ascendant.active = null;
  }
  if (mode === "lowArt") {
    if (s.journey.main) s.growth.training[s.journey.main] = 0;
    delete s.qiJourney.volume!.mantra;
  }
  s.seed = 323 + k * 847481;
  duel()!.roll = (37 * k + 5) % 100;
  for (let i = 0; i < 24; i++) {
    const d = duel();
    if (!d || (!s.realm && s.qiJourney.volume!.scene !== "duel"))
      return Number(wins() > before);
    let action = "auto";
    if (mode !== "auto") {
      const beat = trialBeat(key, d.turn);
      const pulse = beat ?? secretBeat(s.realm, key, d.turn);
      const wave = returningWave(key, d.turn);
      if (pulse?.impact && key === "test") {
        // The first lightning trial has a stance tell but no left/right opening.
        action = mode === "misread" ? "guard" : pulse.answer;
      } else if (pulse?.impact) {
        // The two sides are the only difference between these strategies.
        action = wardSide(mode !== "misread" ? d.roll : 99 - d.roll);
      } else if (pulse)
        action = trialCurrent(beat, d.roll)?.answer ?? pulse.prepare;
      else if (wave) action = wave.move;
    }
    const next = dispatch(s, {
      type: "volume",
      step: s.qiJourney.volume!.step,
      id: "measure-" + i,
      action,
    });
    if (next === s && action === "auto" && mode === "auto") return 0;
    if (next === s) throw Error(key + "/" + action);
    s = next;
  }
  throw Error("Unresolved fight " + key);
}

for (const main of ["blade", "spring", "breath"]) {
  const starts = new Map<string, State>();
  const remember = (s: State) => {
    const d = s.high?.duel ?? s.second?.duel;
    if (d && !d.turn) {
      const key = "foe" in d ? d.foe : d.source;
      if (!starts.has(key)) starts.set(key, s);
    }
    const v = s.qiJourney.volume!;
    if (
      v.scene === "duel" &&
      v.foe === "rank" &&
      !v.turn &&
      !starts.has("rank")
    )
      starts.set("rank", s);
  };
  const start = arena(main);
  remember(
    dispatch(start, {
      id: "visit-flag",
      type: "volume",
      step: start.qiJourney.volume!.step,
      action: "rank",
    }),
  );
  journey(main, 7553, "fair", remember, true, false, false, "friends");
  const result = run(main, 7553, "friend", remember);
  console.log(main, result.end, result.month);
  for (const key of foes) {
    const start = starts.get(key);
    if (!start) {
      console.log(main, key, "not visited");
      continue;
    }
    const scores = modes.map((mode) => {
      let wins = 0;
      for (let i = 0; i < 20; i++) wins += fight(start, key, i, mode);
      return wins;
    });
    console.log(main, key, ...scores);
  }
}
