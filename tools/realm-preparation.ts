import type { Intent, State } from '../src/core';
import { artifactQuote } from "../src/artifact-growth/rules";
import { goldenQuote } from '../src/golden-core/rules';
import { seaQuote } from '../src/outer-sea/rules';
import { conclaveQuote } from '../src/conclave/rules';
import { lizhaoQuote } from '../src/lizhao/rules';
import { nascentQuote } from '../src/nascent-soul/rules';
import { materialStock, materialPrice, type MaterialTier } from '../src/economy/realm';
/** Checkpoint builders prepare through real public work/purchase commands, never inject resources. */
export function prepareRealmAction(get:()=>State, send:(intent:Intent)=>unknown, intent:Intent) {
 const s=get();
 const q=intent.type==='artifactGrowth'?artifactQuote(s,intent.action):intent.type==='goldenCore'?goldenQuote(s,intent.action):intent.type==='outerSea'?seaQuote(s,intent.action):intent.type==='conclave'?conclaveQuote(s,intent.action):intent.type==='lizhao'?lizhaoQuote(s,intent.action):intent.type==='nascentSoul'?nascentQuote(s,intent.action):null;
 if(!q)return;
 const tier:MaterialTier=intent.type==='goldenCore'?1:2;
 const required='materialCount' in q && typeof q.materialCount === 'number' ? q.materialCount : 0;
 const deficit=Math.max(0,required-materialStock(get(),tier));
 const funds=q.stones+deficit*materialPrice(tier);
 for(let i=0;get().stones<funds;i++){
  if(i>=20)throw Error('Realm action funding stalled');
  send({type:'advance',activity:'work',months:6});
 }
 if(deficit)send({type:'buyMaterials',tier,count:deficit});
}
