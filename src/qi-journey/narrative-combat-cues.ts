import type { Move } from "../combat";

const caveCues = {
  guard: {
    tell: "药气沿旧阵正面涌来，经脉随之震颤。",
    miss: "正面那股药气撞上来，木床底下的枯叶一齐被推到你脚边。",
  },
  discern: {
    tell: "两道阵槽一齐泛亮，草叶只朝其中一道伏倒。",
    miss: "最亮的槽边草叶还立着，压倒草叶的那股药气已贴着另一道槽打到脚边。",
  },
  strike: {
    tell: "药气回落，逆流的阵纹露出了缺口。",
    miss: "药气退去时露出的缺口只亮了一瞬，阵纹已从两侧重新合拢。",
  },
};

const ambushCues = {
  guard: {
    tell: "段厉前脚踏实，刀背一沉，当头劈下。",
    miss: "段厉前脚钉在原地，沉下去的刀背压着你的护体一路砸落。",
  },
  discern: {
    tell: "正面的刀光一晃，他另一只袖口露出半寸寒芒。",
    miss: "正面的刀光掠过去了，他袖口里那半寸寒芒却贴着侧肋一划。",
  },
  strike: {
    tell: "他收刀换气，胸前短暂露出空隙。",
    miss: "段厉那口气已经换完，刀又横回了方才露空的胸前。",
  },
};

export function narrativeCombatCue(cave: boolean, incoming: Move) {
  return (cave ? caveCues : ambushCues)[incoming];
}
