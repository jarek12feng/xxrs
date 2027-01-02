import { beforeAtlas } from "./before-atlas";
import { it, expect, beforeAll, describe } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { solutions } from "../docs/verification/paths-1229/solve";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { counter } from "../docs/verification/counter";
import { highView } from "../src/high-realms/rules";
import { volumeResult } from "../src/presentation/volume-result";
import { board } from "../src/high-realms/puzzles";
import { tidalClock } from "../src/puzzles/tides";
import { hasThunderShell } from "../src/nascent-soul/thunder-shell";
import { readiness } from "../src/combat/game";
const at: Record<string, State> = {};
function act(s: State, ...actions: string[]) {
  for (const action of actions) {
    const step = s.qiJourney.volume!.step;
    const next = dispatch(s, { id: "p" + step, step, type: "volume", action });
    if (next === s || !validState(next))
      throw Error(
        [action, s.high!.scene, s.high!.trip?.place, s.stones].join("/"),
      );
    s = migrateSave(JSON.parse(JSON.stringify(next)))!;
  }
  return s;
}
function funds(s: State) {
  return act(s, ...Array(s.realm === 3 ? 5 : 1).fill("work36"));
}
function solved(s: State) {
  const d = s.high!.drafts!.at(-1)!;
  s = act(s, ...solutions(d)[0]!.map((n) => "set" + n));
  if (highView(s).list.find((a) => a.id === "verify")?.blocked)
    s = act(s, "fund");
  return act(s, "verify");
}
function auto(s: State, id: string) {
  s = act(s, "focus", "focus", "focus", "focus", id);
  while (s.high!.duel) s = act(s, counter(highView(s).list));
  return s;
}
describe("游历与天门", () => {
  beforeAll(() => {
    run("blade", 81305, "friend", (s) => {
      if (!s.high!.duel) at[s.high!.scene] ??= s;
    });
  }, 30000);
  it("古渡的账页和断刀各有下文，石盏旧事按谁拉过谁来讲", () => {
    const cross = highView(act(at.question!, "proof")).frame;
    expect(cross.story).toContain("押走俞枭");
    expect(cross.story).not.toContain("最后说了什么");
    expect(highView(act(at.question!, "blade")).frame.story).toContain("最后说了什么");
    const sky = structuredClone(at.truthSky!);
    sky.high!.bond = "su";
    sky.high!.marks = sky.high!.marks.filter(m => m !== "heTide" && m !== "suLoss" && m !== "suAid");
    sky.high!.marks.push("suAid");
    expect(highView(sky).frame.story).toContain("脚下一空");
    sky.high!.marks.pop();
    sky.high!.marks.push("suLoss");
    expect(highView(sky).frame.story).toContain("烧了图");
  });
  it("存档 171 仍可进原场次，不接受凭空插入的题面或新宝", () => {
    const s = structuredClone(at.assembly!);
    delete s.estate;
    delete s.high!.lives; // v171 predates the independent lives.
    const legacy = migrateSave({
      ...beforeAtlas(s),
      version: 171,
      high: {
        ...s.high,
        marks: s.high!.marks.filter((x) => x !== "handPrint"),
      },
    })!;
    expect(legacy.high!.scene).toBe("assembly");
    const start = act(funds(s), "paths", "visit-inkstone", "study");
    expect(() => migrateSave({ ...beforeAtlas(start), version: 171 })).toThrow();
    const bad = structuredClone(start);
    bad.high!.drafts![0]!.moves = [0, 0];
    expect(validState(bad)).toBe(false);
    expect(
      validState({
        ...s,
        treasures: {
          ...s.treasures,
          ascendant: { active: "jade", won: ["jade"] },
        },
      }),
    ).toBe(false);
  });
  it("错解扣料、重复进场保留局面，解印后仍须胜器灵，灵宝可独立换御", () => {
    const start = act(funds(at.assembly!), "paths", "visit-inkstone", "study");
    const d = start.high!.drafts![0]!;
    const seq = [0, 1, 0, 0, 1, 0, 0, 1, 0];
    if (!board({ ...d, moves: seq }).verdict) seq[8] = 2;
    const fail = act(start, ...seq.map((i) => "set" + i), "verify");
    expect(fail.stones).toBe(start.stones - 1200);
    expect(fail.month).toBe(start.month + 1);
    const back = act(fail, "set0", "back", "paths", "visit-inkstone");
    expect(back.high!.drafts![0]).toEqual({ ...d, moves: [0], review: { moves: seq }, failures: 1 });
    const open = solved(act(back, "undo"));
    expect(open.treasures.ascendant).toBeUndefined();
    const jade = auto(act(open, "prime"), "jade");
    expect(jade.treasures.ascendant?.active).toBe("jade");
    const empty = act(jade, "relic-jade");
    expect(readiness(empty)).not.toEqual(readiness(jade));
    expect(
      highView(act(empty, "paths")).list.some((x) => x.id === "visit-inkstone"),
    ).toBe(false);
    const gate = funds(at.gate!);
    const a = auto(
      act(solved(act(gate, "paths", "visit-inkstone", "study")), "prime"),
      "jade",
    );
    const sky = auto(
      act(solved(act(a, "paths", "visit-shuttle", "study")), "prime"),
      "sky",
    );
    expect(sky.treasures.ascendant).toEqual({
      active: "sky",
      won: ["jade", "sky"],
    });
    expect(act(sky, "relic-jade").treasures.ascendant?.active).toBe("jade");
    expect(sky.high!.destiny).toBe(gate.high!.destiny);
  });
  it("洞府认错火源失器髓，撤雷裂纹且不能再抽，修器有价", () => {
    const s = act(funds(at.assembly!), "paths", "visit-forgeEcho", "listen");
    const n = s.high!.trip!.side;
    const lost = act(s, "box" + (1 - n));
    const result = volumeResult({before:s,action:"box"+(1-n),image:"火匣",title:"丹火逆行"},lost,highView(lost).frame.title);
    expect(result?.body).toBe(lost.qiJourney.volume!.last);
    expect(result?.image).toBe("火匣");
    expect(lost.stones).toBe(s.stones - 2400);
    expect(lost.high!.marks).toContain("cooled");
    const crack = act(solved(act(s, "box" + n, "study")), "etch", "withdraw");
    expect(crack.high!.marks).toContain("cracked");
    expect(crack.injury).toBe(s.injury);
    expect(act(crack, "repair").stones).toBe(crack.stones - 3600);
    expect(
      highView(act(crack, "paths")).list.some(
        (a) => a.id === "visit-forgeEcho",
      ),
    ).toBe(false);
  });
  it("先读碑阴再追门外残念，议定归属；独争退败对方得卷", () => {
    const s = act(
      funds(at.gate!),
      "paths",
      "visit-hangingStone",
      "sign1",
      "sign2",
      "sign0",
      "study",
    );
    const after = solved(s);
    const q = solved(act(after, "paths", "visit-stranger", "follow", "study"));
    expect(act(q, "pair").high!.marks).toContain("shadowShared");
    const lost = act(q, "alone", "shadow", "withdraw");
    expect(lost.high!.marks).toContain("shadowLost");
    expect(lost.high!.marks).not.toContain("shadowShared");
  });
  it("交换回针拓本共用一次避雷蜕，强取与救人分账", () => {
    const s = funds(at.trade!);
    expect(hasThunderShell(act(s, "sellPrint"))).toBe(true);
    const aid = act(s, "healStudent");
    expect(aid.high!.marks).toContain("studentPin");
    expect(hasThunderShell(aid)).toBe(false);
  });
  it("深殿自留霜卷仍能救下试法弟子，阵钉分开入账", () => {
    const palace = solved(
      act(funds(at.assembly!), "paths", "visit-palace", "study"),
    );
    let s = act(auto(palace, "frost"), "keepPage");
    if (s.high!.power !== 599) s = act(s, "grow");
    s = act(s, "attend", "sail", "watch", "healStudent");
    expect(s.high!.marks).toEqual(
      expect.arrayContaining(["frostTrade", "studentPin"]),
    );
    expect(s.high!.marks).not.toContain("frostWitness");
  });
  it("失去首采不能再争，试液不消耗辅药", () => {
    const lost = act(at.lotusDuel!, "dew", "withdraw");
    expect(lost.high!.marks).toContain("lotusLost");
    expect(highView(lost).list.some((x) => x.id === "lotus")).toBe(false);
    const sealed = act(at.assay!, "sample", "warmTest");
    expect(sealed.lizhao.recipeVerified).toBe(true);
    expect(sealed.lizhao.reagent).toBe(at.assay!.lizhao.reagent);
  });
  it("第一炉退劫耗尽，从同档走补炉及再退劫，第二炉留药", () => {
    const back = act(at.storm1!, "storm1", "withdraw");
    expect(back.high!.scene).toBe("refill");
    const hired = act(funds(back), "paidBrew");
    expect(hired.nascentSoul.pills).toBe(1);
    expect(hired.qiJourney.volume!.feedback).toContain("凝婴丹 +1");
    expect(hired.nascentSoul.brews).toBe(2);
    const again = act(hired, "break", "storm1", "withdraw");
    expect(again.high!.scene).toBe("heart");
    expect(again.nascentSoul.pills).toBe(0);
  });
  it("移炉、各留剑印与北岭旧铺不重复成礼，花费分明", () => {
    const s = funds(at.forgeHome!);
    const north = act(s, "northForge"),
      home = act(s, "moveForge"),
      apart = act(s, "separate");
    expect(home.stones).toBe(s.stones - 64000);
    expect(north.month).toBe(s.month + 12);
    expect(apart.month).toBe(s.month);
    for (const branch of [home, north, apart])
      expect(branch.high!.wedding).toBe(s.high!.wedding);
  });
  it("主盘入手后收手可保，贪取侧盘失手则两失", () => {
    const s = auto(
      solved(act(funds(at.gate!), "paths", "visit-starRuins", "study")),
      "disk",
    );
    expect(act(s, "takeDisk").high!.marks).toContain("starPlate");
    const lost = act(s, "twin", "withdraw");
    expect(lost.high!.marks).toContain("lostPlate");
    expect(lost.high!.marks).not.toContain("starPlate");
  });
  it("三潮合一每题恰有一解，失手伤脉不会代替玩家退关", () => {
    for (let offset = 0; offset < 60; offset++) {
      const t = tidalClock(offset);
      expect(new Set(t.choices).size).toBe(5);
      expect(
        t.choices.filter((n) => t.hand(n).join() === t.target.join()),
      ).toHaveLength(1);
    }
    const n = at.navigate!,
      t = tidalClock(n.seed);
    for (const v of t.choices) {
      const next = act(n, "align" + v);
      expect(next.injury - n.injury).toBe(
        t.hand(v).join() === t.target.join() ? 0 : 1,
      );
      expect(next.high!.scene).toBe("mark");
    }
  });
});
