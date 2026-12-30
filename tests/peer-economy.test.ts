import { beforeAtlas } from "./before-atlas";
import { beforeAll, expect, it } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { run } from "../docs/verification/high-1229/play";
import { opportunity } from "../src/economy/market";
import { highView } from "../src/high-realms/rules";
import { fundingOptions } from "../src/economy/funding";
import { holdings, transfer } from "../src/economy/holdings";
import {
  active,
  get,
  purse,
  change,
  cast,
  pay,
  owns,
  taken,
} from "../src/economy/peers/house";
import { seasonOfPeers, settlePast } from "../src/economy/peers/seasons";
import { contenders } from "../src/economy/peers/contests";
import { journeys, offerNote } from "../src/economy/peers/report";
import { attunement } from "../src/equipment/attunement";
const at: Record<string, State> = {};
function command(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", id: "peer-" + step, step, action });
}
function act(s: State, ...actions: string[]) {
  for (const action of actions) {
    const n = command(s, action);
    if (n === s || !validState(n))
      throw Error(
        [s.high?.scene, action, s.month, s.stones, offerNote(s)].join("/"),
      );
    s = migrateSave(JSON.parse(JSON.stringify(n)))!;
  }
  return s;
}
beforeAll(() => {
  run(
    "blade",
    56231,
    "friend",
    (s) => {
      if (!s.high!.duel) at[s.high!.scene] ??= s;
    },
    {
      ford: ["sail"],
      oldBlade: ["leaveSword"],
      separateTide: ["ownWay"],
      stele: ["readWithSu", "work4"],
    },
  );
}, 30000);
it("旧档沿用竞价钱袋，第一次行动只移交原有上品，不补做过往买卖", () => {
  const old = structuredClone(at.emerge!);
  delete old.estate!.peers;
  old.estate!.history!.reserve.qin = 2;
  const s = migrateSave({ ...beforeAtlas(old), version: 179 })!;
  expect(s.estate!.peers).toBeUndefined();
  const n = act(s, "medicine");
  expect(n.high!.funds).toEqual(s.high!.funds);
  expect(n.estate!.history!.reserve.qin).toBe(0);
  expect(purse(n, "qin").upper).toBe(2);
  expect(n.estate!.peers!.deals).toEqual({});
  expect(get(n, "qin")!.earned).toBe(0);
});
it("近况与报价只读，同一段闭关按月收支一致，洞府、重炼与突破各用本人的钱", () => {
  const s = at.emerge!,
    before = structuredClone(s);
  expect(journeys(s).some((r) => r.cultivation.includes("逆水刀诀"))).toBe(
    true,
  );
  offerNote(s);
  highView(s);
  expect(s).toEqual(before);
  const a = act(s, "work36"),
    b = act(s, "work12", "work12", "work12");
  expect(a.estate!.peers).toEqual(b.estate!.peers);
  expect(a.high!.funds).toEqual(b.high!.funds);
  const h = get(a, "qin")!;
  expect(h.spent).toBeGreaterThan(0);
  expect(h.tool + h.art).toBeGreaterThan(0);
  expect(h.level).toBeGreaterThan(0);
  const p = purse(a, "qin");
  expect(p.lower + 100 * p.middle).toBe(change(a, "qin"));
  expect(pay(a, "qin", change(a, "qin") + 1)).toBe(false);
  expect(purse(a, "qin")).toEqual(p);
});
it("同一截剑砂，出价者的余额决定归属。相让、买断、合取按实际份额各付一次", () => {
  const s = structuredClone(at.assembly!);
  s.stones += 6000;
  const { id, offer } = contenders(s, "sand")[0]!,
    n = change(s, id);
  const t = act(s, "yield-sand");
  expect(owns(t, id, "sand")).toBe(true);
  expect(change(t, id)).toBe(n - offer);
  expect(command(t, "yield-sand")).toBe(t);
  expect(get(t, id)!.relation).toBeGreaterThan(get(s, id)!.relation);
  const b = act(s, "take-sand");
  expect(b.stones).toBe(s.stones - offer - 300);
  expect(change(b, id)).toBe(n);
  expect(taken(b, "sand")).toBe(true);
  expect(get(b, id)!.relation).toBeLessThan(get(s, id)!.relation);
  get(s, id)!.relation = 1;
  const joint = act(s, "share-sand");
  expect(joint.stones).toBe(s.stones - offer / 2);
  expect(change(joint, id)).toBe(n - offer / 2);
  pay(s, id, n);
  expect(contenders(s, "sand")[0]?.id).not.toBe(id);
});
it("同一对手与种子换法宝，自动斗法读取真实装备，胜败都不能重领", () => {
  const start = structuredClone(at.assembly!);
  const id = contenders(start, "sand")[0]!.id;
  const duel = act(start, "challenge-sand");
  expect(duel.high!.duel!.name).toBe(cast[id][0]);
  const quote = (level: number) => {
    const s = structuredClone(duel);
    get(s, id)!.tool = level;
    let damage = 0;
    attunement(s, "guard", "guard", "human", (d) => (damage += d));
    return damage;
  };
  expect(quote(2)).toBeLessThan(quote(0));
  let n = duel;
  while (n.high!.duel) n = act(n, "auto");
  expect(["won", "lost"]).toContain(n.estate!.peers!.deals.sand?.way);
  expect(command(n, "challenge-sand")).toBe(n);
  expect(owns(n, id, "sand")).not.toBe(taken(n, "sand"));
});
it("归墟晶心只有一枚，得主付上品。无钱的道友不能垫付或助阵", () => {
  const s = at.keys!,
    { id, offer } = contenders(s, "gem")[0]!;
  const a = purse(s, id),
    b = act(s, "yield-gem");
  expect(purse(b, id).supreme).toBe(a.supreme + 1);
  expect(holdings(b)).toEqual(holdings(s));
  expect(a.upper - purse(b, id).upper).toBe(
    offer - Number(!!b.estate!.peers!.deals.gem!.partner),
  );
  const poor = structuredClone(b);
  get(poor, id)!.upper = 0;
  expect(command(poor, "favor-" + id)).toBe(poor);
  const rich = structuredClone(b);
  get(rich, id)!.upper = 2;
  get(rich, id)!.relation = 2;
  rich.high!.focus = 0;
  rich.high!.tries = 1;
  expect(opportunity(highView(rich))?.id).toMatch(/^favor-/);
  const broke = structuredClone(rich);
  transfer(broke, -broke.stones);
  const { list } = highView(broke);
  expect(
    fundingOptions(
      list,
      list.find((a) => a.id === "focus")!,
    )[0]!.id,
  ).toMatch(/^favor-/);
  expect(opportunity(highView(broke))?.id).toMatch(/^favor-/);
  const aided = act(rich, "favor-" + id);
  expect(purse(aided, id).upper).toBe(1);
  expect(aided.high!.focus).toBe(2);
  expect(command(aided, "favor-" + id)).toBe(aided);
});
it("北台身故，阮芷只承接一份旧产，身故者停业，合籍旧人记下暗伏", () => {
  const s = structuredClone(at.north!),
    n = structuredClone(s);
  const sum = change(s, "he") + change(s, "ruan"),
    upper = purse(s, "he").upper + purse(s, "ruan").upper;
  n.high!.marks.push("heDead", "suHe", "ambushHe");
  settlePast(n, s);
  settlePast(n, n);
  expect(get(n, "ruan")!.inherited).toBe(true);
  expect(get(n, "su")!.relation).toBeLessThan(get(s, "su")!.relation);
  expect(change(n, "ruan")).toBe(sum);
  expect(purse(n, "ruan").upper).toBe(upper);
  expect(change(n, "he")).toBe(0);
  expect(active(n, "he")).toBe(false);
  const h = structuredClone(get(n, "he"));
  for (let i = 0; i < 60; i++) {
    n.month++;
    seasonOfPeers(n);
  }
  expect(get(n, "he")).toEqual(h);
});
it("合籍时贺崇愿添资，若晶心落给婉宁，两只钱袋都要扣", () => {
  const s = structuredClone(at.keys!);
  s.high!.marks.push("suHe");
  get(s, "he")!.upper = 3;
  get(s, "su")!.upper = 6;
  const lead = contenders(s, "gem")[0]!;
  expect(lead.id).toBe("su");
  expect(lead.partner).toBe("he");
  expect(
    contenders(s, "gem").filter((row) => row.partner === "he"),
  ).toHaveLength(1);
  highView(s)
    .list.find((a) => a.id === "yield-gem")!
    .run();
  expect(purse(s, "he").upper).toBe(2);
  expect(purse(s, "su").upper).toBe(7 - lead.offer);
});
it("封泉需先得灵物、付足上品，三十年后只凝晶一次", () => {
  const s = structuredClone(at.emerge!);
  const h = get(s, "que")!;
  s.estate!.peers!.deals.fire = {
    rival: "que",
    way: "passed",
    month: s.month,
    price: 2,
    partner: "",
  };
  h.next = s.month;
  h.level = 2;
  h.upper = 3;
  h.art = 2;
  h.tool = 2;
  h.coins = 24000;
  s.month += 3 - (s.month % 3);
  seasonOfPeers(s);
  expect(h.invested).toBe(s.month);
  expect(h.upper).toBe(0);
  for (let i = 0; i < 359; i++) {
    s.month++;
    seasonOfPeers(s);
  }
  expect(h.crystal).toBe(false);
  for (let i = 0; i < 450; i++) {
    s.month++;
    seasonOfPeers(s);
  }
  expect(h.used + h.supreme).toBe(1);
});
it("拒绝伪造极品、他人拍得不在场的机缘、负数和过早开泉", () => {
  for (const k of ["supreme", "upper", "tool", "crystal"] as const) {
    const s = structuredClone(at.keys!),
      h = get(s, "qin")!;
    if (k === "crystal") {
      h.crystal = true;
      h.invested = s.month;
    } else h[k] += k === "upper" ? -99 : 50;
    expect(validState(s)).toBe(false);
  }
  const s = structuredClone(at.keys!);
  s.estate!.peers!.deals.sand!.rival = "su";
  expect(validState(s)).toBe(false);
});

