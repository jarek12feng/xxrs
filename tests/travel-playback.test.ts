import {expect,it} from 'vitest';
import {travelPlaybackDuration as duration} from '../src/wayfaring/playback';
import { routeBetween } from '../src/wayfaring/routes';
it("缩短地图播放不改变行前居到药庄的陆路和御剑报价", () => {
 expect(routeBetween("home", "estate", "land", 1)).toMatchObject({ distance: 7200, months: 6 });
 expect(routeBetween("home", "estate", "flight", 1).months).toBe(2);
});
it.each(["land", "walk"] as const)("地图步行 %s 保留距离差异，行前居到药庄不超过五秒", mode => {
 const long = duration(7200, mode, 1);
 expect(long).toBeLessThanOrEqual(5000);
 expect(long).toBeGreaterThan(duration(1200, mode, 1));
 expect(duration(30, mode, 1)).toBeGreaterThanOrEqual(3000);
});
it('uses route distance and travel speed with bounded real playback time',()=>{
 for(const mode of ['walk','flight','sail'] as const) {
  expect(duration(25,mode,1)).toBeGreaterThan(duration(15,mode,1));
  expect(duration(1200,mode,1)).toBeGreaterThan(duration(25,mode,1));
  expect(duration(1e12,mode,1)).toBe(mode === "walk" ? 5000 : 18000);
 }
 expect(duration(1200,'flight',2)).toBeLessThan(duration(1200,'flight',1));
 expect(duration(0,'walk',0)).toBe(3000);
 expect(duration(NaN,'walk',0)).toBe(3000);
});
