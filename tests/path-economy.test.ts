import { beforeAtlas } from "./before-atlas";
import { SAVE_VERSION } from "../src/save-version";
import { describe, it, expect, beforeAll } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { highView } from "../src/high-realms/rules";
import {
  holdings,
  transfer,
  short,
  account,
  record,
  knows,
} from "../src/economy/holdings";
import { demand, wage } from "../src/economy/livelihood";
import { opportunity } from "../src/economy/market";
import { fundingOptions, fundingPlans } from "../src/economy/funding";
import { build, built } from "../src/abode/state";
import { remains } from "../src/household/after";
import { view } from "../src/second-volume/rules";
import { attunement } from "../src/equipment/attunement";

const at: Record<string, State> = {};
function command(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", action, step, id: "economy-" + step });
}
function act(s: State, ...ids: string[]) {
  for (const id of ids) {
    const next = command(s, id);
    if (next === s || !validState(next))
      throw Error(
        [
          s.high?.scene ?? s.second?.scene,
          id,
          s.month,
          s.stones,
          JSON.stringify(holdings(s)),
        ].join("/"),
      );
    s = migrateSave(JSON.parse(JSON.stringify(next)))!;
  }
  return s;
}
beforeAll(() => {
  run(
    "blade",
    56231,
    "friend",
    (s) => {
      const v = s.high!;
      at[v.scene + (v.duel ? "-duel" : "")] ??= s;
    },
    {
      ford: ["sail"],
      oldBlade: ["leaveSword"],
      separateTide: ["ownWay"],
      stele: ["readWithSu", "work4"],
    },
  );
  journey("blade", 3571, "fair", (s) => {
    if (
      s.second!.scene === "commission" &&
      view(s).list.some((x) => x.id === "openShop")
    )
      at.workshop ??= s;
  });
});
describe("四境家计", () => {
  it("旧存档保留零钱，不凭空生成上品、洞府与托付", () => {
    const old = structuredClone(at.assembly!);
    delete old.estate;
    const s = migrateSave({ ...beforeAtlas(old), version: 177 })!;
    expect(s.version).toBe(SAVE_VERSION);
    expect(holdings(s)).toEqual({
      lower: old.stones,
      middle: 0,
      upper: 0,
      supreme: 0,
    });
    expect(s.abode).toBeUndefined();
    expect(() =>
      migrateSave({ ...beforeAtlas(at.assembly), version: 177 }),
    ).toThrow();
    const a = account(s);
    a.middle = 1 + s.stones;
    expect(validState(s)).toBe(false);
    a.middle = 0;
    a.supreme = 1;
    expect(validState(s)).toBe(false);
  });
  it("研方已满再开坊也可留传承。卖断由晴川行真付，不能兼得", () => {
    const s = structuredClone(at.workshop!);
    s.study = 4;
    const offer = act(s, "work3", "openShop");
    const kept = act(offer, "keepShop");
    expect(kept.study).toBe(4);
    expect(built(kept, "pool")).toBe(true);
    expect(command(kept, "sellShop")).toBe(kept);
    const sold = act(offer, "sellShop");
    expect(sold.stones - offer.stones).toBe(200);
    expect(sold.second!.cash.hall).toBeLessThan(offer.second!.cash.hall);
    expect(built(sold, "pool")).toBe(false);
  });
  it("一个月不再得一万六，批量不加价。普通工钱不能直接抵上品", () => {
    const s = at.emerge!,
      one = act(s, "work1"),
      year = act(s, "work12");
    expect(one.stones - s.stones).toBe(wage(s).amount);
    expect(wage(s).amount).toBeLessThan(16000);
    expect(year.stones - s.stones).toBe(12 * wage(s).amount);
    expect(holdings(year).upper).toBe(0);
    expect(short(year, 0, 1)).toContain("上品");
    expect(command(year, "breakUpper")).toBe(year);
    const x = act(year, "exchangeUpper");
    expect(holdings(x).upper).toBe(1);
    expect(demand(x).stock).toBe(2);
    const copy = structuredClone(x);
    transfer(copy, -copy.stones);
    expect(() => transfer(copy, -1)).toThrow();
    expect(holdings(copy).upper).toBe(1);
  });
  it("同阶闭关和做工不补委托，跨过关口才有新一批", () => {
    const s = act(at.emerge!, "commissionArt");
    expect(holdings(s).upper).toBe(2);
    expect(command(s, "commissionArt")).toBe(s);
    expect(demand(act(s, "work36")).orders).toBe(0);
    const r = act(at.middle!, "commissionArt", "grow");
    expect(demand(r).orders).toBe(0);
    expect(demand(at.keys!).orders).toBe(1);
  });
  it("拖过拍期会真失去铜骨，收走它的人扣款，不能再进场", () => {
    const s = at.auction!,
      t = act(s, "work4", "work4");
    expect(t.high!.scene).toBe("assembly");
    expect(knows(t, "auctionLost")).toBe(true);
    expect(t.high!.funds[t.high!.rival]).toBeLessThan(
      s.high!.funds[t.high!.rival],
    );
    expect(command(t, "bid")).toBe(t);
  });
  it("聚灵缩短闭关，转养药园舍弃行功，收成跟年月且不能重领", () => {
    const s = act(at.assembly!, "work36", "build-array");
    const time = (q: State) =>
      highView(q).list.find((c) => c.id === "grow")!.months;
    expect(time(s)).toBeLessThan(time(at.assembly!));
    const garden = act(s, "build-garden", "spring-crop");
    expect(time(garden)).toBe(time(at.assembly!));
    const fruit = act(garden, "grow");
    expect(fruit.abode!.fruit).toBeGreaterThan(0);
    const sold = act(fruit, "cropSell");
    expect(sold.stones - fruit.stones).toBe(1200);
    expect(sold.abode!.fruit).toBe(fruit.abode!.fruit - 1);
    const fake = structuredClone(sold);
    fake.abode!.built.push("garden");
    expect(validState(fake)).toBe(false);
  });
  it("同一战局只改传承和法宝，首合结算随之改变，卸下不触发", () => {
    const s = structuredClone(at["north-duel"]!);
    const a = account(s);
    a.art = 1;
    a.runes.tideBlade = 1;
    s.treasures.artifacts = ["tideBlade"];
    const probe = () => {
      const notes: string[] = [];
      attunement(s, "strike", "strike", "human", (_x, _y, line) =>
        notes.push(line),
      );
      return notes;
    };
    expect(probe()).toEqual(expect.arrayContaining(["剑意留痕", "破罡"]));
    s.treasures.artifacts = [];
    expect(probe()).not.toContain("破罡");
    a.art = 0;
    expect(probe()).not.toContain("剑意留痕");
  });
  it("炉债按年月结算，偿清归还本人，失约不再借", () => {
    const s = at.emerge!,
      b = act(s, "borrowQin");
    expect(b.high!.funds.qin).toBe(s.high!.funds.qin - 10000);
    expect(opportunity(highView(b))?.id).toBe("repayQin");
    const paid = act(b, "repayQin");
    expect(paid.high!.funds.qin).toBe(s.high!.funds.qin);
    const late = act(b, "work36", "work36", "work36", "work36");
    expect(knows(late, "brokenWord")).toBe(true);
    expect(command(late, "borrowQin")).toBe(late);
    expect(command(late, "repayQin")).toBe(late);
  });
  it("本门旧物可改用整枚上品，通关不扣两份", () => {
    let start: State | undefined;
    run("blade", 38359, "friend", (s) => {
      if (s.high!.scene === "late" && !s.high!.trip && !highView(s).list.some(a=>a.id==="force" && a.blocked.includes("渡界"))) start ??= s;
    });
    expect(start!.high!.marks.some((m) => m === "flame" || m === "iron")).toBe(
      true,
    );
    const s = act(start!, "commissionArt", "work12", "exchangeUpper");
    const n = act(s, "offerUpper");
    expect(n.stones).toBe(s.stones);
    expect(holdings(n).upper).toBe(holdings(s).upper - 3);
    expect(n.high!.destiny).toBe("force");
  });
  it("府印与养阵钱在最后一步交付，飞升后不可重领", () => {
    const s = act(at.one!, "commissionArt", "build-array", "will-partner");
    expect(s.abode!.entrusted).toBe("partner");
    expect(command(s, "will-school")).toBe(s);
    const before = structuredClone(at.beyond!);
    before.abode = structuredClone(s.abode);
    const end = act(before, "ascend");
    expect(end.result).toContain("府印");
    expect(end.high!.funds.qin - before.high!.funds.qin).toBe(10000);
    expect(command(end, "ascend")).toBe(end);
  });
  it("婉宁先渡后府印归山门，留在人间时仍可接印", () => {
    const plans = ["commissionArt", "build-array", "will-partner"];
    let gate!: State;
    let beyond!: State;
    run(
      "blade",
      1937,
      "fair",
      (s, action) => {
        if (action === "suFirst") gate = s;
        if (action === "ascend") beyond = s;
      },
      {},
      (s) => (s.high!.scene === "one" ? plans.shift() : undefined),
    );
    const owner = (s: State) =>
      remains(s).find((row) => row.title === "府印落谁手")?.body;
    expect(gate.abode!.entrusted).toBe("partner");
    const stayed = act(gate, "stay", "confirmStay");
    expect(stayed.high!.funds.su - gate.high!.funds.su).toBe(10000);
    expect(owner(stayed)).toContain("苏婉宁把府印");
    expect(beyond.high!.marks).toContain("firstSu");
    const end = act(beyond, "ascend");
    expect(end.high!.funds.su).toBe(beyond.high!.funds.su);
    expect(end.result).toContain("重归山门");
    expect(owner(end)).toContain("守阁弟子把府印");
  });
});

