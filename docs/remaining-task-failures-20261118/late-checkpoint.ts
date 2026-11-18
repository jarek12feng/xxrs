import {migrateSave,dispatch,type State} from '../../src/core';
import ready from '../promotion-save-play-20261116/nascent-ready.json';
import {lizhaoCheckpoint} from '../../tools/lizhao-checkpoint';
import {goldenCompletionPlayer} from '../../tools/golden-completion-checkpoint';
export function lateFailureCheckpoint(mode='lizhao'):State {
 if(mode==='nascent'){
  const s=migrateSave(ready);if(!s)throw Error('Cannot migrate existing nascent-ready evidence');
  return dispatch(s,{type:'nascentSoul',action:{kind:'strategy',choice:'spirit'},id:'remaining-nascent-spirit'});
 }
 const p=goldenCompletionPlayer(lizhaoCheckpoint());
 p.lizhao({kind:'visit'});p.lizhao({kind:'route',route:'cooperate'});p.lizhao({kind:'prepare',preparation:'ward'});p.lizhao({kind:'enter'});
 return p.state;
}
