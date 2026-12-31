import { it, expect } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { conclaveCheckpoint } from "../tools/conclave-checkpoint";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { simulateMove } from "../tools/foundation-tactics-audit";
import { foundationExchange } from "../src/foundation-journey/combat";
import { foundationBattleCue } from "../src/foundation-journey/battle-cues";
import { fieldSound } from "../src/foundation-journey/field-turn";
import { tideStudy } from "../src/conclave/tide-study";
import { roadEcho } from "../src/conclave/road-omens";
import { conclaveTactics } from "../src/conclave/tactics";

it("救援布结亮起后，支点正在崩裂。照抄失准被截，读对支点仍能破局", () => {
  const a = foundationCombatFixture("rescue", "spring", "sword");
  const s = simulateMove(simulateMove(a, "guard")!, "discern")!;
  const prior = structuredClone(s);
  expect(foundationBattleCue(s)).toContain("旧支点");
  expect(foundationExchange(s, "guard")).toMatchObject({
    damage: 10,
    incoming: 440,
  });
  expect(fieldSound(s, "guard")).toBe("bronze-crack");
  expect(foundationExchange(s, "strike")?.correct).toBe(true);
  const b = simulateMove(s, "strike")!;
  expect(foundationExchange(b, "guard")?.note).toContain("回根结壁");
  expect(fieldSound(b, "guard")).toBe("vine-return");
  expect(s).toEqual(prior);
});
it("三门借势收式与正确应招同合，封住的招路仍允许正确响应", () => {
  for (const [school, move, seq, note, cue] of [
    ["blade", "strike", "dg", "剑走空脉", "edge-flight"],
    ["spring", "guard", "ds", "回根结壁", "vine-return"],
    ["breath", "discern", "sg", "分念归窍", "mirror-breath"],
  ] as const) {
    const s = foundationCombatFixture("well", school, "sword");
    const d = s.foundationJourney.duel!;
    d.turn = move === "strike" ? 2 : move === "guard" ? 4 : 3;
    d.rhythm = seq;
    d.effect = seq.endsWith("s") ? "strike" : "guard";
    expect(foundationExchange(s, move)?.note).toContain(note);
    expect(fieldSound(s, move)).toBe(cue);
    d.rhythm = move[0] + seq[1];
    const correct = foundationExchange(s, move)!;
    expect(correct.correct).toBe(true);
    expect(correct.counter).toBeUndefined();
    expect(correct.damage).toBeGreaterThan(10);
  }
});
it("照骨泉取法或径行，读档不补发，选择不能伪造、透支、重复或移到别合", () => {
  const s = conclaveCheckpoint("blade");
  s.outerSea.notice = s.month;
  const q = tideStudy(s)!,
    o = q.omen!;
  expect(o.name).toBe("照骨泉");
  expect(tideStudy(migrateSave(structuredClone(s)))?.omen).toEqual(o);
  const c = {
    type: "tideStudy",
    form: q.form,
    index: 0,
    mark: q.chapter.answer,
    take: "insight",
    id: "study",
  } as const;
  const plain = dispatch(s, c),
    n = dispatch(s, { ...c, omen: o.id });
  expect(n.tideStudy?.echoes).toEqual([1]);
  expect(plain.tideStudy?.echoes).toBeUndefined();
  expect(plain.month).toBe(n.month);
  expect(plain.outerSea.cultivation - n.outerSea.cultivation).toBe(o.cost);
  expect(dispatch(s, { ...c, omen: 0 })).toBe(s);
  expect(dispatch(n, { ...c, id: "more", omen: 1 })).toBe(n);
  const full = { ...s, outerSea: { ...s.outerSea, cultivation: 598 } };
  expect(dispatch(full, { ...c, omen: 1 })).toBe(full);
  for (const echoes of [[1, 1], [3], [6], [-1], [null], [], [1.2]])
    expect(validState({ ...n, tideStudy: { ...n.tideStudy, echoes } })).toBe(
      false,
    );
  expect(migrateSave(JSON.parse(JSON.stringify(n)))).toEqual(n);
  expect(migrateSave(structuredClone(plain)).tideStudy?.echoes).toBeUndefined();
  expect(() => migrateSave({ ...n, version: 148 })).toThrow();
  const fight = {
    ...n,
    conclave: {
      ...n.conclave,
      duel: {
        kind: "contest",
        index: 0,
        combatScale: 100,
        turn: 0,
        enemy: 30000,
        effect: "",
      },
    },
  } as State;
  expect(roadEcho(fight)?.move).toBe("discern");
  expect(
    conclaveTactics(fight, "discern").adjustments.some((x) =>
      x.note?.includes("照骨泉"),
    ),
  ).toBe(true);
  expect(
    conclaveTactics(fight, "guard").adjustments.some((x) =>
      x.note?.includes("照骨泉"),
    ),
  ).toBe(false);
  fight.conclave.duel!.turn++;
  expect(roadEcho(fight)).toBeUndefined();
  fight.tideStudy = {
    ...fight.tideStudy!,
    lessons: ["insight", "insight"],
    echoes: [1, 6],
  };
  fight.conclave.duel!.effect = "discern";
  expect(roadEcho(fight)).toBeUndefined();
  expect(conclaveTactics(fight, "discern").cue).not.toContain("松下论心");
  fight.conclave.duel!.effect = "guard";
  expect(roadEcho(fight)?.move).toBe("discern");
  expect(conclaveTactics(fight, "discern").cue).toContain("松下论心");
});
