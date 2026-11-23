import type { Road } from "./road";

/** The note a traveller can use at the pass, just as it reads in the pavilion ledger. */
export function roadLedgerEntry(road: Road): string {
  switch (road.solution) {
    case "medicine":
      return "挑担的沿石阶走，脚落在镇风草根外侧。伤了脚可到关前旧亭换药。车轮会碾坏活根，赶车的仍请绕山。";
    case "sword":
      return "新开的风口已能过药车。沿车辙走宽道，会车时靠山壁让一让。临崖刻着旧名字的那截石头已经塌了。";
    case "array":
      return "到了关前，先在亭下候着。听清青嶂第三声木杖再随药队过。赶不上这一拨，就等下一次开阵。";
  }
  if (road.lastApproach === "sheltered")
    return "裂石上的三道短线都朝着内弯。先在石后歇脚，等风回落，贴着内侧石壁过。挑担的把担子收近些。";
  if (road.obstacle === "mist")
    return "沿航图上的石阶过关。雾里另现的小径别跟，停步认清原路，再稳住护体灵气往前走。";
  if (road.obstacle === "gale")
    return "踏上正面石阶前先稳住护体灵气。一阵风过，后面还跟着一阵。站稳了脚，再迈下一步。";
  return "从关前石阶过山，认准航图上的旧路。风势吃不准，先退回行营歇脚。";
}

export function pavilionKeeperLine(r: Road): string {
  if (r.surveyed) {
    if (r.solution === "medicine") return "车得绕山，这句我记住了。明早挑担的人先走，我留住车把式，给他指另一条路。";
    if (r.solution === "sword") return "原来那块刻名的石头已经不在了。旧图我收起来，省得有人到了崖边还低着头找它。";
    if (r.solution === "array") return "三声。我记得了。明早要是只听见头一声，我就让孩子把粥喝完再起身。";
    return "这一页我给你压着，等墨干了再翻。明早头一拨下山的人，就从你写的这行看起。";
  }
  if (r.solution === "medicine") return "刚才挑药的人说，山里的草根又活了。他扁担宽，落脚要避开哪一边？劳你给他写一句。";
  if (r.solution === "sword") return "新路能过车的消息已经到了。旧图还教人照着石上的名字走，那一段如今该怎么认？";
  if (r.solution === "array") return "明早有人要带孩子过关，怕自己赶得太早。听见第几声杖响才好走？你把这个写清就好。";
  return "过关的人都说风大。要是明早换我上路，走到哪儿该收住脚？就把你亲眼见的写下来吧。";
}
