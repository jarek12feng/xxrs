import { recognitionView } from "../src/recognition/view";
import { loadoutComparison } from "../src/feedback/loadout-preview";
import { gearImpact } from "../src/feedback/gear-impact";
import { swordExchange } from "../src/nascent-journey/sword-exchange";
import { enterTrial, trialTurn } from "../src/ascendant-trial/duel";
import { expect, it } from "vitest";
import {
  createGame,
  dispatch,
  migrateSave,
  validState,
  type State,
  type Intent,
} from "../src/core";
import { beforeCrossing } from "./legacy-world";
import { standing } from "../src/recognition/standing";
import { readSpring } from "./read-thunder-routes";
import { readiness, tacticalPreview } from "../src/combat/game";
import { foe, warRound } from "../src/nascent-journey/war/bout";
import { startBattle, startRealmBattle, type Move } from "../src/combat";
import { vaultPrize, vaultTurn } from "../src/sect-return/reward";
import { pursue, pursuitLead } from "../src/sect-return/pursuit";
import { lastWinter, wenRescue, wenStory } from "../src/sect-return/mentor";
import { mountainLetters } from "../src/sect-return/homecoming";
import { acquaintances } from "../src/timeline/people";
import { lives } from "../src/timeline/cultivators";
import { actionSound } from "../src/action-sound";
import type { HallAction } from "../src/sect-return/rules";
import { bloodRecord } from "../src/outer-sea/false-letter";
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
  expect(migrateSave({ ...beforeCrossing(gold), version: 132 })).toEqual(beforeCrossing(gold));
  expect(() => migrateSave({ ...ward, version: 132 })).toThrow();
});
function issue(s: State, a: Omit<HallAction,"kind">) {
  return dispatch(s, { type:"proofChronicle", action:{ kind:"hall", ...a }, id:"ink-" + a.choice });
}
it("三门功法各靠所学与实装抢出一息，旧档不反推兼救", () => {
  for (const [main, tool, move] of [
    ["blade", "sword", "御剑分击"], ["breath", "vial", "归元分念"], ["spring", "vial", "长春真气"],
  ] as const) {
    const g = structuredClone(ward);
    g.journey.main = main;
    g.growth.training[main] = 1;
    g.journey.equipped = tool;
    g.journey.relics[tool] = 1;
    g.spirit.manual = "learned";
    expect(wenRescue(g).tactic).toContain(move);
    const both = hall(g, "wenSeal");
    expect(wenStory(both)).toMatchObject({seal:true, saved:{fact:"wenSeal"}, gone:false});
    expect(pursuitLead(both)).toMatchObject({hp:424, power:57});
    expect(both.month).toBe(g.month);
    expect(both.seed).toBe(g.seed);
    expect(hall(both, "loseWen")).toBe(both);
    expect(hall(both, "saveWen")).toBe(both);
    g.journey.equipped = null;
    g.treasures.artifacts = [];
    expect(hall(g, "wenSeal")).toBe(g);
  }
  expect(wenStory(migrateSave(saved)).seal).toBe(false);
});
it("护脉丹须明确选择才会消耗，旧事、伪造命令、迟归均不得扣丹或救人", () => {
  const g = structuredClone(ward);
  g.workshop.ward = 1;
  const action = { choice:"wenSeal", useWard:true } as const;
  const both = issue(g, action);
  expect(both.workshop.ward).toBe(0);
  expect(issue(g, action)).toEqual(both);
  expect(migrateSave(both)).toEqual(both);
  expect(actionSound(g, both, {type:"proofChronicle", action:{kind:"hall", ...action}})).toBe("ward-bell");
  expect(hall(both,"wenSeal")).toBe(both);
  expect(issue(g, {choice:"saveWen",useWard:true})).toBe(g);
  const late = {...g, month:lastWinter};
  expect(issue(late, action)).toBe(late);
  expect(hall(late,"loseWen")).toBe(late);
  expect(wenStory(late).trace).toContain("雪夜");
  g.workshop.ward = 0;
  expect(issue(g, action)).toBe(g);
  const forged = structuredClone(saved);
  forged.proofChronicle!.entries.push({fact:"wenSeal",month:saved.month,realm:2});
  expect(validState(forged)).toBe(false);
});
it("不亲审俞枭也能托案，失去功诀，拓印仍能削弱母印", () => {
  const hand = (g: State, path: Move[]) => dispatch(g, { type:"proofChronicle", id:"hand-over", action:{ kind:"blood",choice:"bloodHand",moves:path } });
  expect(hand(ferry, moves)).toBe(ferry);
  const receipt = hand(ferry, []);
  expect(bloodRecord(receipt)).toBe("bloodHand");
  expect(acquaintances(receipt).find(row=>row.name==="桑月")?.status).toBe("血帖旧案");
  expect(acquaintances(receipt).find(row=>row.name==="俞枭")).toBeUndefined();
  expect(migrateSave(receipt)).toEqual(receipt);
  expect(pursuitLead(receipt).hp).toBe(pursuitLead(ferry).hp - 8);
  expect(dispatch(receipt, { type:"proofChronicle", id:"repeat", action:{kind:"blood",choice:"bloodInk",moves} })).toBe(receipt);
  const forged = structuredClone(receipt);
  forged.proofChronicle!.entries.push({fact:"bloodEdge",month:ferry.month,realm:2});
  expect(validState(forged)).toBe(false);
});
it("会审可追买主或释学徒，两路秘藏、存档与证据各自相符", () => {
  const judgeWith = (s:State, verdict:HallAction["verdict"]) => issue(s, {choice:"judgeInk", moves, verdict});
  const chase = judgeWith(guard, "inkMaster");
  const spare = judgeWith(guard, "inkSpare");
  expect(acquaintances(chase).find(row=>row.name==="乔砚")?.trace).toContain("针经");
  expect(acquaintances(spare).find(row=>row.name==="乔砚")?.trace).toContain("药锄");
  for (const seed of [1,13000]) {
    expect(holds(cache({...chase, seed},"book"), "vaultFang")).toBe(true);
    expect(holds(cache({...spare, seed},"book"), "vaultVeil")).toBe(true);
    expect(holds(cache({...chase, seed},"artifact"), "vaultSeal")).toBe(true);
    expect(holds(cache({...spare, seed},"artifact"), "vaultPearl")).toBe(true);
  }
  expect(validState(cache(chase,"book"))).toBe(true);
  expect(migrateSave(cache(spare,"artifact"))).toEqual(cache(spare,"artifact"));
  expect(issue(guard,{choice:"cutInk",moves,verdict:"inkSpare"})).toBe(guard);
  const noProof = structuredClone(guard);
  noProof.proofChronicle!.entries = noProof.proofChronicle!.entries.filter(e=>e.fact!=="bloodInk");
  expect(judgeWith(noProof,"inkMaster")).toBe(noProof);
  const wrong = cache(chase, "book");
  wrong.proofChronicle!.entries.at(-1)!.fact = "vaultVeil";
  expect(validState(wrong)).toBe(false);
});
it("故人去向和寿数随各自年表，墓前折钉后不重判或领取秘藏", () => {
  expect(mountainLetters({...gold, month:lives.ji.end}).ji).toContain("寿终");
  expect(mountainLetters({...gold, story:{...gold.story,luchi:"distant"}}).lu).toContain("没有陆迟");
  const live = {...guard, month:lives.qiao.end - 1};
  expect(hall(live,"inkGrave")).toBe(live);
  const late = {...guard, month:Math.max(guard.month,lives.qiao.end)};
  const grave = hall(late,"inkGrave");
  expect(holds(grave, "inkGrave")).toBe(true);
  expect(hall(grave,"cutInk",moves)).toBe(grave);
  expect(cache(grave,"book")).toBe(grave);
  expect(hall(judge,"inkGrave")).toBe(judge);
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

it("温蘅遇害后由掌药人接掌，不让故人重现或要求高阶修士重领旧职", () => {
  const loss = hall(ward, "loseWen");
  const appointed = dispatch(loss, {
    type: "recognition",
    action: { kind: "appoint" },
    id: "late-assign",
  });
  expect(appointed).toBe(loss);
  expect(recognitionView(loss)).toMatchObject({speaker:"掌药人", successor:true, invitation:false});
  expect(recognitionView(loss).speech).not.toContain("温蘅");
  expect(validState(appointed)).toBe(true);
});

it.each([1, 13000])("秘藏重炼只在换招破势时生效，切磋与灵宝阵各按本场单位结算 %i", (seed) => {
  const s = cache({ ...judge, seed }, "artifact");
  const prize = vaultPrize(s)!;
  const off = dispatch(s, {
    type: "treasure",
    action: { kind: "withdraw", item: prize.tool! },
    id: "withdraw-test",
  });
  expect(off).not.toBe(s);
  expect(loadoutComparison(s, { kind: "withdraw", id: prize.tool! }).reforge).toContain("随宝收回");
  expect(loadoutComparison(off, { kind: "deploy", id: prize.tool! }).reforge).toContain("随宝出战");
  const duel = (g: State, previous: Move, move: Move = "guard") =>
    swordExchange(g, { ...startBattle(readiness(g, 1).hp, 400), turn: 1, previous },
      { hp: 400, attack: 90, pattern: ["guard"] }, move)!;
  const plain = duel(judge, "discern");
  const boosted = duel(s, "discern");
  expect(boosted.imprint).toBe(prize.name);
  expect(boosted.technique).toContain(prize.name);
  expect(boosted.damage - plain.damage).toBe(prize.damage);
  expect(plain.incoming - boosted.incoming).toBe(prize.block);
  expect(duel(off, "discern").imprint).toBeUndefined();
  expect(duel(s, "guard").imprint).toBeUndefined();
  expect(duel(s, "discern", "strike").imprint).toBeUndefined();
  for (const item of ["jade", "sky"] as const) {
    const play = (g: State) => trialTurn(g, trialTurn(g, enterTrial(g, item), "discern")!, "guard")!;
    const prior = trialTurn(s, enterTrial(s, item), "discern")!;
    const report = gearImpact(s, play(s).exchange!, undefined, g => trialTurn(g, prior, "guard")?.exchange);
    expect(report?.reforge?.name).toBe(prize.name);
    const prevented = (play(judge).exchange!.incoming - play(s).exchange!.incoming) / 1000;
    const reflected = "reflectEvery" in prize ? Math.floor((prize.block - prevented) / prize.reflectEvery) : 0;
    const extra = (prize.damage + reflected) * 1000;
    expect(report?.reforge?.delta.damage).toBe(extra);
    expect(report?.reforge?.delta.incoming).toBe(play(s).exchange!.incoming - play(judge).exchange!.incoming);
    expect(play(s).technique).toBe(prize.name);
    expect(play(s).line).toContain(prize.name);
    expect(play(off).line).not.toContain(prize.name);
    expect(play(judge).battle.enemy - play(s).battle.enemy).toBe(extra);
  }
});

it("回照只反震未用护力，镇潮印主动守势不重复演算重炼加成", () => {
  const pearl = cache({ ...judge, seed: 13000 }, "artifact");
  const seal = cache({ ...judge, seed: 1 }, "artifact");
  const cast = (g: State, attack: number) =>
    swordExchange(g, { ...startBattle(readiness(g, 1).hp, 400), turn: 1, previous: "discern" },
      { hp: 400, attack, pattern: ["guard"] }, "guard", "sealAnchor")!;
  const results = new Set<number>();
  for (let attack = 36; attack <= 92; attack++) {
    const base = cast(judge, attack);
    const reflected = cast(pearl, attack);
    const saved = base.incoming - reflected.incoming;
    const extra = reflected.damage - base.damage;
    results.add(extra);
    expect(saved).toBeGreaterThanOrEqual(0);
    expect(saved).toBeLessThanOrEqual(6);
    expect(extra).toBe(4 + Math.floor((6 - saved) / 2));
    expect(reflected.incoming).toBeGreaterThanOrEqual(1);
    expect(cast(seal, attack).damage - base.damage).toBe(9);
  }
  expect([...results].sort()).toEqual([4, 5, 6, 7]);
});

it("第二合重炼、第三合大比功诀、第四合照墨各只触发一次", () => {
  const s = structuredClone(cache({ ...judge, seed: 1 }, "artifact"));
  s.proofChronicle!.entries.push({ fact: "crownBlade", realm: 2, month: s.month });
  const releases = moves.slice(0, 4).map((move, turn) => {
    const exchange = swordExchange(s, {
      ...startBattle(readiness(s, 1).hp, 500), turn, previous: moves[turn - 1],
    }, { hp: 500, attack: 60, pattern: [move] }, move)!;
    return exchange.imprint;
  });
  expect(releases).toEqual([undefined, "镇潮印·摧山", "惊潮剑诀", "照墨诀"]);
});
