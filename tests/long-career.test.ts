import { build } from "../src/abode/state";
import { fundingOptions } from "../src/economy/funding";
import { beforeAll, describe, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { record, transfer } from "../src/economy/holdings";
import { formationCost } from "../src/economy/market";
import { retreatTerms } from "../src/high-realms/retreat";

function cmd(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", step, id: "age-" + step, action });
}
function act(s: State, action: string) {
  const next = cmd(s, action);
  expect(next).not.toBe(s);
  expect(validState(next)).toBe(true);
  return migrateSave(JSON.parse(JSON.stringify(next)));
}
const quote = (s: State, id: string) =>
  highView(s).list.find((a) => a.id === id)!;

describe("丹成后走过的年月", () => {
  const sites: Record<string, State> = {};
  const seen = new Set<string>();
  beforeAll(() => {
    for (const school of ["blade", "breath", "spring"]) {
      const r = run(school, 31897, "friend", (s) => {
        const v = s.high!;
        if (!v.duel) sites[school + v.scene] ??= s;
        for (const note of ["听松收锋", "借势出鞘", "长春回枝"]) {
          if (s.qiJourney.volume!.last.includes(note)) seen.add(school + note);
        }
      });
      expect(r.end).toBe("ascend");
      expect(r.month + 14 * 12).toBeGreaterThanOrEqual(601 * 12);
    }
  }, 30000);
  it("收锋再出剑与久守回枝各归本门，归元仍擅辨影", () => {
    expect(seen).toEqual(
      new Set(["blade听松收锋", "blade借势出鞘", "spring长春回枝"]),
    );
  });
  it("两处温火都占用六十年，成功出关才延寿，不能重复温养", () => {
    for (const k of ["bladeseals", "bladetest"]) {
      const s = sites[k]!;
      const q = quote(s, "nurture");
      expect(q.months).toBe(quote(s, "grow").months + 720);
      const t = act(s, "nurture");
      expect(t.age - s.age).toBe(q.months);
      expect(t.month - s.month).toBe(q.months);
      expect(t.limit - s.limit).toBe(120);
      expect(t.high!.focus).toBe(4);
      expect(t.outerSea.cultivation).toBe(t.high!.power);
      expect(cmd(t, "nurture")).toBe(t);
      const short = structuredClone(s);
      short.limit = short.age + q.months;
      expect(quote(short, "nurture").blocked).toContain("余寿不足");
      expect(cmd(short, "nurture")).toBe(short);
      expect(quote(short, "grow").blocked).toBe("");
    }
    expect(quote(sites.bladeassembly!, "nurture")).toBeUndefined();
    expect(quote(sites.blademiddle!, "nurture")).toBeUndefined();
  });
  it("八胜佩剑引泉缩短闭关，收剑后失去剑势，切走灵泉后恢复原阵费", () => {
    const s = structuredClone(sites.bladeseals!);
    transfer(s, 120000);
    const a = act(s, "build-array");
    expect(retreatTerms(a, 899).sword).toBe(true);
    const plain = act(a, "gearsword");
    expect(quote(a, "grow").months).toBeLessThan(quote(plain, "grow").months);
    const seven = structuredClone(a);
    seven.high!.wins = 7;
    expect(retreatTerms(seven, 899).sword).toBe(false);
    const garden = act(act(a, "build-garden"), "spring-crop");
    expect(retreatTerms(garden, 899).sword).toBe(false);
    expect(formationCost(garden, 720).coin).toBe(10500);
    expect(formationCost(a, 720).coin).toBe(6000);
    const inherited = structuredClone(a);
    record(inherited, "stocked", "seeded");
    expect(formationCost(inherited, 720).coin).toBe(4000);
    expect(retreatTerms(garden, 899).quick).toBe(retreatTerms(s, 899).quick);
    const fast = quote(a, "fast");
    const t = act(a, "fast");
    expect(t.age - a.age).toBe(fast.months);
    expect(a.stones - t.stones).toBe(formationCost(a, fast.months).coin);
  });
  it("第七年才按长租价续，归元和观星台只折一次，元婴仍付上品", () => {
    const s = structuredClone(sites.bladeseals!);
    expect(formationCost(s, 72).coin).toBe(2400);
    expect(formationCost(s, 73).coin).toBe(2600);
    build(s, "stars");
    expect(formationCost(s, 73).coin).toBe(2100);
    const q = structuredClone(sites.breathseals!);
    expect(formationCost(q, 720).coin).toBe(8400);
    build(q, "stars");
    expect(formationCost(q, 720).coin).toBe(8400);
    expect(formationCost(sites.breathmiddle!, 720)).toMatchObject({
      coin: 0,
      upper: 6,
    });
  });
  it("金丹药园整单取两株，零卖不占单，自用仍得六草", () => {
    const s = structuredClone(sites.springassembly!);
    build(s, "garden");
    record(s, "stocked", "seeded");
    s.abode!.fruit = 3;
    const sold = act(s, "cropSell");
    expect(sold.stones - s.stones).toBe(1200);
    const paid = act(sold, "deliverStock");
    expect(paid.stones - sold.stones).toBe(6000);
    expect(paid.abode!.fruit).toBe(0);
    expect(cmd(paid, "commissionArt")).toBe(paid);
    const last = act(sold, "cropUse");
    expect(last.herbs - sold.herbs).toBe(6);
    expect(cmd(last, "deliverStock")).toBe(last);
    expect(act(s, "deliverStock").abode!.fruit).toBe(1);
  });
  it.each([
    ["blade", "pool", 36000, 0.08],
    ["breath", "stars", 24000, 0.12],
    ["spring", "garden", 20000, 0.06],
  ] as const)(
    "元婴本门闭关 %s 按实际时长收款，出关才兑现",
    (main, facility, price, rate) => {
      const s = structuredClone(sites[main + "middle"]!);
      expect(quote(s, "schoolRetreat")).toBeUndefined();
      build(s, facility);
      if (main === "spring") {
        expect(cmd(s, "schoolRetreat")).toBe(s);
        s.abode!.fruit = 1;
        const list = highView(s).list;
        const choice = quote(s, "schoolRetreat");
        expect(choice.funding).toBeDefined();
        expect(fundingOptions(list, choice).map((x) => x.id)).not.toContain(
          "cropSell",
        );
      }
      transfer(s, price);
      const plain = quote(s, "grow").months;
      const offer = quote(s, "schoolRetreat");
      expect(offer.months).toBe(plain - Math.floor(plain * rate));
      const t = act(s, "schoolRetreat");
      expect(t.month - s.month).toBe(offer.months);
      expect(t.stones).toBe(s.stones - price);
      expect(t.high!.power).toBe(599);
      expect(t.high!.focus - s.high!.focus).toBe(main === "blade" ? 1 : 0);
      expect(t.limit - s.limit).toBe(main === "spring" ? 72 : 0);
      expect(t.abode!.fruit).toBe(0);
      expect(cmd(t, "schoolRetreat")).toBe(t);
      s.limit = s.age + offer.months;
      expect(cmd(s, "schoolRetreat")).toBe(s);
    },
  );
  it("双流旧学按本次闭关节省年月，只扣一次阵资，归一不越过六百零一岁", () => {
    const s = structuredClone(sites.breathseals!);
    transfer(s, 12000);
    const time = quote(s, "grow").months;
    const t = act(s, "insight");
    expect(t.month - s.month).toBe(time - Math.floor(time * 0.24));
    expect(s.stones - t.stones).toBe(7200);
    expect(t.high!.marks).toContain("splitStudy");
    const end = structuredClone(sites.breathone!);
    build(end, "stars");
    end.age = 601 * 12 - quote(end, "grow").months + 12;
    expect(quote(end, "insight").months + end.age).toBe(601 * 12);
    expect(quote(end, "schoolRetreat").months + end.age).toBe(601 * 12);
    end.age -= 12;
    expect(quote(end, "schoolRetreat")).toBeUndefined();
    expect(quote(end, "insight")).toBeUndefined();
    expect(quote(end, "fast").blocked).toContain("洞府行功更合宜");
  });
  it("不建洞府也可走完晚成路线，临近寿限仍须亲自渡劫", () => {
    const r = run("blade", 31897, "friend", undefined, {}, (s, p) =>
      !p.v.duel &&
      !s.injury &&
      p.list.some((a) => a.id === "nurture" && !a.blocked)
        ? "nurture"
        : undefined,
    );
    expect(r.formed + 168).toBeGreaterThanOrEqual(500 * 12);
    expect(r.month + 168).toBeGreaterThan(800 * 12);
    expect(r.end).toBe("ascend");
  }, 20000);
});
