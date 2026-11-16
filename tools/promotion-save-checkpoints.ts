/** Public-command save branches for full-app UI review; never alters the player's save. */
import {writeFileSync,readFileSync} from 'node:fs';
import {createGame,dispatch,validState,migrateSave,type State,type Intent} from '../src/core';
import {foundationStep} from './foundation-playthrough';
import {itemGrowthForgeCheckpoint} from './item-growth-checkpoint';
import {seaPlayer} from './outer-sea-checkpoint';
import {goldenLateCheckpoint,finishGoldenCompletion} from './golden-completion-checkpoint';
import {admissionStep} from './initiation-policy';
const dir='docs/promotion-save-play-20261116/';
function save(name:string,s:State){if(!validState(s))throw Error(name);writeFileSync(dir+name+'.json',JSON.stringify(s));console.log(name,s.month,s.realm,s.stones);}
let s=createGame('晋升检查','wood',847293),serial=0;
function send(i:Intent){const next=dispatch(s,{...i,id:`promotion-review-${++serial}`});if(next===s)throw Error('Rejected '+JSON.stringify(i));s=next;}
for(let n=0;n<800;n++){const i=foundationStep(s,true,'sect');if(i.type==='break')break;send(i);}
save('foundation-ready',s);
let forge=itemGrowthForgeCheckpoint();const p=seaPlayer(forge);p.work(2500);p.herbs(20);save('forge-ready',p.state);
s=migrateSave(JSON.parse(readFileSync('docs/continuity-polish-20261113/normal-save-month595.json','utf8')))!;
for(let n=0;n<8;n++){const i=admissionStep(s,'jian');if(!i)break;send(i);}
save('identity-ready',s);
const g=seaPlayer(migrateSave(JSON.parse(readFileSync('docs/golden-continuation-20261113/normal-save-month1245.json','utf8')))!);
g.work(10000);g.herbs(20);g.send({type:'goldenCore',action:{kind:'brew',method:'self'}});g.send({type:'goldenCore',action:{kind:'site',site:'rented'}});g.send({type:'workshop',order:{product:'ward',method:'buy'}});g.send({type:'goldenCore',action:{kind:'guard'}});save('golden-ready',g.state);
const completion=finishGoldenCompletion(goldenLateCheckpoint());for(const name of ['nascent-ready','thunder-start','nascent'])save(name,completion.checkpoints[name]!);
