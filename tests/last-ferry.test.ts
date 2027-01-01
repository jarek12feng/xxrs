import { toDecision } from "./walk-old-places";
import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { homewardEcho } from "../src/high-realms/last-ferry";
import { sceneFigure } from "../src/second-volume/attire";
import { vows, type Vow } from "../src/proof-chronicle/content";

let shore: State;
beforeAll(() => {
  run(
    "spring",
    31897,
    "late",
    (s, action) => {
      if (action === "renewVow") shore = s;
    },
    {
      oldHome: ["keepPear"],
      oldFerry: ["nameSword"],
      oldCourt: ["salute"],
      oldHall: ["nextYear"],
    },
  );
  expect(shore.high!.homeward).toMatchObject({
    cup: "nameSword",
    legacy: "nextYear",
  });
}, 30000);

function choose(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", step, action, id: "ferry-" + step });
}

function play(s: State, action: string) {
  const next = choose(s, action);
  expect(next, action).not.toBe(s);
  expect(validState(next), action).toBe(true);
  expect([next.month, next.seed]).toEqual([s.month, s.seed]);
  return toDecision(migrateSave(JSON.parse(JSON.stringify(next))));
}

it("剑上八愿各有自己的应答，旧档缺失的初愿和断缆动作不补写", () => {
  const s = structuredClone(shore);
  const oath = s.proofChronicle!.entries.find((e) =>
    Object.hasOwn(vows, e.fact),
  )!;
  const replies = new Set<string>();
  for (const key of Object.keys(vows) as Vow[]) {
    oath.fact = key;
    const p = highView(s);
    expect(p.frame.story).toContain(vows[key].words);
    replies.add(p.list.find((a) => a.id === "renewVow")!.text);
  }
  expect(replies.size).toBe(8);
  oath.fact = "keeping";
  s.high!.marks.push("drugStolen");
  expect(highView(s).frame.story).toContain("扣药");
  s.high!.marks.push("drugRestored");
  expect(highView(s).frame.story).toContain("赔药");
  const flags = s.qiJourney.volume!.flags;
  delete flags.rope;
  flags.boat = true;
  expect(highView(s).frame.story).toContain("船工的手腕");
  delete flags.boat;
  flags.rope = true;
  expect(highView(s).frame.story).toContain("青线铜扣");
  delete flags.rope;
  delete s.proofChronicle;
  expect(highView(s).frame.story).not.toMatch(/断缆|船工|铜扣|试剑坡/);
});

it.each([
  ["renewVow", "writeBack", "write", "taughtChild"],
  ["boardAgain", "leaveSpace", "write", "quietChild"],
  ["newRoad", "foldPaper", "wait", ""],
] as const)(
  "听松渡 %s · %s，问心和答少年各一次，亲手落印才归一",
  (answer, child, pose, mark) => {
    expect(choose(shore, "sign")).toBe(shore);
    expect(choose(shore, child)).toBe(shore);
    const boy = play(shore, answer);
    expect(choose(boy, "sign")).toBe(boy);
    expect(choose(boy, answer)).toBe(boy);
    const p = highView(boy);
    expect(p.frame.story).toContain("长生");
    expect(p.list.find((a) => a.id === "writeBack")?.hint).toContain("陆迟");
    expect(sceneFigure(boy, p.frame.actor)).toMatchObject({
      mirror: true,
      src: expect.stringContaining("apprentice-wait"),
    });
    const response = choose(boy, child);
    expect(validState(response)).toBe(true);
    expect(sceneFigure(response, highView(response).frame.actor)?.src).toContain("apprentice-" + pose);
    expect(choose(response, "sign")).toBe(response);
    const letter = toDecision(response);
    expect(choose(letter, child)).toBe(letter);
    expect(letter.high!.homeward).toMatchObject({ answer, child });
    expect(
      letter.high!.marks.filter(
        (m) => m === "taughtChild" || m === "quietChild",
      ),
    ).toEqual(mark ? [mark] : []);
    expect(letter.high!.power).toBe(2399);
    for (const s of [shore, boy, letter])
      expect(highView(s).frame).toMatchObject({
        background: "tingsong-ferry",
        music: s === shore ? "one-brush" : "herb-lamplight",
      });
    expect(highView(letter).frame.story).toContain("药舟");
    expect(sceneFigure(letter, highView(letter).frame.actor)?.src).toContain(
      "apprentice-wait",
    );
    const gate = play(letter, "sign");
    expect(gate.high!.power).toBe(2400);
    expect(gate.qiJourney.volume!.last).toMatch(/心境圆满.*石阶/);
    expect(gate.proofChronicle).toEqual(shore.proofChronicle);
    expect(homewardEcho(gate)).not.toBe("");
    if (answer !== "renewVow") expect(homewardEcho(gate)).not.toContain("风浪");
    if (child === "foldPaper") expect(homewardEcho(gate)).toContain("折痕");
    expect(choose(gate, "sign")).toBe(gate);
  },
);
