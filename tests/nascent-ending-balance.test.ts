import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import {
  knockTraits,
  knockPowerFromCombat,
} from "../src/nascent-journey/ending-combat";
import {
  lineageBonus,
  trialScore,
  relicReady,
} from "../src/nascent-journey/ending-state";
import {
  endingTrialPreview,
  endingTrialView,
} from "../src/nascent-journey/ending-trials";
import { endingReview } from "../src/nascent-journey/ending-legacy";
import type { NascentJourneyMove } from "../src/nascent-journey/rules";
import lamp from "../docs/project-anchor-20261120/gate-lamp.json";
import { restoreOldForecast } from "./legacy-knock";

let serial = 0;
function move(s: State, kind: NascentJourneyMove) {
  return dispatch(s, {
    type: "nascentJourney",
    action: { kind },
    id: "score-" + ++serial,
  });
}
function play(s: State, ...moves: NascentJourneyMove[]) {
  for (const kind of moves) {
    const n = move(s, kind);
    expect(n, kind).not.toBe(s);
    expect(validState(n), kind).toBe(true);
    s = n;
  }
  return s;
}
function prepared() {
  const s = migrateSave(lamp);
  const formedAt = s.goldenCore.formedAt!;
  s.daoLineage = {
    form: "blade",
    formedAt,
    temperedAt: formedAt - 6,
    practice: { relic: true },
  };
  return migrateSave(s);
}

it("基准不降，高根基、神识与真实战力越过旧上限后仍有差别", () => {
  expect(knockTraits(14, 15)).toEqual({ b: 80, s: 80 });
  const threshold = knockTraits(18, 19);
  const advanced = knockTraits(24, 36);
  expect(advanced.b).toBeGreaterThan(threshold.b);
  expect(advanced.s).toBeGreaterThan(threshold.s);
  expect(advanced.s).toBeLessThan(100);
  expect(knockTraits(18, 19, true)).toEqual({ b: 100, s: 100 });
  expect(knockPowerFromCombat(300, 120, 30)).toBeGreaterThan(
    knockPowerFromCombat(300, 120, 40),
  );
  expect(knockPowerFromCombat(300, 120, 40, true)).toBe(100);
  expect(knockPowerFromCombat(300, 120, 30, true)).toBe(100);
});

it("同脉只加强对应关，争渡与丹纹都不能替代失手补救", () => {
  const base = {
    knockRules: 2 as const,
    w: 100,
    b: 100,
    s: 100,
    p: 100,
    frontBonus: [7, 8, 9],
  };
  for (const [i, lineage] of (
    ["blade", "spring", "breath"] as const
  ).entries()) {
    const attuned = { ...base, lineage };
    expect(lineageBonus(attuned, i, 75)).toBe(5);
    expect(lineageBonus(attuned, (i + 1) % 3, 75)).toBe(0);
    expect(trialScore(attuned, i, 0)).toBeLessThan(55);
  }
  const s = prepared();
  expect(endingTrialPreview(s).lineage).toEqual([5, 0, 0]);
  expect(
    endingTrialPreview({ ...s, journey: { ...s.journey, main: "spring" } })
      .lineage,
  ).toEqual([0, 0, 0]);
  const empty = {
    ...s,
    journey: { ...s.journey, equipped: null },
    treasures: { ...s.treasures, equipped: [], artifacts: [] },
  };
  expect(endingTrialPreview(empty).snapshot.relic).toBeUndefined();
});

it("三关任一失手放弃均留界，温养接应可以救回且读档不重发", () => {
  const gate = play(prepared(), "startKnock");
  expect(move(gate, "invokeRelic")).toBe(gate);
  const route = ["splitSeam", "guardRecall", "anchorReverse"] as const;
  for (const [i, wrong] of (
    ["splitRush", "guardPress", "anchorGlare"] as const
  ).entries()) {
    const miss = play(gate, ...route.slice(0, i), wrong);
    const choices = endingTrialView(miss).moves;
    expect(choices.some((x) => x.kind === "invokeRelic")).toBe(true);
    expect(choices.find((x) => x.kind === "abandonTrace")?.detail).toContain(
      "人间",
    );
    const rest: NascentJourneyMove[] =
      i === 0 ? ["guardPress", "anchorReverse"] : route.slice(i + 1);
    const lost = play(miss, "abandonTrace", ...rest);
    expect(lost.nascentJourney.ending.outcome).toBe("teach");
    expect(lost.nascentJourney.ending.rounds[i]!.score).toBeLessThan(55);
    const saved = play(migrateSave(miss), "invokeRelic");
    expect(saved.month).toBe(miss.month);
    expect(relicReady(miss.nascentJourney.ending)).toBe(true);
    expect(relicReady(saved.nascentJourney.ending)).toBe(false);
    if (i === 0) {
      const second = play(migrateSave(saved), "guardPress");
      expect(move(second, "invokeRelic")).toBe(second);
    }
    const finish = play(saved, ...route.slice(i + 1));
    expect(finish.nascentJourney.ending.outcome).toBe("ascend");
    expect(endingReview(finish).records.join("")).toContain("本命器");
    expect(migrateSave(finish)).toEqual(finish);
    const duplicate = structuredClone(finish);
    duplicate.nascentJourney.ending.rounds[(i + 1) % 3]!.relicAid = true;
    expect(validState(duplicate)).toBe(false);
    const broken = structuredClone(finish);
    delete broken.daoLineage!.practice!.relic;
    expect(validState(broken)).toBe(false);
  }
});

