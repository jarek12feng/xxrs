/** Offline public-command playthrough and fixed-policy stress test. Run from repo root.
 * npx esbuild tools/lifetime-battles.ts --bundle --platform=node --outfile=/tmp/lifetime.cjs
 * node /tmp/lifetime.cjs
 */
import {
  createGame,
  dispatch,
  validState,
  type State,
  type Intent,
} from "../src/core";
import { battleConclusion } from "../src/battle-conclusion";
import { resume } from "../src/retreat-rift/rules";
import type { Move } from "../src/combat";
import sword from "../docs/verification/lifetime-1222/blade127.json";
import { readSpring, readBreath } from "../tests/read-thunder-routes";
const moves = { s: "strike", g: "guard", d: "discern" } as const;
const patterns = ["g", "s", "d", "gs", "sg", "gd", "dg", "sd", "ds"];
function play(s: State, command: Intent, id: string) {
  const n = dispatch(s, { ...command, id });
  if (s === n || !validState(n))
    throw Error(id + " " + JSON.stringify(command));
  return n;
}
function encounter(s: State, c: Intent) {
  if (
    c.type === "rift" &&
    ["guard", "strike", "discern"].includes(c.action.step)
  ) {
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
      if (result) return result.tone === "success";
    }
    s = n;
  }
  throw Error("Unsettled " + e.label);
}
for (const [character, tape] of [
  [createGame("沈青禾", "sword", 127, "perceptive", "male"), sword as Intent[]],
  [createGame("林知远", "wood", 277, "sturdy", "male"), readSpring],
  [createGame("江望舒", "wood", 541, "insightful", "male"), readBreath],
] as const) {
  let s = character;
  for (const [i, c] of tape.entries()) {
    const e = encounter(s, c);
    if (e)
      console.log(
        character.name,
        i,
        s.realm,
        e.label,
        patterns.filter((p) => probe(s, e, p)).join(",") || "-",
      );
    s = play(s, c, "run" + i);
  }
  console.log(
    character.name,
    tape.length,
    "end",
    s.nascentJourney.ending.outcome,
    s.month,
  );
}
