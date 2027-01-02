import { dispatch, type State } from "../../../src/core";
import { offers } from "../../../src/first-volume/rules";
import { counter } from "../counter";
import { play } from "../first-volume-1228/play";

// A successful alchemist no longer needs the flag. Branch at full cultivation
// so all three schools still face exactly the same optional opponent.
export function arena(main: string, seed = 7553) {
  let start: State | undefined;
  play(main, seed, "fair", (s) => {
    if (s.qiJourney.volume!.scene === "home" && s.qi >= 360 && !s.injury)
      start ??= s;
  });
  let s = start!;
  for (let i = 0; i < 70; i++) {
    const b = s.qiJourney.volume!,
      list = offers(s);
    if (b.scene === "friends" && b.flags.win1 && b.flags.ready) return s;
    const action =
      b.scene === "duel"
        ? counter(list)
        : b.scene === "friends"
          ? "rank"
          : b.scene === "work"
            ? "job8"
            : b.scene === "gear"
              ? b.flags.ready
                ? "back"
                : "plan"
              : !b.flags.win1 || b.flags.ready
                ? "friends"
                : s.stones < 6
                  ? "work"
                  : "gear";
    const n = dispatch(s, {
      type: "volume",
      step: b.step,
      id: "arena-" + i,
      action,
    });
    if (n === s) throw Error(b.scene + "/" + action);
    s = n;
  }
  throw Error("未能约战裴逐风");
}