it("抢泉、守泉都走自动斗法，租出五年只结算一回，凝晶满三十年只能取一次", () => {
  function fight(base: State, source: string) {
    let x = act(
      base,
      "work36",
      "work36",
      "focus",
      "focus",
      "focus",
      "focus",
      source,
    );
    while (x.high!.duel) x = act(x, "auto");
    return x;
  }
  const own = fight(at.valley!, "vein");
  expect(own.high!.council!.seats.valley?.owner).toBe(3);
  expect(command(own, "spring-crystal")).toBe(own);
  const leased = act(own, "spring-sell", "work36", "work12", "work12");
  expect(holdings(leased).upper - holdings(own).upper).toBe(3);
  expect(holdings(act(leased, "work36")).upper).toBe(holdings(leased).upper);
  const defended = fight(own, "defendSpring");
  expect(knows(defended, "guarded")).toBe(true);
  const house = structuredClone(defended);
  build(house, "pool");
  const stock = act(house, "spring-sword", "work36");
  const shipment = act(stock, "deliverStock");
  expect(holdings(shipment).upper - holdings(stock).upper).toBe(3);
  expect(demand(shipment).orders).toBe(0);
  const soon = act(defended, "spring-crystal", ...Array(9).fill("work36"));
  expect(holdings(soon).supreme).toBe(0);
  const ripe = act(soon, "work36");
  expect(holdings(ripe).supreme).toBe(1);
  expect(command(ripe, "spring-crystal")).toBe(ripe);
});
it("同一场斗法同一种子，研习首式前后实算失血不同", () => {
  const start = at["seals-duel"]!;
  const learned = structuredClone(start);
  account(learned).art = 1;
  const x = act(start, "strike"),
    y = act(learned, "strike");
  expect(y.seed).toBe(x.seed);
  expect(y.high!.duel!.enemy).toBeLessThan(x.high!.duel!.enemy);
  expect(y.qiJourney.volume!.last).toContain("剑意留痕");
});

