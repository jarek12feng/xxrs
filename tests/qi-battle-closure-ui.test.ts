// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { createApp, nextTick } from 'vue';
import { beforeAll, expect, it, vi } from 'vitest';
import App from '../src/App.vue';
import { dispatch, migrateSave, validState, type State } from '../src/core';
import { moves } from '../src/expedition/content';
import { qiTrialTarget } from '../src/qi-journey/preparation';
import { qiEnemy, qiError, qiPreview, qiRound } from '../src/qi-journey/rules';
import { qiExpectedMove } from '../src/qi-journey/tactics';
import { qiReturnFeedback } from '../src/qi-journey/return-feedback';
import { load, save } from '../src/save';
import { createCultivator } from '../tools/cultivator-fixture';
import { foundationStep } from '../tools/foundation-playthrough';

vi.mock('../src/save', () => ({ load: vi.fn(), save: vi.fn() }));
const { cue } = vi.hoisted(() => ({ cue: vi.fn() }));
vi.mock('../src/audio', async original => ({
  ...(await original<typeof import('../src/audio')>()),
  createSoundscape: () => ({
    settings: vi.fn(), scene: vi.fn(), cue, unlock: vi.fn(), hidden: vi.fn(),
    duck: vi.fn(), stopCue: vi.fn(), stopChannel: vi.fn(), dispose: vi.fn(),
  }),
}));

const checkpoints = new Map<string, State>();
beforeAll(() => {
  for (const route of ['medicine', 'sect', 'wander'] as const) {
    let state = createCultivator('青禾', 'wood', 42);
    for (let i = 0; i < 400 && state.qiJourney.gates < 2; i++) {
      const q = state.qiJourney;
      if (q.duel?.turn === 0) checkpoints.set(`${q.gates}:${q.node}:${q.trial ?? 'site'}`, state);
      state = dispatch(state, { ...foundationStep(state, true, route), id: `qi-closure-fixture-${i}` });
    }
  }
});

