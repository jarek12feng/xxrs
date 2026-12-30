import { strict as assert } from "node:assert";
import {
  dispatch,
  migrateSave,
  validState,
  type State,
} from "../../../src/core";
import { meetingNow } from "../../../src/relationships/visits/meetings";
import { replies } from "../../../src/relationships/visits/affairs";
import { windows } from "../../../src/relationships/visits/record";
import { run } from "../high-1229/play";

for (const seed of [31897, 58481])
  for (const school of ["blade", "breath", "spring"])
    for (const style of ["late", "friend"])
      for (const pick of [-1, 0, 1]) {
        const visible = new Set<string>();
        let bonus = 0,
          closing = "",
          answered = 0;
        function replyIfPresent(s: State) {
          if (s.high?.scene === "finish") closing = s.result;
          const m = meetingNow(s);
          if (!m) return s;
          visible.add(m.at);
          if (pick < 0) return s;
          const c = {
            type: "volume" as const,
            action: replies(s, m)[pick]!.id,
            id: "contacts-" + m.at,
            step: s.qiJourney.volume!.step,
          };
          const t = dispatch(s, c);
          assert(t !== s && validState(t) && !meetingNow(t));
          assert.deepEqual(
            [t.month, t.seed, t.stones, t.herbs],
            [s.month, s.seed, s.stones, s.herbs],
          );
          assert.equal(dispatch(t, { ...c, id: "stale" }), t);
          if (s.high?.focus !== t.high?.focus) bonus++;
          answered++;
          return migrateSave(JSON.parse(JSON.stringify(t)));
        }
        Object.assign(globalThis, { replyIfPresent });
        const a = run(school, seed, style);
        assert.equal(a.end, "ascend");
        assert.deepEqual([...visible], windows);
        assert.equal(answered, pick < 0 ? 0 : windows.length);
        assert.equal(bonus, Number(pick >= 0));
        console.log(
          JSON.stringify({
            seed,
            school,
            style,
            pick,
            answered,
            bonus,
            month: a.month,
            end: a.end,
            closing: closing.slice(-48),
          }),
        );
      }
