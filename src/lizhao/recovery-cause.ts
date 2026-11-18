import type { State } from '../world';
/** Identify only explicit timeout records, or the complete retained eighteen-exchange inner/han log. */
export function lizhaoRecoveryWasTimeout(s: State): boolean {
 let failure=-1;
 for(let i=0;i<s.log.length;i++){
  const text=s.log[i]!.text;
  if(text.startsWith('十八合未破阵')||text.startsWith('十八合未分胜负'))return true;
  if(text.startsWith('你循退路回港，伤势 +2，需排出残毒。')){failure=i;break;}
  if(text.startsWith('韩砺舟横刀起势。')||text.includes('已起势。最多十八合')||text.startsWith('你从')&&text.includes('收势回港'))return false;
 }
 if(failure<0)return false;
 let exchanges=0,latestToxin:number|undefined;
 for(let i=failure+1;i<s.log.length;i++){
  const text=s.log[i]!.text;
  if(text.startsWith('削去气势 ')){exchanges++;if(latestToxin===undefined){const match=text.match(/积毒 (\d+)\/100/);if(match)latestToxin=Number(match[1]);}continue;}
  if(text.includes('已起势。最多十八合'))return exchanges===18&&latestToxin!==undefined&&latestToxin<100&&(text.startsWith('药池守炉傀儡')||text.startsWith('韩砺舟'));
  return false;
 }
 return false;
}
