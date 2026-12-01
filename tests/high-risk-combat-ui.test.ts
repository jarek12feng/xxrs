// @vitest-environment happy-dom
import { beforeAll, expect, it } from 'vitest';
import { createApp, h } from 'vue';
import { dispatch, migrateSave, validState, type State } from '../src/core';
import { battleConclusion } from '../src/battle-conclusion';
import { lizhaoSetbackFeedback } from '../src/lizhao/setback-feedback';
import LizhaoPanel from '../src/lizhao/LizhaoPanel.vue';
import { nascentSetbackFeedback } from '../src/nascent-soul/setback-feedback';
import NascentPanel from '../src/nascent-soul/NascentPanel.vue';
import OuterSeaPanel from '../src/outer-sea/OuterSeaPanel.vue';
import { finishGoldenCompletion, goldenLateCheckpoint } from '../tools/golden-completion-checkpoint';
import { outerSeaCheckpoint } from '../tools/outer-sea-checkpoint';

let stages: Record<string, State>;
beforeAll(() => { stages = finishGoldenCompletion(goldenLateCheckpoint()).checkpoints; });

function seaFight() {
  const s = outerSeaCheckpoint();
  Object.assign(s.outerSea, { met: true, pact: 'share', cleared: 1, cultivation: 60, reward: 'seal', seal: true,
    attuned: true, location: 'ruins', prepared: true, duel: { depth: 2, hp: 120, enemy: 285, turn: 15, effect: 'guard' } });
  s.herbs = 0;
  return s;
}

function hanFight() {
  const s = structuredClone(stages['lizhao-verified']!);
  Object.assign(s.lizhao, { location: 'bay', allocation: 'seize', pursuit: 'confront', response: 'ambush',
    duel: { kind: 'han', hp: 120, enemy: 450, turn: 17, effect: 'guard', toxin: 0 } });
  return s;
}

function matchRow(host: HTMLElement, label: string) {
  const row = [...host.querySelectorAll<HTMLButtonElement>('button')].find(button => button.textContent?.trim().startsWith(label));
  expect(row, label).toBeDefined();
  return row!.closest('article') ?? row!;
}

function inspect(panel: typeof OuterSeaPanel | typeof LizhaoPanel | typeof NascentPanel, game: State, check: (host: HTMLElement) => void) {
  expect(validState(game)).toBe(true);
  const before = structuredClone(game);
  const app = createApp({ render: () => h(panel, { game, busy: false }) });
  const host = document.body.appendChild(document.createElement('div'));
  app.mount(host);
  try { check(host); } finally { app.unmount(); host.remove(); }
  expect(game).toEqual(before);
}

it('退潮内府逐招标出致命与十六合伤退，战中撤回保留行装且重返需两月', () => {
  const s = seaFight();
  s.outerSea.duel!.hp = 1;
  inspect(OuterSeaPanel, s, host => {
    expect(matchRow(host, '反击').querySelector('.lethal-warning')?.textContent).toContain('气势耗尽');
    const retreat = host.querySelector<HTMLButtonElement>('.combat-retreat')!;
    expect(retreat.disabled).toBe(false);
    expect(retreat.textContent).toContain('不耗年月');
    expect(host.querySelector('.combat-bar')?.textContent).toContain('外府通路与行装保留');
  });
  s.outerSea.duel!.hp = 120;
  inspect(OuterSeaPanel, s, host => {
    expect(matchRow(host, '守势').querySelector('.lethal-warning')?.textContent).toContain('伤势 +2');
  });
  const retreat = { type: 'outerSea', action: { kind: 'withdraw' } } as const;
  const back = dispatch(s, { ...retreat, id: 'inner-withdraw' });
  expect([back.month, back.injury, back.outerSea.prepared, back.outerSea.cleared]).toEqual([s.month, s.injury, true, 1]);
  expect(battleConclusion(s, back, retreat)?.next).toContain('退潮石道');
  expect(battleConclusion(s, back, retreat)?.next).toContain('2月');
  const road = dispatch(migrateSave(JSON.parse(JSON.stringify(back))), { type: 'outerSea', action: { kind: 'enter' }, id: 'inner-reenter' });
  expect(road.month).toBe(s.month + 2);
  const restarted = dispatch(road, { type: 'outerSea', action: { kind: 'fight' }, id: 'inner-fight-again' });
  expect(restarted.outerSea.duel).toMatchObject({ depth: 2, turn: 0 });
});

