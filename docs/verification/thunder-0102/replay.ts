import { dispatch, type State } from "../../../src/core";
import { highView } from "../../../src/high-realms/rules";
import { run } from "../high-1229/play";
import { counter } from "../counter";

const modes = ["aim", "miss", "plain", "strike", "auto", "recover"] as const;

function replay(
  start: State,
  k: number,
  focus: number,
  mode: (typeof modes)[number],
) {
  let s = structuredClone(start);
  const before = s.high!.wins;
  s.seed = 323 + k * 847481;
  s.high!.duel!.roll = (37 * k + 5) % 100;
  s.high!.focus = focus;
  for (let round = 0; round < 12 && s.high!.duel; round++) {
    const { list, frame, v } = highView(s);
    let action: string;
    if (mode === "auto" || mode === "strike") action = mode;
    else if (list.some((a) => a.id === "gatherFlow")) {
      if (!/灵息四散|灵息内涌/.test(frame.tell)) throw Error(frame.tell);
      action = frame.tell.includes("灵息四散") ? "gatherFlow" : "ventFlow";
    } else if (list.some((a) => a.id === "wardLeft")) {
      const target = counter(list);
      if (target !== "wardLeft" && target !== "wardRight")
        throw Error("未找到截击目标");
      if (mode === "plain")
        action =
          v.scene === "storm1"
            ? "strike"
            : v.scene === "storm2"
              ? "discern"
              : "guard";
      else if (mode === "miss" || (mode === "recover" && round === 1))
        action = target === "wardLeft" ? "wardRight" : "wardLeft";
      else action = target;
    } else action = "auto";
    const next = dispatch(s, {
      type: "volume",
      id: "bolts-" + round,
      step: s.qiJourney.volume!.step,
      action,
    });
    if (next === s) {
      if (mode === "auto" && list.some((a) => a.id === "auto" && a.blocked))
        return 0;
      throw Error("未执行 " + action);
    }
    s = next;
  }
  if (s.high!.duel) throw Error("未结算");
  return Number(s.high!.wins > before);
}

console.log("main wave focus", ...modes);
for (const main of ["blade", "spring", "breath"]) {
  const starts = new Map<string, State>();
  run(main, 7553, "friend", (s) => {
    const d = s.high!.duel;
    if (
      d &&
      !d.turn &&
      ["storm1", "storm2", "storm3"].includes(d.source) &&
      !starts.has(d.source)
    )
      starts.set(d.source, s);
  });
  if (starts.size !== 3) throw Error(main);
  for (const [key, s] of starts)
    for (const focus of [0, 4]) {
      const row = modes.map((mode) => {
        let passed = 0;
        for (let k = 0; k < 20; k++) passed += replay(s, k, focus, mode);
        return passed;
      });
      console.log(main, key, focus, ...row);
    }
}
