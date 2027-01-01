import { migrateSave, validState, type State } from "../../../src/core";
import { play } from "../first-volume-1228/play";
import { journey } from "../second-volume-1228/play";
import { run } from "../high-1229/play";

// Count first turns, including retries. The same action can have different opponents.
let count = 0;
const sources = new Set<string>();
const actors = new Set<string>();
function inspect(s: State) {
  const b = s.qiJourney.volume!;
  const d = s.high?.duel ?? s.second?.duel;
  if (d ? d.turn !== 0 : s.second || b.scene !== "duel" || b.turn !== 0) return;
  const source = d ? (s.high?.scene ?? s.second!.scene) + "-" + d.source : b.foe;
  const actor = s.high?.duel?.name ?? s.second?.duel?.foe ?? b.foe;
  if (!b.last.trim() || /已占了先手|已起势|压了下来/.test(b.last)) throw Error(source + " " + b.last);
  if (!validState(s) || !migrateSave(JSON.parse(JSON.stringify(s)))) throw Error(source + " 读档失败");
  sources.add(source);
  actors.add(source + "/" + actor);
  count++;
}

for (const [main, seed] of [["blade", 7142], ["spring", 33041], ["breath", 63211]] as const) {
  const start = count;
  play(main, seed, "give", inspect);
  journey(main, seed, "give", inspect, true);
  const result = run(main, seed, "fair", inspect);
  if (result.end !== "ascend") throw Error(main + " " + result.end);
  console.log(main, seed, result.end, result.month, count - start);
}
console.log({ count, sources: sources.size, encounters: actors.size });
