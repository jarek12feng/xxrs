import { orbitPath } from "../qi-journey/orbit-path";
import type { State } from '../world';
import { cultivationStageIndex } from '../progression';
import { realmPressure, opponentRealmName } from '../realm-pressure';
import { monumentNames } from '../nascent-journey/pilgrimage-state';
import { middleArt } from '../qi-cultivation/first-breath';

// One image per realm, three different experiences on the way to completion.
const scenes = [
  '/scenes/moon-terrace.png',
  '/art/foundation-journey/inheritance-room.webp',
  '/art/golden-core/cloud-survey-ledge-v1.webp',
  '/art/nascent-journey/spirit-landing.webp',
] as const;
const moments = [
  [
    ['肩井微微发烫，最后一缕灵息还停在腕间。', '灵息穿过肩井，第一次自行绕回丹田。', '小周天贯通'],
    ['泉中炼出的那一线清凉，渐渐游遍全身。', '你松开双手，护体的灵息仍贴着衣袖流转。', '护脉成环'],
    ['丹田已满，再容不下一丝游气。', '最后一丝游气沉进气海，周身经脉一齐舒展开来。', '气海圆融'],
  ],
  [
    ['丹田深处，涓滴灵液正向一处汇聚。', '灵液漫过道基，原先断续的细流连成了片。', '灵液成池'],
    ['掌心朝上，一股精纯灵力沿臂回返。', '灵力越过旧日的窄处，重重叠叠涌向掌心。', '灵潮贯脉'],
    ['最后一重灵潮撞上道基，迟迟不落。', '潮声收尽，道基上浮起一点凝而不散的光。', '道基圆满'],
  ],
  [
    ['金丹缓缓转动，丹光一明一灭。', '又一道金纹合拢，丹光照透了掌背。', '丹纹初合'],
    ['灵台深处传来一声轻响，丹光向内收拢。', '神识沉入丹心，先前的杂音渐渐远去。', '神入丹心'],
    ['丹火低伏，最后一缕金芒还在游走。', '金芒没入丹心，四下寂静，丹中传来一声心跳。', '金丹圆融'],
  ],
  [
    ['神念越出身外，回望静坐的自己。', '两处呼吸同时落定，远近两重景象都清晰起来。', '分念并行'],
    ['一缕神念悬在指间，忽远忽近。', '五指轻合，身前一丈的风凝在了半空。', '一念定域'],
    ['散在天地间的神念，循着旧日足迹归来。', '最后一念归身，两岸的烟火依然明亮。', '万念归一'],
  ],
] as const;

export function practiceValue(s: State) {
  if (s.high && s.realm >= 2) return s.high.power;
  return s.realm === 0 ? s.qi : s.realm === 1 ? s.foundationJourney.cultivation
    : s.realm === 2 ? s.outerSea.cultivation : s.nascentJourney.growth.cultivation;
}

function application(before: State, s: State, stage: number) {
  if (s.realm < 3 || s.high) {
    const opponent = { realm: s.realm, stage } as const;
    const prior = realmPressure(before, opponent), current = realmPressure(s, opponent);
    return {
      place: '独自迎战' + opponentRealmName(opponent),
      effect: prior.uncovered > current.uncovered
        ? `境界压制消退，招式威力 ${Math.round(prior.damageFactor * 100)}% → ${Math.round(current.damageFactor * 100)}%。`
        : '如今只凭自身修为，便能抵住这一重威压。',
    };
  }
  if (stage === 1) return { place: '青嶂关', effect: '神念深入地脉，本体破开雪罡。' };
  if (stage === 2) return { place: '接舟岸', effect: '定住脚下一方水，渡工可踏浪上岸。' };
  const plan = s.nascentJourney.works.plan;
  return { place: plan === 'none' ? '两岸' : monumentNames[plan], effect: '可亲手立碑，留下此生所传。' };
}

export function advancementMoment(before: State, s: State) {
  const realm = s.realm;
  const stage = cultivationStageIndex(s);
  const [gather, release, title] = moments[realm]![stage - 1]!;
  const value = practiceValue(s);
  return {
    realm, stage, scene: scenes[realm]!, gather, release, title, value,
    application: application(before, s, stage),
    label: ['修为', '筑基修行', '丹元', '婴元'][realm]!,
  };
}

export function newlyAvailable(s: State, fallback: string) {
  if (s.realm || cultivationStageIndex(s) !== 1) return fallback;
  const main = s.journey.main;
  if (!main || !s.growth.training[main]) return fallback;
  const path = orbitPath(s);
  return path ? '小周天初试 · ' + path.discovery : '药谷历练已开。' + middleArt(s);
}
