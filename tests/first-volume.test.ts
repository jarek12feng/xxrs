import { learned } from "../src/insights/lessons";
import { visibleLead, missed } from "../src/insights/trail";
import { beforeAtlas } from "./before-atlas";
import { describe, it, expect } from "vitest";
import {
createGame,
createPlayerGame,
dispatch,
migrateSave,
validState,
type State,
type Intent,
} from "../src/core";
import { actions } from "../src/first-volume/actions";
import { begin } from "../src/first-volume/combat";
import { exchangeOptions } from "../src/first-volume/exchange";
import { readiness, tacticalPreview } from "../src/combat/game";
import { secretBeat, startBattle, startRealmBattle, executeBattleAction, autoDecision } from "../src/combat";
import { opponent, responses, sparringGoal, tell } from "../src/first-volume/encounters";
import { retreatInterrupted, retreatPlan, sittingGoal } from "../src/first-volume/retreat";
import { offers } from "../src/first-volume/rules";
import { activeVolume } from "../src/first-volume/state";
import { setting, score } from "../src/first-volume/presentation";
import { fieldPose, practiceChoice } from "../src/first-volume/staging";
import { existsSync } from "node:fs";

it("对峙先架掌，交手随招式，回山翻卷只取当下的修行选项", () => {
  const opening = route(enter(), "spring pledge");
  const v = opening.qiJourney.volume!;
  expect(fieldPose(v)).toBe("guard");
  expect(fieldPose({ ...v, prev: "strike" })).toBe("attack");
  expect(fieldPose({ ...v, prev: "discern" })).toBe("guard");
  const home = route(opening, "win teach push win save wage");
  const choice = (s: State) => practiceChoice(offers(s));
  expect(choice(home)?.id).toBe("learn");
  const poor = { ...home, stones: 0 };
  expect(choice(poor)?.blocked).toBeTruthy();
  const learned = route(home, "learn yes");
  expect(choice(learned)?.id).toBe("sit");
  const sitting = route(learned, "sit");
  const ready = route(sitting, "show sit yes sit sit");
  expect(fieldPose(ready.qiJourney.volume!)).toBe("meditate");
  expect(choice(ready)?.id).toBe("orbit");
});


it("领书后留在演法台，三门主修都能直接回洞府，账目等同于两次婉拒", () => {
  const start = enter();
  for (const art of ["spring", "blade", "breath"]) {
    const chosen = route(start, art);
    const frame = setting(chosen, "", true);
    expect(frame.image).toBe(setting(start).image);
    expect(frame.who).toBe("温蘅");
    expect(frame.speech).toContain("洞府");
    const room = route(chosen, "settleIn");
    const declined = route(chosen, "pass pass");
    expect(room.qiJourney.volume!.scene).toBe("home");
    expect(room.qiJourney.volume!.economy).toEqual(declined.qiJourney.volume!.economy);
    expect(room.qiJourney.volume!.flags).toEqual(declined.qiJourney.volume!.flags);
    expect(room.month).toBe(chosen.month);
    expect(room.journey).toEqual(chosen.journey);
    expect(offers(room).find(a => a.id === "learn")?.blocked).toBe("");
    const learned = route(migrateSave(room), "learn");
    expect(learned.month).toBe(chosen.month + 2);
    expect(learned.qiJourney.volume!.feedback).toContain("初成");
    expect(learned.qiJourney.volume!.scene).toBe("home");
    const letter = route(learned, "sit");
    expect(setting(letter, "", true).image).toBe(setting(room).image);
    expect(setting(letter).who).toBe("陆迟");
  }
});

it("试剑和试掌各有收势，押车后初研仍先看到洞府", () => {
  const s = route(enter(), "spring");
  expect(setting(route(s, "pass"), "", true).who).toBe("巩砚");
  for (const path of ["fight run", "pledge win teach"]) {
    const finished = route(s, path);
    expect(setting(finished, "", true).image).toBe(setting(s).image);
    expect(setting(finished, "", true).who).toBe("裴逐风");
    expect(setting(finished).who).toBe("巩砚");
  }
  const cross = route(s, "pass push win");
  expect(setting(cross, "", true).image).toBe(setting(route(s, "pass")).image);
  const room = route(cross, "save wage");
  const letter = route(room, "learn");
  expect(setting(letter, "", true).image).toBe(setting(room).image);
  expect(setting(letter).who).toBe("陆迟");
});

function command(s: State, c: Intent) {
  const result = dispatch(s, { ...c, id: "step-" + s.seen.length });
  expect(result, JSON.stringify(c) + " " + s.qiJourney.volume?.scene).not.toBe(
    s,
  );
  expect(validState(result), JSON.stringify(c)).toBe(true);
  return result;
}
function route(s: State, actions: string) {
  function take(action: string) {
    const v = s.qiJourney.volume!;
    const menu = offers(s);
    expect(new Set(menu.map((c) => c.id)).size).toBe(menu.length);
    expect(
      menu.filter((c) => !c.blocked).map((c) => c.id),
      v.scene,
    ).toContain(action);
    const scene = setting(s);
    for (const asset of [scene.actor, scene.image, scene.item])
      if (asset) expect(existsSync("public" + asset), asset).toBe(true);
    if (v.scene === "done") expect(score(s)).toBeUndefined();
    else expect(score(s)).toBeTruthy();
    s = command(s, { type: "volume", step: v.step, action });
  }
  for (const action of actions.trim().split(/\s+/)) {
    if (action === "win") {
      const foe = s.qiJourney.volume!.foe;
      for (
        let count = 0;
        count < 10 &&
        s.qiJourney.volume!.scene === "duel" &&
        s.qiJourney.volume!.foe === foe;
        count++
      )
      {
        const v = s.qiJourney.volume!;
        const beat = secretBeat(0, foe, v.turn);
        take(
          beat?.impact
            ? beat.answer
            : beat && (foe === "lord" || foe === "idol")
              ? beat.prepare
              : responses[v.roll % 3]!,
        );
      }
    } else if (action === "pass3" || action === "miss3") {
      for (let i = 0; i < 3; i++)
        take(
          "pulse" +
            ((s.qiJourney.volume!.roll + (action === "miss3" ? 1 : 0)) % 2),
        );
    } else take(action);
  }
  return s;
}
function enter(seed = 428, sect = false) {
  let s = route(
    createPlayerGame("江畔", "sword", seed, "insightful", "male"),
    "look boat ashore",
  );
  for (const a of [
    "entry:unload",
    "entry:steady",
    "origin:peak",
    "entry:wakeShard",
    "inspect",
    "packAtFerry",
    "depart",
    "entry:seedShell",
    "depart",
    "entry:splitCone",
    "trail",
    "confront",
    "guard",
    "discern",
    "strike",
    "return",
    "entry:seek",
    "entry:careful",
    ...(sect
      ? ["entry:review", "entry:terms"]
      : ["entry:defer", "entry:contract"]),
  ] as const) {
    s = command(s, {
      type: a.includes(":") ? "qiJourney" : "adventure",
      action: a,
    } as Intent);
  }
  if (sect) s = command(s, { type: "join", branch: "dan" });
  return s;
}
const spring =
  "blade pledge win teach brace save sell work pick yes learn sit yes sit yes sit sit sit orbit wait pass training medicine win enter go win";
