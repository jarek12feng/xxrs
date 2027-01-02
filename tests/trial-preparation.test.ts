import { expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { offers } from "../src/first-volume/rules";
import { view } from "../src/second-volume/rules";
import { highView } from "../src/high-realms/rules";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { approachingBattle } from "../src/presentation/battle-approach";
import { landscape } from "../src/second-volume/landscape";
import { volumeResult } from "../src/presentation/volume-result";
import { requireCounter } from "../src/combat/cross-current";

function act(s: State, action: string, n = 0) {
  return dispatch(s, {
    type: "volume",
    id: "proof-" + s.qiJourney.volume!.step + "-" + n,
    step: s.qiJourney.volume!.step,
    action,
  });
}
function reject(s: State, action: string) {
  const before = structuredClone(s);
  for (let i = 0; i < 10; i++) expect(act(s, action, i)).toBe(s);
  expect(s).toEqual(before);
}

it("守台前须学辨隙并在御灵器，出山前能接悬赏，演练与落败不能替代", () => {
  let needed!: State, ready!: State, impact!: State;
  play("blade", 123, "fair", undefined, (s, c) => {
    const v = s.qiJourney.volume!;
    if (
      v.scene === "home" &&
      offers(s).some((a) => a.id === "enter" && a.blocked.includes("辨隙"))
    )
      needed ??= s;
    if (
      v.scene === "home" &&
      s.qiJourney.gates === 1 &&
      c.type === "volume" &&
      c.action === "enter"
    )
      ready ??= s;
    if (v.scene === "duel" && v.foe === "lord" && v.turn === 1) impact ??= s;
  });
  const market = act(needed, "work");
  expect(offers(market)[0]).toMatchObject({ id: "hunt", blocked: "" });
  const hunt = act(market, "hunt");
  expect(approachingBattle(market, hunt)).toContain("爪印");
  expect(approachingBattle(hunt, hunt)).toBeUndefined();
  expect(approachingBattle(hunt, act(hunt, "auto"))).toBeUndefined();
  const retreat = act(hunt, "run");
  expect(retreat.qiJourney.volume!.last).toContain("猎帖还在");
  expect(retreat.qiJourney.volume!.flags.hunter).toBeFalsy();
  const drilled = act(act(act(needed, "gear"), "plan"), "back");
  expect(drilled.qiJourney.volume!.flags.ready).toBe(true);
  reject(drilled, "enter");
  expect(ready.qiJourney.volume!.flags.hunter).toBe(true);
  expect(act(ready, "enter").qiJourney.volume!.scene).toBe("cave");
  const bare = structuredClone(ready);
  bare.journey.equipped = null;
  reject(bare, "enter");
  const restored = migrateSave(JSON.parse(JSON.stringify(impact)));
  reject(restored, "auto");
  const feint = offers(restored).find(a => a.text.includes("碎石坠地"))!;
  const lost = act(restored, feint.id).qiJourney.volume!;
  expect(lost.edge).toBe(restored.qiJourney.volume!.edge);
  expect(lost.last).toContain("截空");
  expect(lost.last).not.toContain("」破招。");
  expect(act(restored, "discern")).toEqual(act(impact, "discern"));
});

it("误过地炉可亲入废矿，退回不铸器，胜后只付一次，存档矿料守恒", () => {
  let mine!: State, ready!: State;
  journey(
    "spring",
    33041,
    "give",
    (s, a) => {
      if (a === "temperVial") mine ??= s;
      if (s.second!.scene === "stable" && a === "practice") ready ??= s;
    },
    true,
    true,
  );
  expect(view(mine).list.find((a) => a.id === "practice")?.blocked).toContain(
    "重铸",
  );
  reject(mine, "medicine");
  const duel = act(mine, "temperVial");
  expect(approachingBattle(mine, duel)).toContain("矿道");
  expect(duel.month - mine.month).toBe(3);
  const cave = landscape(duel, view(duel).frame.background);
  expect(cave).toContain("sound-cave");
  expect(duel.qiJourney.volume!.last).toContain("矿砂");
  expect(duel.qiJourney.volume!.last).not.toContain("药根");
  const out = act(migrateSave(JSON.parse(JSON.stringify(duel))), "withdraw");
  expect(out.month).toBe(duel.month);
  expect(landscape(out, view(out).frame.background)).toContain(
    "meridian-retreat",
  );
  const result = volumeResult(
    { before: duel, image: cave, title: "玄鳞螈", action: "withdraw" },
    out,
    "长风入脉",
  );
  expect(result).toMatchObject({
    kind: "withdraw",
    image: cave,
    destination: "长风入脉",
  });
  expect(result?.body).toContain("器髓未取，炉钱仍在");
  expect(out.stones).toBe(duel.stones);
  expect(out.itemGrowth).toEqual(mine.itemGrowth);
  expect(ready.itemGrowth.reforged.vial).toBe(true);
  expect(ready.journey.equipped).toBe("vial");
  expect(validState(ready)).toBe(true);
  reject(ready, "temperVial");
  expect(act(ready, "practice").second!.duel?.foe).toBe("pulse");
}, 30000);

it("六印与小界须有本境所得和在御法宝，各种付费入口同样受限", () => {
  const seen = new Set<string>();
  run("blade", 123, "friend", (s, a) => {
    const h = s.high!;
    if (
      h.duel?.turn === 1 &&
      ["seals", "domain", "split", "protect", "mark"].includes(h.duel.source) &&
      !seen.has(h.duel.source)
    ) {
      reject(s, "auto");
      expect(act(s, a)).not.toBe(s);
      seen.add(h.duel.source);
    }
    if (a !== "seals" && a !== "force") return;
    const k = s.qiJourney.volume!.mantra!;
    const off = act(s, "insight-off");
    expect(off).not.toBe(s);
    expect(
      highView(off).list.some((c) => c.id === "insight-" + k && !c.blocked),
    ).toBe(true);
    for (const x of highView(off).list.filter((c) =>
      ["seals", "force", "mind", "earth", "weaveGate", "offerUpper"].includes(
        c.id,
      ),
    ))
      reject(off, x.id);
    const bare = structuredClone(s);
    bare.treasures.artifacts = [];
    reject(bare, a);
    expect(act(s, a)).not.toBe(s);
    seen.add(h.scene + "-ready");
  });
  expect([...seen]).toEqual(
    expect.arrayContaining([
      "seals-ready",
      "late-ready",
      "seals",
      "domain",
      "split",
      "protect",
      "mark",
    ]),
  );
}, 30000);

it("每次险招都要亲手应对，普通遭遇仍可托付自动", () => {
  for (const key of [
    "rank",
    "spider",
    "lord",
    "trial",
    "pulse",
    "flow",
    "bell",
    "seals",
    "storm1",
    "storm2",
    "storm3",
    "domain",
    "fourth",
    "testSky",
    "split",
    "protect",
    "mark",
    "hunter",
    "temperSword",
    "temperVial",
    "gong",
  ]) {
    for (const turn of [0, 1, 2, 4, 7]) {
      const auto = { id: "auto", hint: "", blocked: "" };
      requireCounter([auto], key, turn);
      expect(!!auto.blocked, key).toBe(key !== "gong" && turn % 3 === 1);
    }
  }
});
