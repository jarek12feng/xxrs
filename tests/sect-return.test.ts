import { expect, it } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type State,
  type Intent,
} from "../src/core";
import { standing } from "../src/recognition/standing";
import { readSpring } from "./read-thunder-routes";
import { readiness, tacticalPreview } from "../src/combat/game";
import { foe, warRound } from "../src/nascent-journey/war/bout";
import { startBattle, startRealmBattle, type Move } from "../src/combat";
import { vaultPrize, vaultTurn } from "../src/sect-return/reward";
import { pursue, pursuitLead } from "../src/sect-return/pursuit";
import { wenStory } from "../src/sect-return/mentor";
import { wenTitle } from "../src/recognition/mentors";
import { holds, type HallKey } from "../src/sect-return/records";
import { roadMemories } from "../src/nascent-journey/road-memories";
import { earnedName } from "../src/techniques/earned";

const moves: Move[] = [
  "discern",
  "guard",
  "strike",
  "discern",
  "guard",
  "strike",
];
function hall(s: State, choice: HallKey, path?: Move[]) {
  return dispatch(s, {
    type: "proofChronicle",
    action: { kind: "hall", choice, moves: path },
    id: "sect-" + choice,
  });
}
function cache(s: State, box: "book" | "artifact") {
  return dispatch(s, {
    type: "proofChronicle",
    action: { kind: "cache", box },
    id: "cache-" + box,
  });
}
function progress(s: State, from: number, to: number) {
  return (readSpring as Intent[]).slice(from, to).reduce((g, a, i) => {
    const n = dispatch(g, { ...a, id: "r" + (from + i) });
    if (n === g) throw Error("blocked at " + (from + i));
    return n;
  }, s);
}
function cross(s: State, kind: "home" | "sail") {
  return dispatch(s, {
    type: "outerSea",
    action: { kind },
    id: kind + s.month,
  });
}
const gold = progress(
  createGame("林知远", "wood", 277, "sturdy", "male"),
  0,
  341,
);
const ward = hall(gold, "goldWard");
const saved = hall(ward, "saveWen");
const seat = hall(saved, "takeSeat");
const ferry = progress(seat, 341, 360);
const ink = dispatch(ferry, {
  type: "proofChronicle",
  action: { kind: "blood", choice: "bloodInk", moves },
  id: "save-ledger",
});
const mid = cross(progress(ink, 360, 501), "home");
const early = cross(progress(ink, 360, 625), "home");
const soul = hall(early, "soulWard");
const tea = hall(soul, "wenReunion");
const old = cross(progress(cross(tea, "sail"), 625, 676), "home");
const incense = hall(old, "wenIncense");
const guard = hall(incense, "sendGuard");
const judge = hall(guard, "judgeInk", moves);
it("金丹从师门到领职，山门与传讯分开，记名弟子仍称师父", () => {
  expect(standing(gold).address).toBe("师祖");
  expect(wenTitle(gold)).toBe("师父");
  expect(standing(seat).address).toBe("长老");
  expect(standing(hall(mid, "leadHall")).address).toBe("堂主");
  expect(validState(hall(mid, "leadHall"))).toBe(true);
  expect(standing(early).status).toContain("镇山真君");
  expect(standing(early).address).toBe("老祖");
  expect(hall(gold, "takeSeat")).toBe(gold);
  expect(hall(seat, "leadHall")).toBe(seat);
  expect(hall(ferry, "sendGuard")).toBe(ferry);
  expect(hall(early, "wenReunion")).toBe(early);
  expect(migrateSave({ ...gold, version: 132 })).toEqual(gold);
  expect(() => migrateSave({ ...ward, version: 132 })).toThrow();
});
it("药庐救人与追印互斥，早逝不可重逢，未逝不能拈香", () => {
  const loss = hall(ward, "loseWen");
  expect(wenStory(loss).gone).toBe(true);
  expect(hall(loss, "saveWen")).toBe(loss);
  expect(hall(saved, "loseWen")).toBe(saved);
  expect(hall(saved, "wenIncense")).toBe(saved);
  expect(validState(hall(loss, "wenIncense"))).toBe(true);
  expect(holds(tea, "wenReunion")).toBe(true);
  expect(hall(soul, "wenIncense")).toBe(soul);
  expect(wenStory(old).gone).toBe(true);
  expect(holds(incense, "wenIncense")).toBe(true);
  expect(saved.seed).toBe(gold.seed);
  expect(saved.month).toBe(gold.month);
  expect(validState(incense)).toBe(true);
  const bad = structuredClone(saved);
  bad.proofChronicle!.entries.push({
    fact: "wenIncense",
    month: bad.month,
    realm: 2,
  });
  expect(validState(bad)).toBe(false);
});
it("夺账、针线与两道互斥调令改变会主攻防，元婴中期起按真实出招定案", () => {
  expect(pursuitLead(guard)).toMatchObject({ hp: 424, power: 50 });
  expect(pursuitLead(hall(incense, "sendSword"))).toMatchObject({
    hp: 364,
    power: 55,
  });
  expect(hall(guard, "sendSword")).toBe(guard);
  expect(hall(soul, "cutInk", moves)).toBe(soul);
  expect(hall(guard, "judgeInk", ["guard"])).toBe(guard);
  expect(hall(guard, "judgeInk", [...moves, "strike"])).toBe(guard);
  expect(pursue(guard, moves)?.outcome).toBe("win");
  expect(holds(judge, "judgeInk")).toBe(true);
  expect(hall(judge, "cutInk", moves)).toBe(judge);
  expect(validState(hall(guard, "cutInk", moves))).toBe(true);
  expect(migrateSave(judge)).toEqual(judge);
  expect(cache(guard, "artifact")).toBe(guard);
});
it("后山两匣四种结果，每人只抽一次，装备上限不变，换招正确才有实战效果", () => {
  const battle = {
    ...startRealmBattle(judge, readiness(judge).hp, 400),
    turn: 1,
  };
  const go = (s: State, move: Move = "guard") =>
    tacticalPreview(s, {
      encounter: { attack: 90, hp: 400, pattern: ["guard"] },
      battle,
      move,
      effect: "strike",
      useHerbs: false,
    })!;
  const plain = go(judge);
  const names = new Set();
  for (const seed of [1, 13000])
    for (const box of ["book", "artifact"] as const) {
      const start = { ...judge, seed },
        s = cache(start, box);
      expect(cache(start, box)).toEqual(s);
      expect(s.seed).not.toBe(seed);
      expect(cache(s, box === "book" ? "artifact" : "book")).toBe(s);
      expect(migrateSave(s)).toEqual(s);
      expect(s.treasures.artifacts).toEqual(judge.treasures.artifacts);
      const p = vaultPrize(s)!;
      names.add(p.name);
      const boosted = go(s);
      expect(earnedName(boosted.note)).toBe(p.name);
      expect(boosted.damage - plain.damage).toBe(1000 * p.damage);
      expect(plain.incoming - boosted.incoming).toBe(1000 * p.block);
      expect(earnedName(go(s, "discern").note)).not.toBe(p.name);
      expect(vaultTurn(s, 1, "guard", "guard")).toBeUndefined();
      expect(vaultTurn(s, 2, "strike", "guard")).toBeUndefined();
      if (p.tool) {
        const unarmed = structuredClone(s);
        unarmed.treasures.artifacts = unarmed.treasures.artifacts.filter(
          (a) => a !== p.tool,
        );
        expect(vaultTurn(unarmed, 1, "strike", "guard")).toBeUndefined();
      }
      const forged = structuredClone(s);
      forged.proofChronicle!.entries.push({
        fact: p.tool ? "vaultFang" : "vaultSeal",
        month: s.month,
        realm: 3,
      });
      expect(validState(forged)).toBe(false);
    }
  expect(names.size).toBe(4);
});
it("同一存档至留界，重逢与身后事并存，会审不重复古渡已洗清的罪名", () => {
  const g = progress(cross(migrateSave(judge), "sail"), 676, readSpring.length);
  expect(validState(g)).toBe(true);
  expect(g.nascentJourney.ending.outcome).toBe("stay");
  const pages = roadMemories(g);
  expect(pages.find((p) => p.title === "又一双小手")?.text).toContain("蜜枣");
  expect(pages.find((p) => p.title === "三宗碑下")?.text).toContain("证人");
  expect(pages.some((p) => p.text.includes("罪榜"))).toBe(false);
});

