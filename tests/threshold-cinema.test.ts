import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, validState, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { volumeFilm } from "../src/high-realms/films";
import { heartMemory } from "../src/high-realms/heart-mirror";
import { filmEffect } from "../src/presentation/cinema";
import { momentFilm } from "../src/threshold/moment";
import { transfer } from "../src/economy/holdings";

const frames = new Map<string, State>();
function remember(s: State, id: string) {
  const key = s.journey.main + "-" + s.high!.scene + "-" + id;
  if (!frames.has(key)) frames.set(key, s);
}
const frame = (id: string) => frames.get(id)!;
it("定神珠认主降低反照尾音，保留同场收势和其他演出的音量", () => {
  const { m } = act(frame("blade-pearl-inherit"), "inherit");
  if (m?.shot !== "tool") throw Error("未触发定神珠认主");
  expect(m.tool).toBe("spiritPearl");
  const film = { kind: "moment", moment: m } as const;
  expect(filmEffect("pearl-reflect", film)).toEqual({ channel: "cinema", gain: .6 });
  expect(filmEffect("minor-settle", film).gain).toBe(1);
  expect(filmEffect("pearl-reflect", { kind: "golden" }).gain).toBe(1);
});
beforeAll(() => {
  const route = {
    ford: ["sail"],
    oldBlade: ["leaveSword"],
    separateTide: ["seeTide"],
    stele: ["readWithSu", "work4"],
    north: ["north"],
  };
  run("blade", 56231, "friend", remember, route);
  run(
    "blade",
    56231,
    "friend",
    (s) => {
      if (s.high!.scene === "gate" && !frames.has("qinFirst"))
        frames.set("qinFirst", s);
    },
    { ...route, keys: ["share", "grow", "seekSecond", "marrow"] },
  );
  run(
    "blade",
    56231,
    "friend",
    (s) => {
      if (s.high?.scene === "confession") frames.set("snow", s);
    },
    {
      ford: ["sail"],
      confession: ["refuse"],
      duel: ["duel"],
      surrender: ["spare"],
    },
  );
  run("breath", 71633, "late", remember, {
    // 留雷也可选时，明确走分念这一支。
    afterbolt: ["divideThunder"],
    seals: ["nurture"],
    test: ["nurture"],
  });
});
function act(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  const n = dispatch(s, {
    type: "volume",
    action,
    step,
    id: "project-" + step,
  });
  expect(n !== s && validState(n), action).toBe(true);
  const movie = momentFilm(s, n, action);
  const m = movie?.kind === "moment" ? movie.moment : undefined;
  if (m) {
    expect(
      m.cues.every(
        ([time], i) => time < m.seconds && time >= (m.cues[i - 1]?.[0] ?? 0),
      ),
    ).toBe(true);
    expect(volumeFilm(s, n)).toBeUndefined();
    expect(momentFilm(n, n, action)).toBeUndefined();
  }
  return { n, m };
}
function finish(s: State) {
  let r = act(s, "auto");
  while (r.n.high!.duel) r = act(r.n, "auto");
  return r;
}
it("同炉与三寸雪互斥，剑停后才能选收势或断刀", () => {
  expect(act(frame("blade-contract-marry"), "marry").m?.shot).toBe("forge");
  const letter = act(frame("snow"), "refuse").n;
  const { n, m } = finish(act(letter, "duel").n);
  expect(m).toMatchObject({ shot: "past", place: "snow" });
  expect(act(n, "spare").m).toMatchObject({ place: "spare" });
  expect(act(n, "slay").m).toMatchObject({ place: "slay" });
});
it("长关取实过年月；碎丹前后是同一段旧事，认下与斩破落点不同", () => {
  const s = frame("breath-seals-nurture");
  const { n, m } = act(s, "nurture");
  expect(m).toMatchObject({
    shot: "retreat",
    warm: true,
    months: n.month - s.month,
    age: n.age,
  });
  expect(n.limit - s.limit).toBe(120);
  const h = frame("breath-heart-break");
  for (const id of ["break", "severHeart"])
    expect(act(h, id).m).toMatchObject({
      shot: "memory",
      memory: heartMemory(h),
      cut: id === "severHeart",
    });
});
it("回灯只传一次，循潮看一合不误报过关，过关才呈现下一道界壁", () => {
  expect(act(frame("breath-wick-teachLamp"), "teachLamp").m).toMatchObject({
    shot: "lamp",
    phase: "teach",
    peer: expect.stringContaining("he-golden"),
  });
  expect(act(frame("blade-oldCourt-leaveLamp"), "leaveLamp").m).toMatchObject({
    shot: "lamp",
    phase: "return",
    peer: expect.stringContaining("he-nascent"),
  });
  expect(act(frame("breath-oldHome-road-leave"), "road-leave").m).toMatchObject({
    place: "empty",
  });
  // Isolate the clear shot from changes to the month the tide formed.
  let s = structuredClone(frame("breath-crossing-watchGate"));
  s.high!.passage!.seed = 1;
  const lamp = act(s, "lendLamp");
  expect(lamp.m).toMatchObject({ phase: "send" });
  expect(highView(lamp.n).list.some((a) => a.id === "lendLamp")).toBe(false);
  expect(act(lamp.n, "watchTurn").m).toBeUndefined();
  for (let step = 0; step < 3; step++) {
    const { n, m } = act(s, "watchGate");
    expect(m).toMatchObject({
      shot: "pass",
      step,
      who: "su",
      end: "clear",
      alone: true,
    });
    s = n;
  }
});
it("先行者失手后等玩家接应，不提前奏响门外三声", () => {
  // The first route never secured her passage. Keep it as a negative control.
  expect(
    highView(frame("blade-gate-keepForge")).list.some((a) => a.id === "lead"),
  ).toBe(false);
  let s = act(frame("qinFirst"), "lead").n;
  // The passage seed includes the wedding month. Pin the actual crossing
  // like the clear shot above, without changing the player's birth seed.
  s.high!.passage!.seed = 2;
  const held: number[] = [];
  for (let step = 0; step < 3; step++) {
    if (step === 1) s = act(s, "lendLamp").n;
    const { m, n } = act(s, "watchGate");
    expect(m).toMatchObject({ shot: "pass", who: "qin", step });
    s = n;
    if (s.high!.scene === "otherGate") {
      held.push(step);
      expect(m).toMatchObject({ end: "held" });
      expect(m!.cues.length).toBe(3);
      const leave = act(s, "waitYears");
      expect(leave.m).toMatchObject({
        shot: "pass",
        who: "qin",
        step,
        end: "apart",
        parting: "leave",
        music: "cinema-farewell",
      });
      expect(leave.m!.cues.map(([, cue]) => cue)).toEqual([
        "cloth-lift", "blade-ring",
      ]);
      expect(leave.n.high!.marks).toContain("qinStayed");
      const fight = act(s, "extend").n;
      const withdraw = act(fight, "withdraw");
      expect(withdraw.m).toMatchObject({ end: "apart", parting: "withdraw" });
      expect(withdraw.m!.cues.at(-1)?.[1]).toBe("cloth-lift");
      const aid = finish(fight);
      expect(aid.m).toMatchObject({ end: "clear", step });
      expect(aid.m).not.toHaveProperty("parting");
      s = aid.n;
    }
  }
  expect(held).toEqual([2]);
  expect(s.high!.marks).toContain("qinLed");
});
it("元婴分念、受印、本命应战分别读取已兑现的行动，撤招不出器影", () => {
  const base = structuredClone(frame("breath-emerge-split"));
  expect(act(frame("breath-afterbolt-divideThunder"), "divideThunder").m).toMatchObject({ shot: "mind" });
  expect(act(base, "split").m).toBeUndefined();
  expect(act(base, "duty-elder").m).toMatchObject({ shot: "honour" });
  expect(act(base, "duty-free").m).toBeUndefined();
  transfer(base, 0, 20);
  const { n, m } = act(act(base, "refine-tideSeal2").n, "temper-tideSeal");
  expect(m).toMatchObject({ shot: "tool", phase: "bind", tool: "tideSeal" });
  const fight = act(n, "challenge-fire").n;
  const list = highView(fight).list;
  expect(list.find((a) => a.id === "auto")?.flourish?.tool).toBe("tideSeal");
  expect(list.find((a) => a.id === "withdraw")?.flourish).toBeUndefined();
  expect(fight.estate!.history!.victories).toBe(0);
});
