import { readFoundationLines } from "../tools/foundation-route-update";
import { landedThunder } from "../src/presentation/thunder-contact";
import { readFormalTrial } from "../tools/nascent-thunder-policy";
import { legacyLateArrival } from "./legacy-confluence";
import { it, expect } from "vitest";
import {
  createGame,
  dispatch,
  validState,
  migrateSave,
  type Intent,
  type State,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { sealPlan, sealStrike, sealTell } from "../src/nascent-soul/seal-art";
import { nascentInteractions } from "../src/nascent-soul/view";
import { thunderRound } from "../src/nascent-soul/thunder";
import spring from "../docs/verification/turning-point-p2/spring.json";
import blade from "../docs/verification/turning-point-p2/blade.json";
import breath from "../docs/verification/turning-point-p2/breath.json";

const bind = (s: State) =>
  dispatch(s, {
    type: "nascentSoul",
    action: { kind: "bindSeal" },
    id: "bind-test",
  });

// Keep the same build, equipment and choices through the triggering turn.
// The control takes the existing six-turn solution instead of binding the seal.
function conventionalTrial(initial: State) {
  let s = initial;
  const moves = ["body", "mind", "break", "body", "mind", "break"] as const;
  for (const [j, move] of moves.entries()) {
    s = dispatch(s, {
      type: "nascentSoul",
      action: { kind: "trialMove", move },
      id: "ordinary-" + j,
    });
  }
  expect(s.nascentSoul.trialWon).toBe(true);
  expect(s.nascentSoul.sealArt).toBeUndefined();
  return s;
}

function continueThunder(s: State, move: "strike" | "guard" | "discern" | "guardStrike" | "discernGuard") {
  for (let i = 0; s.nascentSoul.thunder.battle && i < 36; i++) {
    const next = dispatch(s, {
      type: "nascentSoul",
      action: { kind: "thunderMove", move: move==="guardStrike" ? (i%2 ? "strike" : "guard") : move==="discernGuard" ? (i%2 ? "guard" : "discern") : move },
      id: "pressure-" + i,
    });
    if (s === next || !validState(next)) throw Error("雷劫对照失败 " + i);
    s = next;
  }
  return [s.realm, s.status];
}

it.each([
  ["江长青", "wood", "sturdy", 2961362219, "spring", spring, "root", 7093],
  ["陆听松", "sword", "perceptive", 1688394030, "blade", blade, "blade", 7598],
  ["谢归澜", "wood", "insightful", 3900277394, "breath", breath, "star", 9105],
] as const)(
  "%s 旧档衔接，从十四岁到天外归舟，主修相承且雷劫预演与实战相符",
  (name, path, talent, seed, main, steps, gift, month) => {
    let s = createGame(name, path, seed, talent, "male");
    let uses = 0;
    let control: State | undefined;
    const realms = new Set<number>();
    const route = main === "spring" ? readFormalTrial(steps as Intent[], "sssdsssgdsgdgsgds")
      : main === "breath" ? readFormalTrial(steps as Intent[], "ddsgdgsgds") : steps as Intent[];
    for (const [i, intent] of readFoundationLines(route).entries()) {
      const cmd = { ...intent, id: "p2-" + i };
      const before = s;
      s = dispatch(before, cmd);
      if (intent.type === "nascentJourney" && intent.action.kind === "advanceLate")
        s = legacyLateArrival(s);
      // Finance the permanent watch before leaving home under the new tariff.
      if (s.journey.main==="breath" && intent.type==="nascentJourney" && intent.action.kind==="advanceLate")
        s=dispatch(s,{type:"advance",activity:"work",months:180,id:"financing"});
      if (s === before || !validState(s))
        throw Error(name + " " + JSON.stringify(cmd) + " 月" + before.month);
      if (s.journey.main && s.journey.main !== main)
        throw Error(name + " 主修变动 " + i);
      realms.add(s.realm);
      if (
        control &&
        !(
          intent.type === "nascentSoul" &&
          ["trialMove", "bindSeal"].includes(intent.action.kind)
        )
      ) {
        if (
          intent.type === "nascentSoul" &&
          intent.action.kind === "thunderMove" &&
          sealStrike(before, intent.action.move)
        ) {
          expect(control.nascentSoul.thunder.battle).toEqual(
            before.nascentSoul.thunder.battle,
          );
          expect(control.herbs).toBe(before.herbs);
          expect(control.month).toBe(before.month);
          const ordinary = dispatch(control, cmd);
          if (main === "spring") {
            // In the same wave the legacy guard heals through the old floor.
            // A new formation catches the habitual guard, but not the awakened seal.
            const prior = structuredClone(control);
            prior.nascentSoul.thunder.battle!.flanks = true;
            expect(dispatch(prior, cmd).nascentSoul.thunder.battle?.hp).toBe(1900);
            expect(ordinary.nascentSoul.thunder.battle?.hp).toBe(1800);
            expect(thunderRound(control, intent.action.move)!.exchange.plan).toContain("反震");
            expect(thunderRound(before, intent.action.move)!.exchange.plan).toContain("挡雷回满");
            expect(continueThunder(ordinary, "discernGuard")).toEqual([2, "dead"]);
            expect(continueThunder(s, "discernGuard")).toEqual([2, "dead"]);
          } else if (main === "blade") {
            expect(ordinary.nascentSoul.thunder.battle?.enemy).toBe(15600);
            expect(continueThunder(ordinary, "strike")).toEqual([2, "dead"]);
          } else {
            expect(ordinary.nascentSoul.thunder.battle?.enemy).toBe(24500);
            expect(continueThunder(ordinary, "guardStrike")).toEqual([2, "dead"]);
            expect(continueThunder(s, "guardStrike")).toEqual([2, "dead"]);
          }
          control = undefined;
        } else {
          const step = dispatch(control, cmd);
          if (step === control || !validState(step))
            throw Error("常规破印对照失败 " + i);
          control = step;
        }
      }
      if (intent.type !== "nascentSoul") continue;
      const a = intent.action;
      if (a.kind === "trial") {
        control = conventionalTrial(s);
        expect(bind(s)).toBe(s);
        const { fieldPractice, ...beforeFieldPractice } = structuredClone(s);
        delete beforeFieldPractice.nascentSoul.trial!.anchors;
        expect(migrateSave({ ...beforeCrossing(beforeFieldPractice), version: 124 })).toEqual(beforeCrossing(beforeFieldPractice));
        let wrong = s;
        for (let j = 0; j < 3; j++)
          wrong = dispatch(wrong, {
            type: "nascentSoul",
            action: { kind: "trialMove", move: "body" },
            id: "hold" + j,
          });
        expect(bind(wrong)).toBe(wrong);
      }
      if (a.kind === "bindSeal") {
        expect(sealPlan(before)?.ready).toBe(true);
        expect(s.nascentSoul.sealArt).toBe(main);
        expect(s.month).toBe(before.month);
        expect(bind(s)).toBe(s);
        expect(() => migrateSave({ ...s, version: 124 })).toThrow();
        expect(
          validState({
            ...s,
            nascentSoul: { ...s.nascentSoul, trialWon: false },
          }),
        ).toBe(false);
        expect(
          validState({
            ...s,
            nascentSoul: { ...s.nascentSoul, sealArt: "constructor" },
          }),
        ).toBe(false);
        expect(migrateSave(s)).toEqual(s);
      }
      if (a.kind !== "thunderMove" || !sealStrike(before, a.move)) continue;
      uses++;
      const battle = before.nascentSoul.thunder.battle!;
      expect(battle.kind).toBe("tribulation");
      const round = thunderRound(before, a.move)!;
      expect(sealTell(before)).toBeTruthy();
      expect(
        nascentInteractions(before).some((r) => r.label.includes("应印")),
      ).toBe(true);
      expect(s.herbs).toBe(before.herbs);
      expect(s.month).toBe(before.month);
      expect(s.nascentSoul.thunder.last).toMatchObject({
        incoming: 0,
        damage: round.damage,
      });
      expect(dispatch(migrateSave(before), cmd)).toEqual(s);
      expect(dispatch(s, cmd)).toBe(s);
      expect(migrateSave(s)).toEqual(s);
      if (main === "spring") {
        const b = s.nascentSoul.thunder.battle!;
        expect(battle.hp).toBe(1300);
        expect(b.hp).toBe(b.maxHp);
        expect(b.rootSpent).toBe(true);
        expect(landedThunder(before, s)).toBe("root");
        const retry = structuredClone(s);
        retry.nascentSoul.thunder.battle!.hp = 1;
        expect(sealStrike(retry, "guard")).toBeUndefined();
        expect(thunderRound(retry, "guard")!.outcome).toBe("loss");
      } else {
        expect(round.damage).toBe(battle.enemy);
        expect(battle.wave).toBe(main === "blade" ? 2 : 1);
        expect(battle.turn).toBe(main === "blade" ? 1 : 0);
        expect(s.nascentSoul.thunder.last?.outcome).toBe(
          main === "blade" ? "win" : "wave",
        );
        const forged = structuredClone(before);
        forged.nascentSoul.thunder.battle!.rootSpent = true;
        expect(validState(forged)).toBe(false);
      }
    }
    expect([...realms]).toEqual([0, 1, 2, 3]);
    expect(uses).toBe(1);
    expect(control).toBeUndefined();
    expect(s.month).toBe(month);
    expect(s.age).toBe(14 * 12 + month);
    expect(s.status).toBe("complete");
    expect(s.nascentJourney.ending.outcome).toBe("ascend");
    expect(s.nascentJourney.ending.legacy).toMatchObject({
      gift,
      witnessed: true,
    });
    expect(migrateSave(s)).toEqual(s);
  },
  15000,
);
