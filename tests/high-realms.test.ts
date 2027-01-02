import { beforeAtlas } from "./before-atlas";
import { describe, it, expect, beforeAll } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { epilogue } from "../src/high-realms/epilogue";
import { highView } from "../src/high-realms/rules";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { readiness } from "../src/combat/game";
import { volumeFilm } from "../src/high-realms/films";
import { volumeResult } from "../src/presentation/volume-result";
import { wenStory } from "../src/sect-return/mentor";

function act(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", id: "check-" + step, step, action });
}
describe("两卷共用的主线、战斗与行迹", () => {
  const scenes = new Map<string, State>();
  let result: ReturnType<typeof run>;
  beforeAll(() => {
    result = run("blade", 7142, "fair", (s, action) => {
      const tag = s.high!.scene + (s.high!.duel ? "-fight" : "");
      if (!scenes.has(tag)) scenes.set(tag, s);
      const { list } = highView(s);
      if (new Set(list.map((a) => a.id)).size !== list.length)
        throw Error("duplicate action " + tag);
      if (s.high!.duel) {
        const channel = s.high!.scene.startsWith("storm") && s.high!.duel.turn % 3 === 0;
        if (channel) expect(["gatherFlow", "ventFlow"]).toContain(action);
        else if ((action === "auto") !== list.some(a => a.id === "auto" && !a.blocked)) throw Error("错过亲自应招的回合");
      }
    });
  }, 30000);
  it("云鹤交锋结束时，战报沿用战场显示的名字", () => {
    let before = scenes.get("chase-fight")!;
    expect(before.high?.duel).toBeTruthy();
    for (let turn = 0; turn < 12; turn++) {
      const after = act(before, "auto");
      const { frame } = highView(before);
      const result = volumeResult({ before, action: "auto", image: "", title: frame.title, actor: frame.actor }, after, "");
      if (!after.high?.duel) {
        expect(frame.title).toContain("窃阵云鹤");
        expect(result?.title).toBe("窃阵云鹤");
        expect(result?.kind).toBe("win");
        return;
      }
      expect(result).toBeUndefined();
      before = after;
    }
    throw Error("云鹤交锋未结束");
  });
  it("自动行功、亲接险招过三关，突破与选择各自触发一次演出", () => {
    expect(result.initial).toBe("covenant");
    expect(result.bond).toBe("su");
    expect(result.end).toBe("ascend");
    expect(result.films).toEqual([
      "homecoming",
      "cloudWall",
      "conclave",
      "heart",
      "nascent",
      "north",
      "halfGate",
      "return",
      "oneness",
      "ascend",
    ]);
    expect(result.losses).toBeGreaterThan(0);
    expect(result.work).toBeGreaterThan(0);
    expect(result.marks).toEqual(
      expect.arrayContaining([
        "storm",
        "openTrial",
        "splitDone",
        "protectDone",
        "markDone",
      ]),
    );
  });
  it("救援和刀下留人时不能离场数月，备炉购草不会误扣已有药材", () => {
    const at = scenes.get("rescue")!;
    expect(act(at, "work4")).toBe(at);
    const prep = scenes.get("furnace")!;
    const purchase = act(prep, "herbs");
    expect(purchase.high!.scene).toBe("furnace");
    expect(purchase.herbs).toBe(prep.herbs + 3);
    const bad = structuredClone(prep);
    bad.high!.scene = "storm1";
    expect(validState(bad)).toBe(false);
  });
  it("保留已结束第二卷的旧档，不强写遇刺、结婚或御器经历", () => {
    const old = structuredClone(scenes.get("return")!);
    delete old.high;
    delete old.estate;
    const loaded = migrateSave({ ...beforeAtlas(old), version: 170 })!;
    expect(validState(loaded)).toBe(true);
    expect(loaded.high).toBeUndefined();
    expect(loaded.foundationJourney.bond).toBe(old.foundationJourney.bond);
    expect(() =>
      migrateSave({ ...beforeAtlas(scenes.get("return")!), version: 170 }),
    ).toThrow();
  });
  it("救人与夺印分开，动作只结算一次", () => {
    const at = scenes.get("answer")!;
    const rescue = act(at, "stay"),
      lost = act(at, "chase");
    expect(wenStory(rescue).saved).toBeTruthy();
    expect(wenStory(rescue).seal).toBe(false);
    expect(wenStory(lost).lost).toBe(true);
    expect(lost.high?.marks).toContain("print");
    expect(validState(rescue) && validState(lost)).toBe(true);
    expect(
      dispatch(lost, {
        type: "volume",
        action: "stay",
        step: at.qiJourney.volume!.step,
        id: "old",
      }),
    ).toBe(lost);
    expect(
      highView(scenes.get("ridgeEnd")!).list.some((x) => x.id === "ask"),
    ).toBe(false);
  });
  it("俞枭持三纹逆水刀，旧档保留原先对局，离场后不再沿用旧招", () => {
    const s = scenes.get("blood-fight")!;
    const d = s.high!.duel!;
    expect(d.name).toBe("俞枭");
    expect(d.rival?.history).toBe("");
    const after = act(s, "guard");
    expect(after.qiJourney.volume!.last).toContain("俞枭 · 挑水起刃");
    expect(after.high!.duel!.rival?.history).toBe("g");
    expect(after.high!.duel!.rival!.pools.mana).toBeLessThan(d.rival!.pools.mana);
    expect(validState(after)).toBe(true);
    expect(act(migrateSave(after)!, "auto")).toEqual(act(after, "auto"));
    const missing = structuredClone(after);
    delete missing.high!.duel!.rival;
    expect(validState(missing)).toBe(false);
    const old = { ...missing, version: 200 };
    const resumed = migrateSave(old)!;
    expect(resumed.high!.duel).toEqual(old.high!.duel);
    expect(old.high!.marks).not.toContain("legacyXiao");
    expect(resumed.high!.marks).toContain("legacyXiao");
    expect(validState(resumed)).toBe(true);
    const out = act(resumed, "withdraw");
    expect(out.high!.duel).toBeNull();
    expect(out.high!.marks).not.toContain("legacyXiao");
    expect(validState(out)).toBe(true);
    expect(() => migrateSave({ ...after, version: 200 })).toThrow();
  });
  it("天炉夺晶连攻遭回锋，双鸣剑次数、招解与实战回报一致", () => {
    const fight = structuredClone(scenes.get("forgeLand-fight")!);
    fight.seed = 1234;
    const read = act(act(fight, "strike"), "strike");
    const before = read.high!.duel!.rival!.pools.uses;
    expect(highView(read).frame.cast?.artifact).toBe("双鸣剑");
    const answer = act(read, "discern");
    expect(answer.qiJourney.volume!.last).toContain("双鸣剑发动");
    if (answer.high!.duel) expect(answer.high!.duel.rival!.pools.uses).toBe(before - 1);
  });
  it("同种子、同对手、换御器和改修，真实可用招式和攻防会变", () => {
    const at = scenes.get("contest")!,
      plain = act(at, "geartideSeal"),
      still = act(at, "method");
    expect(at.treasures.artifacts).toContain("tideSeal");
    expect(plain.treasures.artifacts).not.toContain("tideSeal");
    expect(readiness(plain)).not.toEqual(readiness(at));
    const duel = act(at, "contest");
    // A hidden intent conceals the preview, never the settled exchange.
    const compare = (s: State) => {
      const after = act(s, "strike").high!.duel!;
      return [after.hp, after.enemy];
    };
    expect(highView(duel).list.some(x => x.id === "sealAnchor")).toBe(true);
    expect(highView(act(plain,"contest")).list.some(x => x.id === "sealAnchor")).toBe(false);
    for (const other of [plain, still]) {
      const d = act(other, "contest");
      expect(d.high!.duel!.name).toBe(duel.high!.duel!.name);
      expect(d.high!.duel!.roll).toBe(duel.high!.duel!.roll);
      expect(compare(d)).not.toEqual(compare(duel));
    }
    expect(act(duel, "auto")).toEqual(
      act(migrateSave(JSON.parse(JSON.stringify(duel)))!, "auto"),
    );
    expect(act(duel, "auto").herbs).toBe(duel.herbs);
    expect(act(duel, "work4")).toBe(duel);
  });
  it("竞价不中不扣押金，对方买下才从对方身家扣款", () => {
    let bid = scenes.get("bid")!;
    const passed = act(bid, "pass");
    // Letting go leaves the other buyers free to outbid the opening offer.
    const id = passed.high!.rival;
    const paid = bid.high!.funds[id] - passed.high!.funds[id];
    expect(paid).toBeGreaterThan(1800);
    expect(passed.qiJourney.volume!.last).toContain(paid / 100 + "中品");
    expect(passed.high!.funds).toEqual({ ...bid.high!.funds, [id]: bid.high!.funds[id] - paid });
    expect(passed.stones).toBe(bid.stones);
    let ready = scenes.get("auction")!;
    ready = act(ready, "work4");
    bid = act(ready, "bid");
    const outbid = act(bid, "raise");
    expect(outbid.high!.bid).toBeGreaterThan(bid.high!.bid);
    expect(outbid.stones).toBe(bid.stones);
    const end = act(outbid, "pass");
    const winner = end.high!.rival;
    const final = outbid.high!.funds[winner] - end.high!.funds[winner];
    expect(final).toBeGreaterThanOrEqual(outbid.high!.bid - 600);
    expect(end.high!.funds).toEqual({ ...outbid.high!.funds, [winner]: outbid.high!.funds[winner] - final });
    expect(end.stones).toBe(outbid.stones);
  });
  it("三雷不补满，不接场外整备，伪造战斗与结局存档均被拒绝", () => {
    for (const key of ["storm2", "storm3"]) {
      const next = scenes.get(key)!;
      expect(act(next, key).high!.duel!.hp).toBe(next.high!.residual);
      expect(act(next, "work1")).toBe(next);
    }
    const d = act(scenes.get("storm2")!, "storm2");
    const corrupt = structuredClone(d);
    corrupt.high!.duel!.source = "test";
    expect(validState(corrupt)).toBe(false);
    const end = act(scenes.get("beyond")!, "ascend");
    expect(act(end, "work1")).toBe(end);
    expect(volumeFilm(end, end)).toBeUndefined();
    end.high!.marks = end.high!.marks.filter((x) => x !== "markDone");
    expect(validState(end)).toBe(false);
  });
  it("尾声只读已结算的经历，独行不补写重逢，老档原文仍在", () => {
    const end = act(scenes.get("beyond")!, "ascend");
    const before = structuredClone(end);
    const pages = epilogue(end);
    expect(pages.length).toBeGreaterThan(1);
    expect(pages.filter(p => !p.action).map(p => p.text)).toEqual(end.result.split("\n").filter(Boolean));
    expect(epilogue(migrateSave(JSON.parse(JSON.stringify(end)))!)).toEqual(pages);
    expect(end).toEqual(before);
    const old = { ...end, result: end.result.replaceAll("\n", " ") };
    expect(epilogue(old)).toMatchObject([{text: old.result, actor: ""}]);
    const together = structuredClone(end);
    together.high!.marks = together.high!.marks.filter(m => m !== "loneStep");
    together.high!.marks.push("suCross");
    expect(epilogue(together)[1]).toMatchObject({actor: "苏婉宁", action: "接过婉宁的笔"});
    together.high!.marks.push("loneStep");
    expect(epilogue(together).every(p => !p.actor && !p.action)).toBe(true);
  });
  it("金丹晚契与苏婉宁同赴天门", () => {
    const late = run("spring", 33041, "late");
    expect(late.initial).toBe("promised");
    expect(late.bond).toBe("su");
    expect(late.films.filter((x) => x === "vow")).toHaveLength(1);
    expect(late.end).toBe("ascend");
  }, 30000);
  it("只作同道才可与秦照晚结契，雷髓只有一份", () => {
    const qin = run("breath", 63211, "friend");
    expect(qin.bond).toBe("qin");
    expect(qin.marks).toContain("forgive");
    expect(
      qin.marks.filter((k) => k === "thunder" || k === "qinThunder"),
    ).toHaveLength(1);
    expect(qin.end).toBe("ascend");
  }, 30000);
  it("拒绝参会、恋爱与查案也能留界，不补发胜场和洗冤", () => {
    const solo = run("blade", 1937, "friend", undefined, {
      contest: ["wait"],
      answer: ["chase"],
      question: ["blade"],
      ridge: ["friend"],
      rescue: ["first"],
      peaks: ["cut"],
      gate: ["stay"],
    });
    expect(solo.bond).toBe("none");
    expect(solo.end).toBe("stay");
    expect(solo.marks).not.toContain("proofDone");
    expect(solo.marks).not.toContain("peak");
    expect(solo.marks).toContain("suLoss");
  }, 30000);
  it("北岭拒绝旧案，止刀后仍能传道", () => {
    const lonely = run("blade", 1937, "friend", undefined, {
      answer: ["stay"],
      wick: ["leave"],
      cross: ["lie"],
      confession: ["refuse"],
      duel: ["spare"],
      beyond: ["teach"],
    });
    expect(lonely.end).toBe("teach");
    expect(lonely.marks).toContain("qinDepart");
    expect(lonely.marks).not.toContain("qinDead");
  }, 30000);
});
