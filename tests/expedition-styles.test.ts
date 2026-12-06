import {combatValidationState} from "../src/combat";
import { expect, it } from "vitest";
import {
  dispatch,
  migrateSave,
  validState,
  type Technique,
  type Path,
  type Aptitude,
} from "../src/core";
import { combatStyle } from "../src/combat/style";
import { exchangePreview, moveHint } from "../src/expedition/combat";
import { readiness } from "../src/combat/game";
import {
  expeditionResolution,
  expeditionMistEcho,
} from "../src/expedition/resolution";
import { expeditionSession } from "../tools/expedition-simulation";
import { renderToString } from "vue/server-renderer";
import { createSSRApp } from "vue";
import ExpeditionResolution from "../src/expedition/ExpeditionResolution.vue";
function boss(
  technique?: Technique,
  seed = 42,
  path: Path = "wood",
  aptitude: Aptitude = "insightful",
) {
  return enterBoss(prepareBoss(seed, path, aptitude), technique);
}

function prepareBoss(seed: number, path: Path, aptitude: Aptitude) {
  const p = expeditionSession(seed, path, aptitude);
  p.prepare();
  p.send({ type: "expedition", action: "accept" });
  p.send({ type: "expedition", action: "enter" });
  p.fight();
  p.send({ type: "expedition", action: "studyArray" });
  return p;
}