const meeting =
  "fight run brook fern work pick refine yield sit sit pledge sit sit training wander win enter share guard copy flow fight win free friend win wrist brace";
it("长闭关仍逐息存档，异象、约期和小周天都不能跨过", () => {
  const start = route(enter(), spring.split(" sit sit sit orbit")[0]!);
  const prior = structuredClone(start);
  const plan = retreatPlan(start)!;
  expect(plan).toMatchObject({ count: 3, qi: 119 });
  expect(start).toEqual(prior);
  const next = route(start, "sit");
  const end = route(migrateSave(JSON.parse(JSON.stringify(next)))!, "sit sit");
  expect(end).toEqual(route(start, "sit sit sit"));
  expect([end.month, end.qi]).toEqual([plan.month, plan.qi]);
  expect(retreatPlan(end)).toBeUndefined();
  expect(setting(end).speech).toContain("绕行一周");
  const rain = structuredClone(next);
  delete prior.qiJourney.volume!.flags.water;
  rain.qiJourney.volume!.flags.water = true;
  expect(retreatInterrupted(prior, rain)).toBe(true);
  const dated = structuredClone(start);
  dated.qiJourney.volume!.economy.bookSale = start.month + 33;
  expect(retreatPlan(dated)).toMatchObject({ count: 2, month: start.month + 32 });
  expect(retreatPlan({ ...start, injury: 1 })).toBeUndefined();
  expect(retreatPlan({ ...start, status: "complete" })).toBeUndefined();
});
describe("少年初入仙门", () => {
  it("拒绝分卷前的旧档，新人渡口抉择防重放、错页及越过当前任务", () => {
    const old = createGame("旧档", "sword");
    expect(() => migrateSave({ ...old, version: 164 })).toThrow();
    const s = createPlayerGame("药船", "sword", 428, "insightful", "male");
    const later = route(s, "look");
    expect(
      dispatch(later, { type: "volume", step: 0, action: "boat", id: "other" }),
    ).toBe(later);
    expect(
      dispatch(later, {
        type: "volume",
        step: 1,
        action: "boat",
        id: "step-0",
      }),
    ).toBe(later);
    expect(
      dispatch(later, {
        type: "qiJourney",
        action: "entry:unload",
        id: "early",
      }),
    ).toBe(later);
    expect(
      dispatch(later, { type: "volume", step: 1, action: "gift", id: "bad" }),
    ).toBe(later);
    expect(migrateSave(later)).toEqual(later);
    later.qiJourney.volume!.scene = "knock";
    later.qiJourney.volume!.edge = 4;
    expect(validState(later)).toBe(false);
  });
  it("拒绝四人合作，循支流补药，失札后仍能独自筑基并追讨", () => {
    const s = route(
      enter(428, true),
      "breath pass pass work pick learn no sit no sit no sit sit sit orbit wait pass training sect win enter go win fight run brook fern work pick work job8 work job8 refine second iron return vial back sit sit sit sit sit training sect win enter race take own flow give enter win win duel win rush self",
    );
    expect(s.qiJourney.narrative.pursuit).toBe("yielded");
    expect(s.journey.equipped).toBe("vial");
    const end = route(
      s,
      "rest work pick work core work job8 refine base base sit sit sit sit pill pass3 debts redeem next",
    );
    expect(end.qiJourney.narrative.pursuit).toBe("returned");
    expect(end.qiJourney.volume!.book).toBe("lu");
    expect(end.wayfaring.swordFlight).toBe("learned");
    expect(end.realm).toBe(1);
    expect(activeVolume(end)).toBe(false);
  });
  it("同一存档留丹与赠丹走不同的路，退关不退丹，自己开炉耗材", () => {
    const prefix = route(enter(), spring + " " + meeting);
    const gift = route(prefix, "gift");
    expect(gift.story.luchi).toBe("companion");
    expect(gift.pills).toBe(0);
    const end = route(
      migrateSave(gift),
      "work pick refine work job8 work core work job8 base base work poison ease sit sit sit sit dose hill win true sit work pick work pick work fire ease dose brew slow slow pill pass3 cart next",
    );
    expect(migrateSave(end)).toEqual(end);
    expect(end.story.luchi).toBe("foundation");
    expect(end.crafted).toBe(1);
    expect(end.realm).toBe(1);
    expect(end.pills).toBe(0);
    const self = route(
      prefix,
      "self work pick refine work job8 work core work job8 base base sit sit sit sit sit sit pill",
    );
    expect(self.story.luchi).toBe("distant");
    expect(route(self, "pass3 pei next").month).toBeLessThan(end.month);
    expect(route(self,"pass3").qiJourney.volume!.flags.truePulse).toBe(true);
    const retreat = route(self, "miss3 stop");
    expect(retreat.qiJourney.volume!.flags.truePulse).toBeUndefined();
    expect(retreat.qi).toBe(324);
    expect(retreat.pills).toBe(0);
    expect(retreat.realm).toBe(0);
  });
  it("主药、蟒蜕与救人各有得失。先炉胜后只能铸一器", () => {
    const s = route(
      enter(),
      spring +
        " strike win shed plant work pick work shed refine contest win sword",
    );
    expect(s.journey.equipped).toBe("sword");
    expect(s.qiJourney.volume!.flags.help).toBeUndefined();
    expect(offers(route(s, "back gear")).some((x) => x.id === "vial")).toBe(false);
    expect(s.stones).toBe(4);
  });
  it("重放同一选择，结果相同。药被抢走，不得取母根和蛇蜕", () => {
    const s = route(enter(), spring);
    const first = route(s, "fight");
    const bad = ["guard", "discern", "strike"][
      (first.qiJourney.volume!.roll + 1) % 3
    ]!;
    const a = route(first, bad + " guard");
    expect(a).toEqual(route(s, "fight " + bad + " guard"));
    expect(a.qiJourney.volume!.flags.retry).toBe(true);
    expect(a.qiJourney.essence).toBe(false);
    expect(offers(a).some((x) => x.id === "brook")).toBe(true);
  });
});