it("五件小拍逐件扣款，读档不改出价，离场不能逃过对手已经举起的牌", () => {
  const start = structuredClone(at.auction!);
  transfer(start, 12000);
  const bid = act(start, "lot-ore"),
    h = bid.estate!.history!;
  expect(bid.stones).toBe(start.stones);
  expect(h.price).toBe(1200);
  const who = h.bidder;
  if (!who) throw Error("没有对手");
  const pass = act(bid, "pass-ore");
  expect(pass.high!.funds[who]).toBeLessThan(bid.high!.funds[who]);
  expect(pass.estate!.history!.lot.ore).toBe(who);
  expect(command(pass, "pass-ore")).toBe(pass);
  const out = act(bid, "bid");
  expect(out.estate!.history!.lot.ore).toBe(who);
  expect(Object.keys(out.estate!.history!.lot)).toHaveLength(5);
  let s = act(pass, "pass-map", "pass-scroll");
  for (let i = 0; i < 8 && !s.estate?.history?.lot.seed; i++)
    s = act(s, "lot-seed");
  expect(s.estate!.history!.lot.seed).toBe("me");
  expect(s.stones).toBeLessThan(start.stones);
  expect(command(s, "lot-seed")).toBe(s);
});
it("有园药不等于有还神莲，早采与留种不可两得", () => {
  const start = structuredClone(at.assembly!);
  transfer(start, 12000);
  const a = act(start, "build-garden", "work36", "work36", "work36", "work12");
  expect(a.abode?.fruit).toBe(1);
  expect(command(a, "cropBarter")).toBe(a);
  const b = structuredClone(a);
  b.estate!.history!.lot.seed = "me";
  const young = act(b, "sowLotus", "work36", "work36", "work36", "work12");
  const rest = act(young, "spring-rest", "work36");
  expect(rest.estate!.history!.age).toBe(120);
  const picked = act(rest, "pickLotus");
  expect(picked.herbs).toBe(rest.herbs + 6);
  expect(command(picked, "sowLotus")).toBe(picked);
  expect(command(picked, "pickLotus")).toBe(picked);
});
it("客卿离器十年，期满只结一次，提前召回不领酬", () => {
  const s = act(at.emerge!, "commissionArt", "duty-guest");
  const k = s.estate!.history!.station;
  expect(k).toBeTruthy();
  expect(s.treasures.artifacts).not.toContain(k);
  expect(command(s, "gear" + k)).toBe(s);
  const recall = act(s, "recallAnchor");
  expect(recall.estate!.upper).toBe(s.estate!.upper - 1);
  const paid = act(s, "work36", "work36", "work36", "work12");
  expect(paid.estate!.upper).toBe(s.estate!.upper + 5);
  expect(act(paid, "work36").estate!.upper).toBe(paid.estate!.upper);
  expect(act(paid, "gear" + k).treasures.artifacts).toContain(k);
});
it("旧档不补造养器胜绩，极品不得伪造、重领或同时镇阵和赠人", () => {
  const old = structuredClone(at.emerge!);
  delete old.estate!.history;
  delete old.estate!.peers;
  const base = migrateSave({ ...beforeAtlas(old), version: 178 })!;
  expect(base.estate!.history).toBeUndefined();
  const later = structuredClone(at.one!);
  transfer(later, 10000, 130);
  const gem = act(later, "supremeSale", "build-array");
  expect(gem.estate!.supreme).toBe(1);
  const locked = act(gem, "build-cavern");
  expect(locked.estate!.supreme).toBe(0);
  expect(command(locked, "beacon")).toBe(locked);
  const used = act(locked, "unseatCavern", "beacon");
  expect(command(used, "unseatCavern")).toBe(used);
  expect(command(used, "supremeSale")).toBe(used);
  used.estate!.supreme++;
  expect(validState(used)).toBe(false);
});
it("本命器只择一件，未养足年月和胜绩不得点灵", () => {
  const s = structuredClone(at.emerge!);
  transfer(s, 0, 10);
  const owner = act(s, "refine-tideSeal2", "temper-tideSeal");
  expect(owner.treasures.artifacts).toContain("tideSeal");
  expect(command(owner, "wakeSoul")).toBe(owner);
  expect(command(owner, "spirit-tideSeal")).toBe(owner);
  const copy = structuredClone(owner);
  copy.estate!.history!.events.push("trueName");
  expect(validState(copy)).toBe(false);
});
it("重炼子印可离府镇脉，十年后收回，不夺走主印的御使资格", () => {
  const base = structuredClone(at.emerge!);
  transfer(base, 0, 20);
  const ready = act(base, "refine-tideSeal2", "temper-tideSeal");
  ready.estate!.history!.victories = 1;
  const forged = act(ready, "reforge", "anchor-tideSeal");
  expect(forged.treasures.artifacts).toContain("tideSeal");
  expect(command(forged, "reforge")).toBe(forged);
  const end = act(forged, "work36", "work36", "work36", "work12");
  expect(end.estate!.upper - forged.estate!.upper).toBe(5);
  expect(end.treasures.artifacts).toContain("tideSeal");
  expect(command(end, "anchor-tideSeal")).toBe(end);
});
it("兼修只取一门，悟道后照旧以本门修炼", () => {
  const s = structuredClone(at.emerge!);
  transfer(s, 0, 20);
  const a = act(
    s,
    "work4",
    "build-study",
    "studyArt",
    "studyArt",
    "also-spring",
  );
  expect(a.journey.main).toBe("blade");
  expect(command(a, "also-breath")).toBe(a);
  expect(a.estate?.history?.events).toContain("sideSpring");
});
it("一炉只容一器，让听雪先入炉便不能花钱立刻反悔", () => {
  const s = structuredClone(at.emerge!);
  transfer(s, 0, 12);
  const promise = act(s, "build-forge", "refine-tideSeal2", "yieldFire");
  expect(command(promise, "fixFire")).toBe(promise);
  expect(command(promise, "temper-tideSeal")).toBe(promise);
  expect(act(promise, "work36", "temper-tideSeal").estate!.upper).toBe(
    promise.estate!.upper,
  );
});

