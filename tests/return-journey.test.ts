import { varyRecordedRows } from "../tools/foundation-route-update";
import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type State,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { actionReceipt } from "../src/action-feedback";
import { coveredBeat } from "../src/combat";
import { teachingAvailable } from "../src/scene2d/combat/training";
import { tideStudy, studyExchange } from "../src/conclave/tide-study";
import { keys, discoveryTurn } from "../src/progression/hidden-site-content";
import { skySites } from "../src/nascent-journey/sky-road";
import { skyRescue } from "../src/nascent-journey/sky-weave";
import {
  returnPuzzle,
  returnQuote,
  returnSites,
  type ReturnCommand,
} from "../src/progression/revisit";
const start = () => createGame("沈行舟", "sword", 127, "perceptive", "male");
type Site = ReturnCommand["site"];
function solve(s: State, k: Site, p = 0) {
  const queue: number[][] = [[]];
  for (const seq of queue) {
    const q = returnPuzzle(s, k, seq, p);
    if (!q) continue;
    if (q.solved) return seq;
    if (seq.length < 8) queue.push(...[0, 1, 2].map((n) => [...seq, n]));
  }
  throw Error("无解 " + k);
}
it("炼气后期收起试招推演，敌人能识破重招与两招交替", () => {
  const s = start();
  expect(
    [0, 119, 120, 239, 240, 359].map((qi) => teachingAvailable({ ...s, qi })),
  ).toEqual([true, true, true, true, false, false]);
  expect(teachingAvailable({ ...s, realm: 1 })).toBe(false);
  expect(["", "s", "dg", "dgd", "sgdg", "sgd"].map(coveredBeat)).toEqual([
    undefined,
    "s",
    "d",
    "g",
    "d",
    undefined,
  ]);
});
it("十四处各三局有解且起局不同，试演不写入存档", () => {
  const s = start(),
    copy = structuredClone(s);
  for (const k of [...keys, ...skySites]) {
    const variants = new Set<string>();
    for (let p = 0; p < 3; p++) {
      const steps = solve(s, k, p);
      expect(steps.length).toBeGreaterThan(k === "tide" ? 1 : 0);
      variants.add(JSON.stringify(returnPuzzle(s, k, [], p)));
      expect(returnPuzzle(s, k, steps, p)?.solved).toBe(true);
    }
    expect(variants.size, k).toBe(3);
  }
  expect(s).toEqual(copy);
});
it("旧行程改走候会云游，重探留印先救裂界，分神仍能再救护婴", () => {
  const lines = varyRecordedRows(readFileSync(
    "docs/verification/three-roads-1224/blade/play.jsonl",
    "utf8",
  )
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line)));
  let ongoing = 0;
  let s = start(),
    visits = 0,
    studies = 0,
    triggers = 0;
  function revisit(site: Site) {
    expect(returnSites(s)).toContain(site);
    const steps = solve(s, site);
    const cmd = {
      type: "returnSite",
      id: "look" + site,
      site,
      steps,
      choice: "imprint",
    } as const;
    for (const broken of [[], [-1], [3], Array(9).fill(0)])
      expect(dispatch(s, { ...cmd, steps: broken })).toBe(s);
    const n = dispatch(s, cmd);
    expect(n.revisited?.[site]).toBe("imprint");
    expect(validState(n)).toBe(true);
    expect(dispatch(n, { ...cmd, id: "duplicate", choice: "refine" })).toBe(n);
    expect(n.month - s.month).toBe(3);
    visits++;
    s = n;
  }
  expect(validState({ ...s, revisited: { dew: "imprint" } })).toBe(false);
  for (const { intent, id } of lines) {
    if (intent.action?.kind === "wait" && s.realm === 2) {
      expect(migrateSave({ ...beforeCrossing(s), version: 146 })).toEqual(beforeCrossing(s));
      const meeting = tideStudy(s)!.open;
      revisit("tide");
      expect(discoveryTurn(s, 4, "guard", "strike")).toMatchObject({
        phase: "exchange",
        damage: 14,
      });
      expect(discoveryTurn(s, 5, "guard", "strike")).toBeUndefined();
      const another = {
        ...s,
        revisited: { ...s.revisited, eye: "imprint" as const },
      };
      expect(discoveryTurn(another, 5, "guard", "strike")).toMatchObject({
        phase: "exchange",
        damage: 14,
      });
      for (let index = 0; index < 3; index++) {
        const mark = tideStudy(s)!.chapter.answer;
        const cmd = {
          type: "tideStudy",
          form: "blade",
          take: "insight",
          index,
          mark,
          id: "learn" + index,
        } as const;
        expect(dispatch(s, { ...cmd, mark: (mark + 1) % 3 })).toBe(s);
        const n = dispatch(s, cmd);
        expect(dispatch(n, { ...cmd, id: "stale" })).toBe(n);
        expect(n.tideStudy?.lessons.length).toBe(++studies);
        expect(validState(n)).toBe(true);
        s = n;
      }
      expect(tideStudy(s)).toBeUndefined();
      expect(s.month).toBe(meeting);
      expect(
        validState({ ...s, tideStudy: { form: ["blade"], lessons: ["core"] } }),
      ).toBe(false);
      continue;
    }
    if (
      intent.type === "conclave" &&
      intent.action.move &&
      studyExchange(s, intent.action.move)
    )
      triggers++;
    const before: State = s;
    s = dispatch(s, { ...intent, id });
    if (
      intent.type === "qiJourney" &&
      s.qiJourney.duel?.turn &&
      before.qiJourney.duel
    ) {
      const r = actionReceipt(before, s, intent);
      if (r?.next.includes("交锋未结束")) ongoing++;
      expect(r?.next).not.toContain("此事已了");
    }
    if (intent.action?.kind === "skyWall") {
      revisit("skyWall");
      expect(returnSites(s)).toContain("starSea");
      expect(returnQuote(s, "starSea").available).toBe(false);
      expect(
        dispatch(s, {
          type: "returnSite",
          site: "starSea",
          steps: solve(s, "starSea"),
          choice: "imprint",
          id: "dup-gate",
        }),
      ).toBe(s);
      expect(
        validState({ ...s, revisited: { ...s.revisited, starSea: "imprint" } }),
      ).toBe(false);
    }
    if (intent.action?.kind === "startKnock") {
      const act = (x: State, kind: string) =>
        dispatch(x, {
          type: "nascentJourney",
          action: { kind },
          id: kind + x.seen.length,
        } as Parameters<typeof dispatch>[1]);
      const first = act(act(s, "splitBrace"), "invokeSky");
      expect(first.nascentJourney.ending.rounds[0]?.skyAid).toBe(true);
      expect(skyRescue(first, 1)).toBeTruthy();
      const next = act(act(first, "guardPress"), "invokeSky");
      expect(next.nascentJourney.ending.rounds[1]?.skyAid).toBe(true);
      expect(skyRescue(next, 2)).toBeUndefined();
      expect(migrateSave(JSON.parse(JSON.stringify(next)))).toEqual(next);
      expect(validState({ ...next, revisited: { tide: "imprint" } })).toBe(
        false,
      );
    }
  }
  expect(ongoing).toBeGreaterThan(0);
  expect([visits, studies]).toEqual([2, 3]);
  expect(triggers).toBeGreaterThan(0);
  expect(s.nascentJourney.ending.outcome).toBe("ascend");
}, 20000);