it("洞府水滴只引路。探泉失手、收取一次均不能重复领赏", () => {
  const s = route(enter(), spring + " fight run brook fern refine yield");
  const v = s.qiJourney.volume!;
  v.flags.water = true;
  const clue = route(s, "dew");
  expect([clue.stones, clue.qi, clue.month]).toEqual([s.stones, s.qi, s.month]);
  const lost = route(clue, "rush");
  expect(lost.injury).toBe(s.injury + 1);
  expect(offers(lost).some((x) => x.id === "dew")).toBe(false);
  const got = route(clue, "ease root");
  expect(got.qiJourney.volume!.flags.clear).toBe(true);
  expect(got.month).toBe(s.month + 2);
  expect(offers(got).some((x) => x.id === "dew")).toBe(false);
});

it("北坡只有一份货。出价未成交不扣钱；成丹不重售", () => {
  let s = route(enter(), spring + " " + meeting + " gift");
  s = route(s, Array(12).fill("work job8").join(" "));
  const auction = route(s, "dose open");
  expect(auction.stones).toBe(s.stones);
  const end = route(migrateSave(auction), "bid bid dose");
  expect(end.stones).toBe(s.stones - 128);
  expect(end.pills).toBe(1);
  expect(offers(end).map((x) => x.id)).toEqual(["plant", "back"]);
});

it("夺丹自动逐合应招可胜可败；读档后同一合不能重抽", () => {
  const prefix = route(
    enter(),
    spring + " " + meeting.split(" wrist")[0] + " duel",
  );
  const outcomes = new Set<string>();
  for (let n = 1; n <= 24; n++) {
    let s = structuredClone(prefix);
    s.seed = n * 42831;
    for (
      let count = 0;
      count < 11 && s.qiJourney.volume!.scene === "duel";
      count++
    )
      s = route(s, "auto");
    outcomes.add(s.qiJourney.volume!.scene);
    expect(s.story.choice).toBe("none");
    expect(s.pills).toBe(0);
  }
  expect(outcomes).toEqual(new Set(["coffer", "split"]));
  expect(route(migrateSave(prefix), "auto")).toEqual(route(prefix, "auto"));
});

it("长春诀与陆迟回锋、许照岚留种，育芝补丹后以泉心挡一次误判", () => {
  const scene = route(
    enter(7085, true),
    "spring pledge win teach push win save wage learn yes sit show sit yes sit sit orbit wait pass training medicine win",
  );
  scene.qiJourney.volume!.flags.water = true;
  const nursery = route(
    scene,
    "dew ease root enter go win ally win pull plant refine yield sit sit sit meet yes training wander win enter share guard copy flow trick friend win brace gift work pick work core refine work job8 base base work fire ease dose",
  );
  expect(setting(nursery).item).toBe("");
  expect(setting(nursery).speech).toMatch(/幼苗|幼芝/);
  const early = structuredClone(nursery);
  delete early.qiJourney.volume!.flags.tome;
  expect(setting(early).speech).toContain("幼苗");
  expect(setting(early).item).toBe("");
  const crop = route(nursery, "plant");
  expect(crop.qiJourney.volume!.date - crop.month).toBe(24);
  expect(crop.pills).toBe(0);
  const due = crop.qiJourney.volume!.date;
  expect(offers(crop).find((a) => a.id === "dose")!.hint).toContain(
    "第" + due + "月",
  );
  expect(setting(route(crop, "dose")).speech).toContain("先回去行功");
  const ripe = route(crop, "work job8 work job8 work job8 dose");
  expect(setting(ripe).speech).toContain("芝盖都撑开了");
  expect(offers(ripe).find((a) => a.id === "grow")!.months).toBe(0);
  const trial = route(
    crop,
    "work poison ease work job4 work pick sit sit dose grow win true dose brew slow slow pill",
  );
  const v = trial.qiJourney.volume!;
  expect(offers(trial).find(a => a.id === "pulse0")!.hint).toContain("误判不添紊乱");
  const saved = route(trial, "pulse" + ((v.roll + 1) % 2));
  expect(saved.qiJourney.volume!.last).toContain("泉心");
  expect(saved.qiJourney.volume!.flags.clear).toBeUndefined();
  expect(saved.qiJourney.volume!.flags.truePulse).toBeUndefined();
  expect(saved.qiJourney.volume!.strain).toBe(0);
});

const economy = (s: State) => s.qiJourney.volume!.economy;
const atBottle = () => route(enter(), spring + " " + meeting);
it("严策先买索、修扣、做工再交渡资，巩砚的头车与赔款各结一次", () => {
  const s = route(enter(), "blade pledge win teach brace save sell");
  expect(economy(s).cash.yan).toBe(6);
  const repaired = route(s, "work job1 yes");
  expect(economy(repaired).cash.yan).toBe(0);
  expect(economy(repaired).cash.smith).toBe(6);
  const wages = route(repaired, "work job4");
  expect(economy(wages).cash.yan).toBe(8);
  expect(economy(wages).valley).toBe(0);
  const away = route(wages, "work job4");
  expect(economy(away).valley).toBe(13);
  expect(economy(away).cash.yan).toBe(0);
  const settled = route(away, "debts cart");
  expect(economy(settled).cash.cart).toBe(economy(away).cash.cart + 16);
  expect(offers(route(settled, "friends")).some((x) => x.id === "pay")).toBe(
    false,
  );
  expect(economy(route(enter(), "breath pass tail save")).cash.gong).toBe(24);
});
it("第165版存档只迁移一次，保留人物钱物，新存档拒绝负数、伪造拍品", () => {
  const s = route(enter(), spring);
  const old = JSON.parse(JSON.stringify(s));
  delete old.qiJourney.volume.economy;
  delete old.qiJourney.volume.trail;
  old.version = 165;
  const next = migrateSave(old);
  expect(next.stones).toBe(s.stones);
  expect(economy(next).cord).toBe("yan");
  expect(migrateSave(next)).toEqual(next);
  economy(next).cash.yan = -1;
  expect(validState(next)).toBe(false);
  economy(s).price = 108;
  expect(validState(s)).toBe(false);
});
it("买主在场才抬价，退拍由得标者付钱，过期也会易主", () => {
  const s = route(atBottle(), "gift " + Array(12).fill("work job8").join(" "));
  const auction = route(s, "dose open");
  expect(economy(auction).price).toBe(116);
  const second = route(auction, "bid");
  expect(economy(second).price).toBe(124);
  const lost = route(migrateSave(second), "concede");
  expect(lost.stones).toBe(s.stones);
  expect(economy(lost).cash.pei).toBe(0);
  expect(economy(lost).north).toBe("pei");
  expect(economy(route(s, "work job8")).north).toBe("pei");
  const empty = structuredClone(s);
  economy(empty).cash.pei = 86;
  economy(empty).cash.yan = 85;
  const cheap = route(empty, "dose open");
  expect(cheap.pills).toBe(1);
  expect(cheap.stones).toBe(s.stones - 108);
});
it("给陆迟的丹、北坡原药、宗门炉和行商只有各自的实物", () => {
  const ready = route(atBottle(), "gift dose hill win true");
  expect(economy(ready).north).toBe("me");
  const sale = route(ready, "work sellshop");
  expect(economy(sale).cash.shop).toBe(24);
  expect(sale.stones).toBe(ready.stones + 60);
  const burnt = route(sale, "dose stoke rush");
  expect(economy(burnt).north).toBe("burn");
  expect(offers(burnt).map((x) => x.id)).toEqual(["plant", "back"]);
  const sect = route(ready, "work sellsect dose wait");
  expect(economy(sect).north).toBe("sect");
  expect(offers(sect).find((x) => x.id === "protect")?.blocked).toBeTruthy();
  expect(offers(sect).some((x) => x.id === "open")).toBe(false);
});

