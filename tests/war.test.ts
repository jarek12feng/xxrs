import { peerArt } from "../src/second-volume/attire";
import { dressedSheet, techniqueSheets } from "../src/scene2d/combat/rival-poses";
import { existsSync } from "node:fs";
import { withoutShadows } from "./legacy-world";
import { describe, expect, it, beforeAll } from "vitest";
import { commandFilm } from "../src/presentation/cinema-events";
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
import { cast, terms, warLabel } from "../src/nascent-journey/war/story";
import { battleLine, reply, northernGesture } from "../src/nascent-journey/war/dialogue";
import { passageRumor, pennant } from "../src/nascent-journey/war/omens";
import { nascentJourneyView } from "../src/nascent-journey/view";
import { gameAudioScene } from "../src/audio-scene";
import { nascentJourneySound } from "../src/nascent-journey/action-sound";
import { foe, moves, warTell, warRound } from "../src/nascent-journey/war/bout";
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
    // Hire the array from the return-tide inheritance onward, including the
    // actual work needed to afford it. This reaches the same northern season.
    home = finishGoldenCompletion(goldenLateCheckpoint("spring", "array"), "commission", "defer", "array").state;
    boat = step(home, "visitFerry");
  }, 60000);
  it("同一传承选择清修，北台先结婴，阙行舟已无法接应", () => {
    const plain = finishGoldenCompletion(goldenLateCheckpoint("spring")).state;
    expect(plain.outerSea.notice).toBe(home.outerSea.notice);
    expect(plain.month).toBeGreaterThan(home.month);
    expect(plain.nascentJourney.war?.north).toBe("first");
    const late = step(plain, "visitFerry");
    expect(foe(late, "he").hp).toBeGreaterThan(foe(boat, "he").hp);
    const valley = step(late, "banishHe", "wander", "flyValley", "surveyPeaks", "holdRoots", "lureBeast");
    expect(nascentJourneyQuote(valley, "shareRemedy").error).toContain("阙行舟");
    expect(nascentJourneyQuote(valley, "tendSeed").error).toBe("");
  }, 60000);
  it("照玄让简可以送行，背约仍问旧怨，生死代价不变", () => {
    const s = structuredClone(boat);
    s.secretPact.aggressor = "none";
    s.secretPact.outcome = "yield";
    expect(warLabel(s, "challengeHe")).toContain("生死帖");
    expect(terms(s, "challengeHe")).toContain("胜则贺崇身亡");
    expect(warLabel(s, "banishHe")).toContain("渡海");
    expect(terms(s, "banishHe")).toContain("铸天炉");
    s.secretPact.aggressor = "player";
    expect(warLabel(s, "challengeHe")).toContain("旧怨");
    expect(reply(s, "challengeHe")).toContain("毁了约");
  });
  it("北台的试探不提前结算，收回话头仍见他扎腕", () => {
    const before = structuredClone(boat);
    expect(northernGesture(home)).toBeUndefined();
    expect(northernGesture(boat)?.pose).toBe("wrist");
    expect(northernGesture(boat, "challengeHe")).toMatchObject({pose:"ready",voice:expect.stringContaining("碗")});
    expect(northernGesture(boat, "banishHe")?.pose).toBe("turn");
    expect(northernGesture(boat)?.voice).toBe(cast(boat).voice);
    expect(boat).toEqual(before);
    expect(northernGesture(step(boat,"challengeHe"))).toBeUndefined();
    expect(northernGesture(step(boat,"banishHe"))).toBeUndefined();
  });
  it("北台只在接帖成战时开场，留阵与撤阵各有画面，读档和出招不重播", () => {
    for (const kind of ["challengeHe", "borrowHe", "reconcileHe", "banishHe"] as const) {
      const intent = { type: "nascentJourney", action: { kind } } as const;
      const after = step(boat, kind);
      expect(commandFilm(boat, boat, intent)).toBeUndefined();
      if (kind === "reconcileHe" || kind === "banishHe") {
        expect(commandFilm(boat, after, intent)).toBeUndefined();
        continue;
      }
      expect(peerArt(boat, "贺崇")).toBe("/art/peer-realms/he-nascent.webp");
      const image = peerArt(migrateSave(after), "贺崇", "ready");
      expect(image).toBe("/art/peer-realms/he-nascent-ready.webp");
      const sheet = dressedSheet("贺崇", image);
      expect(sheet).toBe("/art/returning-attire/he.webp");
      for (const file of Object.values(techniqueSheets(sheet!)))
        expect(existsSync("public" + file), file).toBe(true);
      expect(commandFilm(boat, after, intent)).toEqual({ kind: "north", tideArray: kind === "borrowHe" });
      expect(commandFilm(after, migrateSave(after), intent)).toBeUndefined();
      expect(commandFilm(after, step(after, "warGuard"), {type:"nascentJourney", action:{kind:"warGuard"}})).toBeUndefined();
      expect(commandFilm(boat, { ...after, social: { ...after.social, gender: "female" } }, intent)).toBeUndefined();
    }
  });
  it("北台会趁人失足再压一浪，第三合认得断碑驿旧招，旧档不虚构来历", () => {
    const a = step(boat, "challengeHe", "warStrike");
    const b = step(boat, "challengeHe", "warGuard");
    expect(warTell(a)).toContain("紧跟");
    expect(warTell(b)).toContain("涟漪");
    const seen = step(a, "warStrike");
    expect(warTell(seen)).toContain("回风扣");
    expect(battleLine(seen)?.text).toContain("纸灯");
    expect(foe(seen, "he").pressure?.response).toBe("discern");
    const legacy = structuredClone(seen);
    const letters = legacy.correspondence.letters;
    const i = letters.findIndex((l) => l.id === "he-chong:practice:wind");
    expect(i).toBeGreaterThan(-1);
    letters[i]!.id = "he-chong:practice:cord";
    letters[i]!.received += 6;
    expect(warTell(legacy)).toContain("悬鞘式");
    expect(foe(legacy, "he").pressure?.response).toBe("guard");
    letters.splice(i, 1);
    expect(warTell(legacy)).not.toMatch(/悬鞘式|回风扣/);
    expect(battleLine(legacy)?.text).not.toContain("纸灯");
  });
  it("北台第四合，认清虚招借势逆转，或卸劲再战；硬抢落败且封关", () => {
    const low = step(
      boat,
      "challengeHe",
      "warStrike",
      "warStrike",
      "warStrike",
    );
    const saved = JSON.stringify(low);
    const resume = migrateSave(JSON.parse(saved));
    expect(warTell(resume)).toContain("潮声");
    expect(warTell(resume)).toEqual(warTell(low));
    expect(warRound(low, "strike")!.outcome).toBe("loss");
    const returned = warRound(low, "discern")!;
    const held = warRound(low, "guard")!;
    expect(returned.damage).toBeGreaterThan(held.damage);
    expect(held.incoming).toBeLessThan(returned.incoming);
    expect(JSON.stringify(low)).toBe(saved);
    const loss = step(low, "warStrike");
    expect(loss.nascentJourney.war?.feud).toBe("defeated");
    expect(loss.nascentJourney.war?.losses.furnace).toBe(loss.month);
    const counter = step(resume, "warRead");
    expect(counter.nascentJourney.note).toContain("借来势");
    expect(counter.nascentJourney.war?.fight?.battle).toEqual(returned.battle);
    expect(foe(counter, "he").pressure?.counter).toBeFalsy();
    const won = step(counter, "warGuard");
    expect(won.nascentJourney.note).not.toContain("慢了一拍");
    expect(won.nascentJourney.war?.feud).toBe("slain");
    expect(
      step(low, "warGuard", "warRead", "warGuard").nascentJourney.war?.feud,
    ).toBe("slain");
    expect([won.month, won.seed, won.herbs]).toEqual([
      boat.month,
      boat.seed,
      boat.herbs,
    ]);
    const music = (s: State) =>
      gameAudioScene(s, "world", "", "nascentJourney", false, "parting").music;
    expect(music(counter)).toBe("iron-pass");
    expect(music(won)).toBe("parting");
    expect(nascentJourneySound(counter, won, { kind: "warGuard" })).toBe(
      "closure",
    );
  });
  it("贺崇露出空门时，分心追影打不出借势一击", () => {
    const low = step(boat, "challengeHe", "warStrike", "warGuard", "warGuard");
    expect(warTell(low)).toContain("无遮拦");
    const strike = warRound(low, "strike")!;
    const distracted = warRound(low, "discern")!;
    expect(strike.damage).toBeGreaterThan(distracted.damage);
    expect(distracted.reaction).toContain("分神");
    expect(strike.incoming).toBeLessThan(distracted.incoming);
    expect(step(low, "warStrike", "warStrike").nascentJourney.war?.feud).toBe(
      "slain",
    );
  });
  it("没有苏贺结契，首合读档仍须了结，贺崇身亡牵动守阵人", () => {
    const w = boat.nascentJourney.war!;
    expect(w.north).toBe("same");
    expect(warChoices(boat)).toEqual(["challengeHe", "banishHe"]);
    expect(boat.correspondence.letters.map((l) => l.id)).not.toContain(
      "fourth:invite",
    );
    expect(() => migrateSave({ ...withoutShadows(boat), version: 106 })).toThrow();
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
    const traded = step(valley, "tradeSite");
    expect(traded.herbs).toBe(valley.herbs);
    expect(valley.stones - traded.stones).toBe(64000);
    expect(nascentJourneyQuote({...valley,stones:63999},"tradeSite").error).toContain("尚缺");
    expect(nascentJourneyQuote(traded,"tradeSite").error).toBeTruthy();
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
    const legacy = structuredClone({ ...withoutShadows(scene), version: 107 });
    expect(migrateSave(legacy)).toEqual(withoutShadows(scene));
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
    expect(() => migrateSave({ ...withoutShadows(tended), version: 107 })).toThrow();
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
    expect(cast(step(arrived, "tradeSite")).voice).toContain("阵资齐了");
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