it.each([
  ['药谷护药', '0:1:medicine', 'win'],
  ['淬脉泉路口', '0:1:site', 'loss'],
  ['击退赤背岩獾', '0:1:site', 'win'],
  ['淬脉泉取凝露草', '0:3:site', 'win'],
  ['凝元内府守台', '1:3:site', 'win'],
  ['青蟒逼退取草', '1:1:medicine', 'win'],
  ['护送药车', '1:1:sect', 'objective'],
  ['独闯古阵', '1:1:wander', 'objective'],
  ['投药引蟒受伤', '1:1:medicine', 'loss', '投药引蟒'],
  ['察水时受伤', '1:1:medicine', 'loss', '察看水脉'],
] as const)('%s 保留最后一招再展示已保存结果', async (name, key, outcome, fieldAction?) => {
  const initial = checkpoints.get(key);
  expect(initial, name).toBeDefined();
  const state = migrateSave(JSON.parse(JSON.stringify(initial)));
  const enemy = qiEnemy(state)!;
  const duel = state.qiJourney.duel!;
  expect(duel.turn).toBe(0);
  if (outcome === 'win') duel.enemy = 1;
  else if (outcome === 'objective') state.qiJourney.trialProgress = qiTrialTarget(state) - 1;
  else {
    duel.hp = 1;
    state.herbs = fieldAction === '投药引蟒' ? 2 : 0;
  }
  const move = outcome === 'objective' ? qiExpectedMove(state, enemy.identity, enemy.pattern) : (['strike', 'guard', 'discern'] as const).find(move => {
    const quote = qiPreview(state, move)!;
    return outcome === 'win' ? quote.damage >= duel.enemy : quote.incoming >= duel.hp && quote.damage < duel.enemy;
  });
  if (!fieldAction) expect(move).toBeDefined();
  expect(validState(state)).toBe(true);

  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  vi.mocked(save).mockClear().mockResolvedValue();
  vi.useFakeTimers();
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp(App).use(createPinia());
  const flush = async () => { for (let i = 0; i < 12; i++) await nextTick(); };
  const click = async (label: string, scope: ParentNode = host) => {
    const button = [...scope.querySelectorAll('button')].find(button => button.textContent?.trim().startsWith(label));
    expect(button?.disabled, label).toBe(false);
    button!.click();
    await flush();
  };
  app.mount(host);

  try {
    await flush();
    await click('继续游戏');
    expect(host.querySelector('.combat-field')?.getAttribute('data-phase')).toBe('ready');
    const arena = host.querySelector('.qi-stage .narrative-heading h2')?.textContent;
    expect(arena, name).toBeTruthy();
    expect(vi.mocked(save)).not.toHaveBeenCalled();
    cue.mockClear();
    if (fieldAction) await click(fieldAction);
    else {
      if (key === '1:1:medicine') await click('基础攻守');
      await click(moves[move!], host.querySelector<HTMLElement>('.combat-commands')!);
    }

    const saved = vi.mocked(save).mock.calls.at(-1)![0];
    expect(saved.qiJourney.duel).toBeNull();
    expect(saved.injury > state.injury).toBe(outcome === 'loss');
    if (key === '0:1:site' && outcome === 'loss') {
      const recovery = qiReturnFeedback(saved);
      expect(recovery?.kind).toBe('loss');
      expect(recovery?.guidance).toContain('从赤背岩獾打起');
      expect(recovery?.speechTurns.join('')).toContain('伤在哪儿');
      expect(recovery?.guidance).toContain(`当前伤势 ${saved.injury}`);
    }
    expect(host.querySelector('.combat-enemy img')?.getAttribute('alt')).toBe(enemy.name);
    const bait = fieldAction === '投药引蟒';
    if (bait) expect(host.querySelector('.valley-spring')?.getAttribute('data-lure')).toBe('cast');
    else expect(host.querySelector('.combat-field')?.getAttribute('data-phase')).toBe('approach');
    expect(host.querySelector('.feedback-layer, .combat-receipt-entry, .receipt-dock')).toBeNull();
    if (key === '1:1:sect') expect(cue.mock.calls.map(([sound]) => sound)).not.toContain('victory');
    await vi.advanceTimersByTimeAsync(bait ? 900 : 420);
    if (bait) expect(host.querySelector('.valley-spring')?.getAttribute('data-lure')).toBe('snap');
    else expect(host.querySelector('.combat-field')?.getAttribute('data-phase')).toBe('impact');
    expect(host.querySelector('.feedback-layer')).toBeNull();
    await vi.advanceTimersByTimeAsync(bait ? 720 : 520);
    expect(host.querySelector('.combat-field')).toBeNull();
    expect(host.querySelector('.battle-settlement, .feedback-layer:has(.harvest-stage)')).not.toBeNull();
    if (key === '1:1:medicine' && !fieldAction) expect(host.querySelector('.harvest-stage')?.getAttribute('data-route')).toBe('repel');
    else {
      expect(host.querySelector('.qi-stage .narrative-heading h2')?.textContent).toBe(arena);
      expect(host.querySelector('.battle-next')?.textContent).toBeTruthy();
      if (key === '0:1:site' && outcome === 'loss') {
        expect(host.querySelector('.battle-next')?.textContent).toContain('先静养疗伤');
        expect(host.querySelector('.battle-next')?.textContent).toContain('从赤背岩獾打起');
      }
      if (key === '0:1:site' && outcome === 'win') {
        expect(host.querySelector('.battle-summary')?.textContent).toBe('岩獾退开，石径尽头的回水翻过石沿。');
        expect(host.querySelector('.battle-next')?.textContent).toContain('淬脉泉的回水');
      }
      if (key === '0:3:site') {
        expect(host.querySelector('.battle-summary')?.textContent).toBe('青蟒退进深潭，你从泉边收下凝露草。');
        expect(host.querySelector('.battle-next')?.textContent).toContain('凝露草 · 待炼化');
      }
      if (key === '1:1:sect') {
        expect(cue.mock.calls.map(([sound]) => sound).filter(sound => sound === 'victory')).toHaveLength(1);
        expect(host.querySelector('.battle-settlement h3')?.textContent).toContain('夺取内府试帖 · 已通过');
        expect(host.querySelector('.battle-unlock')?.textContent).toContain('基础护甲 +1');
      }
      await vi.advanceTimersByTimeAsync(7000);
      expect(host.querySelector('.battle-settlement')).not.toBeNull();
      const settlement = host.querySelector('.battle-settlement')!;
      await click(settlement.querySelector('button')!.textContent!.trim(), settlement);
      expect(host.querySelector('.battle-settlement')).toBeNull();
      expect(host.querySelector('.qi-stage .narrative-heading h2')?.textContent)
        .toBe(key === '0:1:site' && outcome === 'win' ? '药谷淬脉泉' : '听松山下');
    }
    expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
});

it('淬脉泉在出手前显示实际败退风险，主动撤回后可从谷口重走', async () => {
  const state = structuredClone(checkpoints.get('0:1:site')!);
  const duel = state.qiJourney.duel!;
  duel.hp = 1;
  const strike = qiRound(state, 'strike')!;
  expect(strike.outcome).toBe('loss');
  expect(validState(state)).toBe(true);

  vi.mocked(load).mockResolvedValue({ state, recovered: false });
  vi.mocked(save).mockClear().mockResolvedValue();
  vi.useFakeTimers();
  const host = document.body.appendChild(document.createElement('div'));
  const app = createApp(App).use(createPinia());
  const flush = async () => { for (let i = 0; i < 12; i++) await nextTick(); };
  const button = (label: string, scope: ParentNode = host) => {
    const result = [...scope.querySelectorAll('button')].find(node => node.textContent?.trim().startsWith(label));
    expect(result?.disabled, label).toBe(false);
    return result!;
  };
  app.mount(host);

  try {
    await flush();
    button('继续游戏').click();
    await flush();
    const controls = host.querySelector('.combat-commands')!;
    expect(controls.textContent).not.toMatch(/削势|承伤 \d|收尾|抢先制胜/);
    const preview = [...host.querySelectorAll<HTMLDetailsElement>('.combat-help')].find(el => el.querySelector('summary')?.textContent === '本合推演')!;
    expect(preview.open).toBe(false);
    preview.open = true;
    expect(preview.textContent).toContain(`承伤 ${strike.incoming}`);
    expect(preview.textContent).toContain('气势余 0');
    expect(host.querySelector('.combat-tell')?.textContent).not.toMatch(/守住|反击|辨影/);
    expect(button(moves.strike, controls).textContent).toContain('本合将败退');
    const exit = button('撤回山下', controls);
    expect(exit.textContent).toContain('无新增伤势');
    expect(exit.textContent).toContain('已用补给不退');
    expect(save).not.toHaveBeenCalled();

    exit.click();
    await flush();
    const settlement = host.querySelector('.battle-settlement')!;
    expect(settlement.textContent).toContain('主动撤离');
    expect(settlement.querySelector('.battle-summary')?.textContent).toContain('行前历练保留');
    expect(settlement.querySelector('.battle-summary')?.textContent).toContain('未取到凝露草');
    expect(settlement.querySelector('.battle-next')?.textContent).toContain('已付灵石和已用补给不退');
    expect(settlement.querySelector('.battle-next')?.textContent).toContain('从赤背岩獾打起');
    expect(save).toHaveBeenCalledTimes(1);
    const saved = vi.mocked(save).mock.calls[0]![0];
    expect(saved).toMatchObject({ month: state.month, stones: state.stones, herbs: state.herbs, injury: state.injury, qi: state.qi, seed: state.seed, status: 'alive' });
    expect(saved.qiJourney).toMatchObject({ node: 0, duel: null, essence: false, preparations: state.qiJourney.preparations });

    button('查看归途', settlement).click();
    await flush();
    expect(save).toHaveBeenCalledTimes(1);
    const reloaded = migrateSave(JSON.parse(JSON.stringify(saved)));
    expect(qiReturnFeedback(reloaded)?.guidance).toContain('从赤背岩獾打起');
    const alternateReady = { ...reloaded, stones: 30, herbs: 0, mastery: 4, sense: 8, study: 2 };
    expect(qiError(alternateReady, 'enter:sword')).toBe('');
    expect(qiError(alternateReady, 'enter:array')).toBe('');
    const alternateGuidance = qiReturnFeedback(alternateReady)?.guidance;
    expect(alternateGuidance).toContain('若选「药理护身」需灵草 4');
    expect(alternateGuidance).toContain('可用「剑意开路」或「识阵寻隙」');
    expect(alternateGuidance).not.toContain('还差灵草');
    const supplyReady = { ...reloaded, stones: 30, herbs: 4, mastery: 3, sense: 7 };
    expect(qiReturnFeedback(supplyReady)?.guidance).toContain('到「洞府修行」采药');
    expect(qiReturnFeedback(supplyReady)?.guidance).toContain('给逆流处的「草药护脉」另留 3 株灵草');
    const readyToPass = { ...supplyReady, herbs: supplyReady.herbs + 3 };
    expect(qiReturnFeedback(readyToPass)?.guidance).toContain('回到「药谷淬脉泉」选择入谷方式');
    const shortOnStones = { ...readyToPass, stones: 0 };
    expect(qiReturnFeedback(shortOnStones)?.guidance).toContain('到「洞府修行」劳作');
    const injured = { ...readyToPass, injury: 3 };
    expect(qiReturnFeedback(injured)?.guidance).toContain('到「洞府修行」养伤');
    expect(qiReturnFeedback(injured)?.guidance).not.toContain('选择入谷方式');
    const retried = dispatch(reloaded, { type: 'qiJourney', action: `enter:${state.qiJourney.route!}`, id: 'retry-first-spring' });
    expect(retried.month).toBe(saved.month + 1);
    expect(retried.qiJourney.duel).toMatchObject({ turn: 0, enemy: duel.enemy });
    expect(retried.qiJourney.duel!.hp).toBeGreaterThan(duel.hp);
    expect(qiReturnFeedback(retried)).toBeNull();
  } finally {
    app.unmount();
    host.remove();
    vi.useRealTimers();
  }
});
