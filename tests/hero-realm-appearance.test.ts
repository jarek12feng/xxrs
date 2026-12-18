// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { expect, it } from 'vitest';
import WalkingActor from '../src/scene2d/WalkingActor.vue';
import { actorAppearance, characterArt, heroArt, heroWalkSheet } from '../src/presentation/art';
import { travelWalkSheet } from '../src/presentation/movement/appearance';
import { createCultivator } from '../tools/cultivator-fixture';

it('uses the matching realm outfit even when a scene supplies an obsolete walk sheet', async () => {
 const character = shallowRef(heroArt('male', 2));
 const ready: boolean[] = [];
 const host = document.createElement('div');
 const app = createApp({render:()=>h(WalkingActor,{character:character.value,label:'行者',position:{x:50,y:85},moving:true,frame:0,facing:1,sheet:'/obsolete.png',onReady:(value:boolean)=>ready.push(value)})});
 app.mount(host);
 try {
  expect(host.querySelector('.walk-crop img')?.getAttribute('src')).toBe(heroWalkSheet(character.value));
  host.querySelector('.walk-crop img')?.dispatchEvent(new Event('load')); await nextTick();
  expect(ready.at(-1)).toBe(true);
  character.value = heroArt('male',3); await nextTick();
  expect(ready.at(-1)).toBe(false);
  expect(host.querySelector('.character-sprite img')?.getAttribute('src')).toBe(characterArt(character.value));
  expect(host.querySelector('.walk-crop img')?.getAttribute('src')).toBe(heroWalkSheet(character.value));
  character.value = heroArt('female',3); await nextTick();
  expect(host.querySelector('.walk-crop')).toBeNull();
  expect(host.querySelector('.character-sprite img')?.getAttribute('src')).toBe(characterArt('hero-female'));
 } finally { app.unmount(); }
});
it('preserves reviewed walk and battle directions and shares travel selection', () => {
 const s=createCultivator('行者','wood');
 for(const realm of [0,1,2,3] as const){
  s.age=216; s.realm=realm; s.social.gender='male';
  const id=heroArt('male',realm);
  expect(travelWalkSheet(s)).toBe(heroWalkSheet(id));
  expect(actorAppearance(id,'idle',1,true).flipX).toBe(false);
  expect(actorAppearance(id,'idle',-1,true).flipX).toBe(true);
  expect(actorAppearance(id,'attack',1).flipX).toBe(false);
  expect(actorAppearance(id,'idle',1).flipX).toBe(false);
 }
 s.social.gender='female'; expect(travelWalkSheet(s)).toBeUndefined();
});

it('同一男主满十八岁时站姿、步态、功法与药乡动作一起更换', async () => {
 const {heroActionSheet, heroFlightAppearance} = await import('../src/presentation/art');
 const {heroSheets} = await import('../src/scene2d/combat/hero-forms');
 const {practiceAtlas} = await import('../src/presentation/practice-motion');
 const {existsSync} = await import('node:fs');
 const s = createCultivator('行者','wood');
 s.social.gender='male';
 for(const [realm,age,outfit] of [[0,215,'youth'],[0,216,'qi'],[1,400,'foundation'],[2,1200,'golden'],[3,4000,'nascent']] as const){
  s.realm=realm; s.age=age;
  const id=heroArt(s);
  const sprites=[heroWalkSheet(id)!, ...Object.values(heroSheets(id)!)];
  for(const pose of ['idle','meditate','attack','guard','hurt','settle','awaken'] as const) sprites.push(characterArt(id,pose));
  if(realm>0){
   const flight=heroFlightAppearance(id,realm);
   sprites.push(flight.src);
   if(realm===3) sprites.push(flight.strideSheet!);
  }
  for(const path of sprites){
   expect(path).toContain('/art/hero-life/'+outfit+'-');
   expect(existsSync('public'+path)).toBe(true);
  }
  if(realm===0) {
   expect(existsSync('public'+heroActionSheet(id))).toBe(true);
   expect(heroActionSheet(id)?.includes('youth')).toBe(age<216);
  }
  expect(practiceAtlas('work','male',realm,age)).toContain(outfit+'-daily');
 }
});