it("三宗争地的固定单位首合调兵和次合秘藏分别结算，战报有出处", () => {
  const fight = (g: State, turn: number) => {
    const s = structuredClone(g);
    const battle = {
      ...startBattle(readiness(s, 1).hp, foe(s, "valley").hp),
      turn,
    };
    s.nascentJourney.war!.fight = { field: "valley", battle };
    const move = foe(s, "valley").pressure!.response;
    if (turn)
      s.nascentJourney.war!.fight.previous =
        move === "guard" ? "strike" : "guard";
    return warRound(s, move)!;
  };
  const plain = fight(incense, 0),
    defensive = fight(guard, 0),
    raid = fight(hall(incense, "sendSword"), 0);
  expect(raid.damage - plain.damage).toBe(7);
  expect(defensive.reaction).toContain("封脉");
  expect(defensive.incoming).toBeLessThanOrEqual(plain.incoming);
  const bonus = fight(cache({ ...judge, seed: 1 }, "artifact"), 1);
  expect(bonus.reaction).toContain("摧山");
  expect(bonus.damage - fight(judge, 1).damage).toBe(9);
});

it("温蘅遇害后重新受职由掌药人交付，不让故人重现", () => {
  const loss = hall(ward, "loseWen");
  const appointed = dispatch(loss, {
    type: "recognition",
    action: { kind: "appoint" },
    id: "late-assign",
  });
  expect(appointed.recognition.last).toContain("掌药人");
  expect(appointed.recognition.last).not.toContain("温蘅");
  expect(validState(appointed)).toBe(true);
});
