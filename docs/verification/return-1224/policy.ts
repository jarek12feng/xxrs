/** Offline public-command playthrough and fixed-policy stress test. Run from repo root.
 * npx esbuild docs/verification/return-1224/policy.ts --bundle --platform=node --outfile=/tmp/lifetime.cjs
 * node /tmp/lifetime.cjs
 */
import {
  createGame,
  dispatch,
  validState,
  type State,
  type Intent,
} from "../../../src/core";
import { battleConclusion } from "../../../src/battle-conclusion";
import { resume } from "../../../src/retreat-rift/rules";
import type { Move } from "../../../src/combat";
const moves = { s: "strike", g: "guard", d: "discern" } as const;
const patterns = ["g", "s", "d", "gs", "sg", "gd", "dg", "sd", "ds"];
function play(s: State, command: Intent, id: string) {
  const n = dispatch(s, { ...command, id });
  if (s === n || !validState(n))
    throw Error(id + " " + JSON.stringify(command));
  return n;
}
function encounter(s: State, c: Intent) {
  if (c.type === "rift" && resume(s)?.run.outcome === "ongoing") {
    const r = resume(s)?.run;
    if (!r || r.battle.turn) return;
    return {
      label: "rift/" + r.layer + "/" + r.enemy.name,
      step: (x: State, move: Move): Intent => ({
        type: "rift",
        action: {
          step: move,
          index: x.rift?.phase === "active" ? x.rift.path.length : 0,
        },
      }),
    };
  }
  if (s.spirit.trial?.turn === 0 && c.type === "spirit")
    return {
      label: "spirit/" + s.spirit.trial.source,
      step: (_: State, move: Move): Intent => ({
        type: "spirit",
        action: { kind: "move", move: move === "strike" ? "reach" : move },
      }),
    };
  if (s.secretPact.hazard?.turn === 0 && c.type === "secretPact")
    return {
      label: "pact/" + s.secretPact.trial,
      step: (_: State, move: Move): Intent => ({
        type: "secretPact",
        action: (
          {
            guard: "guardFlow",
            discern: "readFlow",
            strike: "breakFlow",
          } as const
        )[move],
      }),
    };
  if (s.nascentSoul.trial?.turn === 0 && c.type === "nascentSoul")
    return {
      label: "seals",
      step: (_: State, move: Move): Intent => ({
        type: "nascentSoul",
        action: {
          kind: "trialMove",
          move: ({ guard: "body", discern: "mind", strike: "break" } as const)[
            move
          ],
        },
      }),
    };
  if (s.nascentJourney.people?.duel?.turn === 0 && c.type === "nascentJourney")
    return {
      label: "youngSword",
      step: (_: State, move: Move): Intent => ({
        type: "nascentJourney",
        action: {
          kind: (
            {
              guard: "answerYoungGuard",
              discern: "answerYoungDiscern",
              strike: "answerYoungStrike",
            } as const
          )[move],
        },
      }),
    };
  const b = s.nascentSoul.thunder.battle;
  if (c.type === "nascentSoul" && b && !b.turn && !b.wave && !b.effect)
    return {
      label: b.kind,
      step: (_: State, move: Move): Intent => ({
        type: "nascentSoul",
        action: { kind: "thunderMove", move, useHerbs: false },
      }),
    };
  if (c.type === "expedition" && s.expedition.duel?.turn === 0)
    return {
      label: "road/" + s.expedition.cleared,
      step: (_: State, move: Move): Intent => ({
        type: "expedition",
        action: move,
      }),
    };
  if (c.type === "qiJourney") {
    const d = s.qiJourney.narrative.duel;
    if ((d ?? s.qiJourney.duel)?.turn === 0)
      return {
        label: d ? "narrative" : "qi/" + s.qiJourney.node,
        step: (_: State, move: Move): Intent => ({
          type: "qiJourney",
          action: d ? `narrative:${move}` : move,
        }),
      };
  }
  const type = c.type;
  if (
    type === "foundationJourney" ||
    type === "goldenCore" ||
    type === "outerSea" ||
    type === "conclave" ||
    type === "lizhao" ||
    type === "sectContest"
  ) {
    const d = s[type].duel;
    if (d?.turn === 0) {
      const name =
        "id" in d
          ? d.id
          : "depth" in d
            ? d.depth
            : "kind" in d
              ? d.kind + ("index" in d ? d.index : "")
              : "";
      return {
        label: type + "/" + name,
        step: (_: State, move: Move): Intent =>
          ({ type, action: { kind: "move", move } }) as Intent,
      };
    }
  }
}

