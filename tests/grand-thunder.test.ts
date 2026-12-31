import { readyForThunder } from "./realm-fixtures";
import { expect, it } from "vitest";
import { dispatch, migrateSave, type State } from "../src/core";
import { gameAudioScene } from "../src/audio-scene";
import type { NascentAction } from "../src/nascent-soul/rules";
import { chooseChannelingMove } from "../tools/nascent-channeling-policy";
import { chooseThunderMove } from "../tools/nascent-thunder-policy";
const ready = readyForThunder();

function act(s: State, action: NascentAction) {
  const next = dispatch(s, {
    type: "nascentSoul",
    action,
    id: `storm-${s.month}-${action.kind}-${s.nascentSoul.thunder.last?.serial ?? 0}`,
  });
  expect(next, action.kind).not.toBe(s);
  return next;
}

const music = (s: State) => gameAudioScene(s, "", "", "nascent").music;

it("服丹后三段行功连续蓄势，正式三劫各自换曲，结婴后收束", () => {
  let s = migrateSave(ready);
  expect(music(s)).not.toBe("grand-thunder");
  s = act(s, { kind: "begin" });
  for (let phase = 0; phase < 3; phase++) {
    expect(s.nascentSoul.attempt?.phase).toBe(phase);
    expect(music(s)).toBe("grand-thunder");
    s = act(s, { kind: "step", move: chooseChannelingMove(s) });
  }
  const heard = new Set<string>();
  for (let i = 0; s.nascentSoul.thunder.battle && i < 36; i++) {
    heard.add(music(s));
    s = act(s, { kind: "thunderMove", move: chooseThunderMove(s) });
  }
  expect([...heard]).toEqual(["sky-weight", "split-echo", "heavens-close"]);
  expect(s.realm).toBe(3);
  expect(music(s)).toBe("vista");
});

it("引雷验法不提前起曲，服丹后主动退出或失稳即停", () => {
  const readyState = migrateSave(ready);
  const beforePractice = migrateSave(ready);
  beforePractice.nascentSoul.thunder.practiced = false;
  const practice = act(beforePractice, { kind: "practiceThunder" });
  expect(music(practice)).toBe("iron-pass");
  let s = act(readyState, { kind: "strategy", choice: "spirit" });
  s = act(s, { kind: "begin" });
  expect(music(s)).toBe("grand-thunder");
  expect(music(act(s, { kind: "withdraw" }))).toBe(music(readyState));
  for (const move of ["release", "observe", "circulate"] as const)
    s = act(s, { kind: "step", move });
  expect(s.nascentSoul.failures).toBe(readyState.nascentSoul.failures + 1);
  expect(music(s)).toBe(music(readyState));
});
