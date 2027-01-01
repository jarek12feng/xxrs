import { beforeAtlas } from "./before-atlas";
import { describe, expect, it, beforeAll } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { view } from "../src/second-volume/rules";
import { suFigure } from "../src/second-volume/attire";
import { suAttire } from "../src/presentation/su-attire";
import { secondMusic } from "../src/second-volume/sound";
import { journey } from "../docs/verification/second-volume-1228/play";
import { foundationPower } from "../src/foundation-journey/power";
import { stageGain } from "../src/progression/combat-gains";
import { opponents } from "../src/second-volume/opponents";
import type { Scene } from "../src/second-volume/state";

function act(s: State, action: string) {
  return dispatch(s, {
    type: "volume",
    id: "test-" + s.qiJourney.volume!.step,
    step: s.qiJourney.volume!.step,
    action,
  });
}
const sample = (main: string, seed: number, style: string) => {
  const seen: State[] = [];
  const result = journey(main, seed, style, (s) => seen.push(s));
  function at(
    scene: Scene,
    predicate: (s: State) => boolean = (s) => !s.second!.duel,
  ) {
    const s = seen.find((s) => s.second!.scene === scene && predicate(s));
    if (!s) throw Error("missing " + scene);
    return s;
  }
  return { at, result, seen };
};
let gift: ReturnType<typeof sample>, betray: ReturnType<typeof sample>;
beforeAll(() => {
  gift = sample("spring", 3571, "give");
  betray = sample("breath", 3571, "cold");
});
describe("第二卷，连续新角色", () => {
  it("照玄失钉后，同一场争榜只余六钉，读招和战报不再写七钉落下", () => {
    const route = sample("breath", 1937, "give");
    const s = structuredClone(route.at("ring", s => s.second!.duel?.foe === "ye"));
    expect(view(s).frame.motion).toBe("sevenPins");
    s.second!.flags.lostStake = true;
    expect(view(s).frame.motion).toBe("sixPins");
    expect(view(s).frame.reading).toContain("六枚定潮钉");
    expect(view(s).frame.tell).not.toContain("七钉齐落");
    const after = act(s, "guard");
    expect(after.qiJourney.volume!.last).toContain("叶照 · 布星");
  });
  it("守势破招制胜未实际回气时，不报长春回气", () => {
    const s = sample("spring", 3571, "fair").seen.find(s =>
      s.second?.duel?.source === "seize" && s.second.duel.turn === 4,
    )!;
    const n = act(s, "guard");
    expect(n.second!.duel).toBeFalsy();
    expect(n.qiJourney.volume!.last).toContain("胜");
    expect(n.qiJourney.volume!.last).not.toContain("长春回气");
  });
  it("原器升阶也显示重铸后真正变化的攻守", () => {
    const s = structuredClone(gift.at("peak"));
    s.journey.equipped = "sword";
    s.journey.relics.sword = 1;
    const n = structuredClone(s);
    n.journey.relics.sword = 2;
    const before = foundationPower(s), after = foundationPower(n);
    expect(after.damage).toBeGreaterThan(before.damage);
    expect(stageGain(s, n)).toContain("破敌 " + before.damage + "→" + after.damage);
  });
  it("三条主修循主线自动斗法至丹成，旧档可重载", () => {
    const sword = sample("blade", 7142, "fair");
    for (const { at, seen, result } of [sword, gift, betray]) {
      expect(at("peak").realm).toBe(1);
      expect(at("crown").qiJourney.volume!.feedback).toContain("寿元 +300 年");
      const river = act(at("crown"), "fly");
      const opened = act(river, "rise");
      expect(opened.qiJourney.volume!.last).toMatch(/衔月虺影.*护体灵光.*承伤 0/);
      expect([opened.month, opened.seed, opened.herbs]).toEqual([river.month, river.seed, river.herbs]);
      expect(result.state.realm).toBe(2);
      expect(result.state.second!.scene).toBe("end");
      expect(result.work2).toBeGreaterThan(0);
      expect(result.state.foundationJourney.cultivation).toBeGreaterThanOrEqual(
        600,
      );
      expect(migrateSave(JSON.parse(JSON.stringify(result.state)))?.realm).toBe(
        2,
      );
      for (const s of seen)
        expect(
          Math.min(s.herbs, s.stones, ...Object.values(s.second!.cash)),
        ).toBeGreaterThanOrEqual(0);
    }
    expect(gift.result.work2).not.toEqual(betray.result.work2);
    expect(gift.result.fail).toBeGreaterThan(0);
  });
  it("凝丹采齐辅药与逐趟采药等时等量，不耗芝心、不开炉，也不越过余寿", () => {
    const at = betray.at("core", s => view(s).list.some(a => a.id === "self"));
    for (const main of ["breath", "spring"] as const) {
      const s = structuredClone(at);
      s.journey.main = main;
      s.materials = { foundation: 1, golden: 0, nascent: 0 };
      const times = main === "spring" ? 2 : 4;
      const option = (s: State) => view(s).list.find(a => a.id === "gatherBrew");
      expect(option(s)?.months).toBe(times * 2);
      const next = act(s, "gatherBrew");
      let single = s;
      for (let i = 0; i < times; i++) single = act(single, "gather");
      expect(next.month).toBe(single.month);
      expect(next.seed).toBe(single.seed);
      expect(next.materials).toEqual(single.materials);
      expect(next.materials?.foundation).toBe(9);
      expect(next.goldenCore).toEqual(s.goldenCore);
      expect(option(next)).toBeUndefined();
      expect(option({ ...s, age: s.limit - times * 2 })?.blocked).toContain("余寿不足");
      if (main === "breath") expect(validState(next)).toBe(true);
    }
  });
  it("同一场战斗使用原有境界、气势和回合，自动不偷吃草药，读档不重掷", () => {
    const s = gift.at("well", (s) => !!s.second!.duel);
    const d = s.second!.duel!;
    expect(d.maxHp).toBe(foundationPower(s).hp);
    expect(d.maxEnemy).toBe(opponents.well.hp * 10);
    const a = act(s, "auto");
    expect(a.herbs).toBe(s.herbs);
    expect(a.second!.duel?.turn).toBe(1);
    expect(a).toEqual(act(migrateSave(JSON.parse(JSON.stringify(s)))!, "auto"));
    expect(act(s, "work3")).toBe(s);
    expect(
      dispatch(a, {
        type: "volume",
        id: "late",
        step: s.qiJourney.volume!.step,
        action: "auto",
      }),
    ).toBe(a);
  });
  it("长春借阵的最后一个月止在圆满，不把多出来的一点写成非法进度", () => {
    const s = gift.at(
      "flow",
      (s) => !s.second!.duel && s.foundationJourney.won.includes("culmination"),
    );
    const rich = act(s, "work3");
    const next = act(rich, "quick");
    expect(next.second!.scene).toBe("core");
    expect(next.foundationJourney.cultivation).toBe(600);
    expect(validState(next)).toBe(true);
  });
  it("旧案只凭阵纹还不能代郁晚舟答应公开名簿", () => {
    const s = act(gift.at("seal"), "publish");
    expect(s.foundationJourney.consent).toBe(false);
    expect(act(s, "consent")).toBe(s);
    const proof = act(s, "traceSeal");
    expect(proof.foundationJourney.sister).toBe("reunited");
    expect(proof.foundationJourney.consent).toBe(false);
    const ready = act(proof, "consent");
    expect(ready.foundationJourney.ferryOutcome).toBe("open");
    expect(ready.foundationJourney.evidence).toHaveLength(3);
    expect(validState(ready)).toBe(true);
  });
  it("已经进入旧筑基流程的存档不强制重走沉井", () => {
    const old = structuredClone(gift.at("peak"));
    delete old.second;
    const restored = migrateSave({ ...beforeAtlas(old), version: 168 });
    expect(restored?.second).toBeUndefined();
    expect(restored?.realm).toBe(1);
    expect(restored?.qiJourney.volume?.scene).toBe("done");
    expect(restored?.stones).toBe(old.stones);
  });
  it("拒绝伪造对手、资金、场景和战斗来源", () => {
    for (const change of [
      { source: "bout" },
      { maxEnemy: 20000 },
      { foe: "he" },
      { hp: 0 },
      { maxHp: 500000 },
    ]) {
      const s = structuredClone(gift.at("well", (s) => !!s.second!.duel));
      Object.assign(s.second!.duel!, change);
      expect(validState(s)).toBe(false);
    }
    for (const change of [
      { flags: 3 },
      { scene: "pool" },
      { scene: "heart" },
      { scene: "ceremony" },
      { scene: "market" },
      { scene: "crown" },
      { round: 3 },
    ]) {
      const s = structuredClone(gift.at("peak"));
      Object.assign(s.second!, change);
      expect(validState(s)).toBe(false);
    }
  });
  it("首分宝不可重复，反悔会影响水图和结契", () => {
    const s = gift.at("division"),
      ore = s.itemGrowth.ore;
    const give = act(s, "pan"),
      take = act(s, "mine");
    expect(give.itemGrowth.ore).toBe(ore);
    expect(take.itemGrowth.ore).toBe(ore + 1);
    expect(take.second!.flags.snatch).toBe(true);
    expect(act(take, "pan")).toBe(take);
    expect(betray.result.bond).toBe("none");
    expect(gift.result.bond).toBe("covenant");
    const heart = gift.at("heart");
    expect(act(heart, "friends").social.bonded).toBe(false);
    expect(act(heart, "later").social.answers.pledge).toBe("later");
    expect(view(betray.at("heart")).list.map((a) => a.id)).not.toContain("yes");
  });
  it("旧服饰按实际场合换装，赴险、还图和礼成各有其时", () => {
    expect(suFigure(gift.at("ferry")).mirror).toBe(true);
    expect(suFigure(betray.at("invite")).src).toContain("disagree");
    expect(suFigure(gift.at("invite")).src).toContain("reunion");
    for (const k of ["threshold", "split", "pool"] as const)
      expect(suFigure(gift.at(k))).toEqual({
        src: suAttire.tide,
        mirror: false,
      });
    expect(suFigure(gift.at("letter")).src).toBe(suAttire.jade);
    expect(suFigure(gift.at("heart")).src).toBe(suAttire.jade);
    expect(suFigure(gift.at("ceremony")).src).toBe(suAttire.ceremony);
    expect(secondMusic(gift.at("ceremony"))).toBe("cinema-vow");
    expect(secondMusic(gift.at("crown"))).toBe("grand-golden");
  });
  it("照玄毁约、让简与脱险互相牵动", () => {
    const s = gift.at("pact");
    const next = act(s, "yield");
    expect(next.second!.cash.he).toBe(
      s.second!.cash.he - (next.stones - s.stones),
    );
    expect(next.stones).toBeGreaterThan(s.stones);
    expect(next.secretPact.manual).toBe(false);
    expect(next.second!.flags.saved).toBe(true);
    const attack = act(s, "steal");
    expect(secondMusic(attack)).toBe("heavens-close");
    expect(secondMusic(act(s, "defend"))).toBe("iron-pass");
    expect(betray.at("escape").secretPact.aggressor).toBe("player");
    expect(betray.at("escape").second!.flags.saved).toBeUndefined();
  });
  it("过季易主，拒绝重复领奖，放弃论道也可求丹", () => {
    const skipped = act(gift.at("meet"), "skip");
    expect(skipped.second!.place).toBe(4);
    expect(act(skipped, "prize")).toBe(skipped);
    const med = act(skipped, "news");
    expect(view(med).list.some((a) => a.id === "garden")).toBe(true);
    const late = act(act(med, "work3"), "work3");
    expect(late.second!.holder).toBe("none");
    expect(act(late, "bidmedicine")).toBe(late);
    expect(validState(late)).toBe(true);
  });
  it("竞买者从自己的钱袋支付，玩家退拍不扣款，同一时刻不能再售", () => {
    let s = gift.at("commission", (s) => !!s.second!.flags.closed);
    if (s.stones < 120) s = act(s, "work3");
    const market = act(s, "bidmirror");
    expect(market.second!.scene).toBe("market");
    expect(validState(market)).toBe(true);
    const insolvent = structuredClone(market);
    insolvent.second!.cash.ye = 0;
    expect(validState(insolvent)).toBe(false);
    expect(market.second!.ceiling).toBeLessThanOrEqual(s.second!.cash.ye);
    const pass = act(market, "pass");
    expect(pass.second!.mirror).toBe("ye");
    expect(pass.second!.cash.ye).toBe(s.second!.cash.ye - market.second!.bid);
    expect(pass.stones).toBe(s.stones);
    expect(act(pass, "bidmirror")).toBe(pass);
    expect(validState(pass)).toBe(true);
  });
});