it("同一场护花战按相同年月对照，护山阵降低前两合的失血", () => {
  const source = structuredClone(at.assembly!);
  transfer(source, 12000, 3);
  source.estate!.history!.lot.seed = "me";
  const planted = act(
    source,
    "build-garden",
    "sowLotus",
    ...Array(20).fill("work36"),
  );
  const exposed = act(planted, "work4", "work1", "work1", "guardLotus");
  const ward = act(planted, "build-ward", "guardLotus");
  expect(exposed.seed).toBe(ward.seed);
  expect(exposed.month).toBe(ward.month);
  expect(ward.estate!.upper).toBe(0);
  const a = act(exposed, "strike"),
    b = act(ward, "strike");
  expect(b.qiJourney.volume!.last).toContain("护山大阵");
  expect(b.high!.duel!.hp).toBeGreaterThan(a.high!.duel!.hp);
});

it("按实际缺口给出工期，工钱到账后才由本人决定是否买，过期选项不能重用", () => {
  const s = structuredClone(at.sea!);
  transfer(s, -s.stones);
  const before = JSON.stringify(s);
  const { list } = highView(s);
  const quote = list.find((a) => a.id === "build-array")!;
  expect(quote.funding).toEqual({ work: "work8", need: 8 });
  expect(fundingOptions(list, quote).at(-1)!.id).toBe("work8");
  const same = { ...quote, id: "other" };
  const both = [...list, same];
  const plans = fundingPlans(both, new Set([quote.id, same.id]));
  expect([...plans.keys()]).toEqual([quote.id]);
  expect(plans.get(quote.id)).toMatchObject({ job: { id: "work8" }, full: true });
  expect([...fundingPlans(both, new Set([same.id])).keys()]).toEqual([same.id]);
  const longer = { ...quote, id: "longer", price: 6000, funding: { work: "work12", need: 12 } };
  const grouped = fundingPlans([...list, longer], new Set([quote.id, longer.id]));
  expect([...grouped.keys()]).toEqual([quote.id]);
  expect(grouped.get(quote.id)?.alternatives[0]?.target.id).toBe("longer");
  const limited = { ...quote, id: "limited", funding: { work: "work4", need: 8 } };
  expect(fundingPlans([limited, ...list], new Set([limited.id])).get(limited.id)?.full).toBe(false);
  expect(JSON.stringify(s)).toBe(before);
  const done = act(s, "work8");
  expect(done.month - s.month).toBe(8);
  expect(done.stones).toBe(4000);
  expect(done.high!.work - s.high!.work).toBe(8);
  expect(built(done, "array")).toBe(false);
  expect(act(done, "build-array").stones).toBe(0);
  expect(command(s, "work7")).toBe(s);
  expect(list.find((a) => a.id === "work8")!.quoteOnly).toBe(true);
  expect(act(s, "work4", "work4").stones).toBe(done.stones);
  expect(
    dispatch(done, {
      type: "volume",
      id: "stale",
      action: "work8",
      step: s.qiJourney.volume!.step,
    }),
  ).toBe(done);
  expect(command(at.auction!, "work8")).toBe(at.auction);
  expect(
    highView(at.auction!)
      .list.filter((a) => a.id.startsWith("work"))
      .every((a) => a.months <= 4),
  ).toBe(true);
});