const sectRun =
  "spring pledge win teach push win save wage learn yes sit show sit yes sit sit orbit wait pass training medicine win dew ease root enter go win ally win pull plant refine vialFirst work caravan win sit sit sit yes training wander win enter share guard copy flow fight win ask restitution escort enter win win brace";
it("周行远 · 许照岚付炉钱，押货遇袭，救同门后仍要争一席；败者不能再来一瓶", () => {
  const s = route(
    enter(7085, true),
    sectRun +
      " gift work pick refine base base sit sit dose hill win true work sellsect dose stoke slow protect win seat",
  );
  expect(economy(s).iron).toBe("xu");
  expect(economy(s).cash.duan).toBe(4);
  expect(economy(s).cash.gong).toBe(24);
  const lost = route(s, "run dose");
  expect(lost.pills).toBe(0);
  expect(economy(lost).north).toBe("disciple");
  expect(offers(lost).map((x) => x.id)).toEqual(["plant", "back"]);
  const end = route(migrateSave(s), "win pill pass3 debts return next");
  expect(end.realm).toBe(1);
  expect(end.month).toBe(256);
  expect(migrateSave(end)).toEqual(end);
});
it("周听雨 · 交割阵枢时赔索，赎书后要卖剑才能继续叫价。首次御剑后仍可回访", () => {
  const s = route(
    enter(7085),
    "spring pledge win leave brace save sell learn yes sit yes sit yes sit sit orbit wait pass training medicine win enter go win fight win win shed sell work shed refine outbid sword back sit sit sit meet yes training wander win enter race take own flow give enter win win rush gift work pick work job8 work job8 work core refine base base sit sit debts redeem " +
      Array(7).fill("work job8").join(" ") +
      " dose wait open",
  );
  expect(s.stones).toBe(116);
  expect(economy(s).cash.duan).toBe(32);
  expect(offers(s).find((x) => x.id === "bid")?.blocked).toContain("4");
  const high = route(s, "pawn bid");
  expect(high.journey.equipped).toBe(null);
  expect(high.stones).toBe(132);
  const end = route(migrateSave(high), "bid pill pass3 debts pei next");
  expect(end.stones).toBe(4);
  expect(end.month).toBe(250);
  expect(end.qiJourney.narrative.pursuit).toBe("returned");
  const revisit = route(end, "revisit back");
  expect(revisit.month).toBe(end.month);
  expect(revisit.realm).toBe(1);
  expect(activeVolume(revisit)).toBe(false);
});
it("车行竞索交割、押物归还与拒绝卖借物", () => {
  const s = route(
    enter(),
    "blade pledge win teach push win save wage cordSale",
  );
  const bought = route(s, "raise");
  expect(bought.stones).toBe(s.stones - 24);
  expect(economy(bought).cord).toBe("me");
  const yan = route(s, "let");
  expect(yan.stones).toBe(s.stones);
  expect(economy(yan).cash.yan).toBe(6);
  expect(offers(route(yan, "friends")).some((x) => x.id === "loan")).toBe(
    false,
  );
  const borrowed = route(enter(), "breath pass tail save friends pledgeLoan");
  expect(economy(borrowed).cord).toBe("me");
  expect(offers(borrowed).some((x) => x.id === "cordSale")).toBe(false);
});
it("托管有期限，守约交丹、私拆封印走向不同", () => {
  const s = route(enter(7085, true), sectRun + " hold");
  const honored = route(s, "debts waitSeal giveSeal");
  expect(honored.pills).toBe(0);
  expect(honored.story.choice).toBe("gift");
  const stolen = route(s, "work pick refine base base sit sit pill");
  expect(stolen.qiJourney.volume!.flags.chiDebt).toBe(true);
  expect(stolen.story.luchi).toBe("distant");
});

it("未护腕的陆迟败关后也去黑风岭，付护送费则芝只归他", () => {
  const prefix = sectRun
    .replace("sit show sit yes", "sit show sit no")
    .replace("win brace", "win rush");
  const s = route(
    enter(7085, true),
    prefix + " gift work pick refine base base dose hill win true",
  );
  expect(s.qiJourney.volume!.flags.fail).toBe(true);
  const together = route(s, "escort");
  expect(economy(together).north).toBe("chi");
  expect(economy(together).cash.chi).toBe(economy(s).cash.chi - 12);
  expect(together.stones).toBe(s.stones + 12);
  expect(together.pills).toBe(0);
  expect(route(together, "work job8 work job4").story.luchi).toBe("foundation");
  expect(route(s, "match win").qiJourney.volume!.flags.herb).toBe(true);
});
it("严策离世后缺席，案底影响押车，经收殓与追偿后重新接活", () => {
  const s = route(
    enter(),
    spring + " strike win kill sell work pick refine yield work",
  );
  expect(offers(s).find((x) => x.id === "caravan")?.blocked).toBeTruthy();
  const cleared = route(
    s,
    "job8 debts cart work job8 debts bury debts atone work caravan win",
  );
  expect(cleared.qiJourney.volume!.flags.atoned).toBe(true);
  const t = route(cleared, "work job8 yes work job8");
  expect(economy(t).vault).toBe(0);
});
it("离船前可追丹，严策服丹之后追不上了", () => {
  const before = route(
    enter(),
    spring + " " + meeting.split(" enter share")[0],
  );
  const late = route(
    before,
    Array(6).fill("work job8").join(" ") +
      " enter share guard copy flow trick friend win",
  );
  expect(offers(late).some((x) => x.id === "pursue")).toBe(true);
  expect(route(late, "bargain brace self").pills).toBe(1);
  const gone = route(
    before,
    Array(7).fill("work job8").join(" ") +
      " enter share guard copy flow trick friend win",
  );
  expect(gone.qiJourney.volume!.scene).toBe("split");
  expect(route(gone, "self").pills).toBe(0);
});

