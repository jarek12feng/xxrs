import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { type State, validState, migrateSave } from "../../../src/core";
import { run } from "../high-1229/play";
import { journey } from "../second-volume-1228/play";
import { view } from "../../../src/second-volume/rules";
import { highView } from "../../../src/high-realms/rules";

const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
const seen = new Set<string>();
const rows: string[] = [];
function record(s: State, action: string) {
  const state = s.high ?? s.second!;
  const scene = state.scene;
  const duel = state.duel;
  const step = s.qiJourney.volume!.step;
  const data = s.high ? highView(s) : view(s);
  const key = (s.high ? "h" : "s") + "-" + scene + (duel ? "-fight" : "");
  if (seen.has(key)) return;
  seen.add(key);
  if (!validState(s) || !migrateSave(JSON.parse(JSON.stringify(s)))) throw Error(key);
  rows.push([key, s.realm, s.month, step, data.frame.title, data.frame.actor,
    data.frame.background, action, data.list.filter(a=>!a.side).map(a=>a.id).slice(0,8).join(" ")].join(" | "));
  writeFileSync(join(dir, key + ".json"), JSON.stringify(s));
}
for (const [main,seed] of [["blade",7142],["breath",1937],["spring",5123]] as const) {
  try {
    const j = journey(main,seed,"give",record,true);
    const end = run(main,seed,"fair",record);
    console.log(main,seed,j.wins,j.fail,end.end,end.wins,end.losses,end.month);
  } finally {
    writeFileSync(join(dir,"scenes.txt"),rows.join("\n"));
  }
}
