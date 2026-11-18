import original from '../golden-mid-to-nascent-20261116/normal-save-month3520.json';
import {dispatch,migrateSave,validState,type Intent} from '../../src/core';
/** Existing normal save copied and advanced solely with public commands. */
export function escortCheckpoint(run='near'){
 let s=migrateSave(original),serial=0;
 const send=(intent:Intent)=>{const next=dispatch(s,{...intent,id:`escort-review-${++serial}`});if(next===s||!validState(next))throw new Error(`Rejected ${JSON.stringify(intent)}`);s=next;};
 send({type:'nascentSoul',action:{kind:'emerge'}});
 send({type:'advance',activity:'work',months:2});
 send({type:'nascentSoul',action:{kind:'celebrate',choice:'formal',office:'declined'}});
 send({type:'nascentSoul',action:{kind:'survey'}});
 if(run==='eddy'){
  send({type:'nascentSoul',action:{kind:'crossing',move:'main'}});
  send({type:'nascentSoul',action:{kind:'crossing',move:'advance'}});
 }
 if(run==='seal'||run==='seal-detached'){
  for(const item of [...s.treasures.artifacts,...s.treasures.equipped,...(s.journey.equipped?[s.journey.equipped]:[])])send({type:'treasure',action:{kind:'withdraw',item}});
  send({type:'treasure',action:{kind:'deploy',item:'tideSeal'}});
  if(run==='seal-detached'){send({type:'nascentSoul',action:{kind:'crossing',move:'seal'}});send({type:'treasure',action:{kind:'withdraw',item:'tideSeal'}});}
 }
 return s;
}