it("第166版原账照旧，不能从旧档伪造辨招记忆", () => {
  const s = route(enter(), spring);
  const old = { ...beforeAtlas(s), version: 166 };
  expect(migrateSave(old)).toEqual(beforeAtlas(s));
  old.qiJourney.volume!.flags.fieldWard = true;
  expect(() => migrateSave(old)).toThrow();
});
it("裴逐风分走半枢，交割时巩砚扣回索款，陆迟的旧约能在山中兑现", () => {
  const s = route(atBottle(), "self");
  const sold = route(s, "work core");
  expect(sold.stones).toBe(s.stones - 7);
  expect(economy(sold).cash.cart).toBe(economy(s).cash.cart + 7);
  expect(sold.qiJourney.volume!.flags.broken).toBeFalsy();
  expect(offers(route(sold, "work")).some((x) => x.id === "core")).toBe(false);
  const paid = route(migrateSave(sold), "keepWord");
  expect(paid.story.luchi).toBe("companion");
  expect(paid.pills).toBe(0);
  expect(offers(paid).some((x) => x.id === "keepWord")).toBe(false);
});
it("保留阵枢到御剑后能参悟一次，不可重复交售", () => {
  const flight = route(
    atBottle(),
    "self work pick refine work job8 work job8 base base sit sit sit sit sit sit pill pass3",
  );
  expect(flight.qiJourney.volume!.last).toContain("守台石傀");
  expect(flight.qiJourney.volume!.feedback).toContain("寿元 +100 年");
  expect(setting(flight).speech).not.toContain("悬在了崖外");
  for (const action of ["returnStone", "study", "cart"]) {
    const landed = route(flight, action);
    expect(landed.qiJourney.volume!.last).not.toContain("石傀的掌风");
    expect(landed.month).toBe(flight.month);
    expect(landed.log[1]?.text).toContain("守台石傀");
  }
  const joined = route(flight, "returnStone next");
  expect(joined.sense).toBe(flight.sense + 2);
  expect(joined.qiJourney.volume!.flags.core).toBeUndefined();
  expect(learned(joined, "flight")).toBe(true);
  const end = route(flight, "study next");
  expect(missed(flight, "flight")).toBe("");
  expect(learned(end, "flight")).toBe(true);
  expect(missed(route(flight, "cart next"), "flight")).toContain("未能复原");
  expect(visibleLead(flight, "golden")).toBe(true);
  expect(visibleLead(flight, "clearSky")).toBe(false);
  expect(end.sense).toBe(flight.sense + 1);
  expect(end.qiJourney.volume!.flags.core).toBeFalsy();
  expect(migrateSave(end)).toEqual(end);
});
it("守圃力竭留下幼根与前两合经验，主动撤退不获益", () => {
  const start = route(atBottle(), "gift work job8 dose plant dose grow");
  const run = route(start, "run");
  expect(run.qiJourney.volume!.flags.stump).toBeFalsy();
  expect(run.qiJourney.volume!.flags.fieldWard).toBeFalsy();
  const s = loseDuel(start);
  expect(s.qiJourney.volume!.flags.stump).toBe(true);
  const ready = route(s, "rest work job8");
  const plant = route(migrateSave(ready), "dose plant");
  expect(plant.stones).toBe(ready.stones - 12);
  expect(plant.qiJourney.volume!.date - plant.month).toBe(18);
  const duel = route(plant, "dose grow");
  const second = route(duel, "auto auto");
  expect(second.qiJourney.volume!.edge).toBe(2);
  expect(route(migrateSave(duel), "auto auto")).toEqual(second);
});

it("灯下互授，钱不足可夺穗，补齐工期才能领器", () => {
  const forge = route(
    enter(),
    spring + " fight run brook fern work pick refine",
  );
  expect(forge.stones).toBeLessThan(24);
  expect(offers(forge).find((a) => a.id === "contest")?.hint).toContain("作保");
  const gear = route(forge, "contest win");
  const sword = route(migrateSave(gear), "sword");
  expect(sword.journey.equipped).toBe("sword");
  const paid = economy(sword).cash.smith - economy(gear).cash.smith;
  expect(paid).toBe(gear.stones - sword.stones);
  expect(paid + 2 * (sword.month - gear.month - 3)).toBe(24);
  expect(sword.stones).toBeGreaterThanOrEqual(0);
  expect(offers(route(sword, "back gear")).some((a) => a.id === "vial")).toBe(false);
});
it("失信后仍能在内府交还原札，放走段厉可当场付钱请他出一次刀", () => {
  const door = route(
    enter(),
    spring +
      " " +
      meeting.replace("guard copy", "take own").split(" friend")[0],
  );
  expect(offers(door).some((a) => a.id === "honor")).toBe(true);
  const paid = route(door, "honor guard");
  expect(paid.qiJourney.volume!.book).toBe("lu");
  expect(paid.qiJourney.volume!.flags.lied).toBeFalsy();
  expect(economy(paid).cash.duan).toBe(economy(door).cash.duan + 8);
  expect(offers(paid).some((a) => a.id === "guard")).toBe(false);
  const returned = route(paid, "friend win duan brace self");
  expect(returned.qiJourney.volume!.flags.due).toBe(true);
  const repaid = route(returned, "repay");
  expect(repaid.stones).toBe(returned.stones);
  expect(repaid.month).toBe(returned.month + 8);
  expect(repaid.qiJourney.volume!.flags.broken).toBeFalsy();
  expect(offers(repaid).some((a) => a.id === "repay")).toBe(false);
});

it("试阵落败后师兄重演两招，换去护篓不会预知灵貂的招式", () => {
  let s = route(
    enter(7085, true),
    "spring pledge win teach push win save wage learn yes sit show sit yes sit sit orbit wait pass training sect",
  );
  s = loseDuel(s);
  expect(s.qiJourney.volume!.flags.sawGuard).toBe(true);
  const rested = route(migrateSave(s), "rest training");
  const other = route(rested, "medicine");
  expect(offers(other).find((a) => a.id === "auto")?.hint).not.toContain(
    "前两合",
  );
  const retry = route(rested, "sect");
  expect(offers(retry).find((a) => a.id === "auto")?.hint).toContain("前两合");
  expect(route(retry, "auto auto").qiJourney.volume!.edge).toBe(2);
});

function loseDuel(s: State) {
  const initial = s.qiJourney.volume!.loss;
  for (let i = 0; i < 10 && s.qiJourney.volume!.scene === "duel"; i++) {
    s = route(
      s,
      ["guard", "discern", "strike"][(s.qiJourney.volume!.roll + 1) % 3]!,
    );
  }
  expect(s.qiJourney.volume!.loss).toBe(initial + 1);
  return s;
}
it("重返石阵只能逐次记下两招，主动退阵不加深记忆", () => {
  const fight = route(
    enter(),
    spring + " " + meeting.split(" friend")[0] + " friend",
  );
  const first = loseDuel(fight);
  expect(first.qiJourney.volume!.flags.oldRoad).toBe(true);
  const retry = route(first, "rest enter enter");
  expect(route(retry, "run").qiJourney.volume!.flags.stoneEcho).toBeFalsy();
  const next = route(
    migrateSave(loseDuel(retry)),
    "rest enter enter auto auto",
  );
  expect(next.qiJourney.volume!.edge).toBe(2);
  expect(next.qiJourney.volume!.flags.stoneEcho).toBe(true);
});

