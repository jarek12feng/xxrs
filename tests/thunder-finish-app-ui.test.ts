// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { createApp, nextTick } from 'vue';
import { beforeAll, expect, it, vi } from 'vitest';
import App from '../src/App.vue';
import { dispatch, validState, type State } from '../src/core';
import { load, save } from '../src/save';
import { finishGoldenCompletion, goldenLateCheckpoint } from '../tools/golden-completion-checkpoint';

vi.mock('../src/save', () => ({ load: vi.fn(), save: vi.fn() }));

let checkpoints: Record<string, State>;
beforeAll(() => { checkpoints = finishGoldenCompletion(goldenLateCheckpoint()).checkpoints; });

it.each(['practice win', 'practice loss', 'lethal tribulation', 'survived tribulation'] as const)(
  'lets the last thunder strike finish before the %s report', async outcome => {
    const practice = outcome === 'practice win' || outcome === 'practice loss';
    const survived = outcome === 'survived tribulation';
    let state = structuredClone(checkpoints[practice ? 'nascent-ready' : 'thunder-start']!);
    if (practice) {
      state.nascentSoul.thunder.practiced = false;
      state = dispatch(state, { type: 'nascentSoul', action: { kind: 'practiceThunder' }, id: 'thunder-finish-test-start' });
    }
    const battle = state.nascentSoul.thunder.battle!;
    expect(battle.kind).toBe(practice ? 'practice' : 'tribulation');
    expect(battle.turn).toBe(0);
    if (outcome === 'practice win') battle.enemy = 1;
    else if (survived) Object.assign(battle,{turn:11,effect:"strike",cadence:"guard.strike.discern.guard.strike"});
    else battle.hp = 1;
    expect(validState(state)).toBe(true);

    vi.mocked(load).mockResolvedValue({ state, recovered: false });
    vi.mocked(save).mockClear().mockResolvedValue();
    vi.useFakeTimers();
    const host = document.body.appendChild(document.createElement('div'));
    const app = createApp(App).use(createPinia());
    const flush = async () => { for (let i = 0; i < 12; i++) await nextTick();
  await vi.dynamicImportSettled(); };
    const click = async (label: string) => {
      const button = [...host.querySelectorAll('button')].find(b => b.textContent?.trim().startsWith(label));
      expect(button?.disabled, label).toBe(false);
      button!.click();
      await flush();
    };
    app.mount(host);
    try {
      await flush();
      await click('继续游戏');
      expect(host.querySelector('.thunder-readout')?.textContent).toContain(survived ? '第12合' : '第1合');
      expect(host.querySelector('.thunder-world.playing')).toBeNull();
      await click(survived ? '护体承雷' : '破开雷脉');

      const saved = vi.mocked(save).mock.calls.at(-1)![0];
      expect(saved.nascentSoul.thunder.battle).toBeNull();
      expect(saved.nascentSoul.thunder.last?.outcome).toBe(outcome === 'practice win' ? 'win' : 'loss');
      expect(saved.status).toBe(outcome === 'lethal tribulation' ? 'dead' : 'alive');
      expect(host.querySelector('.thunder-world.playing .bolt')).not.toBeNull();
      expect(host.querySelector('.feedback-layer, .death-scene')).toBeNull();
      await vi.advanceTimersByTimeAsync(1300);
      expect(host.querySelector('.thunder-world.playing')).toBeNull();
      if (survived) {
        expect(host.querySelector('.thunder-climax[data-stage="withdraw"]')).not.toBeNull();
        expect(host.querySelector('.battle-settlement, .receipt-dock')).toBeNull();
        await vi.advanceTimersByTimeAsync(2200);
        expect(host.querySelector('.battle-settlement')?.textContent).toContain('战败');
      } else expect(host.querySelector(outcome === 'lethal tribulation' ? '.feedback-layer' : '.battle-settlement')).not.toBeNull();
      expect(vi.mocked(save)).toHaveBeenCalledTimes(1);
      if (outcome === 'lethal tribulation') {
        await click('知晓结果');
        expect(host.querySelector('.death-scene')).not.toBeNull();
        expect(saved.death?.cause).toBe('tribulation');
      }
    } finally {
      app.unmount();
      host.remove();
      vi.useRealTimers();
    }
  },
);
