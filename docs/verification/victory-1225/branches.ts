import {
  createGame,
  dispatch,
  migrateSave,
  validState,
} from "../../../src/core";
import fs from "node:fs";
import { lizhaoExchange } from "../../../src/lizhao/combat";
import { combatArts } from "../../../src/combat";
import { passages } from "../../../src/retreat-rift/passages";
import { tell } from "../../../src/retreat-rift/encounter";
import { thunderRound } from "../../../src/nascent-soul/thunder";
import { resume } from "../../../src/retreat-rift/rules";
import assert from "node:assert/strict";
for (const [m, name, path, seed, tal, start, fight, f] of [
  ["blade", "沈行舟", "sword", 127, "perceptive", 470, 494, "swordRush"],
  ["spring", "林知远", "wood", 277, "sturdy", 468, 492, "springBind"],
  ["breath", "江望舒", "wood", 541, "insightful", 442, 465, "qiWave"],
]) {
  const tape = fs
    .readFileSync(
      "docs/verification/diversity-1224/" + m + "/play.jsonl",
      "utf8",
    )
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  let s = createGame(name, path, seed, tal, "male");
  const cmds = { s: "strike", g: "guard", d: "discern" };
  let fightChecked = false,
    roadChecked = false,
    pairChecked = false;
  for (const [i, { intent: c, id }] of tape.entries()) {
    const seq =
      m === "blade" && i === 432
        ? "sgsss"
        : m === "spring" && i === 503
          ? "sgsssgsssgss"
          : "";
    for (let j = 0; j < seq.length; j++)
      tape[i + j].intent.action.move = cmds[seq[j]];
    if (c.type === "conclave" && c.action.kind === "move" && !s.conclave.duel) {
      assert.ok((m === "blade" && i === 446) || (m === "breath" && i === 408));
      assert.equal(dispatch(s, { ...c, id }), s);
      continue;
    }

    if (m === "spring" && i === 474) c.action.move = "strike";
    if (i === start || i === start + 1) {
      c.action.move = i === start ? "strike" : "discern";
      if (i !== start) c.action.art = "pearlReflect";
    }
    if (i === fight) {
      fightChecked = true;
      assert.ok(
        s.victoryArts?.some((v) => v.tool === "spiritPearl" && v.main === m),
      );
      console.log(m, s.victoryArts);
      let p = dispatch(s, {
        type: "lizhao",
        id: "open",
        action: { kind: "move", move: "discern", art: "pearlReflect" },
      });
      assert.ok(p !== s && validState(p));
      if (m === "blade")
        p = dispatch(p, {
          type: "lizhao",
          id: "hold",
          action: { kind: "move", move: "guard" },
        });
      const q = lizhaoExchange(p, combatArts[f].move, f);
      console.log(
        f,
        q?.opportunity,
        q?.damage,
        q?.incoming,
        q?.healing,
        q?.herbs,
        q?.correct,
      );
      const n = dispatch(p, {
        type: "lizhao",
        id: "follow",
        action: { kind: "move", move: combatArts[f].move, art: f },
      });
      assert.ok(n !== p && validState(n));
    }
    if (
      c.type === "rift" &&
      s.rift?.phase === "active" &&
      resume(s)?.run.outcome === "win" &&
      resume(s)?.run.layer === 0
    ) {
      console.log(
        m,
        passages(s, resume(s).run).map((x) => x.key),
      );
      roadChecked = true;
      let a = s,
        moves = [];
      for (let j = 0; j < 8; j++) {
        const r = resume(a)?.run;
        const step =
          j === 0
            ? "channel"
            : j === 1
              ? "pearlReflect"
              : r.outcome === "win"
                ? "take"
                : tell(r);
        moves.push(step);
        const n = dispatch(a, {
          id: "road-" + j,
          type: "rift",
          action: { step, index: a.rift.path.length },
        });
        assert.ok(n !== a && validState(n));
        a = n;
        if (step === "take") {
          console.log(m, moves, a.log[0].text);
          break;
        }
      }
      assert.equal(a.rift.phase, "taken");
      assert.ok(a.log[0].text.includes("药露落进掌心"));
    }
    if (
      !pairChecked &&
      m === "blade" &&
      s.nascentSoul.thunder.battle?.kind === "tribulation"
    ) {
      pairChecked = true;
      let b = s;
      for (let j = 0; j < 10 && b.nascentSoul.thunder.battle; j++) {
        const art = j % 2 ? "swordRush" : "pearlReflect",
          move = combatArts[art].move;
        const q = thunderRound(b, move, true, art);
        console.log(
          j + 1,
          art,
          q?.exchange.correct,
          q?.exchange.incoming,
          q?.exchange.damage,
          q?.battle.hp,
          q?.exchange.shell,
        );
        const n = dispatch(b, {
          type: "nascentSoul",
          action: { kind: "thunderMove", move, art },
          id: "loop-" + j,
        });
        assert.ok(n !== b && validState(n));
        b = n;
      }
      console.log(
        "天劫双招",
        b.nascentSoul.thunder.cleared,
        "已耗避雷蜕",
        b.fieldPractice?.golden?.spent,
      );
    }
    let n = dispatch(s, { ...c, id });
    assert.ok(n !== s && validState(n), m + i);
    s = n;
  }
  assert.ok(
    fightChecked &&
      roadChecked &&
      s.nascentJourney.ending?.outcome === "ascend",
  );
  assert.deepEqual(migrateSave(structuredClone(s)), s);
  console.log(m, s.month, s.status, s.nascentJourney.ending?.outcome);
}
