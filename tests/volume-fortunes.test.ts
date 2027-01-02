import { it, expect, beforeAll } from "vitest";
import { dispatch, validState, migrateSave, type State } from "../src/core";
import { approachingBattle } from "../src/presentation/battle-approach";
import { pulseArt, pulseCombo } from "../src/progression/trial-preparation";
import { offers } from "../src/first-volume/rules";
import { view } from "../src/second-volume/rules";
import { highView } from "../src/high-realms/rules";
import { play } from "../docs/verification/first-volume-1228/play";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { counter } from "../docs/verification/counter";
const at: Record<string, State> = {};
function act(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", id: "fortune-" + step, action, step });
}
beforeAll(() => {
  play("blade", 7553, "fair", (s) => {
    const b = s.qiJourney.volume!;
    at[b.scene] ??= s;
  });
  journey("blade", 7553, "fair", (s, a) => {
    if (s.second!.scene === "outer" && s.secretPact.stage === "none")
      at.outer ??= s;
    if (a === "practice" && s.second!.scene === "stable") at.stable ??= s;
    if (s.second!.scene === "snow" && !s.second!.duel) at.scout ??= s;
  });
  journey("blade", 7553, "give", (s, action) => {
    if (action === "practice" && s.second!.scene === "stable") at.yielded ??= s;
  });
  run("blade", 7553, "friend", (s, a) => {
    if (!s.high!.duel && !s.high!.trip) at[s.high!.scene] ??= s;
    if (a === "knock") at.knock = s;
    if (a === "paths" && s.high!.scene === "gate") at.beforeGate = s;
  });
}, 30000);
it("淬脉先探泉眼，败退后须再过守蟒，不能摸草跳过", () => {
  const s = at.spring!;
  expect(act(s, "fight")).toBe(s);
  const seen = act(s, "observe-bladeChip");
  expect(offers(seen).find((a) => a.id === "fight")?.blocked).toBe("");
  const ret = act(act(seen, "deal"), "run");
  expect(ret.qiJourney.volume!.flags.retry).toBe(true);
  const bank = act(ret, "brook");
  const duel = act(bank, "fern");
  expect(duel.qiJourney.essence).toBe(false);
  expect(duel.qiJourney.volume!.scene).toBe("duel");
  expect(validState(duel)).toBe(true);
  let w = duel;
  for (let i = 0; i < 15 && w.qiJourney.volume!.scene === "duel"; i++)
    w = act(w, counter(offers(w)));
  expect(w.qiJourney.essence).toBe(true);
  expect(w.qiJourney.volume!.scene).toBe("home");
});
it("先勘守禁再取髓，不可原地研修顶替导脉秘法，漏取者可探雪岭", () => {
  expect(act(at.scout!, "claim")).toBe(at.scout);
  const s = structuredClone(at.yielded!);
  const f = s.second!.flags;
  expect(s.secretPact.outcome).toBe("yield");
  delete f.study;
  expect(validState(s)).toBe(true);
  f.root = true;
  expect(pulseArt(s)).toBe("");
  delete f.root;
  s.growth.training.blade = 2;
  expect(act(s, "practice")).toBe(s);
  expect(act(s, "medicine")).toBe(s);
  const enter = checked(s, "seekShard");
  expect(enter.second!.duel?.foe).toBe("snow");
  const retreat = act(enter, "withdraw");
  expect(retreat.second!.flags.chill).toBeFalsy();
  expect(act(retreat, "practice")).toBe(retreat);
  let w = enter;
  for (let i = 0; i < 16 && w.second!.duel; i++)
    w = checked(w, counter(view(w).list));
  expect(w.second!.flags.chill).toBe(true);
  expect(act(w, "practice").second!.duel?.foe).toBe("pulse");
});
function checked(s: State, ...actions: string[]) {
  for (const a of actions) {
    const n = act(s, a);
    expect(n, a).not.toBe(s);
    expect(validState(n), a).toBe(true);
    s = migrateSave(JSON.parse(JSON.stringify(n)));
  }
  return s;
}
function fight(s: State, a: string) {
  s = checked(s, a);
  for (let t = 0; t < 18 && s.second!.duel; t++)
    s = checked(s, counter(view(s).list));
  expect(s.second!.duel).toBeFalsy();
  return s;
}
it("阵外探回寒髓，破阵后换简续腕，读档不能再换", () => {
  const s = at.outer!;
  const meet = checked(s, "seekRoot");
  expect(approachingBattle(s, meet)).toContain("药谷");
  const left = checked(meet, "withdraw");
  expect(left.month - s.month).toBe(3);
  expect(left.second!.flags.root).toBeFalsy();
  const armed = fight(s, "seekShard");
  expect(armed.second!.flags.chill).toBe(true);
  const inside = fight(checked(armed, "work3", "promise"), "enter");
  const hand = checked(inside, "trade");
  expect(hand.second!.flags.chill).toBeFalsy();
  expect(hand.second!.flags.cured).toBe(true);
  expect(hand.secretPact.manual).toBe(true);
  expect(act(hand, "trade")).toBe(hand);
});
it("稳脉失手可寻寒髓。听松二阶剑守后截右脉，换招才引寒髓，连按自动不改局", () => {
  const back = checked(fight(at.stable!, "practice"), "rest");
  expect(back.second!.lost.pulse).toBe(1);
  const armed = checked(back, "seekShard", "swordRush", "strike", "swordRush");
  expect(pulseCombo(armed)?.name).toBe("寒髓贯锋");
  expect(view(armed).list.some((a) => a.id === "seekShard")).toBe(false);
  const ready = checked(armed, "practice", "guard");
  for (let i = 0; i < 15; i++) expect(act(ready, "auto")).toBe(ready);
  const hit = checked(ready, "wardRight");
  expect(hit.qiJourney.volume!.last).toContain("寒髓贯锋");
  const plain = structuredClone(ready);
  delete plain.second!.flags.chill;
  const other = checked(plain, "wardRight");
  expect(other.seed).toBe(hit.seed);
  expect(other.second!.duel!.enemy).toBeGreaterThan(hit.second!.duel!.enemy);
  expect(checked(ready, "wardLeft").qiJourney.volume!.last).not.toContain(
    "寒髓贯锋",
  );
  expect(checked(hit, "swordRush").foundationJourney.growth.steady).toBe(
    "practice",
  );
});
it("结婴试雷、天门二路都须真正取得机缘，拓片、到访、试排不等于通关", () => {
  const s = at.beforeGate!;
  expect(
    highView(s)
      .list.filter((a) => ["knock", "rush"].includes(a.id))
      .map((a) => a.blocked),
  ).toEqual(["缺定界真纹", "缺定界真纹"]);
  for (const action of ["knock", "rush"]) expect(act(s, action)).toBe(s);
  expect(highView(s).list.find((a) => a.id === "paths")?.hint).toContain(
    "天外",
  );
  expect(validState(migrateSave(JSON.parse(JSON.stringify(at.knock))))).toBe(
    true,
  );
  const test = act(at.test!, "grow");
  expect(highView(test).list.find((a) => a.id === "test")?.blocked).toBe(
    "缺引雷真纹",
  );
  expect(act(test, "test")).toBe(test);
  expect(highView(test).list.find((a) => a.id === "paths")?.hint).toContain(
    "霜",
  );
});
