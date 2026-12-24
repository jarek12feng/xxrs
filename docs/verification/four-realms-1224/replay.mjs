// Run from repository root with esbuild as described in README.md.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createGame, dispatch, validState, migrateSave } from "../../../src/core";
import { spiritArray } from "../../../src/progression/spirit-array";
import { tideQuote } from "../../../src/tide-survey";

for (const [main, name, path, seed, talent] of [
  ["blade", "沈行舟", "sword", 127, "perceptive"],
  ["spring", "林知远", "wood", 277, "sturdy"],
  ["breath", "江望舒", "wood", 541, "insightful"],
]) {
  const records = readFileSync("docs/verification/four-realms-1224/" + main + "/play.jsonl","utf8")
    .trim().split("\n").map(JSON.parse);
  let s = createGame(name,path,seed,talent,"male");
  const elapsed = [0,0,0,0], windows = new Map(), unavailable = [];
  let work=0, retreat=0, saving=0, seen=0;
  for (const row of records) {
    const {intent,id}=row;
    const next=dispatch(s,{...intent,id});
    assert.notEqual(s,next,id);
    assert.ok(validState(next),id);
    for(const key of ["month","seed","realm","stones","herbs","status"])
      assert.equal(next[key],row[key],key+" at "+id);
    const dt=next.month-s.month;
    elapsed[s.realm]+=dt;
    if(s.realm===3 && intent.type==="advance") {
      if(intent.activity==="work")work+=dt;
      if(intent.activity==="cultivate")retreat+=dt;
      if(intent.spiritArray){
        const q=spiritArray(s);
        saving+=dt*(q.rawCost-q.cost);
        assert.equal(s.stones-next.stones,q.cost*dt);
      }
    }
    s=next;
    if(s.realm!==2 || tideQuote(s,"deep").error)continue;
    const results=[];
    for(const bank of ["left","right"]){
      const q=tideQuote(s,"deep",bank);
      if(q.error){ unavailable.push([q.edition,s.stones,q.error]); break; }
      const n=dispatch(s,{type:"tideSurvey",action:"deep",bank,id:"branch-"+id});
      assert.notEqual(s,n);
      assert.ok(validState(n));
      assert.equal(s.stones-n.stones,q.cost.stones);
      results.push([n.tideSurvey.outcome,n.injury,n.growth.medicines.spirit,n.materials?.golden]);
    }
    if(results.length===2){
      seen++;
      assert.notDeepEqual(results[0],results[1]);
      windows.set(tideQuote(s,"deep").edition,results[0][0]!==results[1][0]?"risk":"loot");
    }
  }
  assert.equal(s.journey.main,main);
  assert.equal(s.status,"complete");
  assert.equal(s.nascentJourney.ending.outcome,"ascend");
  assert.deepEqual(migrateSave(JSON.parse(JSON.stringify(s))),s);
  console.log(JSON.stringify({main,commands:records.length,buttons:records.filter(r=>r.via==="UI").length,
    month:s.month,elapsed,work,retreat,saving,seen,unavailable,windows:Object.fromEntries(windows),status:s.status,ending:s.nascentJourney.ending.outcome}));
}