describe("炼气接入公共战斗", () => {
  it.each(["blade", "spring", "breath"] as const)("初研 %s 遇到陆迟也能看到本门实得与修行去处", (main) => {
    const chosen = route(enter(), main);
    const start = route(chosen, "pass brace save wage");
    const name = { blade: "听松剑经", spring: "长春诀", breath: "归元息" }[main];
    const move = { blade: "破绽反击", spring: "化药回春", breath: "凝神辨影" }[main];
    expect(chosen.qiJourney.volume!.feedback).toContain(name);
    expect(chosen.qiJourney.volume!.feedback).toContain(move);
    expect(offers(start).find(a => a.id === "learn")?.text).toContain(name);
    const end = route(start, "learn");
    const v = end.qiJourney.volume!;
    expect(v.scene).toBe("letter");
    expect(v.feedback).toContain(name);
    expect(v.feedback).toContain("破敌 " + readiness(start).damage + "→" + readiness(end).damage);
    expect(v.feedback).toContain("打坐通脉");
    expect(v.feedback).toMatch(/月 \+2.*石 -8.*草 -2/);
    expect(end.log[0]!.text).toContain(v.feedback);
    expect(migrateSave(JSON.parse(JSON.stringify(end)))).toEqual(end);
  });
  it("失手后才点明该如何拆招，行迹只记一次手动招名", () => {
    const s = route(enter(), "blade pledge");
    s.qiJourney.volume!.roll = 1;
    const next = route(s, "guard");
    expect(next.qiJourney.volume!.last).toContain("可用凝神辨影");
    expect(next.log[0]!.text.match(/守势化劲/g)).toHaveLength(1);
    expect(route(s, "discern").qiJourney.volume!.last).not.toContain("可用");
  });
  it("两招已破仍须撑到第三合，手动与自动都能对照上一合来招", () => {
    const start = route(enter(), "blade pledge");
    const before = start.qiJourney.volume!;
    const auto = route(start, "auto");
    expect(auto.qiJourney.volume!.last).toContain(tell(before));
    expect(auto.qiJourney.volume!.last).toContain(exchangeOptions(actions(start)).automatic!.name);
    const first = route(start, responses[before.roll % 3]!);
    const second = route(first, responses[first.qiJourney.volume!.roll % 3]!);
    expect(sparringGoal(second.qiJourney.volume!)).toContain("稳住最后一合");
    const end = route(migrateSave(second), "win");
    expect(end.qiJourney.volume!.feedback).toMatch(/3 合.*破招 3 次.*照夜篇.*辨影/);
    expect(end.journey.support).toBe("lantern");
    const gong = route(end, "teach push");
    expect(sparringGoal(gong.qiJourney.volume!)).toContain("破招 0/2");
    expect(route(gong, "run").qiJourney.volume!.feedback).not.toContain("破招");
    expect(sparringGoal({...before, turn: 2, edge: 0})).toContain("来不及");
    const bend = route(gong, "win");
    expect(offers(bend).find(a => a.id === "save")?.hint).toContain("护身诀替下照夜篇");
    const saved = route(bend, "save");
    expect(saved.qiJourney.volume!.feedback).toMatch(/照夜篇→护身诀.*护体.*坊市可换回/);
    expect(route(saved, "wage gear lantern").journey.support).toBe("lantern");
  });
  it("只给看得清、确能力竭的应招标险，暗招不泄露结果", () => {
    const s = route(enter(), "blade pledge");
    const v = s.qiJourney.volume!;
    v.hp = 2;
    v.roll = 2;
    expect(offers(s).find(a => a.id === "strike")?.hint).toContain("力竭");
    const lost = route(s, "strike");
    expect(lost.qiJourney.volume!.feedback).toContain("落败");
    expect(lost.qiJourney.volume!.last).toContain("力竭");
    v.roll = 98;
    expect(offers(s).find(a => a.id === "strike")?.hint).toBe("变招难测");
    expect(offers(s).find(a => a.id === "auto")?.hint).not.toContain("先用");
  });
  it("同场同招与公共引擎结算相同，自动只提交一个合法招式，读档不改变首招", () => {
    const s = route(enter(), "blade pledge");
    const v = s.qiJourney.volume!;
    const target = opponent(v),
      power = readiness(s, 1);
    const battle = {
      ...startBattle(power.hp, target.hp),
      maxHp: power.hp,
      maxEnemy: target.hp,
      combatScale: 1,
      enemyScale: 1,
    };
    expect(v.hp).toBe(battle.hp);
    const { automatic, choices } = exchangeOptions(actions(s));
    const strike = choices.find((x) => x.id === "strike")!;
    const result = executeBattleAction(
      battle,
      s.herbs,
      { resolution: "journey", turnLimit: 10 },
      () =>
        tacticalPreview(s, {
          encounter: { ...target, pattern: [responses[v.roll % 3]!] },
          move: "strike",
          battle,
          effect: "",
          useHerbs: false,
          counterplay: { foe: "human", realm: 0 },
        }),
      { move: "strike" },
    );
    expect(strike.result).toEqual(result);
    expect(route(s, "strike").qiJourney.volume).toMatchObject({
      hp: result!.battle.hp,
      enemy: result!.battle.enemy,
      turn: 1,
    });
    expect(choices.some((x) => x.id === "swordRush")).toBe(true);
    const played = route(s, "auto"),
      manual = route(migrateSave(s), automatic!.id);
    expect(played.qiJourney.volume).toEqual(manual.qiJourney.volume);
    expect(played.seed).toBe(manual.seed);
    expect(route(s, "auto").herbs).toBe(s.herbs);
  });
  it("同一守台石傀的压制、御器、修为和功法按原引擎变化", () => {
    function inspect(change: (s: State) => void) {
      const s = route(enter(), "blade");
      s.qi = 240;
      change(s);
      begin(actions(s), "lord");
      const { choices } = exchangeOptions(actions(s));
      return (id: string) => choices.find((x) => x.id === id)?.forecast;
    }
    const normal = inspect(() => {});
    const early = inspect((s) => {
      s.qi = 120;
    });
    const sword = inspect((s) => {
      s.journey.equipped = "sword";
      s.journey.relics.sword = 1;
    });
    const vial = inspect((s) => {
      s.journey.equipped = "vial";
      s.journey.relics.vial = 1;
    });
    const bell = inspect((s) => {
      s.treasures.equipped = ["bell"];
      s.treasures.owned.bell = 1;
    });
    const breath = inspect((s) => {
      s.journey.main = "breath";
      s.journey.known.push("breath");
    });
    const trained = inspect((s) => {
      s.mastery += 8;
    });
    expect(early("discern")!.damage).toBeLessThan(normal("discern")!.damage);
    expect(early("discern")!.incoming).toBeGreaterThan(
      normal("discern")!.incoming,
    );
    expect(sword("strike")!.damage).toBeGreaterThan(normal("strike")!.damage);
    expect(vial("discern")!.incoming).toBeLessThan(normal("discern")!.incoming);
    expect(bell("bellWard")).toBeDefined();
    expect(breath("discern")!.damage).toBeGreaterThan(
      normal("discern")!.damage,
    );
    expect(trained("discern")!.damage).toBeGreaterThan(
      normal("discern")!.damage,
    );
  });
  it("变招时默认安全停手，明确战到底也不能绕过禁招或用草上限", () => {
    const options = [
      {
        id: "guard",
        concealed: true,
        forecast: { damage: 2, incoming: 12, herbs: 0, healing: 0 },
      },
      {
        id: "springBloom",
        forecast: { damage: 3, incoming: 0, healing: 7, herbs: 1 },
      },
      {
        id: "strike",
        disabled: true,
        forecast: { damage: 5, incoming: 2, healing: 0, herbs: 0 },
      },
    ];
    const situation = {
      playerMax: 30,
      enemy: 30,
      enemyMax: 40,
      main: "spring",
      rules: { defend: false, recover: false, pursue: false },
    };
    expect(
      autoDecision(options, 10, "style", 0, undefined, situation),
    ).toBeUndefined();
    expect(
      autoDecision(options, 10, "style", 0, undefined, {
        ...situation,
        commitToEnd: true,
      })?.id,
    ).toBe("guard");
    expect(
      autoDecision(options.slice(1), 10, "style", 0, undefined, {
        ...situation,
        commitToEnd: true,
      }),
    ).toBeUndefined();
  });
  it("第167版交锋中途按剩余比例接回，保留回合、预兆、随机种子和钱物", () => {
    const s = route(enter(), "spring pledge guard");
    const v = s.qiJourney.volume!;
    v.hp = 50;
    v.enemy = 28;
    const old = { ...beforeAtlas(s), version: 167 };
    const next = migrateSave(old);
    expect(next.qiJourney.volume).toMatchObject({
      hp: 18,
      enemy: 28,
      turn: 1,
      roll: v.roll,
      prev: "guard",
    });
    expect(v.hp).toBe(50);
    expect(next.seed).toBe(s.seed);
    expect(next.stones).toBe(s.stones);
    expect(migrateSave(next)).toEqual(next);
    expect(route(next, "auto")).toEqual(route(migrateSave(old), "auto"));
  });
});

