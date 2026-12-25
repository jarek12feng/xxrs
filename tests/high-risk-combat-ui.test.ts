// @vitest-environment happy-dom
import { beforeAll, expect, it } from 'vitest';
import { createApp, h, nextTick, shallowRef } from 'vue';
import { dispatch, migrateSave, validState, type Intent, type State } from '../src/core';
import { battleConclusion } from '../src/battle-conclusion';
import { lizhaoSetbackFeedback } from '../src/lizhao/setback-feedback';
import LizhaoPanel from '../src/lizhao/LizhaoPanel.vue';
import { nascentSetbackFeedback } from '../src/nascent-soul/setback-feedback';
import NascentPanel from '../src/nascent-soul/NascentPanel.vue';
import OuterSeaPanel from '../src/outer-sea/OuterSeaPanel.vue';
import { finishGoldenCompletion, goldenLateCheckpoint } from '../tools/golden-completion-checkpoint';
import { observeTide, outerSeaCheckpoint, seaPlayer } from '../tools/outer-sea-checkpoint';
import { innerVaultRehearsal } from '../src/outer-sea/retreat-rehearsal';
import { seaFoe, seaQuote, type SeaAction } from '../src/outer-sea/rules';
import { clickSceneAction } from './golden-scene-navigation';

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

it('鳞蛟错招续档后先显示潮头从哪里撞来，精确数值可展开', () => {
  const s = seaFight();
  s.outerSea.duel!.turn = 0;
  s.outerSea.duel!.effect = '';
  const next = dispatch(s, { type: 'outerSea', action: { kind: 'move', move: 'strike' }, id: 'read-stone-arm' });
  expect(next.outerSea.duel?.turn).toBe(1);
  inspect(OuterSeaPanel, migrateSave(JSON.parse(JSON.stringify(next))), host => {
    expect(host.querySelector('.sea-contact')?.textContent).toContain('压在鳍前的潮头');
    expect(host.querySelector('.combat-commands')?.textContent).not.toContain('承伤');
    const report = host.querySelector<HTMLDetailsElement>('.combat-reference details');
    expect(report?.open).toBe(false);
    expect(report?.textContent).toContain('削去气势');
  });
});

it('断桥外可演练首合致命征兆和撤回，却不发送命令或锁住正式开战', async () => {
  const player = seaPlayer(outerSeaCheckpoint());
  const act = (action: SeaAction) => player.send({ type: 'outerSea', action });
  player.work(40);
  player.herbs(16);
  act({ kind: 'sail' });
  act({ kind: 'meet' });
  observeTide(player.send);
  act({ kind: 'pact', pact: 'share' });
  act({ kind: 'prepare' });
  act({ kind: 'enter' });
  act({ kind: 'fight' });
  while (player.state.outerSea.duel) {
    const duel = player.state.outerSea.duel;
    act({ kind: 'move', move: seaFoe(duel.depth).pattern[duel.turn % 3]! });
  }
  act({ kind: 'reward', reward: 'manual' });
  act({ kind: 'method', method: 'continue' });
  while (player.state.outerSea.cultivation < 60)
    player.send({ type: 'advance', activity: 'cultivate', months: 12 });
  player.work(12);
  player.herbs(6);
  act({ kind: 'prepare' });
  act({ kind: 'enter' });

  const before = player.state;
  const snapshot = structuredClone(before);
  const preview = innerVaultRehearsal(before);
  const shown = shallowRef(before);
  const actions: string[] = [];
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp({ render: () => h(OuterSeaPanel, {
    game: shown.value, busy: false,
    onAct: (intent: Intent) => {
      if (intent.type !== 'outerSea') return;
      actions.push(intent.action.kind);
      act(intent.action);
      shown.value = player.state;
    },
  }) });
  app.mount(host);
  try {
    host.querySelector<HTMLButtonElement>('[data-hotspot="path"]')!.click();
    await nextTick();
    expect(host.querySelector('.inner-vault-warning')?.textContent).toContain(`离开需 ${seaQuote(before, { kind: 'return' }).months} 月`);
    const rehearsal = host.querySelector<HTMLDetailsElement>('.inner-vault-rehearsal')!;
    expect(rehearsal.open).toBe(false);
    rehearsal.querySelector('summary')!.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    await nextTick();
    expect(rehearsal.textContent).toContain(preview.tell);
    expect(rehearsal.textContent).toContain(`只剩 ${preview.vigor} 气势`);
    await clickSceneAction(host, '演练反击');
    expect(rehearsal.textContent).toContain('气势耗尽，将陨落');
    await clickSceneAction(host, '演练撤回古渡');
    expect(rehearsal.textContent).toContain('不耗年月、不加伤');
    expect(rehearsal.textContent).toContain('2月重返内府');
    expect(actions).toEqual([]);
    expect(shown.value).toEqual(snapshot);
    await clickSceneAction(host, '应对内府守枢鳞蛟');
    expect(actions).toEqual(['fight']);
    expect(host.querySelector('.combat-tell')?.textContent).toContain(preview.tell);

    const fight = structuredClone(shown.value);
    fight.outerSea.duel!.hp = preview.vigor;
    const fatal = dispatch(fight, { type: 'outerSea', action: { kind: 'move', move: 'strike' }, id: 'rehearsed-risk' });
    expect(fatal.death?.cause).toBe('sea');
    const back = dispatch(fight, { type: 'outerSea', action: { kind: 'withdraw' }, id: 'rehearsed-retreat' });
    expect([back.month - fight.month, back.injury, back.herbs, back.stones]).toEqual([
      preview.retreatMonths, fight.injury, fight.herbs, fight.stones,
    ]);
    expect(back.outerSea).toMatchObject({ location: 'ferry', cleared: 1, prepared: true, duel: null });
    const retry = dispatch(back, { type: 'outerSea', action: { kind: 'enter' }, id: 'rehearsed-return' });
    expect(retry.month - back.month).toBe(2);
  } finally {
    app.unmount();
    host.remove();
  }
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
  Object.assign(b, { turn: 11, hp: 1, effect:"strike", cadence:"guard.strike.discern.guard.strike" });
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
