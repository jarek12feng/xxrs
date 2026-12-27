import { readFoundationRows } from "../tools/foundation-route-update";
import { readFileSync } from "node:fs";
import { actionReceipt } from "../src/action-feedback";
import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState } from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { crossStep } from "../src/combat/cross-step";
import { hiddenSite } from "../src/progression/hidden-sites";
import { siteTrial } from "../src/progression/site-trial";
import { currentPractice } from "../src/progression/field-practice";
import { skyTrial } from "../src/nascent-journey/sky-trial";
import { isSkySite } from "../src/nascent-journey/sky-road";
import { qiPreview } from "../src/qi-journey/rules";

it("同样是错过正解，三门收式各有取舍，教学和正确应招不被截", () => {
  const args = [false, 20, 10, 30, 60] as const;
  expect(crossStep("gd", "strike", "blade", "beast", ...args)).toMatchObject({
    damage: 30,
    incoming: 16,
  });
  expect(crossStep("sd", "guard", "spring", "beast", ...args)).toMatchObject({
    incoming: 0,
    healing: 12,
  });
  expect(crossStep("sg", "discern", "breath", "beast", ...args)).toMatchObject({
    damage: 28,
    incoming: 2,
  });
  expect(crossStep("sg", "strike", "blade", "human", ...args)?.trap).toBe(true);
  expect(crossStep("sg", "strike", "blade", "mentor", ...args)).toBeUndefined();
  expect(
    crossStep("sg", "strike", "blade", "human", true, 20, 10, 30, 60),
  ).toBeUndefined();
  expect(crossStep("g", "strike", "blade", "human", ...args, true)?.trap).toBe(
    true,
  );
  expect(
    crossStep("g", "strike", "blade", "human", ...args, false),
  ).toBeUndefined();
});

it("前四处秘境分别接露、补脉、合息和复炉，拒绝残缺或非法操作", () => {
  const s = createGame("沈行舟", "sword", 127, "perceptive", "male");
  for (const [key, steps] of [
    ["dew", [2, 0, 1]],
    ["vein", [0, 2, 0, 1]],
    ["chamber", [1, 2, 0, 1]],
    ["furnace", [2, 0, 1]],
  ] as const) {
    expect(siteTrial(s, key, [...steps])?.solved).toBe(true);
    expect(siteTrial(s, key, steps.slice(0, -1))?.solved).toBe(false);
    expect(siteTrial(s, key, Array(2))).toBeUndefined();
  }
  expect(siteTrial(s, "vein", [0, 0])).toBeUndefined();
  expect(siteTrial(s, "furnace", [0, 0])).toBeUndefined();
});

for (const [m, name, path, seed, talent, technique] of [
  ["blade", "沈行舟", "sword", 127, "perceptive", "破围剑"],
  ["spring", "林知远", "wood", 277, "sturdy", "还生根"],
  ["breath", "江望舒", "wood", 541, "insightful", "移星诀"],
] as const)
  it(
    m + " 新档实录含专属收式、金丹四境、六处界外与争渡，旧档不虚领雷纹",
    () => {
      let s = createGame(name, path, seed, talent, "male");
      const actions = readFileSync(
        "docs/verification/three-roads-1224/" + m + "/play.jsonl",
        "utf8",
      )
        .trim()
        .split("\n");
      const sites: string[] = [];
      let combo = false,
        sky = 0;
      for (const { id, intent: c } of readFoundationRows(
        actions.map((line) => JSON.parse(line)),
      )) {
        if (
          c.type === "qiJourney" &&
          s.qiJourney.duel &&
          (c.action === "guard" ||
            c.action === "strike" ||
            c.action === "discern")
        ) {
          const p = qiPreview(s, c.action);
          if (p?.opportunity === technique) {
            combo = true;
            if (m === "spring")
              expect([p.herbs, p.healing, p.incoming]).toEqual([1, 14, 0]);
          }
        }
        const next = dispatch(s, { ...c, id });
        if (next === s) throw Error(JSON.stringify({ id, c }));
        if (c.type === "seekSite" && c.trial) {
          sites.push(c.site);
          expect(hiddenSite(s)?.key).toBe(c.site);
          expect(actionReceipt(s, next, c)?.title).toContain(
            c.site === "eye" ? "雷纹" : hiddenSite(s)!.gift,
          );
          expect(dispatch(s, { ...c, id, trial: [] })).toBe(s);
          expect(dispatch(s, { ...c, id, trial: [3] })).toBe(s);
          expect(dispatch(s, { ...c, id, points: [] })).toBe(s);
          expect(dispatch(next, { ...c, id: "again" })).toBe(next);
          expect(validState(next)).toBe(true);
          if (c.site === "eye") {
            expect(next.discoveries?.eye).toBe("attuned");
            expect(
              dispatch(s, { ...c, id, route: "drink" }).discoveries?.eye,
            ).toBe("drink");
            expect(migrateSave({ ...beforeCrossing(s), version: 145 })).toEqual(beforeCrossing(s));
            expect(() => migrateSave({ ...beforeCrossing(next), version: 145 })).toThrow();
            expect(
              validState({
                ...next,
                discoveries: { ...next.discoveries, tide: "attuned" },
              }),
            ).toBe(false);
          }
        }
        if (
          c.type === "fieldPractice" &&
          s.realm === 2 &&
          c.choice === "seek"
        ) {
          expect(currentPractice(s)?.cost).toBe(96);
          expect(next.month - s.month).toBe(96);
          expect(
            currentPractice({
              ...s,
              discoveries: { ...s.discoveries, eye: "keep" },
            })?.cost,
          ).toBe(648);
        }
        if (c.type === "nascentJourney" && isSkySite(c.action.kind)) {
          sky++;
          const a = c.action;
          expect(a.trial).toBe(true);
          expect(skyTrial(s, c.action.kind, a.trace!)?.solved).toBe(true);
          for (const trace of [[], Array(4), [4], a.trace!.slice(0, -1)]) {
            expect(dispatch(s, { ...c, id, action: { ...a, trace } })).toBe(s);
          }
          if (c.action.kind === "lastStep") {
            const loss = dispatch(s, {
              ...c,
              id,
              action: { ...a, contest: (a.contest! + 1) % 3 },
            });
            expect(loss.month).toBe(next.month);
            expect(loss.nascentJourney.skyFinds).toEqual(
              s.nascentJourney.skyFinds,
            );
            expect(validState(loss)).toBe(true);
          }
        }
        s = next;
      }
      expect(combo).toBe(true);
      expect(sites).toEqual(["tide", "eye", "shadow", "husk"]);
      expect(sky).toBe(6);
      expect(s.nascentJourney.ending?.outcome).toBe("ascend");
      expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    },
    25000,
  );