it("青木缚形逐合扣草，自动无权动用库存，缺药时不能强发", () => {
  const base = route(enter(), "spring pledge");
  const menu = offers(base);
  expect(menu.find(a => a.id === "auto")!.hint).not.toMatch(/草|药/);
  expect(menu.find(a => a.id === "guard")!.hint).not.toMatch(/草|药/);
  expect(menu.find(a => a.id === "springBind")!.hint).toMatch(/耗草 1 株.*催藤/);
  const options = exchangeOptions(actions(base));
  expect(
    options.choices.find((x) => x.id === "springBind")?.forecast.herbs,
  ).toBe(1);
  const next = route(base, "springBind");
  expect(next.herbs).toBe(base.herbs - 1);
  expect(next.qiJourney.volume!.feedback).toContain("草 -1");
  expect(next.qiJourney.volume!.turn).toBe(1);
  expect(next.qiJourney.volume!.prev).toBe("guard");
  expect(next.qiJourney.volume!.last).toContain("青木缚形");
  expect(route(migrateSave(base), "auto").herbs).toBe(base.herbs);
  base.herbs = 0;
  expect(offers(base).some((a) => a.id === "springBind")).toBe(false);
  expect(
    dispatch(base, {
      id: "no-herbs",
      type: "volume",
      step: base.qiJourney.volume!.step,
      action: "springBind",
    }),
  ).toBe(base);
});
it("交锋存档拒绝多记破招和超过敌人上限的气势，连战沿用上一场剩余气势", () => {
  const s = route(enter(), spring + " fight");
  const v = s.qiJourney.volume!;
  const max = v.enemy;
  v.enemy++;
  expect(validState(s)).toBe(false);
  v.enemy = max;
  v.edge = 1;
  expect(validState(s)).toBe(false);
  v.edge = 0;
  const second = route(s, "win");
  expect(second.qiJourney.volume!.foe).toBe("snake");
  expect(second.qiJourney.volume!.turn).toBe(0);
  expect(second.qiJourney.volume!.hp).toBeLessThan(v.hp);
  expect(migrateSave(second)).toEqual(second);
});

it.each([
  ["insightful", "moss", "medicine", "wander", "逆水步"],
  ["sturdy", "mortar", "ward", "medicine", "伏肩劲"],
  ["perceptive", "splitCone", "guide", "sect", "归绳听劲"],
] as const)(
  "男主首卷 · %s 的山祠所学只改对应历练首合，保留护腕",
  (apt, trace, method, trial, line) => {
    const comparison = [true, false].map((learned) => {
      let s = route(
        createPlayerGame(
          "江畔",
          method === "guide" ? "sword" : "wood",
          428,
          apt,
          "male",
        ),
        "look boat ashore",
      );
      for (const a of [
        "entry:unload",
        "entry:steady",
        "origin:life",
        "inspect",
        "depart",
        method,
        "prepare",
        "depart",
        ...(learned && trace !== "mortar" ? ["entry:" + trace] : []),
        "trail",
        ...(learned && trace === "mortar" ? ["entry:mortar"] : []),
        learned ? "rescueByClue" : "challenge",
        "return",
        "entry:seek",
        "entry:careful",
        ...(trial === "sect"
          ? ["entry:review", "entry:terms"]
          : ["entry:defer", "entry:contract"]),
      ])
        s = command(s, {
          type: a.includes(":") ? "qiJourney" : "adventure",
          action: a,
        } as Intent);
      if (trial === "sect") s = command(s, { type: "join", branch: "dan" });
      s = route(
        s,
        "breath pledge win teach brace save sell work pick yes learn",
      );
      for (let n = 0; n < 22 && s.qiJourney.volume!.scene !== "trial"; n++) {
        const choice = offers(s).find(
          (c) =>
            ["sit", "orbit", "wait", "pass", "training", "yes"].includes(
              c.id,
            ) && !c.blocked,
        );
        s = route(s, choice!.id);
      }
      expect(
        offers(s)
          .filter((a) => a.hint.includes("山祠所学"))
          .map((a) => a.id),
      ).toEqual(learned ? [trial] : []);
      const duel = route(s, trial);
      const quote = exchangeOptions(actions(duel)).choices.find(
        (c) => c.id === "guard",
      )!;
      const after = route(duel, "guard");
      expect(after.qiJourney.volume!.hp).toBe(quote.result.battle.hp);
      expect(after.qiJourney.volume!.enemy).toBe(quote.result.battle.enemy);
      expect(!!exchangeOptions(actions(after)).lesson).toBe(false);
      expect(
        route(migrateSave(JSON.parse(JSON.stringify(duel))), "auto"),
      ).toEqual(route(duel, "auto"));
      if (learned) {
        expect(quote.blocked).toBe(false);
        expect(quote.forecast.incoming).toBe(0);
        expect(after.qiJourney.volume!.last).toContain(line);
        expect(route(after, "win").qiJourney.volume!.last).toContain(line);
      }
      return after;
    });
    expect(comparison[0]!.seed).toBe(comparison[1]!.seed);
    expect(comparison[0]!.qiJourney.volume!.enemy).toBeLessThan(
      comparison[1]!.qiJourney.volume!.enemy,
    );
  },
);

