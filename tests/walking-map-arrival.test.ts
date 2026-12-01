// @vitest-environment happy-dom
import { createApp } from 'vue';
import { expect, it, vi } from 'vitest';
import StoryTravelMap from '../src/wayfaring/StoryTravelMap.vue';
import { storyRoute } from '../src/wayfaring/story-routes';
import { journeyCheckpoint } from '../tools/foundation-journey-checkpoint';
it('循郁青的图从坊市步行至青嶂关时，沿地图播放并保留引路提示', () => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches:false, addEventListener(){}, removeEventListener(){} } as unknown as MediaQueryList);
  const host = document.createElement('div');
  const game = journeyCheckpoint();
  Object.assign(game.adventure.road, { stage: 'market', map: true, ally: true, passed: false });
  const route = storyRoute(game, { type: 'road', action: 'pass' })!;
  const app = createApp(StoryTravelMap, { game, route, busy: false, arrived: true });
  app.mount(host);
  try {
    expect(route.path).toEqual(['market', 'camp', 'pass']);
    expect(host.querySelector('.route-canvas')).not.toBeNull();
    expect(host.querySelector('.path-traveler')).not.toBeNull();
    expect(host.querySelector('.river-flight')).toBeNull();
    expect(host.textContent).toContain('郁青走在你身旁');
  }
  finally { app.unmount(); vi.restoreAllMocks(); vi.unstubAllGlobals(); }
});
