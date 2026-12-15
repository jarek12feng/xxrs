import { describe, expect, it, beforeAll } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import {
  finishGoldenCompletion,
  goldenLateCheckpoint,
  goldenCompletionPlayer,
} from "../tools/golden-completion-checkpoint";
import {
  nascentJourneyQuote,
  type NascentJourneyMove,
} from "../src/nascent-journey/rules";
import { cast } from "../src/nascent-journey/war/story";
import { battleLine, reply } from "../src/nascent-journey/war/dialogue";
import { passageRumor, pennant } from "../src/nascent-journey/war/omens";
import { nascentJourneyView } from "../src/nascent-journey/view";
import { foe, moves } from "../src/nascent-journey/war/bout";
import { warReview } from "../src/nascent-journey/war/news";
import { warChoices } from "../src/nascent-journey/war/rules";
import { benefits } from "../src/nascent-journey/war/record";
function step(s: State, ...actions: NascentJourneyMove[]) {
  const p = goldenCompletionPlayer(s);
  for (const kind of actions)
    p.send({ type: "nascentJourney", action: { kind } });
  return p.state;
}
function fight(s: State) {
  for (let i = 0; i < 8; i++) {
    const f = s.nascentJourney.war?.fight;
    if (!f) break;
    const pattern = foe(s, f.field).pattern;
    s = step(s, moves[pattern[f.battle.turn % pattern.length]!]);
  }
  return s;
}
describe("金丹后期普通角色，渡劫至五地争夺", () => {
  let home: State, boat: State;
  beforeAll(() => {
    home = finishGoldenCompletion(goldenLateCheckpoint()).state;
    boat = step(home, "visitFerry");
  }, 60000);
  it("没有苏贺结契，首合读档仍须了结，贺崇身亡牵动守阵人", () => {
    const w = boat.nascentJourney.war!;
    expect(w.north).toBe("same");
    expect(warChoices(boat)).toEqual(["challengeHe", "banishHe"]);
    expect(boat.correspondence.letters.map((l) => l.id)).not.toContain(
      "fourth:invite",
    );
    expect(() => migrateSave({ ...boat, version: 106 })).toThrow();
    const mid = step(boat, "challengeHe", "warGuard");
    expect(nascentJourneyQuote(mid, "returnHome").error).toBeTruthy();
    expect(
      dispatch(mid, {
        type: "advance",
        activity: "cultivate",
        months: 120,
        id: "mid-duel",
      }),
    ).toBe(mid);
    const resumed = migrateSave(JSON.parse(JSON.stringify(mid)));
    const bad = structuredClone(resumed);
    bad.nascentJourney.war!.fight!.fair = true;
    expect(validState(bad)).toBe(false);
    const won = fight(resumed);
    expect(won).toEqual(fight(mid));
    expect(won.nascentJourney.war?.feud).toBe("slain");
    const advance = step(
      won,
      "league",
      "examineBlade",
      "sheathBlade",
      "flyFurnace",
    );
    expect(foe(advance, "furnace").hp).toBe(314);
    expect(nascentJourneyQuote(advance, "takeSite").error).toContain("实证");
    const prize = fight(step(advance, "raidSite"));
    expect(benefits(prize.nascentJourney.war)).toEqual([5, 0, 0]);
    expect(warReview(prize).join("")).toContain("界源晶");
    expect(warChoices(prize)).toEqual([]);
    const fake = structuredClone(prize);
    fake.nascentJourney.war!.claims.furnace!.method = "claim";
    expect(validState(fake)).toBe(false);
  });
  it("失约与闭关按月结算，蜕皮泉所悟配合药谷实证，封山后免战取脉", () => {
    const p = goldenCompletionPlayer(home);
    p.send({ type: "advance", activity: "cultivate", months: 120 });
    const away = p.state;
    const mail = away.correspondence.letters.filter((l) =>
      l.id.startsWith("war:"),
    );
    expect(mail.slice(-2).map((l) => [l.id, l.received])).toEqual([
      ["war:north", home.month + 36],
      ["war:valley", home.month + 96],
    ]);
    expect(away.nascentJourney.war?.feud).toBe("exile");
    const valley = step(
      away,
      "visitFerry",
      "wander",
      "flyValley",
      "surveyPeaks",
      "holdRoots",
      "lureBeast",
      "shareRemedy",
    );
    expect(warChoices(valley)).toEqual(["raidSite", "tradeSite"]);
    expect(step(valley, "tradeSite").herbs).toBe(valley.herbs - 4);
    const clue = step(valley, "old-shed-inspect", "old-shed-measure");
    const learned = step(
      clue,
      clue.nascentJourney.oldSites!.readings.shed!.side
        ? "old-shed-second"
        : "old-shed-first",
    );
    expect(learned.nascentJourney.note).toContain("蛇尾");
    const recovered = step(learned, "recoverSite");
    expect(recovered.herbs).toBe(learned.herbs);
    expect(recovered.nascentJourney.war?.claims.valley?.method).toBe("trace");
    expect(warReview(recovered).join("")).toContain("蜕影");
    const forged = structuredClone(recovered);
    delete forged.nascentJourney.oldSites;
    expect(validState(forged)).toBe(false);
  });
  it("渡前运冰，伤手、撤岗、次月回信与旧档续接", () => {
    const sailor = step(fight(step(boat, "challengeHe")), "league", "rubNames");
    expect(
      nascentJourneyView(sailor).actions.find((a) => a.kind === "flyFurnace")
        ?.detail,
    ).toContain("运冰");
    const scene = step(sailor, "flyFurnace");
    expect(scene.nascentJourney.note).toContain("布条");
    expect(pennant(scene)).toMatchObject({ wounded: true, sealed: false });
    expect(cast(scene).voice).toContain("贺崇");
    const legacy = structuredClone({ ...scene, version: 107 });
    expect(migrateSave(legacy)).toEqual(scene);
    expect(legacy.nascentJourney.war?.scout).toBeUndefined();
    const short = structuredClone(scene);
    short.herbs = 1;
    expect(nascentJourneyQuote(short, "tendScout").error).toContain("还差");
    const tended = step(scene, "tendScout");
    expect(tended.herbs).toBe(scene.herbs - 2);
    expect(tended.month).toBe(scene.month);
    expect(foe(scene, "furnace").hp - foe(tended, "furnace").hp).toBe(24);
    expect(cast(tended).voice).toContain("阿砚");
    expect(reply(tended, "raidSite")).not.toBe(reply(scene, "raidSite"));
    expect(warChoices(tended)).not.toContain("tendScout");
    const opening = step(tended, "raidSite");
    expect(battleLine(opening)?.text).toContain("撤");
    expect(battleLine(step(opening, "warGuard"))).toBeNull();
    expect(() => migrateSave({ ...tended, version: 107 })).toThrow();
    const invalid = structuredClone(tended);
    invalid.nascentJourney.war!.scout = scene.month + 1;
    expect(validState(invalid)).toBe(false);
    const letters = (s: State) =>
      s.correspondence.letters.filter((l) => l.id === "war:scout");
    expect(letters(tended)).toHaveLength(0);
    const again = step(tended, "returnFerry", "flyFurnace");
    expect(letters(again).map((l) => l.received)).toEqual([scene.month + 1]);
    expect(warChoices(again)).not.toContain("tendScout");
    expect(warReview(again).join("")).toContain("阿砚");
  });
  it("抵达当月封山，出发前有预兆，守阵人与弃矿筐都已换样", () => {
    const s = step(
      fight(step(boat, "challengeHe")),
      "house",
      "rubNames",
      "returnHome",
    );
    const p = goldenCompletionPlayer(s);
    for (let i = 0; i < 9; i++)
      p.send({ type: "advance", activity: "work", months: 6 });
    for (let i = 0; i < 3; i++)
      p.send({ type: "advance", activity: "work", months: 1 });
    const dock = step(p.state, "visitFerry");
    expect(passageRumor(dock, "furnace", 3)).toContain("等咱们到了");
    const arrived = step(dock, "flyFurnace");
    expect(pennant(arrived)).toMatchObject({ wounded: false, sealed: true });
    expect(warChoices(arrived)).not.toContain("tendScout");
    expect(arrived.nascentJourney.note).toContain("矿筐");
    expect(cast(step(arrived, "tradeSite")).voice).toContain("药数");
  });
  it("北台败退失去头筹，本门一次接管，强攻不能交易，战败可再夺", () => {
    const lost = step(boat, "challengeHe", "warRetreat");
    expect(lost.nascentJourney.war?.feud).toBe("defeated");
    const go = (side: "force" | "house") =>
      step(lost, side, "examineBlade", "sheathBlade", "flyFurnace");
    const army = go("house");
    expect(
      step(army, "aidSite").nascentJourney.war?.claims.furnace?.method,
    ).toBe("pledge");
    const alone = go("force");
    expect(warChoices(alone)).toEqual(["raidSite"]);
    const retreat = step(alone, "raidSite", "warRetreat");
    expect(retreat.injury).toBe(alone.injury + 1);
    expect(warChoices(retreat)).toContain("raidSite");
  });
});

it("金丹抄下商盟潮图，元婴带太虚古图绕过已封的铸天炉", () => {
  const p = goldenCompletionPlayer(goldenLateCheckpoint());
  for (const kind of [
    "auctionNews",
    "guild",
    "readGuildChart",
    "guildReturn",
  ] as const)
    p.send({ type: "outerSea", action: { kind } });
  const ascended = finishGoldenCompletion(p.state).state;
  const s = step(
    ascended,
    "visitFerry",
    "banishHe",
    "force",
    "flySteles",
    "tieCord",
    "turnStone",
    "enterStone",
    "readStars",
    "recallStone",
    "takeSite",
    "returnFerry",
    "rubNames",
    "flyFurnace",
  );
  const prize = step(s, "secretSite");
  expect(prize.herbs).toBe(s.herbs);
  expect(prize.nascentJourney.note).toContain("沧澜潮图");
  expect(prize.nascentJourney.war?.claims.furnace?.method).toBe("map");
  const away = goldenCompletionPlayer(step(prize, "returnFerry", "returnHome"));
  away.send({ type: "advance", activity: "cultivate", months: 120 });
  expect(warChoices(step(away.state, "visitFerry", "flyValley"))).not.toContain(
    "secretSite",
  );
}, 60000);
