// Only the new decisions are dated. An older visit is never reinterpreted as one.
export const returnFacts = {
  wenSeal: [
    "药庐 · 两全",
    "{name}截住毒焰，又将墙头的铜印夺了回来。",
    "温蘅将青线穿过印鼻。线头落在纸上，恰好点住倒刻的松针。",
  ],
  bloodHand: [
    "血帖 · 托案",
    "{name}将血帖与验印的手书交给古渡案房。",
    "收条上盖了两道印。桑月名下那一行罪状，还等着三宗会审。",
  ],
  inkGrave: [
    "后山 · 旧坟前",
    "{name}在乔砚墓前折断阵钉，放下旧仇。",
    "荒草没过碑身。山门换了新印，山腹的石匣未曾开启。",
  ],
  inkMaster: [
    "三宗碑 · 追究首恶",
    "{name}循账上七笔入山钱，追到出钱盗取传承的授业长老。",
    "七块刻板拼成一部失传的针经。掌药人将它送还原主门下。",
  ],
  inkSpare: [
    "三宗碑 · 放归学徒",
    "{name}把试法弟子的名字从缄山会徒众中一一挑了出来。",
    "七枚锁脉钉落在阶下。领头的孩子试着握了握拳，终于抓稳了药锄。",
  ],
} as const;

export const inkVerdicts = ["inkMaster", "inkSpare"] as const;
export type InkVerdict = (typeof inkVerdicts)[number];
