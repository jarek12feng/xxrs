// Run the original matrix with one earned pearl combination per specialization.
// Keep the historical harness and all tapes immutable.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";
const historical = readFileSync(
  "docs/verification/adaptive-1225/compare.mjs",
  "utf8",
);
// Also record finishers on the second pass, before a third repetition.
const standard = process.argv.includes("--standard");
const oldRows = readFileSync(
  "docs/verification/victory-1225/" +
    (standard ? "standard" : "pearl") +
    ".txt",
  "utf8",
);
const oldWins = Object.fromEntries(
  oldRows
    .split("\n")
    .filter(
      (line) => line.startsWith("cycles ") && Number(line.split(" ")[4]) > 0,
    )
    .map((line) => {
      const [, point, , , , wins] = line.split(" ");
      return [point, wins.split(",").map((w) => w.split(":"))];
    }),
);
const alternatives = JSON.parse(
  readFileSync("docs/verification/flanks-1225/alternatives.json", "utf8"),
);
assert.deepEqual(Object.keys(alternatives).sort(), Object.keys(oldWins).sort());
for (const [point, sequence] of Object.entries(alternatives)) {
  assert.ok(oldWins[point].some(([a,b,c]) =>
    [a,b,c,a].every((id,i) => sequence[i] === id) && sequence[4] !== b
  ), "expected the same first four moves and a change on turn five at " + point);
}
const original = historical
  .replace(
    " for(const a of actions){",
    `
 // Reuse the harness's public dispatch, validation and victory check.
 const old = ${JSON.stringify(oldWins)}[point];
 if(old){
   const sequence=${JSON.stringify(alternatives)}[point]
   function trial(start,ids,limit){
     let s=start;
     for(let j=0;j<limit;j++){
       const v=hit(s,ids[j%ids.length],j)
       if(!v)return 0
       if(v===true)return j+1
       s=v
     }
     return 0
   }
   const before=structuredClone(initial)
   // The v154 continuation has the same stats and no new ambush marker.
   const priorBattle=type==="nascentSoul"?before.nascentSoul.thunder.battle:before[type].duel
   if(!priorBattle?.flanks)throw Error("expected a new encounter "+point)
   delete priorBattle.flanks
   if(!validState(before))throw Error("invalid prior encounter "+point)
   for(const [a,b,c,n] of old){
     if(trial(before,[a,b,c],45)!==Number(n))throw Error("baseline mismatch "+point+" "+[a,b,c])
     if(trial(initial,[a,b,c],45))throw Error("prior loop still wins "+point)
   }
   const turns=trial(initial,sequence,sequence.length)
   if(!turns)throw Error("alternative failed "+point)
   console.log('contrast',point,old.length,0,turns,sequence.join(':'))
 }
 for(const a of actions){`,
  )
  .replace(
    "const used=triads.filter(v=>v[3]>=7);",
    `
 const six=triads.filter(v=>v[3]===6)
 if(six.length)console.log('six',point,six.map(row=>row.join(':')).join(','))
 const used=triads.filter(v=>v[3]>=7);
 if(used.length)throw Error("long triple at "+point+" "+JSON.stringify(used))
`,
  );
const marker =
  "  // These obsolete follow-ups date back to before the cloud techniques.";
assert.ok(original.includes(marker));
execFileSync(process.execPath, ["--input-type=module", "-"], {
  input: process.argv.includes("--standard")
    ? original
    : original.replace(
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
