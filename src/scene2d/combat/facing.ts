/** Reviewed native directions. Unknown/front-facing art is left unchanged. */
const nativeFacing: Readonly<Record<string, 1 | -1>> = {
  '/art/scene-people/lu-yanhui-standing-v1.webp': 1,
  '/art/characters/raider.webp': 1,
  '/art/characters/raider-attack.webp': 1,
  '/art/characters/raider-hurt.webp': 1,
  '/art/characters/golem.webp': 1,
  '/art/characters/golem-attack.webp': 1,
  '/art/characters/golem-hurt.webp': 1,
  '/art/foundation-journey/rank-jiangwenhe.webp': 1,
  '/art/conclave/gu-cangyao-v1.webp': 1,
  '/art/conclave/ye-wenling-v1.webp': 1,
  '/art/conclave/ji-wenshuang-v1.webp': -1,
  '/art/conclave/cheng-yanzhou-v1.webp': -1,
  '/art/foundation-journey/rank-luoli.webp': 1,
  '/art/foundation-journey/rank-zhouyanhui.webp': 1,
  '/art/foundation-journey/rank-mengzhaoye.webp': 1,
  '/art/foundation-journey/ferry-guard.webp': 1,
  '/art/secret-pact/he-chong-combat.webp': 1,
  '/art/review-fixes/duty-envoy.webp': 1,
  '/art/review-fixes/hengxuan-envoy-v1.webp': 1,
  '/art/characters/gongyan.webp': 1,
  '/art/characters/peizhufeng.webp': 1,
  '/art/characters/qiuxingluo.webp': 1,
};
export function opponentFlip(image?: string): 1 | -1 {
  return image && nativeFacing[image] === 1 ? -1 : 1;
}