function enterBoss(p: ReturnType<typeof expeditionSession>, technique?: Technique) {
  if (technique) {
    p.send({ type: "learn", technique });
    if(!p.state.growth.training[technique])p.send({type:"trainTechnique",technique});
    p.send({ type: "equip", technique });
    expect(p.state.journey.main).toBe(technique);
  }
  p.send({ type: "expedition", action: "enter" });
  return p;
}
// Preserve the original unit-1 ongoing battle contract while new realm-scaled
// encounters are covered by realm-numbers and the real route matrix below.
function legacyBoss(...args:Parameters<typeof boss>) {
 const p=boss(...args); Object.assign(p.state,combatValidationState(p.state)); return p;
}
it("equipped sword technique trades extra incoming damage for a stronger counterattack", () => {
  const base = legacyBoss(),
    sword = legacyBoss("blade");
  const normal = exchangePreview(base.state, "strike")!,
    enhanced = exchangePreview(sword.state, "strike")!;
  expect(enhanced.damage - normal.damage).toBe(8);
  expect(enhanced.incoming - normal.incoming).toBe(2);
  const armored = {
    ...sword.state,
    journey: {
      ...sword.state.journey,
      support: "guard" as const,
      equipped: "vial" as const,
      relics: { vial: 2, sword: 0 },
    },
    expedition: {
      ...sword.state.expedition,
      cleared: 0,
      duel: { hp: 42, enemy: 34, turn: 1 },
    },
  };
  expect(exchangePreview(armored, "strike")!.incoming).toBe(3);
  const old = sword.state;
  const preview = exchangePreview(old, "strike")!;
  sword.send({ type: "expedition", action: "strike" });
  expect(sword.state.expedition.duel!.enemy).toBe(
    old.expedition.duel!.enemy - preview.damage,
  );
  expect(sword.state.expedition.duel!.hp).toBe(
    old.expedition.duel!.hp - preview.incoming,
  );
  expect(migrateSave(sword.state)).toEqual(sword.state);
});
it("medicine spends one herb to recover after a survivable hit, caps health and is idempotent", () => {
  const p = legacyBoss("spring"),
    old = p.state;
  const cmd = { type: "expedition", action: "guard", id: "heal-once" } as const;
  const next = dispatch(old, cmd);
  expect(next.herbs).toBe(old.herbs - 1);
  const calc = exchangePreview(old, "guard")!;
  expect(next.expedition.duel!.hp).toBe(
    old.expedition.duel!.hp - calc.incoming + calc.healing,
  );
  expect(next.expedition.duel!.hp).toBeLessThanOrEqual(readiness(next).hp);
  expect(dispatch(next, cmd)).toBe(next);
  expect(validState(next)).toBe(true);
  const bare = { ...old, herbs: 0 };
  expect(exchangePreview(bare, "guard")!.herbs).toBe(0);
  expect(dispatch(bare, { ...cmd, id: "bare" }).herbs).toBe(0);
  const dying = {
    ...old,
    expedition: { ...old.expedition, duel: { ...old.expedition.duel!, hp: 1 } },
  };
  const dead = dispatch(dying, { ...cmd, id: "fatal" });
  expect(dead.expedition.duel).toBeNull();
  expect(dead.expedition.effect).toBe("loss");
  expect(dead.herbs).toBe(dying.herbs);
  const almost = {
    ...old,
    expedition: {
      ...old.expedition,
      duel: { ...old.expedition.duel!, enemy: 1 },
    },
  };
  expect(exchangePreview(almost, "guard")).toMatchObject({
    herbs: 0,
    healing: 0,
    incoming: 0,
  });
});
it("perception technique specifically breaks the golem core and cannot be swapped mid fight", () => {
  const p = legacyBoss("breath"),
    baseline = legacyBoss();
  // Remove preparation armor to measure the technique rather than the zero-damage floor.
  for (const x of [p, baseline]) { x.state.foundation = 0; x.state.journey.support = null; x.state.journey.equipped = null; }
  const special = exchangePreview(p.state, "discern")!,
    plain = exchangePreview(baseline.state, "discern")!;
  expect(special.damage - plain.damage).toBe(7);
  expect(plain.incoming - special.incoming).toBe(2);
  const old = p.state;
  expect(
    dispatch(old, { type: "equip", technique: "spring", id: "swap" }),
  ).toBe(old);
  expect(exchangePreview(old, "guard")!.damage).toBe(
    exchangePreview(baseline.state, "guard")!.damage + 2, // trained breath adds two base damage
  );
});
it("all three equipped styles can complete the existing boss with resources bounded", () => {
  for (const style of ["blade", "spring", "breath"] as const) {
    const p = boss(style),
      before = p.state.herbs;
    p.fight();
    expect(p.state.expedition.cleared).toBe(3);
    expect(p.state.herbs).toBeGreaterThanOrEqual(0);
    expect(p.state.herbs).toBeLessThanOrEqual(before + 2);
    expect(validState(p.state)).toBe(true);
  }
});
it("reveals evidence only after victory and responds to stored choices without awarding anything", async () => {
  const p = boss();
  expect(expeditionResolution(p.state)).toBeNull();
  expect(expeditionMistEcho(p.state, "decode")).toBe("");
  p.fight();
  const frozen = structuredClone(p.state);
  for (const choice of ["roots", "supplies", "legacy"] as const)
    for (const route of ["medicine", "sword", "array", "legacy"] as const) {
      const s = {
        ...p.state,
        adventure: {
          ...p.state.adventure,
          rescueChoice: choice,
          road: { ...p.state.adventure.road, solution: route },
        },
      };
      const ending = expeditionResolution(s)!;
      expect(ending.discovery).toContain("被扣作阵引");
      expect(ending.evidence).toContain("有人改了它");
      expect(ending.response).toContain(
        {
          roots: "护根结",
          supplies: "先救眼前的人",
          legacy: "没把姐姐的事说清",
        }[choice],
      );
      expect(ending.route).toContain(
        { medicine: "求医簿", sword: "碎石", array: "接人", legacy: "旧路" }[
          route
        ],
      );
      expect(expeditionMistEcho(s, "decode")).toContain("随队救治");
    }
  await renderToString(createSSRApp(ExpeditionResolution, { game: p.state }));
  expect(p.state).toEqual(frozen);
  expect(expeditionResolution(migrateSave(frozen))).toEqual(
    expeditionResolution(frozen),
  );
});
it("carries the discovered ledger into the real mist commands and does not repeat evidence rewards", () => {
  const p = boss();
  p.fight();
  while (p.state.herbs < 6) p.send({ type: "supplies" });
  for (const action of [
    "pass",
    "diagnoseRoots",
    "healPass",
    "lookout",
    "survey",
  ] as const)
    p.send({ type: "road", action });
  expect(p.state.adventure.road.surveyed).toBe(true);
  for (const action of ["receive", "accept"] as const)
    p.send({ type: "mist", action });
  expect(p.state.adventure.mist.result).toContain("转运册");
  p.send({ type: "advance", activity: "meditate", months: 2 });
  for (const action of ["solo", "station", "decode"] as const)
    p.send({ type: "mist", action });
  expect(p.state.adventure.mist.station).toBe(true);
  expect(p.state.adventure.mist.result).toContain("随队救治");
  expect(p.state.log[0]!.text).toContain("交接簿");
  const before = p.state;
  p.send({ type: "mist", action: "decode" });
  expect(p.state).toBe(before);
});
it("replays 180 style/path/aptitude/seed combinations with bounded herbs and no blocked route", () => {
  for (const path of ["wood", "sword"] as const)
    for (const aptitude of ["sturdy", "insightful", "perceptive"] as const)
      for (let seed = 1; seed <= 10; seed++) {
        const first = prepareBoss(seed, path, aptitude);
        const replay = prepareBoss(seed, path, aptitude);
        expect(replay.state).toEqual(first.state);
        for (const style of ["blade", "spring", "breath"] as const) {
          const a = enterBoss(first.fork(), style);
          const b = enterBoss(replay.fork(), style);
          a.fight();
          b.fight();
          expect(a.state).toEqual(b.state);
          expect(a.state.expedition.cleared).toBe(3);
          expect(a.state.herbs).toBeGreaterThanOrEqual(0);
          expect(a.state.injury).toBe(0);
        }
      }
}, 180000);
it("does not invent station evidence when the player only explored the garden", () => {
  const p = boss();
  p.fight();
  expect(p.state.adventure.mist.station).toBe(false);
  expect(expeditionMistEcho(p.state, "share")).toContain("还未核实");
  expect(expeditionMistEcho(p.state, "share")).not.toContain("随队救治");
});

