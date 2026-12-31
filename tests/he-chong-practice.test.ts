import { beforeAll, expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { heChongArt, practiceNews } from "../src/secret-pact/practice";
import { cloudAid, cloudRescue } from "../src/secret-pact/cloud-rescue";
import { flowCue } from "../src/secret-pact/revision";
import { pactView } from "../src/secret-pact/view";
import { secretPactCheckpoint } from "../tools/secret-pact-checkpoint";
import { journeyPlayer } from "../tools/foundation-journey-checkpoint";
import { actionReceipt } from "../src/action-feedback";
import { carryLetter, retreatLetter } from "../src/presentation/retreat/timeline";
import { messageThreads } from "../src/correspondence/view";
import { cloudGate } from "./realm-fixtures";

let division: State;
beforeAll(() => {
  division = secretPactCheckpoint();
});
const practice = (s: State) =>
  s.correspondence.letters.filter((l) => l.id.startsWith("he-chong:practice:"));
const returned = (s: State) =>
  s.correspondence.letters.find((l) => l.id === "pact:completed")!.received;

function home(yielded = true) {
  const p = journeyPlayer(structuredClone(division));
  if (!yielded) p.send({ type: "secretPact", action: "insist" });
  for (const action of [
    yielded ? "yield" : "leave",
    "guardFlow",
    "readFlow",
    "breakFlow",
  ] as const)
    p.send({ type: "secretPact", action });
  p.act({ kind: "travel", destination: "inn" });
  if (!yielded) p.send({ type: "secretPact", action: "notice" });
  return p;
}

it.each([
  ["wind", 12, "回风扣", "纸灯", "guardFlow", "直撞胸口"],
  ["cord", 18, "悬鞘式", "麻绳", "breakFlow", "鞘口"],
] as const)(
  "%s 从出府开始计时，不寻贺崇也有驿主来信；亲自赴驿，循现场痕迹拆新招",
  (art, months, name, trace, move, miss) => {
    const friendly = art === "wind";
    const p = home(friendly);
    const due = returned(p.state) + months;
    const first = p.state;
    expect(first.month - first.secretPact.promisedMonth!).toBeGreaterThan(
      months,
    );
    expect(heChongArt(first)).toBeUndefined();
    for (let i = 0; i < months && p.state.month < due - 1; i++)
      p.send({ type: "advance", activity: "work", months: 1 });
    expect(p.state.month).toBe(due - 1);
    expect(practice(p.state)).toHaveLength(0);
    const action = {
      type: "advance",
      activity: "work",
      months: 1,
      id: "practice-month",
    } as const;
    const learned = dispatch(p.state, action);
    expect(dispatch(p.state, action)).toEqual(learned);
    expect(heChongArt(learned)).toBe(art);
    const news = practice(learned);
    expect(news).toHaveLength(1);
    expect(news[0]).toMatchObject({
      received: due,
      read: false,
      title: "贺崇的" + name,
    });
    expect(
      messageThreads(learned.correspondence.letters).find(
        (g) => g.latest === news[0],
      )?.letters,
    ).toHaveLength(1);
    const t = journeyPlayer(migrateSave(structuredClone(learned)));
    t.send({
      type: "wayfaring",
      action: { kind: "visit", site: "brokenStele", mode: "land" },
    });
    const start = t.state;
    expect(pactView(start).next).toContain(trace);
    t.send({ type: "secretPact", action: friendly ? "spar" : "confront" });
    t.send({ type: "secretPact", action: "guardFlow" });
    expect(flowCue(t.state)).toMatchObject({ expected: move });
    expect(pactView(t.state).next).toContain(name);
    t.send({ type: "secretPact", action: "readFlow" });
    expect(t.state.secretPact.hazard).toMatchObject({ progress: 1, hp: 55 });
    expect(t.state.secretPact.last).toContain(miss);
    const resume = journeyPlayer(migrateSave(structuredClone(t.state)));
    resume.send({ type: "secretPact", action: move });
    resume.send({
      type: "secretPact",
      action: friendly ? "readFlow" : "breakFlow",
    });
    const end = resume.state;
    expect(end.secretPact.hazard).toBeNull();
    expect(end.secretPact.settled).toBe(!friendly);
    expect(!!end.secretPact.sparred).toBe(friendly);
    expect(end.month).toBe(start.month + (friendly ? 0 : 1));
    expect(end.seed).toBe(start.seed);
    expect(end.stones).toBe(start.stones);
    expect(practice(end)).toEqual(news);
    expect(validState(end)).toBe(true);
  },
);

it("长闭关先跨过练成日期，来信记当月；断潮崖旧伤复裂不改写旧信和已成招式", () => {
  const p = home();
  const before = p.state;
  const due = returned(p.state) + 12;
  const batch = p.send({ type: "advance", activity: "cultivate", months: 24 });
  expect(batch.month).toBeGreaterThan(due);
  expect(practice(batch)[0]?.received).toBe(due);
  const letter = practice(batch)[0]!;
  const timeline = actionReceipt(before, batch, { type:"advance", activity:"cultivate", months:24 })?.retreat;
  expect(timeline?.letter).toMatchObject({id:letter.id,received:due});
  expect(timeline?.letter).not.toHaveProperty("body");
  expect(letter.read).toBe(false);
  expect(retreatLetter([letter], due - 1)).toBeUndefined();
  expect(retreatLetter([{...letter,read:true}],due)).toBeUndefined();
  expect(carryLetter(timeline?.letter,undefined,batch.month)).toEqual(timeline?.letter);
  const urgent = {...letter,id:"invite",expires:batch.month+1,received:due-1};
  expect(retreatLetter([urgent,letter],batch.month)?.id).toBe("invite");
  expect(retreatLetter([urgent,letter],batch.month+1)?.id).toBe(letter.id);
  expect(heChongArt(batch)).toBe("wind");
  const hurt = structuredClone(batch);
  hurt.foundationJourney.cliff = { turns: ["scroll", "rope"] };
  expect(heChongArt(hurt)).toBe("wind");
  expect(practiceNews({ ...hurt, month: hurt.month + 1 }, hurt)).toEqual([]);
});

it("练成前护腕可走回风扣，旧伤复裂要改练悬鞘；代人赴驿者不会使他的招式", () => {
  const a = home(false).state;
  const b = home().state;
  const safe = structuredClone(a);
  safe.foundationJourney.cliff = { turns: ["he", "rope"] };
  const hurt = structuredClone(b);
  hurt.foundationJourney.cliff = { turns: ["scroll", "rope"] };
  expect(
    practiceNews({ ...safe, month: returned(safe) + 12 }, safe)[0]?.title,
  ).toContain("回风扣");
  expect(practiceNews({ ...hurt, month: returned(hurt) + 12 }, hurt)).toEqual(
    [],
  );
  expect(
    practiceNews({ ...hurt, month: returned(hurt) + 18 }, hurt)[0]?.title,
  ).toContain("悬鞘式");
  const t = home(false);
  t.send({ type: "advance", activity: "cultivate", months: 24 });
  t.send({
    type: "wayfaring",
    action: { kind: "visit", site: "brokenStele", mode: "land" },
  });
  t.send({ type: "secretPact", action: "confront" });
  t.send({ type: "secretPact", action: "guardFlow" });
  expect(heChongArt(t.state)).toBe("cord");
  const proxy = structuredClone(t.state);
  Object.assign(proxy.secretPact, { manual: true, outcome: "won" });
  proxy.foundationJourney.won.push("pactRival");
  expect(validState(proxy)).toBe(true);
  expect(flowCue(proxy)).toMatchObject({ expected: "readFlow" });
  expect(pactView(proxy).next).not.toContain("悬鞘");
});

it("金丹修士在真实过月后才收到练剑近讯，回风扣改为他截横风；无凭据、北台及元婴不补记", () => {
  const start = cloudGate();
  const previous = home().state;
  start.secretPact = { ...previous.secretPact, site: "away" };
  start.correspondence = structuredClone(previous.correspondence);
  const gate = dispatch(start, {
    type: "goldenStory",
    action: { kind: "direction", choice: "independent" },
    id: "ask",
  });
  expect(heChongArt(gate)).toBeUndefined();
  expect(cloudAid(gate, "wind")?.steps).toBe(true);
  const later = dispatch(gate, {
    type: "advance",
    activity: "work",
    months: 1,
    id: "month",
  });
  expect(practice(later)[0]?.received).toBe(gate.month + 1);
  expect(cloudRescue(later)?.sign).toContain("回风扣");
  expect(cloudAid(later, "case")?.steps).toBe(true);
  expect(cloudAid(later, "wind")?.steps).toBe(false);
  const next = { ...gate, month: gate.month + 1 };
  expect(practiceNews({ ...next, realm: 3 }, gate)).toEqual([]);
  expect(practiceNews({ ...next, status: "dead" }, gate)).toEqual([]);
  expect(
    practiceNews({ ...next, conclave: { ...gate.conclave, depth: 1 } }, gate),
  ).toEqual([]);
  expect(
    practiceNews({ ...next, correspondence: { letters: [] } }, gate),
  ).toEqual([]);
  expect(heChongArt({ ...next, realm: 3 })).toBeUndefined();
});

it("半年后能撞见练招失手；断潮崖后再拆第三招，他不再硬拧伤腕", () => {
  const p = home();
  p.send({ type: "advance", activity: "work", months: 3 });
  p.send({
    type: "wayfaring",
    action: { kind: "visit", site: "brokenStele", mode: "land" },
  });
  expect(practice(p.state)).toHaveLength(0);
  expect(pactView(p.state).next).toContain("一盏灯又破了");
  p.send({ type: "secretPact", action: "spar" });
  p.send({ type: "secretPact", action: "guardFlow" });
  expect(flowCue(p.state)).toMatchObject({ expected: "readFlow" });
  const third = p.send({ type: "secretPact", action: "readFlow" });
  const injured = structuredClone(third);
  injured.foundationJourney.cliff = { turns: ["rope", "scroll"] };
  expect(pactView(injured).next).toContain("左肩");
  expect(pactView(third).next).toContain("如今他右腕在转");
});
