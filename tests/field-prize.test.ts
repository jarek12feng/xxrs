import { it, expect } from "vitest";
import { createGame, dispatch, validState, type Intent } from "../src/core";
import { atStake } from "../src/field-signs/field-prize";
import { battleConclusion } from "../src/battle-conclusion";
import tape from "../docs/verification/lifetime-1222/blade127.json";
import { varyRecordedMoves } from "../tools/foundation-route-update";
it("keeps ordinary victories and only settles protected items on the winning command", () => {
  let s = createGame("沈青禾", "sword", 127, "perceptive", "male");
  for (const [i, c] of varyRecordedMoves(tape as Intent[]).slice(0, 252).entries()) {
    const n = dispatch(s, { ...c, id: "run" + i });
    expect(n).not.toBe(s);
    if (i === 96)
      expect(n.growth.medicines.healing).toBe(s.growth.medicines.healing + 1);
    if (i === 135) {
      expect(atStake(s)).toBe("vault");
      // 守住开甲散热后还剩三点气势，直到下一合辨清重锤才结算。
      const guarded = dispatch(s, { type: "qiJourney", action: "guard", id: "brace" });
      expect(guarded.qiJourney.duel?.enemy).toBe(3);
      expect(guarded.stones).toBe(s.stones);
      expect(atStake(guarded)).toBe("vault");
      const move = {
        type: "qiJourney",
        action: "discern",
        id: "finish",
      } as const;
      const kept = dispatch(guarded, move);
      const missed = dispatch(guarded, { ...move, action: "strike" });
      expect(missed.qiJourney.essence).toBe(true);
      expect(missed.stones).toBe(n.stones);
      expect(kept.stones).toBe(n.stones + 4);
      expect(battleConclusion(guarded, kept, move)?.body).toContain("灵石");
      expect(kept.qiJourney.essence && n.qiJourney.essence).toBe(true);
      expect(dispatch(kept, move)).toBe(kept);
      expect(validState(kept)).toBe(true);
    }
    if (i === 201)
      expect(n.growth.medicines.clarity).toBe(s.growth.medicines.clarity + 1);
    if (i === 251)
      expect(n.growth.medicines.healing).toBe(s.growth.medicines.healing + 1);
    s = n;
  }
});
