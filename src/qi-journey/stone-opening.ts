import type { VaultBeat } from "./vault-trail";
import type { StoneAction } from "./breath-stone";

// Identical stances can come from the old bell. Only the stone crossing carries these responses.
export const stoneOpenings: Record<StoneAction, VaultBeat> = {
  "stone:clinic": {
    sign: "clinic",
    tell: "你照温蘅按脉的节拍缓缓吐气。石掌已压到头顶，掌心的力道却还在往上攀。",
    responses: ["guard", "discern"],
    adjustments: {
      guard: {
        phase: "power",
        armor: 6,
        note: "缓息沉肩，卸去石掌六分劲，护体 +6。",
      },
      discern: {
        phase: "power",
        armor: 2,
        note: "沿腕脉辨出掌力先后，护体 +2。",
      },
    },
  },
  "stone:cart": {
    sign: "cart",
    tell: "头车起步时那一声长鸣还在耳边。石像被你撞得后仰，双足尚未站稳，胸甲便已弹开。",
    coreOpen: true,
    responses: ["strike", "guard"],
    adjustments: {
      strike: {
        phase: "exchange",
        damage: 6,
        incoming: 3,
        note: "循长鸣再催一劲，多削势 6，回震多承伤 3。",
      },
      guard: {
        phase: "power",
        armor: 2,
        note: "照巩砚收绳的手势往回一带，护体 +2。",
      },
    },
  },
  "stone:clay": {
    sign: "clay",
    tell: "石掌一合，两声错开。和涧边旧掌印一样，头一声从空孔里过，后一声才压得石阶下沉。",
    responses: ["discern", "strike"],
    adjustments: {
      discern: {
        phase: "power",
        armor: 4,
        damage: 2,
        note: "循掌印间的回音错开实掌，护体 +4，伤害 +2。",
      },
      strike: {
        phase: "exchange",
        damage: 4,
        incoming: 2,
        note: "抢在第二声之前穿掌，多削势 4，多承伤 2。",
      },
    },
  },
};
