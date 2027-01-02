import { beforeAll, expect, it } from "vitest";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { journey } from "../docs/verification/second-volume-1228/play";
import { run } from "../docs/verification/high-1229/play";
import { trialBuild, skyVessel } from "../src/progression/trial-strength";
import { highView } from "../src/high-realms/rules";
import {
  secretBeat,
  trialBeat,
  trialCurrent,
  returningWave,
} from "../src/combat";
import { wardSide } from "../src/combat/ward-opening";

const starts: Record<string, State> = {};
function act(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  return dispatch(s, { type: "volume", step, action, id: "late-test-" + step });
}
beforeAll(() => {
  const record = (s: State, action: string) => {
    const d = s.high?.duel ?? s.second?.duel;
    if (d && !d.turn) starts["foe" in d ? d.foe : d.source] ??= s;
    if (action === "knock") starts.door = s;
    if (!d && (action === "protect" || action === "mark"))
      starts[action + "Entry"] ??= s;
  };
  journey("blade", 7553, "fair", record, true, false, false, "friends");
  run("blade", 7553, "friend", record);
}, 40000);
function perfect(s: State, key: string) {
  const won = () => s.high?.wins ?? s.second!.wins;
  const before = won();
  for (let i = 0; i < 12; i++) {
    const d = s.high?.duel ?? s.second?.duel;
    if (!d) break;
    const beat = trialBeat(key, d.turn),
      seq = beat ?? secretBeat(s.realm, key, d.turn);
    const move = seq?.impact
      ? wardSide(d.roll)
      : seq
        ? (trialCurrent(beat, d.roll)?.answer ?? seq.prepare)
        : (returningWave(key, d.turn)?.move ?? "auto");
    const n = act(s, move);
    expect(n, move).not.toBe(s);
    s = n;
  }
  return won() > before;
}
it.each(["pulse", "flow", "seals", "domain", "split"])(
  "%s 知道每个落点也不能靠空手或低阶灵器取胜",
  (key) => {
    for (const rank of [0, 1] as const) {
      const s = structuredClone(starts[key]!);
      const j = s.journey;
      if (rank && j.equipped) j.relics[j.equipped] = rank;
      else j.equipped = null;
      s.treasures.artifacts = [];
      s.treasures.equipped = [];
      expect(perfect(s, key)).toBe(false);
    }
  },
);
it("入天门先验御器与所携传承，收宝和撤式不消耗年月，原档可叩门", () => {
  const s = starts.door!;
  expect(validState(migrateSave(JSON.parse(JSON.stringify(s))))).toBe(true);
  for (const id of ["gearspiritPearl", "insight-off"]) {
    const weak = act(s, id);
    expect(weak).not.toBe(s);
    expect(weak.month).toBe(s.month);
    for (const command of ["knock", "rush"]) {
      expect(
        highView(weak).list.find((a) => a.id === command)?.blocked,
      ).toBeTruthy();
      expect(act(weak, command)).toBe(weak);
    }
  }
  expect(act(s, "knock").high!.scene).toBe("split");
});
it("旧档在天关内缺少携式时能退回整备，重入不沿用上次的余势", () => {
  const old = structuredClone(act(starts.door!, "knock"));
  delete old.qiJourney.volume!.mantra;
  expect(validState(old)).toBe(true);
  expect(act(old, "split")).toBe(old);
  const back = act(old, "returnGate");
  expect(back.high!.scene).toBe("gate");
  expect(validState(migrateSave(JSON.parse(JSON.stringify(back))))).toBe(true);
  const ready = act(back, "insight-hangingStone");
  expect(act(ready, "knock").high?.scene).toBe("split");
});
it("碑心真纹与旁室苔篆各有作用，取界骨也能补足定神珠", () => {
  const s = structuredClone(starts.door!);
  expect(skyVessel(s)).toBe("定神珠");
  const matched = act(act(s, "insight-off"), "insight-hangingStone");
  expect(trialBuild(matched, "split").resonance).toBe("苔篆息心");
  delete s.high!.routes!.hangingStone;
  expect(skyVessel(s)).toBeUndefined();
  expect(act(s, "knock")).toBe(s);
  s.high!.marks.push("sky-skyWall");
  expect(skyVessel(s)).toBe("界骨");
  expect(act(s, "knock").high!.scene).toBe("split");
});
it.each(["storm1", "storm2", "storm3", "domain", "protect", "mark"])(
  "%s 研修不足又撤去携式无法靠辨认落点破关",
  (key) => {
    const s = structuredClone(starts[key]!);
    s.growth.training.blade = 0;
    delete s.qiJourney.volume!.mantra;
    expect(perfect(s, key)).toBe(false);
  },
);

it.each(["protect", "mark"])(
  "%s 可当场改携裂界余光，缺宝退关不沿用余势",
  (key) => {
    const entry = starts[key + "Entry"]!;
    const ready = act(entry, "insight-gate");
    expect(ready.qiJourney.volume!.mantra).toBe("gate");
    expect(act(ready, key).high!.duel?.source).toBe(key);
    const old = structuredClone(ready);
    old.treasures.artifacts = [];
    expect(validState(old)).toBe(true);
    const back = act(old, "returnGate");
    expect(back.high!.scene).toBe("gate");
    expect(back.high!.residual).toBe(0);
    expect(validState(migrateSave(JSON.parse(JSON.stringify(back))))).toBe(
      true,
    );
  },
);
it.each(["storm1", "storm2", "storm3"])(
  "%s 满推演仍须抓住雷兆，误截与只拆正招不可替代真身",
  (key) => {
    const base = structuredClone(starts[key]!);
    base.high!.focus = 4;
    const beat = trialBeat(key, 0)!;
    const prep = act(base, trialCurrent(beat, base.high!.duel!.roll)!.answer);
    const d = prep.high!.duel!;
    const target = wardSide(d.roll);
    expect(act(prep, "auto")).toBe(prep);
    const hit = act(prep, target);
    const miss = act(prep, wardSide(99 - d.roll));
    const plain = act(prep, beat.answer);
    const left = (s: State) =>
      s.high!.duel?.enemy ?? (s.high!.wins > base.high!.wins ? 0 : d.enemy);
    expect(left(miss)).toBeGreaterThan(left(hit));
    expect(left(plain)).toBeGreaterThan(left(hit));
    expect(miss.qiJourney.volume!.last).toContain("截空反噬");
    expect(miss.qiJourney.volume!.last).toContain(
      key === "storm1"
        ? "丹气倒灌"
        : key === "storm2"
          ? "虚影夺神"
          : "雷锁缚婴",
    );
    expect(perfect(base, key)).toBe(true);
    expect(act(migrateSave(JSON.parse(JSON.stringify(prep)))!, target)).toEqual(
      hit,
    );
    const won = base.high!.wins;
    for (const mode of ["miss", "plain", "wrong"]) {
      let s: State = base;
      for (let i = 0; i < 12 && s.high!.duel; i++) {
        const d = s.high!.duel;
        const phase = trialBeat(key, d.turn);
        const next = phase?.impact
          ? mode === "miss"
            ? wardSide(99 - d.roll)
            : mode === "plain"
              ? beat.answer
              : beat.prepare
          : phase
            ? trialCurrent(phase, d.roll)!.answer
            : "auto";
        s = act(s, next);
      }
      expect(s.high!.wins, mode).toBe(won);
    }
  },
);
it("只认准左右却没有本境传承，裂界反震仍在", () => {
  const s = structuredClone(starts.split!);
  delete s.qiJourney.volume!.mantra;
  expect(perfect(s, "split")).toBe(false);
});
