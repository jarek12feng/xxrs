import { join } from "node:path";
import { writeFileSync } from "node:fs";
import { play } from "../first-volume-1228/play";
import { validState, migrateSave } from "../../../src/core";

const seen = new Set<string>();
play("blade",7142,"give",undefined,(before,input,after)=>{
  const v = before.qiJourney.volume;
  if (!v || input.type !== "volume" || seen.has(v.scene)) return;
  if (!validState(before) || !migrateSave(JSON.parse(JSON.stringify(before)))) throw Error(v.scene);
  seen.add(v.scene);
  console.log(v.scene,input.action,after.qiJourney.volume?.cue);
  writeFileSync(join(process.argv[2], "f-" + v.scene + ".json"), JSON.stringify(before));
});
