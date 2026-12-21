import type { ResourceAmounts } from "../economy";
import type { State } from "../world";
import type { PreparationRoute } from "./preparation";

interface Invitation {
  name: string;
  speaker: string;
  speech: string;
  cost: ResourceAmounts;
  advantage: string;
  progress: number;
  arrival: string;
}

// Only completed deeds survive a change of manual. A first trial victory alone
// doesn't say how it was won, so never infer a particular move from the victory.
export function returnInvitation(
  s: State,
  route: PreparationRoute,
): Invitation | undefined {
  const q = s.qiJourney;
  if (
    s.realm ||
    s.status !== "alive" ||
    q.gates !== 1 ||
    q.node ||
    q.essence ||
    q.preparations[0]?.[route] !== 3 ||
    q.preparations[1]?.[route] === 3
  )
    return;
  if (route === "medicine") {
    const root = q.springFind === "liftRoot";
    if (!root && s.adventure.rescueChoice !== "roots") return;
    return {
      name: "双岸引蟒",
      speaker: "许照岚",
      speech: root
        ? "蛇尾底下你都能把参须护全。这回我在上游撒药引，你去下游托根，敢不敢？"
        : "山祠那丛草结籽了！你留得住根，这趟我来引开青蟒，你替我取泉边那一株。",
      cost: { herbs: 2 },
      advantage: "青蟒离岸，第一合就能取草",
      progress: 0,
      arrival: "许照岚在上游揉开药引。青蟒循香而去，石缝里的草根露了出来。",
    };
  }
  if (route === "sect") {
    const sever = s.expedition.arrayApproach === "sever";
    if (
      !sever &&
      !(s.adventure.method === "guide" && s.adventure.rescueChoice !== "legacy")
    )
      return;
    return {
      name: "双车引路",
      speaker: "季衡",
      speech: sever
        ? "青嶂关断涌那两剑，第二剑收得好。这趟添辆空车，我引开前哨，你护真车。"
        : "山祠那回，你和陆迟隔着门也能听准绳响。这趟我带空车先走，你听我扯绳再放行。",
      cost: { stones: 8 },
      advantage: "药车先过两关，还需化解两次阻截",
      progress: 2,
      arrival: "空车拐上北坡，前哨追着车铃去了。季衡一扯绳，两道关口已在车后。",
    };
  }
  const echo = q.springFind === "traceEcho";
  if (!echo && s.expedition.arrayApproach !== "return") return;
  return {
    name: "隔阵对枢",
    speaker: "裴铸",
    speech: echo
      ? "听说你从泉底那道银纹里悟了分流。借我一股回劲，我能替你卡住两枚阵枢。"
      : "灵瓶接回流，亏你想得出来！拿那股回劲试试我这对铜楔。末了一枢，你来辨。",
    cost: { stones: 10 },
    advantage: "铜楔锁住两枢，辨出最后一枢即可脱身",
    progress: 2,
    arrival: "你送出一道回流，裴铸从阵外打入两枚铜楔。铜卫臂下还有一点微光。",
  };
}