it("v126 已入门者按旧法走完，新开局拒绝降版与伪造接应", () => {
  const gate = play(migrateSave(lamp), "startKnock");
  expect(() => migrateSave({ ...gate, version: 126 })).toThrow();
  const old = structuredClone(gate);
  restoreOldForecast(old);
  const resumed = migrateSave({ ...old, version: 126 });
  const moves = [
    "splitSeam",
    "guardPress",
    "abandonTrace",
    "anchorReverse",
  ] as const;
  expect(play(resumed, ...moves).nascentJourney.ending.outcome).toBe("ascend");
  expect(play(gate, ...moves).nascentJourney.ending.outcome).toBe("teach");
  gate.nascentJourney.ending.snapshot!.relic = true;
  expect(validState(gate)).toBe(false);
});

function stranded(s = migrateSave(lamp)) {
  s.nascentJourney.pilgrimage.second = false;
  return play(
    s,
    "startKnock",
    "splitRush",
    "recoverTrace",
    "guardPress",
    "anchorGlare",
  );
}

it("定标失援才可一次折寿百年，放手仍可保命留界", () => {
  const miss = stranded();
  const option = endingTrialView(miss).moves.find(
    (x) => x.kind === "burnGateLife",
  );
  expect(option?.detail).toContain("587 年 9 月 → 487 年 9 月");
  expect(move(miss, "recoverTrace")).toBe(miss);
  const lost = play(miss, "abandonTrace");
  expect(lost.nascentJourney.ending.outcome).toBe("teach");
  expect(lost.limit).toBe(miss.limit);
  const paid = play(migrateSave(miss), "burnGateLife");
  expect(paid.nascentJourney.ending.outcome).toBe("ascend");
  expect(paid.limit).toBe(miss.limit - 1200);
  expect([paid.age, paid.month, paid.seed]).toEqual([
    miss.age,
    miss.month,
    miss.seed,
  ]);
  expect(paid.nascentJourney.ending.rounds[2]?.lifeAid).toBe("anchorGlare");
  expect(paid.nascentJourney.note).toContain("折寿百年");
  expect(endingReview(paid).records.join("")).toContain("折寿百年");
  expect(migrateSave(paid)).toEqual(paid);
  expect(move(paid, "burnGateLife")).toBe(paid);
  expect(validState({ ...paid, limit: miss.limit })).toBe(false);
  const bad = structuredClone(paid);
  bad.nascentJourney.ending.rounds[2]!.lifeAid = "anchorReverse";
  expect(validState(bad)).toBe(false);
  const old = structuredClone(miss);
  restoreOldForecast(old);
  const resumed = migrateSave({ ...old, version: 126 });
  expect(move(resumed, "burnGateLife")).toBe(resumed);
  const fake = play(resumed, "abandonTrace");
  fake.nascentJourney.ending.rounds[2]!.lifeAid = "anchorGlare";
  expect(() => migrateSave({ ...fake, version: 126 })).toThrow();
});

it("有归标、有人接应、本命器未耗或没有胜算时不用折寿", () => {
  const stage = migrateSave(lamp);
  const keepers = play(
    stage,
    "startKnock",
    "splitRush",
    "recoverTrace",
    "guardPress",
    "anchorGlare",
  );
  stage.nascentJourney.pilgrimage.second = false;
  const mark = play(
    stage,
    "startKnock",
    "splitSeam",
    "guardRecall",
    "anchorGlare",
  );
  const relic = stranded(prepared());
  const doomed = play(
    stage,
    "startKnock",
    "splitRush",
    "abandonTrace",
    "guardPress",
    "anchorGlare",
  );
  const short = stranded({ ...stage, limit: stage.age + 1200 });
  for (const s of [keepers, mark, relic, doomed, short]) {
    expect(
      endingTrialView(s).moves.some((x) => x.kind === "burnGateLife"),
    ).toBe(false);
    expect(move(s, "burnGateLife")).toBe(s);
  }
  const narrow = stranded({ ...stage, limit: stage.age + 1201 });
  expect(play(narrow, "burnGateLife").limit).toBe(stage.age + 1);
});
