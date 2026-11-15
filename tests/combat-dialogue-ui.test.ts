// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { expect,it } from 'vitest';
import Field from '../src/scene2d/combat/CombatField.vue';
import type { CombatSnapshot } from '../src/scene2d/combat/sequence';
it('keeps speech beside its opponent, survives unrelated rerenders and clears it on exit',async()=>{
 const s=shallowRef<CombatSnapshot|null>({id:'gu',turn:0,player:100,enemy:300,enemyMax:300,enemyName:'顾沧遥',effect:''});
 const host=document.createElement('div'); const app=createApp({render:()=>h(Field,{snapshot:s.value,hero:'hero-male-golden',heroName:'行者'})});
 app.mount(host);
 expect(host.querySelector('[aria-label="对手对白"]')?.textContent).toContain('堤上接的是浪');
 s.value={...s.value!};await nextTick();
 expect(host.querySelector('[aria-label="对手对白"]')?.textContent).toContain('堤上接的是浪');
 s.value={...s.value!,turn:1,enemy:140,effect:'strike'};await nextTick();
 expect(host.querySelector('[aria-label="对手对白"]')?.textContent).toContain('护印守不住');
 s.value=null;await nextTick();expect(host.querySelector('[aria-label="对手对白"]')).toBeNull();
 s.value={id:'golem',turn:0,player:100,enemy:300,enemyName:'镇潮石卫',effect:''};await nextTick();
 expect(host.querySelector('[aria-label="对手对白"]')).toBeNull();
 app.unmount();
});
