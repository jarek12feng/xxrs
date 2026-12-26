import type { State } from "../world";
import { scoutRoadYears, shopKeeper } from "../qi-journey/people";

export type ScoutGesture = "trace" | "pack" | "master";

const packMemories = {
  medicine: {
    action: "给回春散多绾一道结",
    words:
      "双结是药，单结是草。您也摸过师父扎的药包！我头一回下谷，摸黑就靠这个。",
    result: "她俯身把药包缚到篓外，隔着布又摸了一遍那两个结。",
  },
  money: {
    action: "翻过护袖，顺好鳞片",
    words:
      "师父说，二十四块灵石换来的蟒蜕，够裁两双。她留了一双，另一双……您瞧，正合我这条胳膊。",
    result:
      "她俯身从篓底拾起一只护袖。肘弯里衬着半掌青鳞，袖口绣着个歪歪扭扭的“荇”字。",
  },
  none: {
    action: "把药篓挪到下风口",
    words:
      "您也懂得避风？上回有个小的背着鲜草站在风头，招来一窝岩獾，爬上树半天没敢下地。",
    result: "她弯腰接住药篓，往背风处一靠。草叶上的水珠全落在石缝里。",
  },
};

export function scoutReturn(
  s: State,
  selected: boolean,
  gesture?: ScoutGesture,
) {
  if (gesture === "master" || s.foundationJourney.location !== "home") return;
  const { people } = s.qiJourney;
  const years = scoutRoadYears(s);
  if (years < 20) return;

  const pack = packMemories[people.scoutReward];
  const trace = gesture === "trace";
  const pose =
    gesture === "pack" ? "reach" : selected && !trace ? "write" : "wait";
  const teaching = shopKeeper(s, "scout") === "阿荇";
  const packWords = teaching && people.scoutReward === "money"
    ? "旧账上的二十四块灵石，换了整张好蜕。您看这副护袖，鳞片顺着肘弯叠，攀石也不碍事。"
    : teaching && people.scoutReward === "medicine"
      ? "双结是药，单结是草。如今我也叫徒弟们摸黑试过，分得清才许下谷。"
      : pack.words;
  const road = teaching
    ? "这道水痕我教过七个人。最小的那个，如今也能自己领队了。这是他送来的新图，您看，连枯水时的浅滩也标了。"
    : "正是这道水痕！师父当年画到这里就停了。往下那段是我添的。头一趟带了七个人下谷，七个人都走着回来了。";
  const ink = teaching
    ? "阿荇抬头望向泉谷。新图夹在师徒两代人的笔迹之间，纸角还没磨圆。"
    : "阿荇抬起头，朝泉谷下游一望。旧墨尽头，一行细小的新字绕过了蟒窝。";
  const speech = trace
    ? road
    : gesture === "pack"
      ? packWords
      : teaching
        ? `${s.name}。师父在旧册里写的这个名字，我抄过好些回了。来，您也替我看看晚辈们画的图。`
        : `……${s.name}？师父那页兽迹旁边，写的就是这几个字。我叫阿荇，许照岚是我师父。如今泉谷这趟归我领。`;
  return {
    years,
    note: teaching ? "旧册旁摊着新图，图角并排签了几个小徒弟的名字。" : "旧册又缝了两道线。檐下，许照岚正收拾药篓。",
    trade: teaching ? "请阿荇验看蟒蜕" : "带上蟒蜕，到檐下找许照岚",
    action: pack.action,
    result: trace ? ink : pack.result,
    spot: {
      id: "scout",
      label: teaching ? "阿荇 · 泉谷领队" : "阿荇 · 许照岚的徒弟",
      speaker: "阿荇",
      kind: "person" as const,
      x: 70,
      y: 65,
      foot: { x: 70, y: 88 },
      actor: `/art/nascent-journey/stay-apprentice-${pose}.webp`,
      speech,
    },
  };
}
