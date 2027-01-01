import { dispatch, migrateSave, validState, type State } from "../src/core";
import { highView } from "../src/high-realms/rules";

// Follow the first offered local gesture until the next lasting decision.
// Exercise the actual commands, including leaving the previous scene.
export function toDecision(s: State, last = false) {
  for (let i = 0; i < 48; i++) {
    const local = highView(s).list.filter(a => a.id.startsWith("road-"));
    if (!local.length) return s;
    const step = s.qiJourney.volume!.step;
    const action = local[last ? local.length - 1 : 0]!.id;
    const n = dispatch(s, { type: "volume", step, action, id: "footstep-" + step });
    if (n === s || !validState(n) || n.month !== s.month || n.seed !== s.seed || n.high!.power !== 2399)
      throw Error(action);
    s = migrateSave(JSON.parse(JSON.stringify(n)));
  }
  throw Error("旧路未到取舍");
}
