// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { expect, it } from 'vitest';
import { createGame, migrateSave } from '../src/core';
import JournalPanel from '../src/JournalPanel.vue';
import { journeyPlayer } from '../tools/foundation-journey-checkpoint';
import { estateRevisitCheckpoint } from '../tools/world-revisits-checkpoint';
it('见闻分批显示旧记录且不改写存档', async () => {
 const game=createGame('见闻验收','wood',42);
 game.log=Array.from({length:45},(_,i)=>({month:45-i,kind:'story' as const,text:`记录${i}`}));
 const before=structuredClone(game),host=document.createElement('div');
 const app=createApp(JournalPanel,{game,goal:'继续修行'});app.mount(host);
 try {
  expect(host.querySelector('section > h3')?.textContent).toBe('境界纪事');
  expect([...host.querySelectorAll('summary')].find(node => node.textContent === '眼下的方向')).toBeDefined();
  const recent = host.querySelector('[aria-label="近期记录"]')!;
  expect(recent.querySelectorAll('.journal-entry')).toHaveLength(3);
  expect(recent.textContent).toContain('记录0');
  expect(recent.textContent).not.toContain('记录3');
  const history = host.querySelector<HTMLDetailsElement>('.journal-history')!;
  expect(history.open).toBe(false);
  history.open = true;
  expect(history.querySelectorAll('.journal-entry')).toHaveLength(20);
  const more=()=>[...host.querySelectorAll('button')].find(b=>b.textContent?.includes('再看较早'))!;
  more().click();await nextTick();expect(history.querySelectorAll('.journal-entry')).toHaveLength(40);
  more().click();await nextTick();expect(history.querySelectorAll('.journal-entry')).toHaveLength(42);
  expect(game).toEqual(before);
 } finally {app.unmount();}
});

it.each([36, 120])('见闻在赴约前显示存档所记的第 %s 月', (deadline) => {
  const game = createGame('赴约验收', 'wood', 42);
  game.story.stage = 'waiting';
  game.story.deadline = deadline;
  game.month = deadline - 1;
  const host = document.createElement('div');
  const app = createApp(JournalPanel, { game, goal: '继续修行' });
  app.mount(host);
  try {
    const summary = [...host.querySelectorAll('summary')].find(entry => entry.textContent?.startsWith('人物消息与旧约'))!;
    expect(summary.textContent).toContain(`第 ${deadline} 月回渡口赴约`);
    expect(summary.parentElement?.textContent).toContain(`开府约在第 ${deadline} 月`);
  } finally {
    app.unmount();
  }
});

it('只重读亲历的旧地后续，从归档存档恢复也不依赖近期日志', async () => {
  const player = journeyPlayer(estateRevisitCheckpoint());
  player.act({ kind: 'sideResolve', side: 'estate', outcome: 'split' });
  const game = shallowRef(player.state);
  const host = document.createElement('div');
  const app = createApp({ render: () => h(JournalPanel, { game: game.value, goal: '继续修行' }) });
  app.mount(host);
  try {
    const memories = () => host.querySelector<HTMLDetailsElement>('[aria-label="旧地回应"]');
    expect(memories()).toBeNull();
    player.act({ kind: 'revisit', side: 'estate' });
    player.act({ kind: 'travel', destination: 'inn' });
    game.value = migrateSave(JSON.parse(JSON.stringify({ ...player.state, log: [] })));
    await nextTick();
    const before = structuredClone(game.value);
    expect(memories()?.open).toBe(false);
    memories()!.open = true;
    expect(memories()?.textContent).toContain('晴川药庄 · 新药站交接箱');
    expect(memories()?.textContent).toContain('许芦已经在里头招呼来领药的人了');
    expect(memories()?.textContent).not.toContain('雪线旧门');
    expect(game.value).toEqual(before);
  } finally {
    app.unmount();
  }
});