it("boss preparation carries exactly one exchange and survives saving without another roll", () => {
  const p = legacyBoss();
  const seed = p.state.seed;
  const first = p.state;
  p.send({ type: "expedition", action: "guard" });
  const guarded = p.state;
  expect(exchangePreview(guarded, "strike")!.damage).toBe(
    exchangePreview(
      { ...guarded, expedition: { ...guarded.expedition, effect: "none" } },
      "strike",
    )!.damage + 18, // 10 蓄势 + 8 避开闭核抗性
  );
  expect(migrateSave(guarded)).toEqual(guarded);
  p.send({ type: "expedition", action: "discern" });
  const probed = p.state;
  const plain = {
    ...probed,
    expedition: { ...probed.expedition, effect: "none" as const },
  };
  expect(exchangePreview(probed, "strike")!.damage).toBe(
    exchangePreview(plain, "strike")!.damage + 6,
  );
  p.send({ type: "expedition", action: "strike" });
  expect(p.state.seed).toBe(seed);
  expect(first.expedition.duel!.turn).toBe(0);
  expect(p.state.expedition.effect).toBe("strike");
});
it("the same boss configuration supports reading tells and a deliberate guard-counter route", () => {
  function play(approach: "read" | "counter") {
    const p = boss("blade");
    if (approach === "read") p.fight();
    else
      for (let i = 0; p.state.expedition.duel && i < 12; i++)
        p.send({ type: "expedition", action: i % 2 ? "strike" : "guard" });
    expect(p.state.expedition.cleared).toBe(3);
    expect(p.state.injury).toBe(0);
    expect(validState(p.state)).toBe(true);
    return p.state;
  }
  expect(play("read")).toEqual(play("read"));
  expect(play("counter")).toEqual(play("counter"));
});

it.each([false, true])("guard setup and recovery quote settle in the active battle's units (legacy %s)", legacy => {
  const p = legacy ? legacyBoss("spring") : boss("spring");
  const s = p.state;
  const d = s.expedition.duel!;
  const unit = legacy ? 1 : 10;
  d.hp -= 8 * unit;
  const quote = exchangePreview(s, "guard")!;
  expect(quote).toMatchObject({ healing: 7 * unit, herbs: 1 });
  expect(combatStyle(s).description).toContain(`恢复最多 ${quote.healing} 气势`);
  expect(moveHint(s, "guard")).toContain(`耗草 1 回 ${quote.healing}；蓄势，下合反击 +${10 * unit}`);
  const next = p.send({ type: "expedition", action: "guard" });
  expect(next.herbs).toBe(s.herbs - 1);
  expect(next.expedition.duel!.hp).toBe(d.hp - quote.incoming + quote.healing);
  expect(exchangePreview(next, "strike")!.note).toContain(`反击伤害 +${10 * unit}`);
});
