// @vitest-environment happy-dom
import { createApp, h, nextTick, shallowRef } from 'vue';
import { expect, it, vi } from 'vitest';
import StoryScenes from '../src/scene2d/StoryScenes.vue';
import { condensationCheckpoint } from '../tools/golden-core-checkpoint';

it('shows the inland destination after leaving the condensation tab', async () => {
  const state = shallowRef(condensationCheckpoint());
  const host = document.createElement('div');
  const app = createApp({render: () => h(StoryScenes, {game:state.value,busy:false,showRoad:false,entryChapter:'golden'})});
  app.mount(host);
  try {
    expect(host.querySelector('[data-chapter="golden"]')).toBeTruthy();
    const next = structuredClone(state.value);
    next.foundationJourney.location = 'estate';
    state.value = next;
    await nextTick();
    await vi.dynamicImportSettled();
    expect(host.querySelector('[data-chapter="foundation"]')).toBeTruthy();
    expect(host.querySelector('[aria-label="晴川药庄"]')).toBeTruthy();
    expect(host.querySelector('[aria-label="凝丹机缘与金丹初行"]')).toBeNull();
  } finally {app.unmount();}
});
