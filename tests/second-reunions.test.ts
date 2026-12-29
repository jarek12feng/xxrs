import { beforeAll, describe, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { journey } from "../docs/verification/second-volume-1228/play";
import type { Scene } from "../src/second-volume/state";
import { view } from "../src/second-volume/rules";
import { chiRoad } from "../src/second-volume/return-visits";
import { oldGrudge } from "../src/conclave/old-debt/record";
import { nextPage } from "../src/qin-zhaowan/history";
import { lives } from "../src/timeline/cultivators";

function run(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", id: "visit-" + step, step, action });
}
function play(s: State, ...ids: string[]) {
  for (const id of ids) {
    const t = run(s, id);
    if (s === t || !validState(t))
      throw Error(s.second!.scene + " " + id + " " + s.month);
    s = t;
  }
  return s;
}
function load(s: Omit<State, "version"> & { version: number }) {
  const copy = migrateSave(JSON.parse(JSON.stringify(s)));
  if (!copy) throw Error("无法续玩 " + s.second!.scene);
  return copy;
}
function path(main: string, style: string) {
  const rows: { s: State; a: string }[] = [];
  journey(main, 3571, style, (s, a) => rows.push({ s, a }));
  function at(scene: Scene, action?: string) {
    const row = rows.find(
      ({ s, a }) => s.second!.scene === scene && (!action || action === a),
    );
    if (!row) throw Error(scene);
    return row.s;
  }
  function follow(s: State, from: State, to: State) {
    return play(
      s,
      ...rows
        .slice(
          rows.findIndex((x) => x.s === from),
          rows.findIndex((x) => x.s === to),
        )
        .map((x) => x.a),
    );
  }
  return { at, follow };
}
const has = (s: State, id: string) =>
  view(s).list.some((a) => a.id === id && !a.blocked);
let sword: ReturnType<typeof path>,
  herbal: typeof sword,
  broken: typeof sword,
  cold: typeof sword;
beforeAll(() => {
  sword = path("blade", "fair");
  herbal = path("spring", "fair");
  broken = path("spring", "break");
  cold = path("breath", "cold");
});
describe("首卷账物与二卷故人", () => {
  it("北坡未落槌便筑基，买主到期才付钱，原路读档不再扣", () => {
    const start = sword.at("peak"),
      snow = sword.at("snow");
    expect(start.qiJourney.volume!.economy.north).toBe("shop");
    expect(snow.qiJourney.volume!.economy.north).toBe("pei");
    expect(snow.second!.cash.pei).toBe(snow.qiJourney.volume!.economy.cash.pei);
    expect(snow.second!.cash.pei).toBeLessThan(start.second!.cash.pei);
    expect(play(load(snow), "work3", "scout").second!.cash.pei).toBe(
      snow.second!.cash.pei,
    );
  });
  it("同种子剑冢合练或割席，探路开销与台上第四合都不同", () => {
    const snow = sword.at("snow"),
      ring = sword.at("ring");
    const funded = play(snow, "work3");
    const meet = play(funded, "swordFriend");
    const trained = play(load(meet), "showStep"),
      apart = play(meet, "sever");
    expect(play(trained, "scout").stones).toBe(funded.stones);
    expect(play(apart, "scout").stones).toBeLessThan(funded.stones);
    const round = (s: State) =>
      play(sword.follow(s, snow, ring), "bout", "guard", "guard", "guard");
    const a = round(trained),
      b = round(apart);
    expect(a.seed).toBe(b.seed);
    expect(a.second!.duel?.foe).toBe("pei");
    expect(view(a).frame.tell).toContain("第四剑");
    expect(view(b).frame.tell).not.toContain("第四剑");
    const x = play(a, "discern"),
      y = play(b, "discern");
    expect(x.qiJourney.volume!.last).toContain("破第四剑");
    expect(x.second!.duel!.enemy).toBeLessThan(y.second!.duel!.enemy);
    expect(play(load(a), "discern")).toEqual(x);
  });
  it("严策分根只出真金，毁契不扣对方的阵资，不能回头重收", () => {
    let s = play(
      herbal.at("estate"),
      "work3",
      "roots",
      "tend",
      "scout",
      "claim",
    );
    while (s.second!.duel) s = play(s, "auto");
    expect(s.second!.scene).toBe("ore");
    const keep = play(load(s), "keep"),
      take = play(s, "take");
    expect(s.stones - keep.stones).toBe(76);
    expect(keep.second!.cash.yan).toBe(0);
    expect(take.second!.cash.yan).toBe(24);
    expect(keep.second!.flags.keptRoot).toBe(true);
    expect(take.second!.flags.brokeRoot).toBe(true);
    expect(run(keep, "keep")).toBe(keep);
    const fake = structuredClone(keep);
    fake.second!.flags.brokeRoot = true;
    expect(validState(fake)).toBe(false);
  });
  it("归还原札保留护脉法，割绳赔钱也不能邀她同行", () => {
    const ravine = play(sword.at("peak"), "climb");
    const back = play(ravine, "return", "readBed", "sheathe");
    expect(back.qiJourney.volume!.flags.learn).toBe(true);
    expect(run(load(back), "return")).toEqual(back);
    expect(run(back, "sheathe")).toBe(back);
    const injury = structuredClone(ravine);
    injury.qiJourney.volume!.flags.cut = true;
    const paid = play(injury, "lu", "return");
    expect(paid.stones).toBe(injury.stones - 8);
    expect(has(paid, "readBed")).toBe(false);
    expect(run(paid, "lu")).toBe(paid);
  });
  it("旧案试阵可选三种代价，同一原令只决一次", () => {
    let s = play(sword.at("snow"), "work3", "trace", "testGate");
    while (s.second!.duel) s = play(s, "auto");
    expect(s.second!.scene).toBe("westGate");
    expect(play(s, "public").month).toBe(s.month + 2);
    expect(play(s, "repair").stones).toBe(s.stones - 80);
    const drugs = structuredClone(s);
    drugs.herbs = 3;
    const sealed = play(load(drugs), "protect");
    expect(sealed.herbs).toBe(0);
    expect(sealed.foundationJourney.sides.snow.outcome).toBe("protect");
    expect(has(sealed, "inspectGate")).toBe(false);
  });
  it("隔离边界，离山或身故只剩物证，未服丹者不上台争药", () => {
    const s = structuredClone(sword.at("snow"));
    s.qiJourney.volume!.flags.studyAway = true;
    expect(has(s, "swordFriend")).toBe(false);
    const e = structuredClone(herbal.at("estate"));
    e.qiJourney.volume!.economy.swallow = 0;
    expect(view(e).frame.actor).not.toBe("严策");
    e.qiJourney.volume!.flags.yanDead = true;
    const bed = play(e, "roots");
    expect(view(bed).frame.actor).toBe("");
    expect(has(bed, "tend")).toBe(false);
    expect(view(bed).frame.story).toContain("证词");
  });
});
describe("凝丹后重访", () => {
  it("v169进行中的旧战续打，判给过的宝物、战果与钱袋原样保留", () => {
    const s = sword.at("well", "auto");
    const old = structuredClone(s);
    Object.assign(old, { version: 169 });
    const continued = load(old);
    expect(continued.second).toEqual(s.second);
    expect(play(continued, "auto")).toEqual(play(s, "auto"));
    const paid = structuredClone(sword.at("river", "end"));
    // v169 did not store the decision at the outer stake.
    delete paid.estate;
    delete paid.second!.flags.caughtYe;
    delete paid.second!.flags.lostStake;
    delete paid.secretPact.savedYe;
    const restored = load({ ...paid, version: 169 });
    expect(restored.stones).toBe(paid.stones);
    expect(has(restored, "post")).toBe(false);
    expect(run(restored, "clear")).toBe(restored);
  });
  it("先动手者赔款，留帖才会引出后卷追索", () => {
    for (const route of [cold, sword]) {
      const inn = route.at("inn", "clear");
      const next = play(inn, "clear");
      let unresolved!: State;
      journey(
        route === cold ? "breath" : "blade",
        route === cold ? 14284 : 3571,
        route === cold ? "cold" : "fair",
        (s, a) => {
          if (a === "end") unresolved = s;
        },
        true,
        false,
        true,
      );
      expect(has(unresolved, "post")).toBe(true);
      expect(next.secretPact.settled).toBe(true);
      const trial = play(unresolved, "post");
      if (route === cold) {
        expect(has(trial, "payDebt")).toBe(false);
        trial.stones = 200;
      }
      const open = play(trial, "keepDebt");
      expect(oldGrudge(open)).toBe(true);
      expect(has(open, "post")).toBe(false);
      const paid = play(load(trial), "payDebt");
      expect(oldGrudge(paid)).toBe(false);
      expect(paid.stones - trial.stones).toBe(route === cold ? -200 : 160);
      expect(run(paid, "payDebt")).toBe(paid);
      expect(has(paid, "post")).toBe(false);
    }
  });
  it("陆迟失约、寿尽和家书送达是不同的事，寄图不能抵丹", () => {
    const s = broken.at("core");
    expect(s.qiJourney.volume!.flags.chiDebt).toBe(true);
    const mailed = play(s, "kettle", "sendChart");
    expect(mailed.qiJourney.volume!.flags.chiDebt).toBe(true);
    expect(run(mailed, "kettle")).toBe(mailed);
    const gone = structuredClone(s);
    gone.month = lives.lu.end;
    expect(chiRoad(gone).lost).toBe(true);
    expect(has(play(gone, "kettle"), "sendChart")).toBe(false);
    const home = structuredClone(s);
    home.journey.maps.sea = 3;
    expect(chiRoad(home).message).toContain("平安");
    const late = play(sword.at("river", "end"), "lu");
    expect(view(late).frame.actor).toBe("");
    expect(has(late, "repay")).toBe(false);
  });
  it("失约者可在封炉前另请药行补丹，闭关时不见人，也不许跨寿限突破", () => {
    const s = play(broken.at("core"), "work3");
    const t = play(s, "replacePill");
    expect(t.stones).toBe(s.stones - 128);
    expect(t.month).toBe(s.month + 9);
    expect(t.qiJourney.volume!.flags.chiDebt).toBeUndefined();
    expect(run(t, "replacePill")).toBe(t);
    expect(view(play(load(t), "kettle")).frame.actor).toBe("");
    const early = play(t, "work3", "work3", "work3", "work3");
    expect(early.story.luchi).toBe("foundation");
    const late = structuredClone(s);
    late.month = lives.lu.end - 15;
    const missed = play(
      late,
      "replacePill",
      "work3",
      "work3",
      "work3",
      "work3",
    );
    expect(chiRoad(missed).lost).toBe(true);
    expect(has(missed, "replacePill")).toBe(false);
  });
  it("刀镡与退帖只留疑点，真正在古渡处置后分成寻仇、查证、寻人", () => {
    const s = play(cold.at("river", "end"), "forge");
    for (const answer of ["askQin", "compare"]) {
      const t = load(play(s, answer));
      expect(has(t, "forge")).toBe(false);
      const entries = t.proofChronicle!.entries;
      expect(nextPage(entries, t.month, 2)).toBeUndefined();
      for (const [fact, page] of [
        ["bloodEdge", "question"],
        ["bloodInk", "testimony"],
        ["bloodHand", "search"],
      ] as const)
        expect(
          nextPage([...entries, { fact, month: t.month }], t.month + 3, 2),
        ).toBe(page);
    }
  });
});