it('离照内层分别标明毒满与气势耗尽，同一轮仍允许辨影或撤回', () => {
  const s = structuredClone(stages['lizhao-battle']!);
  Object.assign(s.lizhao.duel!, { hp: 12000, toxin: 90 });
  inspect(LizhaoPanel, s, host => {
    expect(matchRow(host, '破枢反击').querySelector('.lethal-warning')?.textContent).toContain('积毒达到 100');
    expect(matchRow(host, '辨影排毒').querySelector('.lethal-warning')).toBeNull();
    expect(host.querySelector<HTMLButtonElement>('.combat-retreat')?.disabled).toBe(false);
    expect(host.querySelector('.combat-bar')?.textContent).toContain('外层通路与行装保留');
  });
  Object.assign(s.lizhao.duel!, { hp: 1, toxin: 0 });
  s.herbs = 0;
  inspect(LizhaoPanel, s, host => {
    expect(matchRow(host, '破枢反击').querySelector('.lethal-warning')?.textContent).toContain('气势耗尽');
  });
});

it('伏潮湾十八合预示调息，主动撤回后先重约或绕行，到了湾口才能赔偿', () => {
  const s = hanFight();
  inspect(LizhaoPanel, s, host => {
    expect(matchRow(host, '接刀稳守').querySelector('.lethal-warning')?.textContent).toContain('十八合未决');
    expect(host.querySelector('.combat-bar')?.textContent).toContain('主药、辅药保留');
  });
  const guard = { type: 'lizhao', action: { kind: 'move', move: 'guard' } } as const;
  const loss = dispatch(s, { ...guard, id: 'han-timeout' });
  expect(loss.lizhao.harborReturn).toBe('timeout');
  expect(loss.injury - s.injury).toBe(2);
  expect(battleConclusion(s, loss, guard)?.next).toContain('3月、灵草2');
  const retreat = { type: 'lizhao', action: { kind: 'withdraw' } } as const;
  const back = migrateSave(JSON.parse(JSON.stringify(dispatch(s, { ...retreat, id: 'han-withdraw' }))));
  expect([back.month, back.injury, back.lizhao.reagent, back.lizhao.response]).toEqual([s.month, s.injury, s.lizhao.reagent, 'none']);
  expect(lizhaoSetbackFeedback(back)?.detail).toContain('到伏潮湾后可当面赔偿');
  const retry = dispatch(back, { type: 'lizhao', action: { kind: 'respond', response: 'ambush' }, id: 'han-reenter' });
  expect(retry.lizhao.pursuit).toBe('confront');
  expect(retry.month).toBe(s.month + 2);
});

it('正式天劫分开显示陨落与伤退，已备新丹时指向静养后再叩关', () => {
  const s = structuredClone(stages['thunder-start']!);
  const b = s.nascentSoul.thunder.battle!;
  Object.assign(b, { turn: 11, hp: 1 });
  s.herbs = 0;
  s.nascentSoul.pills = 1;
  inspect(NascentPanel, s, host => {
    expect(matchRow(host, '破开雷脉').querySelector('.lethal-warning')?.textContent).toContain('气势耗尽');
    expect(matchRow(host, '散功退劫').textContent).toContain('伤势 +2');
    expect(matchRow(host, '散功退劫').textContent).toContain('圆满修为、续篇与试雷成果保留');
  });
  b.hp = b.maxHp;
  inspect(NascentPanel, s, host => {
    expect(matchRow(host, '护体承雷').querySelector('.lethal-warning')?.textContent).toContain('伤势 +3');
  });
  const retreat = { type: 'nascentSoul', action: { kind: 'withdraw' } } as const;
  const back = dispatch(s, { ...retreat, id: 'thunder-withdraw' });
  const loaded = migrateSave(JSON.parse(JSON.stringify(back)));
  expect(loaded.month).toBe(s.month);
  expect(loaded.injury - s.injury).toBe(2);
  expect(loaded.nascentSoul.pills).toBe(1);
  expect(nascentSetbackFeedback(loaded)?.title).toContain('退劫');
  expect(nascentSetbackFeedback(loaded)?.months).toBe(30);
  expect(battleConclusion(s, back, retreat)?.next).toContain('已有化婴丹1枚');
  let retry = loaded;
  for (let i = 0; i < 2; i++) retry = dispatch(retry, { type: 'nascentSoul', action: { kind: 'recover' }, id: `thunder-rest-${i}` });
  retry = dispatch(retry, { type: 'nascentSoul', action: { kind: 'begin' }, id: 'thunder-reenter' });
  expect(retry.nascentSoul.attempt?.phase).toBe(0);
  expect(retry.nascentSoul.pills).toBe(0);
});
