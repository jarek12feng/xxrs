// @vitest-environment happy-dom
import { createApp, nextTick } from 'vue';
import { expect, it } from 'vitest';
import { createGame } from '../src/core';
import JournalPanel from '../src/JournalPanel.vue';
it('见闻分批显示旧记录且不改写存档', async () => {
 const game=createGame('见闻验收','wood',42);
 game.log=Array.from({length:45},(_,i)=>({month:45-i,kind:'story' as const,text:`记录${i}`}));
 const before=structuredClone(game),host=document.createElement('div');
 const app=createApp(JournalPanel,{game,goal:'继续修行'});app.mount(host);
 try {
  expect(host.querySelectorAll('.journal-entry')).toHaveLength(20);
  const more=()=>[...host.querySelectorAll('button')].find(b=>b.textContent?.includes('再看较早'))!;
  more().click();await nextTick();expect(host.querySelectorAll('.journal-entry')).toHaveLength(40);
  more().click();await nextTick();expect(host.querySelectorAll('.journal-entry')).toHaveLength(45);
  expect(game).toEqual(before);
 } finally {app.unmount();}
});
