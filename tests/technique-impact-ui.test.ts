// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { expect, it, vi } from 'vitest';
import CombatField from '../src/scene2d/combat/CombatField.vue';
import { combatArts } from '../src/combat';

it.each(['swordRush','springBind','qiWave'] as const)('%s 只在实际命中时落到对手身上，跳过后无残留', async art => {
  vi.useFakeTimers();
  const host = document.createElement('div');
  const snapshot=shallowRef({id:'practice',player:50,enemy:60,turn:0,effect:'none',enemyName:'赤背岩獾',enemyImage:'/art/qi-people-beasts/redback-badger.webp'});
  const app=createApp({render:()=>h(CombatField,{snapshot:snapshot.value,art,realm:0,hero:'hero-male-qi',heroName:'行者'})});
  const mark=()=>host.querySelector('.combat-enemy [data-technique-hit]');
  app.mount(host);
  try {
    for(const turn of [1,2]) {
      snapshot.value={...snapshot.value,effect:combatArts[art].move,turn,player:50-turn,enemy:turn===1?60:41};
      await nextTick();
      await vi.advanceTimersByTimeAsync(415);
      expect(mark()).toBeNull();
      await vi.advanceTimersByTimeAsync(10);
      if(turn===1) expect(mark()).toBeNull();
      else expect(mark()?.getAttribute('data-technique-hit')).toBe(art);
      host.querySelector<HTMLButtonElement>('[data-combat-skip]')!.click();
      await nextTick();
      expect(mark()).toBeNull();
    }
  } finally {app.unmount();vi.useRealTimers();}
});
