import {expect,it} from 'vitest';
import {travelPlaybackDuration as duration} from '../src/wayfaring/playback';
import { routeBetween } from '../src/wayfaring/routes';
it("地图播放时长不改变行前居到药庄的陆路和御剑报价", () => {
 expect(routeBetween("home", "estate", "land", 1)).toMatchObject({ distance: 7200, months: 6 });
 expect(routeBetween("home", "estate", "flight", 1).months).toBe(2);
});
it.each(["land", "walk"] as const)("地图步行 %s 按原里程节奏播放长途路线", mode => {
 expect([1200, 3600, 7200].map(distance => duration(distance, mode, 1)))
   .toEqual([12896, 15250, 16744]);
});
it('uses route distance and travel speed with bounded real playback time',()=>{
 for(const mode of ['walk','flight','sail'] as const) {
  expect(duration(25,mode,1)).toBeGreaterThan(duration(15,mode,1));
  expect(duration(1200,mode,1)).toBeGreaterThan(duration(25,mode,1));
  expect(duration(1e12,mode,1)).toBe(18000);
 }
 expect(duration(1200,'flight',2)).toBeLessThan(duration(1200,'flight',1));
 expect(duration(0,'walk',0)).toBe(4000);
 expect(duration(NaN,'walk',0)).toBe(4000);
});
