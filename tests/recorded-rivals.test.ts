import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { Intent } from "../src/core";
import { readFoundationLines, varyRecordedRows } from "../tools/foundation-route-update";

function route(main: string): { intent: Intent; id: string }[] {
  return readFileSync(`docs/verification/three-roads-1224/${main}/play.jsonl`, "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
}

it.each(["turning-point-p2/blade", "turning-point-p2/spring", "turning-point-p2/breath",
  "two-paths-1222/spring277", "two-paths-1222/breath541", "lifetime-1222/blade127", "route-p1-1221/blade"])(
  "%s 炼气旧录像保留指令数和日程，适配一次后可原样重放", (file) => {
    const steps: Intent[] = JSON.parse(readFileSync("docs/verification/" + file + ".json", "utf8")).slice(0, 145);
    const old = structuredClone(steps);
    const months = (xs: Intent[]) => xs.reduce((n,c) => n + (c.type === "advance" ? c.months :
      c.type === "qiJourney" && c.action === "commission:healing" ? 1 : 0), 0);
    const next = readFoundationLines(steps);
    expect(steps).toEqual(old);
    expect(next).not.toEqual(steps);
    expect(next).toHaveLength(steps.length);
    expect(months(next)).toBe(months(steps));
    expect(readFoundationLines(next)).toEqual(next);
  },
);

it("炼气旧录像遇到玩家自选招式或只录到半途时不替换该段", () => {
  const steps: Intent[] = JSON.parse(readFileSync("docs/verification/turning-point-p2/spring.json", "utf8"));
  const segment = steps.slice(123, 140);
  expect(readFoundationLines(segment.slice(0,-1))).toEqual(segment.slice(0,-1));
  segment[2] = { type: "qiJourney", action: "strike", art: "offerBlood" };
  expect(readFoundationLines(segment)).toEqual(segment);
});

for (const [main, start, end, changes] of [
  ["blade", 272, 281, [[279, "strike"]]],
  ["spring", 415, 470, [[418, "strike", "offerBlood"], [468, "strike"]]],
  ["breath", 390, 414, [[395, "strike"], [412, "strike"]]],
] as const) {
  it(main + " 旧交锋只替换指定招式，保留指令编号、选择与逐合账目", () => {
    const rows = route(main).slice(start, end);
    const expected = structuredClone(rows);
    for (const [i, move, art] of changes) {
      const intent = expected[i - start]!.intent;
      if (intent.type !== "foundationJourney" && intent.type !== "conclave")
        throw Error("缺少交锋 " + i);
      intent.action = { kind: "move", move, ...(art && { art }) };
    }
    const revised = varyRecordedRows(rows);
    expect(revised).toEqual(expected);
    expect(rows).toEqual(route(main).slice(start, end));
    expect(varyRecordedRows(revised)).toEqual(revised);
  });
}

it("旧长春路线只在蜃母收招换势，守住深殿的战绩与后续雷劫读势", () => {
  const original: Intent[] = JSON.parse(readFileSync("docs/verification/turning-point-p2/spring.json","utf8"));
  const steps = readFoundationLines(original);
  expect(steps[458]).toMatchObject({action:{kind:"move",move:"strike",art:"offerBlood"}});
  expect(steps.slice(481,490)).toEqual(original.slice(481,490));
  expect(readFoundationLines(steps)).toEqual(steps);
});

it("另一种夺简选择、已有功法或未录完的交锋不套用旧招", () => {
  const pact = route("blade").slice(272, 281);
  const contest = route("spring").slice(415, 422);
  const vault = route("breath").slice(406, 413);
  pact[2]!.intent = { type: "foundationJourney", action: { kind: "pactChoice", choice: "saveYe" } };
  contest[2]!.intent = { type: "conclave", action: { kind: "move", move: "discern", art: "drawEdge" } };
  for (const fragment of [pact, contest, vault])
    expect(varyRecordedRows(fragment)).toEqual(fragment);
});
