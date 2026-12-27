// @vitest-environment happy-dom
import { createApp, nextTick } from 'vue';
import { expect, it, vi } from 'vitest';
import StoryTravelMap from '../src/wayfaring/StoryTravelMap.vue';
import { storyRoute } from '../src/wayfaring/story-routes';
import { journeyCheckpoint } from '../tools/foundation-journey-checkpoint';
import { createCultivator } from '../tools/cultivator-fixture';

it.each(["prep:medicine:trial", "enter:medicine"] as const)("药谷 %s 动身后走山路，抵达前不显示结果", async action => {
  const game = createCultivator("入谷", "wood");
  game.adventure.step = "done";
  game.qi = 150;
  game.journey.known = ["spring"];
  game.journey.main = "spring";
  game.qiJourney.preparations[0]!.medicine = action === "enter:medicine" ? 3 : 2;
  const route = storyRoute(game, { type:"qiJourney", action })!;
  const host = document.createElement("div");
  const onClose = vi.fn(), onDepart = vi.fn();
  const app = createApp(StoryTravelMap, { game, route, busy:false, arrived:true, onClose, onDepart });
  app.mount(host);
  try {
    expect(host.querySelector('.river-flight[data-mode="walk"]')).toBeTruthy();
    expect(host.textContent).toContain('跳过演出 · 查看抵达');
    expect(host.textContent).not.toContain('已抵达');
    const press = (label: string) => [...host.querySelectorAll("button")].find(b => b.textContent?.includes(label))!.click();
    press("跳过演出");
    await nextTick();
    expect(host.textContent).toContain("已抵达");
    expect(onClose).not.toHaveBeenCalled();
    press(action === "enter:medicine" ? "步入药谷淬脉泉" : "步入药谷修行");
    expect(onClose).toHaveBeenCalledOnce();
    expect(onDepart).not.toHaveBeenCalled();
  } finally { app.unmount(); }
});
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