it("同一场连败只减免首重推演，伤中合做与分做等价", () => {
  const s = structuredClone(at.assembly!);
  transfer(s, 12000);
  s.injury = 1;
  s.high!.focus = 0;
  s.high!.tries = 2;
  const a = act(s, "recoverArt");
  const b = act(s, "rest", "focus");
  expect(s.stones - a.stones).toBe(1200);
  expect(b.stones).toBe(a.stones);
  expect(b.month).toBe(a.month);
  const twice = act(a, "focus");
  expect(a.stones - twice.stones).toBe(2400);
  const together = act(s, "reviewPair");
  expect(together.injury).toBe(0);
  expect(together.high!.focus).toBe(2);
  expect([together.month, together.stones]).toEqual([twice.month, twice.stones]);
  expect(command(together, "reviewPair")).toBe(together);
  s.high!.tries = 1;
  expect(command(s, "reviewPair")).toBe(s);
});

it("以剑池交付商单消耗下一战剑势，与亲自接单不能兼得，旧坊名款能带到收徒时", () => {
  const start = structuredClone(at.assembly!);
  build(start, "pool");
  const ready = act(start, "spring-sword", "work36");
  const inherited = structuredClone(ready);
  record(inherited, "stocked", "seeded");
  const paid = act(inherited, "deliverStock");
  expect(paid.abode!.charge).toBe(0);
  expect(paid.month).toBe(ready.month);
  expect(paid.seed).toBe(ready.seed);
  expect(paid.stones - act(ready, "deliverStock").stones).toBe(1200);
  expect(command(paid, "commissionArt")).toBe(paid);
  expect(command(paid, "deliverStock")).toBe(paid);
  const other = act(ready, "commissionArt");
  expect(other.abode!.charge).toBe(1);
  expect(command(other, "deliverStock")).toBe(other);
  const elder = structuredClone(at.emerge!);
  transfer(elder, 20000);
  build(elder, "pool");
  const full = act(elder, "apprentice");
  record(elder, "stocked", "seeded");
  expect(act(elder, "apprentice").stones - full.stones).toBe(4000);
});

it("同一人认得亲手传过的起势，首合可换招，旁人不受影响", () => {
  const s = structuredClone(at["north-duel"]!);
  const d = s.high!.duel!;
  d.turn = 0;
  d.name = "秦照晚";
  s.high!.disclosures = [{ peer: "qin", stage: 1 }];
  const trace = (move: "guard" | "strike") => {
    const effects: number[] = [];
    attunement(s, move, "strike", "human", (out, incoming, line) => {
      if (line.includes("你传的起手")) effects.push(out, incoming);
    });
    return effects;
  };
  expect(trace("strike")).toEqual([-24, 8]);
  expect(trace("guard")).toEqual([-8, 0]);
  d.turn = 1;
  expect(trace("strike")).toEqual([]);
  d.turn = 0;
  d.name = "贺崇";
  expect(trace("strike")).toEqual([]);
});
