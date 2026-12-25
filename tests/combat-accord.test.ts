import { expect, it } from "vitest";
import { seaBattleTell } from "../src/outer-sea/retreat-rehearsal";
import {
  flank,
  accordRecipe,
  anticipated,
  prediction,
  replyTell,
  combatArtError,
  combatArts,
  previewAction,
  type ArtContext,
  type Move,
} from "../src/combat";

const arts = {
  tideBlade: "tideCut",
  tideSeal: "sealAnchor",
  spiritPearl: "pearlReflect",
} as const;
for (const main of ["blade", "spring", "breath"] as const)
  for (const tool of Object.keys(arts) as (keyof typeof arts)[]) {
    it(
      main +
        " × " +
        tool +
        " 联动实际改变攻守，首合破招可提前引动，仍须主修生效并出战法宝",
      () => {
        const id = arts[tool],
          move = combatArts[id].move;
        const previous = move === "discern" ? "guard" : "discern";
        const tell: Move =
          main === "breath" && id === "tideCut" ? "guard" : move;
        const pair = "strike." + previous;
        function use(
          cadence: string,
          active = true,
          deployed = true,
          flow?: "open" | "primed",
        ) {
          return previewAction({
            battle: { hp: 85, enemy: 450, turn: flow ? 1 : 2, cadence, flow },
            profile: {
              main,
              mainActive: active,
              power: { hp: 200, damage: 80, armor: 30 },
              herbs: 0,
              lantern: false,
              equipment: { damage: 0, incoming: 0, note: "" },
            },
            effect: previous,
            move,
            encounter: { hp: 1000, attack: 65, pattern: [tell] },
            art: {
              id,
              context: {
                main,
                mainActive: active,
                tools: deployed ? [tool] : [],
                opponent: "beast",
                previous,
                herbs: 0,
                tell,
                cadence,
                flow,
              },
            },
          });
        }
        const name = accordRecipe(main, tool)!.name;
        expect(use(previous, true, true, "primed")?.note).toContain(name);
        expect(use(previous, true, true, "open")?.note).not.toContain(name);
        expect(use(previous, false, true, "primed")?.note).not.toContain(name);
        expect(use(previous, true, false, "primed")).toBeNull();
        const result = use(pair)!;
        expect(result.note).toContain(name);
        expect(result.herbs).toBe(0);
        const plain = use(previous + "." + previous)!;
        expect([result.damage, result.incoming, result.healing]).not.toEqual([
          plain.damage,
          plain.incoming,
          plain.healing,
        ]);
        expect(use(pair, false)?.note).not.toContain(name);
        expect(use(pair, true, false)).toBeNull();
        expect(use("sealAnchor." + previous)?.note).not.toContain(name);
      },
    );
  }

it("识别的是具体招式，换同势的术法仍能出手", () => {
  const context: ArtContext = {
    main: "blade",
    mainActive: true,
    tools: ["tideBlade"],
    opponent: "human",
    previous: "guard",
    herbs: 0,
    tell: "strike",
    cadence: "swordRush.guard.swordRush.guard",
  };
  expect(combatArtError(context, "swordRush")).toContain("看破");
  expect(combatArtError({ ...context, flow: "open" }, "swordRush")).toBe("");
  expect(combatArtError(context, "tideCut")).toBe("");
  expect(
    anticipated({
      hp: 1,
      enemy: 1,
      turn: 4,
      cadence: "guard.swordRush.guard.swordRush",
    }),
  ).toBe("guard");
  expect(
    combatArtError(
      { ...context, cadence: "swordRush.guard.tideCut.guard" },
      "swordRush",
    ),
  ).toBe("");
});

it("石瓣认得夹入的具体术法，不把同势的不同御器混为一招", () => {
  const b = {
    hp: 90,
    enemy: 170,
    turn: 5,
    flow: "open" as const,
    cadence: "strike.guard.pearlReflect.strike.guard",
  };
  expect(prediction(b, "furnace")).toBe("pearlReflect");
  expect(replyTell(b, "furnace")).toContain("护识反照");
  expect(
    prediction(
      { ...b, cadence: "strike.guard.pearlReflect.strike.sealAnchor" },
      "furnace",
    ),
  ).toBeUndefined();
  expect(
    prediction({ ...b, cadence: "strike.guard.discern.strike.guard" }, "sea"),
  ).toBeUndefined();
  expect(prediction({ ...b, flow: undefined }, "furnace")).toBeUndefined();
});

import { accord } from "../src/combat";
for (const main of ["blade", "spring", "breath"] as const)
  for (const tool of Object.keys(arts) as (keyof typeof arts)[]) {
    it(main + " × " + tool + " 战果绑定出战组合，留一手仍可接本门招", () => {
      const c: ArtContext = {
        main,
        mainActive: true,
        practiced: [tool],
        tools: [tool],
        cadence: "",
        flow: "open",
        opponent: "beast",
        previous: "",
        tell: "strike",
        herbs: 1,
      };
      const id = arts[tool];
      expect(combatArtError(c, id)).toBe("");
      expect(accord(c, id)).toEqual(accordRecipe(main, tool));
      for (const inactive of [
        { tools: [] },
        { practiced: [] },
        { mainActive: false },
        { flow: undefined },
      ]) {
        expect(accord({ ...c, ...inactive }, id)).toBeUndefined();
      }
      const follow =
        main === "blade"
          ? "swordRush"
          : main === "spring"
            ? "springBind"
            : "qiWave";
      const chain = { ...c, previous: "discern", cadence: id + ".discern" };
      expect(combatArtError(chain, follow)).toBe("");
      if (main === "spring")
        expect(combatArtError({ ...chain, herbs: 0 }, follow)).toContain(
          "需要灵草",
        );
      if (main === "breath")
        expect(
          combatArtError({ ...chain, cadence: id + ".guard.discern" }, follow),
        ).toContain("守势");
    });
  }

it("对手认实际招名，随场地露出破绽，潮序、异象与未露头的战斗沿用原有解法", () => {
  const b = {
    flanks: true,
    depth: 2,
    flow: "open",
    turn: 4,
    cadence: "guard.strike.sealAnchor.guard",
    hp: 72,
    enemy: 110,
    maxEnemy: 240,
  } as const;
  expect(flank(b, "sea")?.gap).toBe("guard");
  const tell = seaBattleTell({ ...b, effect: "guard" });
  expect(tell).toContain("借潮撞鳃");
  expect(tell).not.toMatch(/第二重暗潮|连守会遭叠潮|逆鳞张开/);
  expect(flank(b, "vault")?.gap).toBe("discern");
  expect(flank(b, "rift")).toBeUndefined();
  expect(flank({ ...b, enemy: 20 }, "sea")).toBeUndefined();
  expect(
    flank({ ...b, cadence: "guard.strike.discern.guard" }, "sea"),
  ).toBeUndefined();
  expect(
    flank({ ...b, cadence: "sealAnchor.strike.discern.guard" }, "sea"),
  ).toBeUndefined();
  expect(flank({ ...b, flanks: undefined }, "vault")).toBeUndefined();
});
