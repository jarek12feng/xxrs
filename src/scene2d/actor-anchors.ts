import type { Mist } from '../mist';
import type { RoadStage } from '../road';
export const roadHomePositions = {
  healer: { x: 11, y: 81 },
  worker: { x: 48, y: 85 },
  chart: { x: 42, y: 78 },
} as const;
export const marketPositions = {
  yuqing: { x: 34, y: 89 },
  steward: { x: 78, y: 85 },
  chart: { x: 45, y: 74 },
} as const;
export const campPouchPosition = { x: 36, y: 86 } as const;
export const campMapPosition = { x: 71, y: 84 } as const;
export const passPositions = {
  cartGrip: { x: 29, y: 79 },
  qingzhang: { x: 77, y: 85 },
  inscription: { x: 49, y: 61 },
} as const;
/** Feet are centered; sprite widths must never shift interaction targets. */
export function roadSpeakerFoot(stage:RoadStage) {
  return stage==='market' ? marketPositions.yuqing : stage==='pass' ? passPositions.qingzhang
    : stage==='lookout' ? {x:43,y:82} : stage==='beyond' ? {x:59,y:87}
    : stage==='camp' ? {x:51,y:88} : roadHomePositions.worker;
}
/** The ruined station and gate share a foreground post left of the stone path. */
export function mistCast(stage: Mist['stage']) {
  const witness = stage === 'garden' ? { x:46, y:85 }
    : stage === 'home' ? { x:51, y:89 }
    : { x:stage === 'station' || stage === 'gate' ? 43 : 36, y:87 };
  const companion = stage === 'garden' ? { x:24, y:87 } : witness;
  const player = { x:witness.x - (stage === 'garden' || stage === 'home' ? 11 : 14), y:87 };
  return { witness, companion, player };
}
export const foundationSpeakerFoot={x:47,y:88};
export const frontierBoatmanFoot = { x: 14, y: 88 };
