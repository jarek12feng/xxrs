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
 const app = createApp({render:()=>h(WalkingActor,{character:character.value,label:'行者',position:{x:50,y:85},moving:true,frame:0,facing:1,sheet:'/art/scene2d/foundation-walk/hero-male-v1.png',onReady:(value:boolean)=>ready.push(value)})});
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
  s.realm=realm; s.social.gender='male';
  const id=heroArt('male',realm);
  expect(travelWalkSheet(s)).toBe(heroWalkSheet(id));
  expect(actorAppearance(id,'idle',1,true).flipX).toBe(realm===3);
  expect(actorAppearance(id,'idle',-1,true).flipX).toBe(realm!==3);
  expect(actorAppearance(id,'attack',1).flipX).toBe(realm!==0);
  expect(actorAppearance(id,'idle',1).flipX).toBe(true);
 }
 s.social.gender='female'; expect(travelWalkSheet(s)).toBeUndefined();
});
