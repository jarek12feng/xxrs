import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { dispatch, migrateSave, validState } from '../src/core';
import { combatArts, combatArtError, flank, knownCombatArts, type ArtContext } from '../src/combat';
import { applyCombatArt, combatArtHint } from '../src/combat/arts';
import { seaArts, seaExchange } from '../src/outer-sea/rules';

const context: ArtContext = {main: null, mainActive: false, tools: ['tideBlade','tideSeal','spiritPearl'], previous:'guard', herbs:0, opponent:'array', tell:'guard'};
it('deployed artifacts grant their own arts without granting ordinary equipment arts', () => {
  expect(knownCombatArts(context)).toEqual(['tideCut','sealAnchor','pearlReflect']);
  expect(combatArtError({...context,tools:[]}, 'tideCut')).toBeTruthy();
  expect(combatArtError({...context,previous:'strike'}, 'tideCut')).toBeTruthy();
  expect(combatArtError(context, 'sealAnchor')).toBeTruthy();
  expect(combatArtError({...context,previous:'discern'}, 'pearlReflect')).toBeTruthy();
});
it('tide sword trades sheltered preparation for exposed power, seal restrains arrays, pearl reflects feints', () => {
  const guarded = applyCombatArt(context,'tideCut',40,20);
  const scouted = applyCombatArt({...context,previous:'discern'},'tideCut',40,20);
  expect(combatArtHint("tideCut","guard")).toContain("水幕护身");
  expect(combatArtHint("tideCut","discern")).toContain("收势露隙");
  expect(scouted.damage).toBeGreaterThan(guarded.damage);
  expect(scouted.incoming).toBeGreaterThan(guarded.incoming);
  expect(applyCombatArt(context,'sealAnchor',40,25).incoming).toBeLessThan(applyCombatArt({...context,opponent:'human'},'sealAnchor',40,25).incoming);
  const reflected = applyCombatArt({...context,tell:'discern'},'pearlReflect',40,20);
  const heavy = applyCombatArt(context,'pearlReflect',40,20);
  expect(reflected.damage).toBeGreaterThan(heavy.damage);
  expect(reflected.incoming).toBeLessThan(heavy.incoming);
  expect(applyCombatArt({...context,tell:'discern'},'pearlReflect',40,0).damage).toBeLessThan(reflected.damage);
});
function seaState() {
  let s = migrateSave(JSON.parse(readFileSync('docs/outer-sea-continuation-20261113/normal-save-month1298.json','utf8')));
  s.outerSea.cultivation = 60;
  s.stones=5000;
  for (const kind of ['prepare','enter','fight'] as const) {
    s = dispatch(s,{type:'outerSea',action:{kind},id:`fixture-${kind}`});
    expect(validState(s)).toBe(true);
  }
  expect(s.outerSea.duel).not.toBeNull();
  return s;
}
it('real sea commands honor deployment, reject forged intents, replay and reload without changing save shape', () => {
  const s = seaState();
  expect(seaArts(s).map(a=>a.id)).toContain('sealAnchor');
  const intent = {type:'outerSea',action:{kind:'move',move:combatArts.sealAnchor.move,art:'sealAnchor'},id:'seal'} as const;
  const quote = seaExchange(s,'guard','sealAnchor')!;
  const next = dispatch(s,intent);
  expect(next).not.toBe(s);
  expect(validState(next)).toBe(true);
  expect(next.outerSea.duel?.enemy).toBe(s.outerSea.duel!.enemy-quote.damage);
  expect(next.outerSea.last).toContain('镇潮定流');
  expect(next.month).toBe(s.month);
  expect(next.seed).toBe(s.seed);
  expect(next.version).toBe(s.version);
  expect(dispatch(JSON.parse(JSON.stringify(s)),intent)).toEqual(next);
  expect(dispatch(next,intent)).toBe(next);
  expect(dispatch(next,{...intent,id:'repeat'})).toBe(next);
  expect(dispatch(s,{...intent,action:{...intent.action,move:'strike'},id:'forged'})).toBe(s);
  s.treasures.artifacts=[];
  expect(dispatch(s,{...intent,id:'undeployed'})).toBe(s);
  s.treasures.artifacts=['tideSeal']; s.outerSea.attuned=false;
  expect(seaArts(s).map(a=>a.id)).not.toContain('sealAnchor');
});
it('can finish the inner sea with active seal and basic moves, with valid state each turn', () => {
  let s = seaState(); const month = s.month;
  for(let turn=0;turn<16 && s.outerSea.duel;turn++) {
    const d=s.outerSea.duel;
    const gap = flank(d,"sea")?.gap;
    const move = gap ?? (['guard','strike','discern'] as const)[d.turn%3]!;
    const art = !gap && move==='guard' && d.effect!=='guard' ? 'sealAnchor' as const : undefined;
    s=dispatch(s,{type:'outerSea',action:{kind:'move',move,art},id:`sea-${turn}`});
    expect(validState(s)).toBe(true);
    s=JSON.parse(JSON.stringify(s));
  }
  expect(s.outerSea.cleared).toBe(2);
  expect(s.status).toBe('alive');
  expect(s.month).toBe(month);
});

it('explains stance recovery without inventing a separate artifact cooldown', () => {
  expect(combatArtError(context,'sealAnchor')).toContain('上一合守势');
  expect(combatArtError({...context,previous:'strike'},'sealAnchor')).toBe('');
});

it("镇潮印压住逆鳞后，辨影仍能破招，抢攻多削势也多受反震",()=>{
  let s=seaState();
  s=dispatch(s,{type:"outerSea",action:{kind:"move",move:"guard",art:"sealAnchor"},id:"pin"});
  s=dispatch(s,{type:"outerSea",action:{kind:"move",move:"strike"},id:"cut"});
  const saved=migrateSave(JSON.parse(JSON.stringify(s)));
  const safe=seaExchange(saved,"discern")!;
  const rush=seaExchange(saved,"strike")!;
  expect(safe.correct && rush.correct).toBe(true);
  expect(rush.note).toContain("压住逆鳞");
  expect(rush.damage).toBeGreaterThan(safe.damage);
  expect(rush.incoming).toBeGreaterThan(safe.incoming);
  delete s.outerSea.duel!.flanks; delete s.outerSea.duel!.flow;
  delete s.outerSea.duel!.rival;
  expect(seaExchange(migrateSave({...s,version:152}),"strike")!.correct).toBe(false);
});
