import { highView } from "../src/high-realms/rules";
import { it, expect } from "vitest";
import { run } from "../docs/verification/high-1229/play";
import { dispatch, type State } from "../src/core";
function send(s: State, action: string) {
  const step = s.qiJourney.volume!.step;
  const n = dispatch(s, { type: "volume", action, step, id: "gate-" + step });
  if (n === s) throw Error(s.high!.scene + " " + action);
  return n;
}
for (const [main, seed] of [
  ["blade", 56231],
  ["spring", 3571],
  ["breath", 56231],
] as const)
  it(
    "天关同档有无界骨 " + main,
    () => {
      let base: State | undefined;
      run(main, seed, "friend", (s) => {
        if (s.high!.scene === "split" && !s.high!.duel) base ??= s;
      });
      expect(base).toBeDefined();
      const outcomes = [false, true].map((prepared) => {
        let s = structuredClone(base!);
        const v = s.high!;
        v.marks = v.marks.filter((x) => x !== "sky-skyWall");
        if (prepared) v.marks.push("sky-skyWall");
        s = send(s, "split");
        const initial = s.high!.duel!;
        let n = 0,
          first = 0;
        while (s.high!.duel && n < 13) {
          s = send(s, "auto");
          if (!n) first = initial.enemy - (s.high!.duel?.enemy ?? 0);
          n++;
        }
        expect(s.high!.scene).toBe("protect");
        expect(s.qiJourney.volume!.last).toContain(
          "带入护婴 " + s.high!.residual,
        );
        if (prepared) expect(s.qiJourney.volume!.last).toContain("界骨");
        expect(
          highView(s).list.find((a) => a.id === "protect")?.hint,
        ).toContain("承前关余势");
        return { hp: initial.hp, first, n, left: s.high!.residual };
      });
      expect(outcomes[0].hp).toBe(outcomes[1].hp);
      expect(outcomes[1].first).toBeGreaterThan(outcomes[0].first);
      expect(outcomes[1].n).toBeLessThan(outcomes[0].n);
      expect(outcomes[1].left).toBeGreaterThan(outcomes[0].left);
    },
    60000,
  );