it("免炉末月仍可直接开炉，先接活则按原价重铸", () => {
  const ready = sample("blade", 85333, "fair").at(
    "commission",
    (s) => !!s.second!.flags.free,
  );
  const last = act(act(ready, "work3"), "work3");
  const { list } = view(last);
  const sword = list.find((a) => a.id === "sword")!;
  expect(sword.hint).toContain("此刻开炉免360石");
  expect(sword.hint).not.toContain("另付360石");
  expect(list.find((a) => a.id === "work3")!.hint).toContain("另付360石");
  const now = act(last, "sword");
  const late = act(last, "work3");
  expect(now.itemGrowth.reforged.sword).toBe(true);
  expect(late.stones - act(late, "sword").stones).toBe(
    last.stones - now.stones + 360,
  );
});

it("凝丹第二息读脉不重抽，合脉和分流不能通吃", () => {
  const s = gift.at("ascend", (x) => x.ascension?.step === 1);
  const tell = view(s).frame.story;
  const right = tell.includes("越转越远") ? "method" : "split";
  const win = act(s, right),
    loss = act(s, right === "method" ? "split" : "method");
  expect(win.ascension!.step).toBe(2);
  expect(loss.ascension!.step).toBe(2);
  expect(win.ascension!.strain).toBeLessThan(loss.ascension!.strain);
  expect(win.month).toBe(loss.month);
  expect(win.seed).toBe(loss.seed);
  expect(act(migrateSave(s), right)).toEqual(win);
  expect(validState(win)).toBe(true);
  expect(validState(loss)).toBe(true);
});
