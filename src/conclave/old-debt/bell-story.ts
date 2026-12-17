import type { State } from "../../world";
import type { MessageDraft } from "../../correspondence/sources";
import { keeper, type BellMove } from "./bell";
import { bellRule } from "./bell-combat";

export const bellReceipt: Record<BellMove, string> = {
  trace:
    "红绳的断口挂在水底。你潜过一弯石隙，浪声忽止。山腹里藏着一座沉钟洞府。",
  skiff:
    "船头刻着「肆」。船底一排细字，刀口有深有浅。「渡灯社，槐娘。前三舟各牵一缆，莫等我。」",
  tide: "白痕一道高过一道。水退到最下一阶时，倒悬在水里的钟影轻轻晃了一下。岸上那口钟始终没动。",
  listen:
    "你守着水底的回声，听清了槐娘最后一趟船上的话。贺崇把手中那截缆绳放在船头。",
  cut: "你从两股水的交界处划过。水势断开一瞬，整部《截潮真诀》印入识海，铜符化作青粉。",
  join: "贺崇才抬脚，你已先他半步踏过水脊。对岸拓片化作一团黑墨，你掌中留下了截流步。",
  carve:
    "你在碑拓末尾添上第四舟。「贺崇，回去把碑重刻一遍吧。阿满要问，就领他去看他娘的名字。」他替你按着纸角，直到最后一个「娘」字写完。你从水下的余音悟得听澜回响。",
  send: "你把旧缆递给贺崇。「替我带给阿满吧。告诉他，他娘到最后还惦记着给他点灯呢。」缆绳离水的一瞬，钟声在你掌中响了第二次。你悟得听澜回响。",
};
export function bellLines(s: State): [string, string][] {
  const b = s.conclave.bell!,
    k = keeper(s);
  if (b.choice)
    return [
      ["归潮旧事", bellReceipt[b.choice]],
      [
        "所得",
        bellRule(k) + (k === "he" ? " 截潮暗劲已解，真诀仍归贺崇。" : ""),
      ],
    ];
  if (k === "player")
    return [
      [
        "传法石龛",
        "定神珠照见一道铜印，恰合你手中的分潮符。符下刻着两字，「一人」。",
      ],
      [
        "截潮真诀",
        "石龛中两股水相向涌来。潮头堆得一尺高，交界处却薄若蝉翼。只有一息。",
      ],
    ];
  if (k === "both")
    return [
      ["贺崇", "两半拓片都在，偏偏少了中间一笔。你看，那水只肯托起一只脚。"],
      [
        "传法石龛",
        "两块石面一沉一浮。贺崇的鞋尖才抬起，你脚下的水便往下陷了半寸。",
      ],
      [
        "贺崇",
        s.secretPact.aggressor === "player"
          ? "照玄那回，你先伸手。今日这一步，你抢得过我么？"
          : "别眨眼。这次我照样抢在你前头。",
      ],
    ];
  if (!b.trace)
    return [
      ["空龛", "铜印还烫，石上「一人」二字已经裂开。对岸水墙齐齐断成两截。"],
      ["贺崇", "《截潮真诀》，我收下了。这回你尽管来追。"],
      [
        "水边",
        "脚印直奔山门。红绳绕过石柱，一头沉入水下。远处贺崇的脚步停了，水底却又传来一声靴响。",
      ],
    ];
  if (!b.listen) {
    const lines: [string, string][] = [];
    if (!b.skiff && !b.tide)
      lines.push([
        "沉钟洞府",
        "岸边一盏灯还亮着。红绳从船头一直垂进水里。对岸，石钟裂了半边。",
      ]);
    if (b.skiff) lines.push(["第四舟", bellReceipt.skiff]);
    if (b.tide) lines.push(["水痕", bellReceipt.tide]);
    return lines;
  }
  return [
    ["水下 · 槐娘的声音", "小贺，别拽。你一只好手，怎么拖得动四条船？"],
    ["水下 · 槐娘的声音", "把我这头解了。回去告诉阿满，娘替他把船灯点上了。"],
    [
      "沉钟洞府",
      "绳索一声脆响。水中三道白线滑向洞口，第四道留在脚边。身后有人踩上湿石，贺崇手里攥着半截断缆。",
    ],
    [
      "贺崇",
      "他们在渡口给我立了块碑，说我独手救了三船人。阿满天天蹲在碑下，问我他娘的船排第几。",
    ],
    [
      "贺崇",
      "《截潮真诀》只用一息。我拿到手，头一件事就是回这儿试。你瞧，浪倒是断了。船还在。",
    ],
    [
      "第四舟",
      "贺崇摊开手。掌心那道旧勒痕正合缆绳的粗细。他把三舟碑的拓纸放在你脚边。",
    ],
  ];
}
export function bellLetter(s: State): MessageDraft[] {
  const b = s.conclave.bell;
  if (
    !b?.learned ||
    s.month <= b.learned ||
    !(b.choice === "carve" || b.choice === "send")
  )
    return [];
  const publicName = b.choice === "carve";
  return [
    {
      id: "old-debt:bell",
      received: b.learned + 1,
      kind: "reply",
      sender: publicName ? "渡灯社领舟人" : "阿满",
      title: publicName ? "第四条船" : "娘的灯",
      body: publicName
        ? "贺崇把那块碑翻了个面，亲手把第四舟刻在了头一行。阿满拿了张拓纸，头一次肯叫他一声贺叔。"
        : "贺叔送来那截红绳。我认得娘打的结，小时候她用它拴我，怕我掉进河里。今晚我给她点了灯。渡口那块碑，还是老样子。",
      destination: "story",
      reliability: "personal",
      expires: null,
    },
  ];
}
export function laterBell(s: State) {
  switch (s.conclave.bell?.choice) {
    case "carve":
      return "公簿头页压着一张碑拓。第四舟「槐娘」的名字排在最前。落款是贺崇和阿满。";
    case "send":
      return "公簿用一截旧缆扎着。绳结下压了一行小字，「阿满代娘谢过」。";
    default:
      return "";
  }
}