it("破七针后骆清商先疗伤，过原寻药日仍可存读，送玉可提前复出", () => {
  const s = structuredClone(at.seals!);
  const r = s.high!.lives!.frost!;
  r.due = s.month + 3;
  for (const k of ["su", "wen", "ji"] as const) pay(s, k, change(s, k));
  s.estate!.upper += 1;
  const a = highView(s).list.find((x) => x.id === "challenge-bud")!;
  expect(a.foe?.name).toBe("七针残阵");
  a.foe!.finish(true);
  const n = act(s, "work4");
  expect(n.high!.lives!.frost!.due).toBe(s.month + 36);
  const m = act(n, "settle-sect");
  expect(m.high!.lives!.frost!.due).toBe(s.month + 12);
  expect(get(m, "sect")!.wound).toBe(s.month + 12);
});
it("同档走北台两条路，贺崇生前为婉宁添资，暗伏则阮芷承剑、婉宁记仇", () => {
  function life(north: string) {
    let end: State | undefined;
    const r = run(
      "breath",
      64229,
      "friend",
      (s) => {
        if (s.high!.scene === "beyond") end = s;
      },
      {
        moon: ["giveName", "share"],
        ford: ["sail"],
        north: [north],
        he: ["give"],
        ridgeEnd: ["friend", "bye"],
        keys: ["grow", "share", "marrow", "seekSecond"],
        separateTide: ["ownWay"],
      },
    );
    expect(r.end).toBe("ascend");
    expect(r.marks).toContain("suHe");
    return end!.estate!.peers!;
  }
  const a = life("north"),
    b = life("blindSide");
  expect(a.deals.gem?.partner).toBe("he");
  expect(b.deals.gem?.partner).toBe("");
  expect(b.people.ruan!.inherited).toBe(true);
  expect(b.people.su!.relation).toBeLessThan(0);
  expect(a.people.su!.relation).toBeGreaterThan(0);
}, 30000);
