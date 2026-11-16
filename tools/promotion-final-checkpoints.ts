import {readFileSync,writeFileSync} from 'node:fs';
import {dispatch,migrateSave,validState,type State,type Intent} from '../src/core';
import {chooseThunderMove} from './nascent-thunder-policy';
const dir='docs/promotion-save-play-20261116/';
const read=(name:string)=>migrateSave(JSON.parse(readFileSync(dir+name+'.json','utf8')))!;
const save=(name:string,s:State)=>{if(!validState(s))throw Error(name);writeFileSync(dir+name+'.json',JSON.stringify(s));console.log(name,s.month,s.sense,s.journey.rank)};
let s=read('thunder-start');
for(let i=0;i<40;i++){const next=dispatch(s,{type:'nascentSoul',action:{kind:'thunderMove',move:chooseThunderMove(s)},id:'last-review-'+i});if(next.realm===3){save('thunder-last',s);break;}s=next;}
s=read('forge-ready');let serial=0;function send(i:Intent){const next=dispatch(s,{...i,id:'extra-review-'+(++serial)});if(next===s)throw Error(JSON.stringify(i));s=next;}
while(s.sense<18)send({type:'advance',activity:'meditate',months:1});save('ring-ready',s);
s=read('identity-ready');while(s.stones<500)send({type:'advance',activity:'work',months:3});save('bag-ready',s);
import {artifactGrowthCheckpoint} from './artifact-growth-checkpoint';
import {goldenCompletionPlayer} from './golden-completion-checkpoint';
const p=goldenCompletionPlayer(artifactGrowthCheckpoint());p.work(5000);p.herbs(20);
p.send({type:'artifactGrowth',action:{kind:'claim',preparation:'herbs'}});
p.until(()=>!p.state.itemGrowth.golden.duel,()=>p.send({type:'artifactGrowth',action:{kind:'move',move:(['guard','strike','discern'] as const)[p.state.itemGrowth.golden.duel!.turn%3]!}}),'blade',18);
if(p.state.itemGrowth.golden.blade!=='embryo')throw Error('No blade');save('attune-ready',p.state);
s=read('golden-ready');for(const action of ['start','method','method','method'] as const)send({type:'ascension',action});save('golden-commit',s);
