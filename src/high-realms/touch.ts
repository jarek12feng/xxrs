import type { Chamber } from "../insights/lessons";
import type { Page } from "./page";

// Both probes cost a month. The room's two landmarks trade places with
// the existing arrival draw. The observation in traces.find never changes.
type Probe = [string, string, string, string];
const marks: Record<Chamber, Probe> = {
  twinRiver: [
    "叩响两道水影",
    "拂过五张人面",
    "两影同提一灯，照亮船底。",
    "人面不动，只有两道倒影张了嘴。",
  ],
  heavenScale: [
    "以鞘压阶",
    "拔剑挑阶",
    "空鞘一沉，石阶翻出背面的剑谱。",
    "剑刃滑开，落鞘处的石板却翘了起来。",
  ],
  inkstone: [
    "连起四角焦痕",
    "从砚心灌水",
    "墨火沿四角绕了一圈，山影落在纸上。",
    "水从砚心漏尽，只有四角还热。",
  ],
  starRuins: [
    "让外环先转",
    "同时拨动双环",
    "两声铁响合成一声，断链松开了。",
    "内环错了一齿，外环却已转完。",
  ],
  undercurrent: [
    "沿第三道逆行",
    "随第一道顺流",
    "回水翻出一片干净的石壁。",
    "潮水将你冲回入口，第三道纹却倒着走。",
  ],
  palace: [
    "引三根各入一瓶",
    "合三根入一瓶",
    "三瓶各开一朵冰花，花瓣间连着一行小字。",
    "三根争水，旁边两只空瓶响个不停。",
  ],
  shuttle: [
    "回旋前两剑",
    "依次直刺三剑",
    "两道剑锋反转，门缝恰够一人穿过。",
    "第三剑被弹回，头两道剑痕又转了半圈。",
  ],
  starSea: [
    "翻开第三枚星贝",
    "迎光照亮首贝",
    "贝底的星河倒流进掌心。",
    "日光刺目，第三枚贝投下倒悬的星子。",
  ],
  hangingStone: [
    "续上潮湿的末笔",
    "抹去首笔干苔",
    "末笔洇开，四字沉入掌纹。",
    "干苔成粉，只有末笔还在生长。",
  ],
  skyWall: [
    "贴影走浅痕",
    "沿最深一剑进身",
    "你踏进山影，风刃在身后合拢。",
    "风从深痕里卷出，浅痕上的落叶纹丝不动。",
  ],
  thunderWell: [
    "定住当心一滴",
    "逐层截断水印",
    "雷液定住，三重水印倒卷成环。",
    "水印散而复聚，悬着的那滴雷液一动未动。",
  ],
  headwater: [
    "提根齐落三瓶",
    "堵住最满的一瓶",
    "三股源水同退，瓶下露出同一截根。",
    "水位又齐了，花根一动，三瓶同响。",
  ],
  lastStep: [
    "循五道足印落步",
    "补刻阶上旧名",
    "第五步落下，身前那人回头，竟是你自己。",
    "名字又被剑光削去，阶上只剩五道足迹。",
  ],
};
export function probeRoom(p: Page, key: Chamber, take: (text: string) => void) {
  const t = p.v.trip!;
  const mark = marks[key];
  for (const side of [0, 1] as const) {
    const hit = side === t.side;
    p.add(
      side ? "touchRight" : "touchLeft",
      mark[hit ? 0 : 1],
      "走错退回门外",
      () => {
        if (hit) return take(mark[2]);
        delete t.detour;
        p.b.last = mark[3] + " 你退出石门，耽搁了一月。";
        p.b.cue = "stone-echo";
      },
      "",
      1,
    ).point = side ? [71, 58] : [23, 41];
  }
}
