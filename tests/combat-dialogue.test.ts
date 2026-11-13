import { expect, it } from 'vitest';
import { battleSpeech, type SpeechBattle } from '../src/combat-dialogue';
const start:SpeechBattle={id:'test',turn:0,player:100,enemy:300,enemyMax:300,enemyName:'顾沧遥',effect:''};
it('gives authored identities distinct voices, leaves unawakened beasts and constructs silent',()=>{
  expect(battleSpeech(start,null)?.speaker).toBe('顾沧遥');
  expect(battleSpeech({...start,enemyName:'贺崇'},null)?.text).toContain('玉简');
  expect(battleSpeech({...start,enemyName:'霜角鹿'},null)?.delivery).toBe('传念');
  for(const enemyName of ['镇潮石卫','玄鳞螈','照神阵枢','护泉青鳞蟒','未知人族']) expect(battleSpeech({...start,enemyName},null)).toBeNull();
});
it('reacts to committed half-health transition and avoids inventing speech on a reload',()=>{
 const next={...start,turn:1,enemy:140,effect:'strike'};
 expect(battleSpeech(next,start)?.text).toContain('掌');
 expect(battleSpeech(next,null)).toBeNull();
 expect(battleSpeech(start,start)).toBeNull();
 expect(battleSpeech({...next,enemy:0},start)).toBeNull();
 expect(battleSpeech(null,next)).toBeNull();
 expect(battleSpeech({...next,player:0},start)).toBeNull();
});
it('responds sparsely to arts and repeated moves without mutating combat or consuming RNG',()=>{
 const next={...start,turn:1,enemy:280,effect:'guard'};
 const copy=JSON.stringify(start);
 expect(battleSpeech(next,start,'sealAnchor')?.text).toContain('器物');
 expect(battleSpeech(next,start,'qiWave')).toBeNull();
 expect(battleSpeech({...next,turn:2,enemy:260},next)).toBeNull();
 expect(battleSpeech({...next,turn:3,enemy:240},{...next,turn:2,enemy:260})?.text).toContain('一路');
 expect(JSON.stringify(start)).toBe(copy);
 expect(battleSpeech(next,start,'sealAnchor')).toEqual(battleSpeech(next,start,'sealAnchor'));
});
