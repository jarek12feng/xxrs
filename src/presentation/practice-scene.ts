import type { Activity } from '../core';

/** Local activity staging only; selecting a scene does not travel or advance time. */
export const practiceScenes: Record<Activity, { name: string; image: string; outdoor: boolean; moments: readonly string[] }> = {
  cultivate: { name: '临山静台', image: '/scenes/moon-terrace.png', outdoor: false, moments: ['月上松梢', '星移漏尽', '灯下收功'] },
  meditate: { name: '洞中静室', image: '/art/foundation-journey/inheritance-room.webp', outdoor: false, moments: ['静室初明', '灯影渐长', '夜深神定'] },
  study: { name: '灯下书案', image: '/art/companionship/lamp-room.webp', outdoor: false, moments: ['展卷燃灯', '灯花数落', '灯下默记'] },
  work: { name: '山居灵田', image: '/art/practice/spirit-field-v1.webp', outdoor: true, moments: ['晨露未晞', '日影过畦', '暮色归耕'] },
  gather: { name: '山间药园', image: '/scenes/mist-herb-garden.jpg', outdoor: true, moments: ['踏露辨草', '日暖药畦', '薄暮收篓'] },
  train: { name: '山中演武台', image: '/scenes/sect-arena.png', outdoor: true, moments: ['晨起立势', '日中磨剑', '月下收剑'] },
  rest: { name: '药香暖阁', image: '/scenes/apothecary.jpg', outdoor: false, moments: ['药香初起', '窗影缓移', '灯下调息'] },
};
