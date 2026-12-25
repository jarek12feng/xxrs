// From the repository root: node docs/verification/builds-1225/compare.mjs
// Reuse the historical public command driver and its terminal-state checks.
import { buildSync } from "esbuild";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
const path = "docs/verification/diversity-1224";
const historical = readFileSync(path + "/policy.ts", "utf8");
const matrix = `
import {combatArts} from "../../../src/combat"
function extended(initial:State,point:string){
 const type=['outerSea','conclave','lizhao'].find(k=>initial[k].duel)|| (initial.nascentSoul.thunder.battle?'nascentSoul':!initial.nascentSoul.trial?'rift':'')
 if(!type) return
 const actions=['strike','guard','discern',...Object.keys(combatArts)]
 const fights=[]
 function hit(s,k,j){
   const a=combatArts[k]
   let c={type,id:'pair-'+j,action:type==='rift'?{step:k,index:s.rift?.path?.length??0}:{kind:type==='nascentSoul'?'thunderMove':'move',move:a?.move??k,...a?{art:k}:{}}}
   let n=dispatch(s,c)
   if(n===s)return; if(!validState(n)) throw Error('invalid pair '+k); if(n.status==='dead')return
   const run=type==='rift'&&resume(n)?.run
   let win=type==='nascentSoul'?!n.nascentSoul.thunder.battle&&(initial.nascentSoul.thunder.battle.kind==='practice'?n.nascentSoul.thunder.practiced:n.nascentSoul.thunder.cleared):type==='rift'?run?.outcome==='win':battleConclusion(s,n,c)?.tone==='success'
   if(win)return true
   if(type==='rift'?run?.outcome==='ongoing':type==='nascentSoul'?n.nascentSoul.thunder.battle:n[type].duel)return n
 }
 for(const a of actions){
  const next=hit(initial,a,0)
  if(!next||next===true)continue
  for(const b of actions){
   let n=next
   for(let j=1;j<45;j++){
    const t=hit(n,j%2?b:a,j)
    if(t===true){fights.push([a,b,j+1]);break}
    if(!t)break
    n=t
   }
  }
 }

 const long=fights.filter(v=>v[2]>=5)
 console.log("arts",point,fights.length,long.length,long.map(q=>q.join(':')).join(','))
}
`;
const loop = "for (const { intent: c, id } of lines) {";
assert.ok(historical.includes(loop));
const source =
  matrix +
  historical
    .replace(
      "const n = play(s, command,",
      'globalThis.roundNo=t+1;if(command.type==="rift"&&dispatch(s,{...command,id:"blocked"})===s)return false;const n = play(s,command,',
    )
    .replace(
      "const e = encounter(s, c);",
      "const e=s.realm>=2 && encounter(s,c);",
    )
    .replace(
      "patterns.filter((p) => probe(s, e, p))",
      "patterns.flatMap(p=>probe(s,e,p)?[p+globalThis.roundNo]:[])",
    )
    .replace(
      "console.log(point, r, wins.join",
      `
  const triples = ["sgd","sdg","gsd","gds","dsg","dgs"].flatMap(p=>probe(s,e,p)?[p+globalThis.roundNo]:[]);
  if(e.label!=="seals")extended(s,point);
  console.log("triples",point,triples.join(","));
  console.log(point, r, wins.join`,
    )
    .replace(
      loop,
      `
for(const [i,{intent:c,id}] of lines.entries()){
  // Preserve turns, stance costs and command IDs on the two obsolete loops.
  const seq=m==="blade" && i===432 ? "sgsss" : m==="spring" && i===503 ? "sgsssgsssgss":"";
  for(let j=0;j<seq.length;j++) lines[i+j].intent.action.move=moves[seq[j]];
  // These obsolete follow-ups date back to before the cloud techniques.
  if (c.type==="conclave" && c.action.kind==="move" && !s.conclave.duel) {
    if (!((m==="blade" && i===446) || (m==="breath" && i===408)) ||
       s.conclave.victories.at(-1)?.turns!==5 || dispatch(s,{...c,id})!==s)
        throw Error("unexpected stale move "+m+i);
    continue;
  }`,
    )
    .replace(
      "console.log(m, months, retreat);",
      'if (s.status!=="complete" || s.nascentJourney.ending.outcome!=="ascend")throw Error(m+" ending");console.log(m,s.month,s.status,s.nascentJourney.ending.outcome);',
    )
    .split("  console.log(folder,")[0] +
  "}";
const built = buildSync({
  stdin: { contents: source, resolveDir: path, loader: "ts" },
  bundle: true,
  platform: "node",
  format: "cjs",
  write: false,
});
execFileSync(process.execPath, ["-"], {
  input: built.outputFiles[0].contents,
  stdio: ["pipe", "inherit", "inherit"],
});
