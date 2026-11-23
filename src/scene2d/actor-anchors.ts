import type { RoadStage } from '../road';
/** Feet are centered; sprite widths must never shift interaction targets. */
export function roadSpeakerFoot(stage:RoadStage) {
  return stage==='market' ? {x:47,y:89} : stage==='pass' ? {x:46,y:85}
    : stage==='lookout' ? {x:43,y:82} : stage==='beyond' ? {x:59,y:87}
    : stage==='camp' ? {x:51,y:88} : {x:37,y:85};
}
export const mistMarketFoot = { x:51, y:89 };
export const mistSpeakerFoot={x:36,y:87};
export const foundationSpeakerFoot={x:47,y:88};
export const frontierBoatmanFoot = { x: 14, y: 88 };
