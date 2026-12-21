import { expect, it } from "vitest";
import { createGame, dispatch, migrateSave, validState, type Intent, type State } from "../src/core";
import { foundationStep } from "../tools/foundation-playthrough";
import { chronicleView, proofAtRitual } from "../src/proof-chronicle/rules";
import { homeMemory, homeVisit, homeYears } from "../src/proof-chronicle/home-years";
import { originEncounter } from "../src/foundation-journey/origin-encounter";
import { roadKeeper } from "../src/origin-road/keepers";
import { roadClue } from "../src/origin-road/rules";
import { deliverChronicleEchoes } from "../src/proof-chronicle/settlement";

it.each([
  [20, "阿禾", "渡口等你", "你爹"],
  [40, "阿禾", "我闺女", "牵着女儿"],
  [60, "阿禾", "你爹走后", "白发"],
  [90, "阿禾的外孙", "临终", "递还"],
  [150, "药乡管谱人", "族谱", "几代人"],
] as const)("%i 岁的船票、故人和药乡", (age, sender, ticket, arrival) => {
  const story = homeYears({ age: age * 12, month: (age - 14) * 12 });
  expect(story.sender).toBe(sender);
  expect(story.ticket).toContain(ticket);
  expect(story.arrival).toContain(arrival);
});

let serial = 0;
function send(s: State, c: Intent) {
  const n = dispatch(s, { ...c, id: "home-year-" + ++serial });
  if (n === s || !validState(n)) throw Error(JSON.stringify(c));
  return n;
}
function setup(age: number) {
  let s = createGame("应归", "wood", 42, "insightful", "male");
  for (let i = 0; i < 480; i++) {
    const c = foundationStep(s);
    if (c.type === "proofChronicle") break;
    s = send(s, c);
  }
  while (s.age < age)
    s = send(s, { type: "advance", activity: "work", months: Math.min(12, age - s.age) });
  for (const action of ["start", "press", "press", "press"] as const)
    s = send(s, { type: "ascension", action });
  expect(s.age).toBe(age);
  expect(proofAtRitual(s)).toBe("home");
  return s;
}

it("从十四岁启程到六十六岁十一月，留山与返乡各有回音", () => {
  const s = setup(66 * 12 + 11);
  expect(s.month).toBe(635);
  const away = send(s, { type: "proofChronicle", action: { kind: "home", choice: "returnHome" } });
  expect(homeVisit(away).arrival).toContain("歪歪的禾字");
  const home = send(migrateSave(away), { type: "proofChronicle", action: { kind: "waitHome" } });
  expect(home.age - s.age).toBe(3);
  expect(home.seed).toBe(s.seed);
  expect(home.pills).toBe(s.pills);
  expect(chronicleView(home)[0].detail).toContain("父亲刻过身高");
  const stayed = send(s, { type: "proofChronicle", action: { kind: "home", choice: "leaveHome" } });
  expect(chronicleView(stayed)[0].detail).toContain("换成石台");
  expect(stayed.month).toBe(s.month);
  const later = { ...stayed, month: stayed.month + 12, age: stayed.age + 12 };
  deliverChronicleEchoes(later);
  expect(later.correspondence.letters.some(l => l.id === "proof:ah-he")).toBe(false);
});

it.each([[81 * 12 + 11, "阿禾"], [90 * 12, "阿禾的外孙"]] as const)(
  "信件和心象按应约年月回看，跨交接月、跨百年不改落款 %i",
  (age, sender) => {
    const s = setup(age);
    const away = send(s, { type: "proofChronicle", action: { kind: "home", choice: "returnHome" } });
    const returned = send(away, { type: "proofChronicle", action: { kind: "waitHome" } });
    const later = { ...returned, age: returned.age + 1200, month: returned.month + 1200 };
    deliverChronicleEchoes(later);
    deliverChronicleEchoes(later);
    const reply = later.correspondence.letters.filter(l => l.id === "proof:ah-he");
    expect(reply).toHaveLength(1);
    expect(reply[0].sender).toBe(sender);
    expect(homeMemory(later, chronicleView(returned)[0])?.sender).toBe(sender);
    expect(chronicleView(later)[0]).toEqual(chronicleView(returned)[0]);
    expect(homeYears(later).now).toContain("族谱");
    expect(homeYears(later).sender).not.toBe(sender);
  },
);

it.each(["wood", "sword"] as const)("晚赴路引和隔代赴约的 %s 见到不同的掌事人", (path) => {
  const s = createGame("药乡", path);
  const name = path === "wood" ? "阿禾" : "石九";
  const at = (age: number) => ({ age: age * 12, month: (age - 14) * 12 });
  Object.assign(s, at(66));
  expect(roadClue(s).line).toContain(name + "的徒弟");
  s.qiJourney.originRoad = { at: s.month - 1, decided: s.month, outcome: path === "wood" ? "root" : "chase" };
  s.realm = 1;
  s.foundationJourney.location = path === "wood" ? "estate" : "frontier";
  s.foundationJourney.ferry = 4;
  Object.assign(s, at(83));
  expect(originEncounter(s)?.speaker).toBe(name + "的徒弟");
  Object.assign(s, at(150));
  expect(roadKeeper(s).rescued).toBe(name + "的徒弟");
  expect(originEncounter(s)?.speaker).toBe(path === "wood" ? "月牙篓传人" : "断峡掌哨人");
  expect(originEncounter(s)?.offers).toHaveLength(2);
});
