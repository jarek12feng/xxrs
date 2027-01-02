import { counter } from "../docs/verification/counter";
import { claimNorth } from "../src/first-volume/ledger";
import { beforeInsights } from "./before-atlas";
import { beforeAtlas } from "./before-atlas";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import SecondScene from "../src/second-volume/SecondScene.vue";
import { beforeAll, describe, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { journey } from "../docs/verification/second-volume-1228/play";
import type { Scene } from "../src/second-volume/state";
import { view } from "../src/second-volume/rules";
import { volumeResult } from "../src/presentation/volume-result";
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
function path(main: string, style: string, seed=3571) {
  const rows: { s: State; a: string }[] = [];
  journey(main, seed, style, (s, a) => rows.push({ s, a }));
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
  withPei: typeof sword,
  herbal: typeof sword,
  broken: typeof sword,
  cold: typeof sword;
beforeAll(() => {
  sword = path("blade", "fair");
  withPei = path("blade", "fair", 1937);
  herbal = path("spring", "fair", 1231);
  broken = path("spring", "break", 7142);
  cold = path("breath", "cold");
});
describe("首卷账物与二卷故人", () => {
  it("北坡未落槌便筑基，买主到期才付钱，原路读档不再扣", () => {
    // Keep a live auction in the hand-off even when the new route misses the herb.
    const early = path("spring", "fair", 7553);
    const start = structuredClone(early.at("peak"));
    claimNorth(start, "team", "shop");
    expect(validState(start)).toBe(true);
    const snow = early.follow(start, early.at("peak"), early.at("estate"));
    expect(start.qiJourney.volume!.economy.north).toBe("shop");
    expect(snow.qiJourney.volume!.economy.north).toBe("pei");
    expect(snow.second!.cash.pei).toBe(snow.qiJourney.volume!.economy.cash.pei);
    expect(snow.second!.cash.pei).toBeLessThan(start.second!.cash.pei);
    expect(play(load(snow), "work3", "scout").second!.cash.pei).toBe(
      snow.second!.cash.pei,
    );
  });
  it("同种子剑冢合练或割席，探路开销与台上第四合都不同", () => {
    const snow = withPei.at("snow"),
      ring = withPei.at("ring");
    const funded = play(snow, "work3");
    const meet = play(funded, "swordFriend");
    const trained = play(load(meet), "showStep"),
      apart = play(meet, "sever");
    const answer = volumeResult({
      before: meet, action: "sever", label: "划开剑圈", title: view(meet).frame.title, image: "剑冢",
    }, apart, view(apart).frame.title);
    expect(answer?.body).toBe(apart.qiJourney.volume!.last);
    expect(answer?.destination).toContain("剑冢");
    expect(play(trained, "scout").stones).toBe(funded.stones);
    expect(play(apart, "scout").stones).toBeLessThan(funded.stones);
    const round = (s: State) =>
      play(withPei.follow(s, snow, ring), "bout", "guard", "guard", "guard");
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
    while (s.second!.duel) s = play(s, counter(view(s).list));
    expect(s.second!.scene).toBe("ore");
    const keep = play(load(s), "keep"),
      take = play(s, "take");
    expect(s.stones - keep.stones).toBe(50);
    expect(keep.second!.cash.yan).toBe(s.second!.cash.yan - 50);
    expect(take.second!.cash.yan).toBe(s.second!.cash.yan);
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
    const peak = play(back, "depart");
    expect(view(peak).frame.story).toContain("无名渡");
    expect(view(peak).frame.story).not.toMatch(/恭喜筑基|山外筑基/);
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
    while (s.second!.duel) s = play(s, counter(view(s).list));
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
    const old = beforeInsights(s);
    delete old.qiJourney.volume!.trail;
    Object.assign(old, { version: 169 });
    const continued = load(old);
    expect(continued.second).toEqual(s.second);
    expect(play(continued, "auto")).toEqual(play(beforeAtlas(s), "auto"));
    const paid = structuredClone(sword.at("river", "end"));
    // v169 did not store the decision at the outer stake.
    delete paid.estate;
    delete paid.second!.flags.caughtYe;
    delete paid.second!.flags.lostStake;
    delete paid.secretPact.savedYe;
    const restored = load({ ...beforeAtlas(paid), version: 169 });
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

describe("古道与照玄的见证", () => {
  function resolveDuel(s: State) {
    while (s.second!.duel) s = play(s, counter(view(s).list));
    return s;
  }
  it("倒转阵心后不能再拿它修炼，闻岑的定潮桩确实抵价", () => {
    const ore = cold.at("ore");
    expect(has(ore, "turnWind")).toBe(true);
    const fighting = play(ore, "turnWind");
    const lost = play(fighting, "withdraw");
    expect(view(lost).frame.actor).not.toBe("闻岑");
    expect(has(lost, "keep")).toBe(false);
    expect(has(lost, "turnWind")).toBe(false);
    const camp = resolveDuel(load(fighting));
    expect(view(camp).frame.actor).toBe("闻岑");
    expect(has(camp, "keep")).toBe(false);
    expect(run(camp, "turnWind")).toBe(camp);
    for (const [start, n] of [
      [lost, 80],
      [camp, 40],
    ] as const) {
      const outer = play(start, "take", "public", "work3");
      const signed = play(outer, "promise");
      expect(outer.stones - signed.stones).toBe(n);
      expect(signed.second!.cash.ye - outer.second!.cash.ye).toBe(n);
      expect(run(signed, "promise")).toBe(signed);
    }
    expect(load({ ...beforeAtlas(ore), version: 180 }).second).toEqual(ore.second);
    expect(() => load({ ...beforeAtlas(camp), version: 180 })).toThrow();
  });
  it("回头接绳才有证人，救人不能抹去自己先毁约的事实", () => {
    for (const route of [sword, cold]) {
      const start = (route === sword ? path("blade", "fair",38359) : route).at("escape");
      const alone = resolveDuel(play(start, "out"));
      const together = resolveDuel(play(start, "stake", "pull", "out"));
      expect(view(alone).frame.actor).toBe("贺崇");
      expect(view(load(together)).frame.actor).toBe("叶照");
      if (route === cold)
        expect(view(together).frame.story).toContain("你先伸的手");
      for (const place of [alone, together]) {
        const funded = play(place, "work3", "work3", "work3");
        const cleared = play(funded, "clear");
        expect(cleared.stones - funded.stones).toBe(
          route === cold ? -200 : place === alone ? 80 : 160,
        );
        expect(cleared.second!.cash.he - funded.second!.cash.he).toBe(
          funded.stones - cleared.stones,
        );
        expect(run(cleared, "clear")).toBe(cleared);
        expect(has(load(cleared), "clear")).toBe(false);
      }
    }
  });
});

it("筑基场景初始化、三人分简、风口和凝丹药签都随同一个角色的经历变化", async () => {
  function draw(game: State) {
    return renderToString(
      createSSRApp({
        render: () =>
          h(SecondScene, {
            game,
            busy: false,
            paused: false,
            audible: false,
            act: async () => false,
          }),
      }),
    );
  }
  expect(await draw(sword.at("peak"))).toContain('data-stage="peak"');
  const outer = sword.at("outer", "promise");
  expect(await draw(play(outer, "solo"))).not.toContain("听叶照说话");
  const pact = await draw(sword.at("pact"));
  expect(pact).toContain("听叶照说话");
  expect(pact).toContain("查看贺崇");
  const duel = play(sword.at("flow", "finish"), "finish");
  const cast=structuredClone(duel);
  cast.second!.duel!.effect="discern";
  const pose=await draw(cast);
  // A restored turn shows the ready pose. VolumeHero plays the cast only during exchange.
  expect(pose).toContain('class="hero-body fighter" data-school="blade"');
  expect(pose).toContain('class="duel-ready" src="/art/hero-life/foundation-guard.webp"');
  expect(pose).toContain("三股灵流在丹田相撞");
  expect(pose).not.toContain('src="/art/hero-life/foundation-blade.webp"');
  const { frame } = view(duel);
  if (!frame.tell.includes("未明"))
    expect(await draw(duel)).toContain('data-current="' + frame.current + '"');
  const ready = sword.at("core", "start");
  expect(await draw(ready)).toContain("凝丹药瓶");
  const entered = play(ready, "start");
  expect(await draw(entered)).toContain("丹气入脉");
  const returned = play(entered, "withdraw");
  expect(returned.goldenCore.pills).toBe(ready.goldenCore.pills);
  expect(await draw(load(returned))).toContain("凝丹药瓶");
});

it("照剑直达回春谷，持信可跨档送回，旧进度不会重复送信", () => {
  const river=sword.at("river","end");
  const entry=play(river,"lu","trail");
  expect(view(entry).frame.title).toContain("回春谷");
  const start=play(entry,"prints");
  expect(view(start).frame.actor).toBe("采药人");
  const beacon=play(start,"lift","toRidge","ridge","align","chartSea","castOff","beacon");
  expect(view(beacon).frame.background).toContain("family-beacon");
  const held=play(beacon,"leaveTrail");
  expect(held.journey.maps.sea).toBe(2);
  const old = {...structuredClone(held),version:199};
  const doorstep=play(load(old),"findLu");
  expect(view(doorstep).frame.title).toContain("陆家门前");
  const home=play(load(doorstep),"deliver");
  expect(home.journey.maps.sea).toBe(3);
  expect(has(home,"deliver")).toBe(false);
  expect(home).toEqual(play(load(old),"findLu","deliver"));
  const shrine=play(load(home),"backInk","gardenTrail","leaf","otherBell","bellTrace","seekVoice","relight");
  expect(shrine.second!.flags.litShrine).toBe(true);
  expect(has(shrine,"findLu")).toBe(false);
  expect(has(shrine,"end")).toBe(true);
  expect(validState({...shrine, second:{...shrine.second,family:"search"}})).toBe(false);
  expect(()=>migrateSave({...entry,version:199})).toThrow();
});

it("旧档照过剑仍可续寻，未接同行的人与寿尽者不入画",()=>{
  const s=structuredClone(sword.at("river","end"));
  s.second!.flags.returnBlade=s.second!.flags.visitLu=true;
  const entry=play(load({...s,version:199}),"findLu");
  const sea=play(entry,"prints","rubbing","toRidge","ridge","align","chartSea");
  expect(sea.journey.approach).toBe("trace");
  const late=structuredClone(sea);
  late.month=lives.luFoundation.end;
  expect(view(late).frame.actor).toBe("");
  const home=play(sea,"castOff","beacon","deliver","backInk","stationTrail","bellTrace","holdLine","relight");
  expect(home.second!.flags.bellProof).toBe(true);
  expect(home.second!.flags.leafProof).toBeUndefined();
});
