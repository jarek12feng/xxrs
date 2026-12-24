import { expect, it } from "vitest";
import { dispatch, migrateSave, type State } from "../src/core";
import { estateQuote } from "../src/estate-life/rules";
import { actionReceipt } from "../src/action-feedback";
import { apprenticeOrder } from "../src/estate-life/apprentice-order";
import { siteSeasons } from "../src/world-revisits/seasons";
import { estateRevisitCheckpoint } from "../tools/world-revisits-checkpoint";

const base = estateRevisitCheckpoint();
function at(months: number, choice: State["adventure"]["rescueChoice"]) {
  const s = structuredClone(base);
  const month = s.proofChronicle!.entries.find(e => e.fact === "foundation")!.month + months;
  s.age += month - s.month;
  s.month = month;
  s.adventure.rescueChoice = choice;
  return s;
}

it("少年携祠苗或四株签，满二十年带徒方可接单，旧档不补造祠门或筑基经历", () => {
  for (const [choice, trace] of [["roots", "银线"], ["supplies", "四株"]] as const) {
    const s = at(239, choice);
    expect(siteSeasons(s, "estate")?.text).toContain(trace);
    expect(apprenticeOrder(s)).toBeNull();
    expect(estateQuote(s, "cuttings").error).toBeTruthy();
    expect(estateQuote(s, "packets").error).toBeTruthy();
    expect(apprenticeOrder(at(240, choice))).toBeTruthy();
  }
  expect(apprenticeOrder(at(1200, "legacy"))).toBeNull();
  const s = at(1200, "roots");
  s.proofChronicle!.entries = s.proofChronicle!.entries.filter(e => e.fact !== "foundation");
  expect(apprenticeOrder(s)).toBeNull();
  const fresh = at(720, "roots");
  fresh.foundationJourney.growth.routes.estate.processed = false;
  expect(apprenticeOrder(fresh)).toBeNull();
});

it.each([
  ["roots", 719, "cuttings", 1, 4],
  ["roots", 720, "cuttings", 0, 4],
  ["supplies", 719, "packets", 2, 3],
  ["supplies", 720, "packets", 2, 2],
] as const)("祠门 %s，筑基后第 %i 月按接单时的传承结算，读档仍可封存交差", (choice, months, action, herbs, wet) => {
  const s = at(months, choice);
  s.herbs = herbs;
  expect(apprenticeOrder(s)?.action).toBe(action);
  expect(estateQuote(s, action === "cuttings" ? "packets" : "cuttings").error).toBeTruthy();
  expect(estateQuote(s, action)).toMatchObject({ months: 1, error: "" });
  const take = { id: "apprentice", type: "estateLife", action } as const;
  const next = dispatch(s, take);
  expect(actionReceipt(s, next, take)?.sceneLocal).toBe(true);
  expect(next).toEqual(dispatch(s, take));
  expect(next.herbs).toBe(0);
  expect(next.month).toBe(s.month + 1);
  expect(next.estateLife.work).toEqual({ kind: "medicine", progress: wet, strain: 0 });
  expect(dispatch(next, take)).toBe(next);
  expect(estateQuote(next, "medicine").error).toBeTruthy();
  let n = migrateSave(JSON.parse(JSON.stringify(next)));
  for (let i = 0; i < Math.ceil(wet / 2); i++) {
    n = dispatch(n, { type: "estateLife", action: "dry", id: "dry" + i });
    n = dispatch(n, { type: "estateLife", action: "cool", id: "cool" + i });
  }
  const finish = { type: "estateLife", action: "herbs", id: "finish" } as const;
  const ready = n;
  n = dispatch(n, finish);
  expect(actionReceipt(ready, n, finish)?.sceneLocal).toBe(true);
  expect(n.herbs).toBe(0);
  expect(n.materials!.foundation).toBe((s.materials?.foundation ?? 0) + 20);
  expect(n.estateLife.completed.medicine).toBe(1);
  expect(estateQuote(n, action).error).toContain("下一批");
  expect(estateQuote(n, "medicine").error).toContain("下一批");
});

it("传承仍需在场、有辨药手法且备齐辅草，未决事件不能接单", () => {
  const s = at(240, "roots");
  s.herbs = 0;
  expect(estateQuote(s, "cuttings").error).toContain("灵草");
  s.herbs = 2;
  s.foundationJourney.location = "inn";
  expect(estateQuote(s, "cuttings").error).toContain("药庄");
  s.foundationJourney.location = "estate";
  s.journey.known = [];
  expect(estateQuote(s, "cuttings").error).toContain("长春诀");
  s.journey.known = ["spring"];
  s.pending = { kind: "meeting" } as State["pending"];
  expect(estateQuote(s, "cuttings").error).toContain("事件");
});