it("渡口、选书、泉眼与一炉灵铁沿用同一门招式，泉眼只许悟一物", () => {
  const book = enter();
  expect(offers(book).find((a) => a.id === "breath")?.hint).toContain("分雨斩");
  const pool = route(
    book,
    spring.replace("blade", "breath").replace("save sell", "save wage"),
  );
  expect(offers(pool).filter((a) => a.id.startsWith("observe-"))).toHaveLength(
    3,
  );
  const read = route(pool, "observe-scaleDew");
  expect(read.qiJourney.volume!.last).toMatch(/分雨.*融会.*分雨斩/);
  expect([read.month, read.seed, read.herbs]).toEqual([
    pool.month,
    pool.seed,
    pool.herbs,
  ]);
  expect(offers(read).some((a) => a.id.startsWith("observe-"))).toBe(false);
  for (const action of ["observe-scaleDew", "observe-bladeChip"])
    expect(
      dispatch(read, {
        type: "volume",
        id: "repeat",
        action,
        step: read.qiJourney.volume!.step,
      }),
    ).toBe(read);
  const iron = route(
    migrateSave(JSON.parse(JSON.stringify(read))),
    "fight win win pull sell refine contest win",
  );
  const sword = offers(iron).find((a) => a.id === "sword")!;
  expect(sword.hint).toMatch(/分雨斩.*守后.*仅一炉/);
  const equipped = route(iron, "sword");
  expect(equipped.qiJourney.volume!.last).toContain("分雨斩");
  expect(equipped.month - iron.month).toBe(sword.months);
  expect(equipped.journey.equipped).toBe("sword");
});

it("初次约剑先说清三合两破，首炉先说明铸成即御", () => {
  const lamp = route(enter(), "blade");
  expect(setting(lamp).speech).toContain("破我两招");
  const gear = route(enter(), spring + " strike win shed plant work pick work shed refine contest win");
  for (const id of ["sword", "vial"]) {
    expect(offers(gear).find(x => x.id === id)?.hint).toContain("铸成即御");
    expect(route(gear, id).journey.equipped).toBe(id);
  }
});

it("打坐报实际进境，小周天前停步，通脉后教剑经追击", () => {
  const s = route(enter(), spring.split(" sit sit sit orbit")[0]!);
  const next = route(s, "sit");
  expect(next.qiJourney.volume!.last).not.toContain("悬剑");
  expect(next.qiJourney.volume!.feedback).toContain("距小周天还差 " + (119 - next.qi));
  const full = route(next, "sit sit");
  expect(full.qiJourney.volume!.feedback).toContain("可通小周天");
  const trained = route(full, "orbit wait pass");
  expect(trained.qiJourney.volume!.feedback).toContain("辨影后反击");
  expect(trained.qiJourney.volume!.feedback).toContain("炼气中期");
  const later = structuredClone(trained);
  later.qi = 240;
  later.qiJourney.gates = 1;
  later.stones = 0;
  expect(sittingGoal(later)).not.toContain("可探内府");
});

it("首炉剑瓶只报真实增伤与卸力，致命一击不报灵瓶挡伤", () => {
  const gear = route(enter(), spring + " strike win shed plant work pick work shed refine contest win");
  for (const id of ["sword", "vial"]) {
    const s = route(gear, id);
    expect(s.qiJourney.volume!.feedback).toContain(id === "sword" ? "破敌" : "护体");
    if (id === "vial") {
      expect(route(s, "back sit").qiJourney.volume!.last).not.toContain("悬剑");
    }
    const p = actions(s);
    begin(p, "copper");
    p.v.roll = 2;
    const row = exchangeOptions(p).choices.find(c => c.id === "strike")!;
    expect(row.relic()).toMatch(id === "sword" ? /听松灵剑.*伤敌 \+\d+/ : /归元灵瓶.*承伤 −\d+/);
    p.v.enemy = 1;
    expect(exchangeOptions(p).choices.find(c => c.id === "strike")!.relic()).toBe("");
  }
});

it("高一大境界时普通妖兽的正面扑击不穿护体，错招和同境仍要承伤", () => {
  const s = route(atBottle(), "self work pick refine work job8 work job8 base base sit sit sit sit sit sit pill pass3");
  const preview = (realm: 0 | 1, move: "guard" | "strike") => tacticalPreview(s, {
    battle: startRealmBattle(s, readiness(s).hp, 999, realm),
    encounter: { realm, stage: 0, hp: 999, attack: 12, pattern: ["guard"] },
    move, effect: "", useHerbs: false,
    counterplay: { foe: "beast", realm },
  })!;
  expect(preview(0, "guard").incoming).toBe(0);
  expect(preview(0, "guard").note).toContain("护体灵光");
  expect(preview(1, "guard").incoming).toBeGreaterThan(0);
  expect(preview(0, "strike").incoming).toBeGreaterThan(0);
});

it("通脉后主修连招依靠上一合，剑经追击、归元卸力、长春回气", () => {
  const s = route(enter(), spring.split(" training medicine")[0]!);
  for (const [main, prep, move, roll] of [
    ["blade", "discern", "strike", 2],
    ["breath", "guard", "discern", 1],
    ["spring", "strike", "guard", 0],
  ] as const) {
    s.journey.main = main;
    const p = actions(s);
    begin(p, "marten");
    p.v.hp -= 5;
    p.v.turn = 1;
    p.v.roll = roll;
    const play = (prior: typeof prep | typeof move) => {
      p.v.prev = prior;
      return exchangeOptions(p).choices.find(x => x.id === move)!.result;
    };
    const plain = play(move), linked = play(prep);
    if (main === "blade") expect(linked.damage).toBeGreaterThan(plain.damage);
    if (main === "breath") expect(linked.incoming).toBeLessThan(plain.incoming);
    if (main === "spring") expect(linked.healing).toBeGreaterThan(plain.healing);
  }
});
