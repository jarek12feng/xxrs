import { beforeAll, expect, it } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, migrateSave, validState, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";
import { ferryCast, ferrySpar } from "../src/high-realms/ferry-spar";

let ferry: State;
beforeAll(() => {
  run("blade", 38359, "friend", s => {
    if (s.high!.scene === "oldFerry") ferry ??= s;
  });
}, 30000);

function play(s: State, ...commands: string[]) {
  for (const id of commands) {
    const step = s.qiJourney.volume!.step;
    const n = dispatch(s, { type: "volume", step, action: id === "pour" ? id : "road-" + id, id: "ferry-" + step });
    expect(n, id).not.toBe(s);
    expect(validState(n), id).toBe(true);
    expect(n.month).toBe(ferry.month);
    expect(n.seed).toBe(ferry.seed);
    expect(n.herbs).toBe(ferry.herbs);
    expect(n.injury).toBe(ferry.injury);
    s = migrateSave(JSON.parse(JSON.stringify(n)));
  }
  return s;
}

function catchOar() {
  return play(ferry, "staffWatch", "staffHand", "staffWave");
}

it("辨错篙势留下破绽，重接得手可让剑；半盏与满盏分别留在行卷", () => {
  const cast = ferryCast(ferry);
  const missed = play(catchOar(), cast === "staffSweep" ? "staffParry" : "staffSweep");
  expect(missed.high!.homeward?.path?.at(-1)).toMatch(/:miss$/);
  const tea = play(missed, cast, "staffSword", "staffYield", "staffTable");
  const half = play(tea, "staffHalfTea");
  const full = play(tea, "staffTea");
  expect(highView(half).frame.story).toContain("半盏");
  expect(highView(full).frame.title).toContain("满");
  expect(play(half, "pour").high!.homeward?.tea).toBe("half");
  expect(play(full, "pour").high!.homeward?.tea).toBe("full");
});

it("分念斗剑按第一卷逐手复演，能换招、续招和让剑，不改本身", () => {
  const start = play(catchOar(), ferryCast(ferry), "staffSword", "staffMatch");
  const spar = (s: State) => ferrySpar(s, s.high!.homeward!.path!);
  const first = spar(start);
  expect(first.options.map(a => a[0])).toEqual(expect.arrayContaining([
    "staffTurn-strike", "staffTurn-guard", "staffTurn-discern", "staffAuto", "staffYield",
  ]));
  const guard = play(start, "staffTurn-guard");
  const attack = play(start, "staffTurn-strike");
  expect(spar(guard).last!.result).not.toEqual(spar(attack).last!.result);
  expect(spar(attack).turn).toBe(1);
  expect(spar(attack).outcome).toBe("ongoing");
  const bad = structuredClone(attack);
  bad.high!.homeward!.path!.splice(-1, 1, "staffTurn-missing:spar");
  expect(validState(bad)).toBe(false);
  let next = attack;
  for (let i = 0; i < 10 && spar(next).outcome === "ongoing"; i++) next = play(next, "staffAuto");
  expect(spar(next).outcome).not.toBe("ongoing");
  expect(spar(play(next, "staffAgain")).title).toBe(first.title);
  expect(play(next, "staffSalute", "staffTable", "staffTea", "pour").high!.homeward?.cup).toBe("pour");
  expect(play(attack, "staffYield", "staffTable", "staffHalfTea", "pour").high!.homeward?.tea).toBe("half");
});

it("同一式迎同一剑，压境仍保留主修、法器与炼气时的差异", () => {
  const strike = (s: State) => ferrySpar(s, ["staffMatch:spar", "staffTurn-strike:spar"]).last!.result;
  const blade = structuredClone(ferry);
  blade.journey.main = "blade";
  blade.journey.equipped = null;
  const bare = strike(blade);
  expect(strike(blade)).toEqual(bare);
  const spring = structuredClone(blade);
  spring.journey.main = "spring";
  expect(strike(spring).damage).not.toBe(bare.damage);
  const sword = structuredClone(blade);
  sword.journey.equipped = "sword";
  sword.journey.relics.sword = 1;
  expect(strike(sword).damage).toBeGreaterThan(bare.damage);
});

it("每场可忆起一次篙势，看清藏招；敌我不换招，不耗回合", () => {
  const start = play(catchOar(), ferryCast(ferry), "staffSword", "staffMatch");
  expect(highView(start).frame.story).toContain("气机未明");
  const read = play(start, "staffRead");
  expect(highView(read).frame.story).toContain("收篙");
  expect(highView(read).frame.story).not.toContain("气机未明");
  expect(highView(read).list.map(a => a.id)).not.toContain("road-staffRead");
  const guard = (s: State) => {
    const n = play(s, "staffTurn-guard");
    return ferrySpar(n, n.high!.homeward!.path!).last?.result;
  };
  expect(guard(read)).toEqual(guard(start));
});

it("江上的家书只在这一生寻过信时出现，同一件旧物只看一回", () => {
  const scene = play(catchOar(), ferryCast(ferry), "staffSword");
  const withLetter = structuredClone(scene);
  withLetter.journey.maps.sea = 3;
  const row = highView(withLetter).list.find(a => a.id === "road-staffLetter")!;
  row.run();
  expect(highView(withLetter).frame.story).toContain("送回了家");
  expect(highView(withLetter).list.map(a => a.id)).not.toContain("road-staffLetter");
  const carried = structuredClone(scene);
  carried.journey.maps.sea = 2;
  highView(carried).list.find(a => a.id === "road-staffLetter")!.run();
  expect(highView(carried).frame.story).toContain("没送进去");
});

it("旧渡上的失手与交剑旧档都能续走", () => {
  const save = structuredClone(ferry);
  delete save.high!.homeward!.reply;
  save.high!.homeward!.petal = "herbHand";
  save.high!.homeward!.path = ["staffRiver:ferrier", "staffLearn:lesson", "staffWave:catch", "staffDrop:miss"];
  const old = migrateSave({ ...save, version: 198 });
  const next = play(old, "staffSweep", "staffSword", "staffBlade", "staffTable", "staffTea", "pour");
  expect(next.high!.homeward!.cup).toBe("pour");
});
