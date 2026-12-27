import { readFileSync, existsSync } from "node:fs";
import { it, expect } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type State,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { readFoundationRows } from "../tools/foundation-route-update";
import { foundationCombatFixture } from "../tools/foundation-combat-fixture";
import { simulateMove } from "../tools/foundation-tactics-audit";
import { foundationExchange } from "../src/foundation-journey/combat";
import { foundationBattleCue } from "../src/foundation-journey/battle-cues";
import { fieldSound } from "../src/foundation-journey/field-turn";
import { tideStudy } from "../src/conclave/tide-study";
import { roadOmen, roadEcho, studyScore } from "../src/conclave/road-omens";
import { conclaveTactics } from "../src/conclave/tactics";
import { cloudPath } from "../src/conclave/cloud-paths";
import { siteAudio } from "../src/presentation/exploration-sound";
import { audioUrl } from "../src/foundation-audio";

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
it("十二种途中异象均可达，选地、关闭与读档不会推进世界随机数，各处用的曲目和音效都已交付", () => {
  const s = createGame("沈行舟", "sword", 127, "perceptive", "male");
  const ids = new Set<number>(),
    audio = new Set<string>();
  for (const pair of Object.values(siteAudio))
    pair.forEach((c) => audio.add(c));
  for (let seed = 1; seed <= 128; seed++) {
    const before = { ...s, seed };
    for (let i = 0; i < 3; i++) {
      const o = roadOmen(before, i);
      expect(roadOmen(before, i)).toEqual(o);
      expect(before.seed).toBe(seed);
      ids.add(o.id);
      audio.add(o.cue);
    }
    for (const past of [
      [],
      ["core"],
      ["insight"],
      ["core", "insight"],
      ["insight", "core"],
    ] as const) {
      const art = cloudPath(seed, [...past])!.art;
      expect(existsSync("public/art/" + art + ".webp"), art).toBe(true);
      studyScore(art).forEach((c) => audio.add(c));
    }
  }
  expect(ids.size).toBe(12);
  for (const cue of audio)
    expect(existsSync("public" + audioUrl(cue)), cue).toBe(true);
});
function firstStudy() {
  let s = createGame("沈行舟", "sword", 127, "perceptive", "male");
  const rows = readFoundationRows(
    readFileSync("docs/verification/field-1224/blade/play.jsonl", "utf8")
      .trim()
      .split("\n")
      .map((x) => JSON.parse(x)),
  );
  for (const { intent, id } of rows) {
    if (intent.type === "tideStudy") return s;
    const next = dispatch(s, { ...intent, id });
    if (next === s) throw Error("候会前指令被拒 " + JSON.stringify({ id, intent }));
    s = next;
  }
  throw Error("未到候会");
}
it("照骨泉取法或径行，旧档不补发，选择不能伪造、透支、重复或移到别合", () => {
  const s = firstStudy(),
    q = tideStudy(s)!,
    o = q.omen!;
  expect(o.name).toBe("照骨泉");
  expect(tideStudy(migrateSave({ ...beforeCrossing(s), version: 148 }))?.omen).toEqual(o);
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
  const old = migrateSave({ ...beforeCrossing(plain), version: 148 });
  expect(old.tideStudy?.echoes).toBeUndefined();
  expect(() => migrateSave({ ...beforeCrossing(n), version: 148 })).toThrow();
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
