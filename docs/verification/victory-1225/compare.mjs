// Run the original matrix with one earned pearl combination per specialization.
// Keep the historical harness and all tapes immutable.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";
const original = readFileSync(
  "docs/verification/adaptive-1225/compare.mjs",
  "utf8",
);
const marker =
  "  // These obsolete follow-ups date back to before the cloud techniques.";
assert.ok(original.includes(marker));
execFileSync(process.execPath, ["--input-type=module", "-"], {
  input: original.replace(
    marker,
    `
  const at={blade:470,spring:468,breath:442}[m];
  if(i===at || i===at+1){
    c.action.move=i===at?"strike":"discern";
    if(i!==at)c.action.art="pearlReflect";
  }
  if(m==="spring" && i===474)c.action.move="strike";
  if(i==={blade:494,spring:492,breath:465}[m] && !s.victoryArts?.some(v=>v.tool==="spiritPearl" && v.main===m && v.origin==="vault")) throw Error(m);
 `,
  ),
  stdio: ["pipe", "inherit", "inherit"],
});