function probe(
  s: State,
  e: NonNullable<ReturnType<typeof encounter>>,
  pattern: string,
) {
  for (let t = 0; t < 48; t++) {
    const command = e.step(
      s,
      moves[pattern[t % pattern.length] as keyof typeof moves],
    );
    const n = play(s, command, "policy-" + pattern + "-" + t);
    if (n.status === "dead") return false;
    if (command.type === "spirit") {
      if (!n.spirit.trial)
        return s.spirit.trial!.source === "well"
          ? n.spirit.manual === "found"
          : n.spirit.jade === "found";
    } else if (command.type === "nascentJourney") {
      if (!n.nascentJourney.people?.duel)
        return n.nascentJourney.people?.challenge === "won";
    } else if (e.label === "seals") {
      if (!n.nascentSoul.trial) return n.nascentSoul.trialWon;
    } else if (command.type === "rift") {
      if (n.rift?.phase !== "active") return false;
      if (resume(n)!.run.outcome === "win") return true;
    } else if (command.type === "nascentSoul") {
      if (!n.nascentSoul.thunder.battle)
        return e.label === "tribulation"
          ? n.nascentSoul.thunder.cleared
          : n.nascentSoul.thunder.practiced;
    } else {
      const result = battleConclusion(s, n, command);
      if (result) {
        return result.tone === "success";
      }
    }
    s = n;
  }
  throw Error("Unsettled " + e.label);
}
import { readFileSync } from "node:fs";
const prior = new Map<string, string[]>();
for (const folder of ["three-roads-1224", "return-1224"]) {
  const coverage = Array.from({ length: 4 }, () =>
    Object.fromEntries(patterns.map((k) => [k, 0])),
  );
  const starts = [0, 0, 0, 0],
    one = [0, 0, 0, 0],
    two = [0, 0, 0, 0],
    sg = [0, 0, 0, 0];
  for (const [m, name, path, seed, tal] of [
    ["blade", "沈行舟", "sword", 127, "perceptive"],
    ["spring", "林知远", "wood", 277, "sturdy"],
    ["breath", "江望舒", "wood", 541, "insightful"],
  ] as const) {
    let s = createGame(name, path, seed, tal, "male");
    const lines = readFileSync(
      "docs/verification/" + folder + "/" + m + "/play.jsonl",
      "utf-8",
    )
      .trim()
      .split("\n")
      .map((v) => JSON.parse(v));
    const months = [0, 0, 0, 0],
      retreat = [0, 0, 0, 0];
    let encounterNo = 0;
    for (const { intent: c, id } of lines) {
      const e = encounter(s, c);
      const r = s.realm;
      if (e) {
        const wins = patterns.filter((p) => probe(s, e, p));
        const point = m + "/" + ++encounterNo + "/" + e.label;
        for (const k of wins) coverage[r]![k]!++;
        if (prior.has(point) && prior.get(point)!.join() !== wins.join())
          console.log("Changed", point, prior.get(point), wins);
        prior.set(point, wins);
        starts[r]++;
        if (wins.some((k) => k.length === 1)) one[r]++;
        if (wins.some((k) => k.length === 2)) two[r]++;
        if (wins.includes("sg")) sg[r]++;
      }
      const n = play(s, c, id);
      months[r] += n.month - s.month;
      if (c.activity === "cultivate") retreat[r] += n.month - s.month;
      s = n;
    }
    console.log(m, months, retreat);
  }
  console.log(folder, { starts, one, two, sg, coverage });
}
