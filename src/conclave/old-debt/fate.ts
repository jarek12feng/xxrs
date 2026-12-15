import { wickFate } from "./wick-story";
import { married, properCause } from "../../ties/record";
import { northernFate } from "../../ties/outcome";
import type { State } from "../../world";
import { keptOrder } from "../../lizhao/aman/pilot";
import { hasMirror } from "./mirror";
import { result } from "./record";

// Resolve only on crossing into Nascent Soul. The letter preserves what actually happened.
export function rivalFate(s: State) {
  if (
    s.realm !== 3 ||
    !s.nascentSoul.thunder.cleared ||
    s.secretPact.trial !== "complete"
  )
    return;
  const answer = s.conclave.rival?.answer;
  if (answer === "intercept")
    return {
      title: "界钉下的焦帆",
      line: "贺崇已撤北台印。你越界引雷，取了他的性命。",
      body: "师父交还北台印时，我在他身后。第三重雷过去，你的阳符从界钉底下钻出来。我拉他上船，手里只剩一截焦帆。雷痕压着撤印的朱砂。这块帆，我会带到两宗堂上。",
    };
  if (answer === "contest")
    return {
      title: "两台一人归",
      line: "你催动阳符，击杀了同台争渡的贺崇。",
      body:
        "我在北台看得清楚。第三重劫云破开，你的阳符越过海面，师父手里的阴纹当场碎了。" +
        (s.conclave.rival?.wick?.choice === "teach"
          ? "他临终还在用左手比你教过的回灯式。那张谱已经传到我手里。"
          : "他临终还在用左手比那半招。") +
        "生死帖上有他自己的名字，我带他回澄渊宗。那半招，来日我来问你。",
    };
  const wick = wickFate(s);
  if (wick && !properCause(s)) return wick;
  const north = northernFate(s);
  if (north) return north;
  // The old letter is immutable for characters who crossed before the dispute over the gate.
  if (s.nascentJourney?.war?.origin === "thunder" && !married(s)) {
    const weak =
      result(s) === "won" && s.conclave.bell?.choice === "cut" && !hasMirror(s);
    if (
      !weak &&
      (answer !== "refuse" || hasMirror(s) || result(s) === "shared")
    )
      return {
        ascendedBy: hasMirror(s) ? ("mirror" as const) : ("north" as const),
        title: "北台来帖",
        line:
          s.nascentJourney.war.north === "first"
            ? "贺崇已先你一步结婴，在古渡等你。"
            : s.nascentJourney.war.north === "late"
              ? "北台雷云还未散，贺崇的战帖已送到古渡。"
              : "北台也亮起婴灯。贺崇约你在古渡清账。",
        body:
          (s.nascentJourney.war.north === "first"
            ? "你出关前，师父已经在北台点亮了婴灯。"
            : s.nascentJourney.war.north === "late"
              ? "南台先亮。师父上北台前，把一封信塞进了我的袖口。"
              : "我站在外桩上，两座台的婴灯几乎同时亮了。") +
          "帖上压着一截铜耳，是澄渊宗那只碎掉的药炉上的。师父只写了一行字，「护渡之后，古渡归舟。等你三年。」",
      };
    return {
      storm: true,
      title: "雷台上的青玉盘",
      line: "贺崇强引最后一道劫雷，陨于北台。",
      body: weak
        ? "归潮的符、深殿的诀，都落进你手里。师父只用半道阴纹接雷。天亮时我在台下找到了他的玉盘。"
        : "师父一个人站在外桩上。第三重雷落下来，青玉盘碎了，护潮房撤下了北台的灯。",
    };
  }
  const helped =
    s.foundationJourney.cliff?.turns?.includes("he") || keptOrder(s);
  if (hasMirror(s)) {
    if (
      helped ||
      answer === "witness" ||
      result(s) === "shared" ||
      s.conclave.bell?.choice === "join" ||
      s.foundationJourney.moon?.prize === "echo"
    )
      return {
        ascendedBy: "mirror" as const,
        title: "镜中第二盏灯",
        line: "贺崇借镜分雷，在北台结婴。",
        body:
          (helped
            ? "师父抬起右手，稳稳托住了镜心。你当年救下的这只手，今夜没抖一下。"
            : "师父把镜心放在脚下。水里有两座雷台，天上的雷分成了两股。") +
          "第三重雷过，镜子碎了，北台的婴灯却还亮着。我替他给你送来一块碎片，背面刻着沉月台的两级石阶。",
      };
    return {
      title: "碎镜归山",
      line: "北台镜心碎裂，贺崇捡回一命，仍停在金丹。",
      body: "师父没接住第三重雷。那面镜子替他挡了一下，碎片嵌进了山壁。我去接他，他只问了一句，沉月台的莲花还开么？",
    };
  }
  if (
    answer === "witness" ||
    s.conclave.bell?.choice === "join" ||
    (helped && result(s) === "shared")
  )
    return {
      ascendedBy: "north" as const,
      title: "北台也亮了",
      line: "贺崇也渡过元婴劫，寄来一张空白的同探帖。",
      body:
        (helped
          ? "师父用右手接住了最后一道雷。你救下的这只手，他如今又能用它写字了。"
          : "师父把两道分潮纹合在一起。北台亮起第二盏婴灯时，他还在朝你那边张望。") +
        "他托我送一张同探帖。上头一个字也没有，只在背后写着「这回你先挑地方」。",
    };
  if (
    helped ||
    s.secretPact.settled ||
    s.secretPact.aggressor === "none" ||
    result(s) === "shared"
  )
    return {
      title: "收徒帖",
      line: "贺崇从雷台撤回，在澄渊宗开堂授徒。",
      body: "第二重雷下来，师父解了引雷阵，抱着那只旧药箱走回山门。今日澄渊宗开堂，阶下坐了十七个没灵石拜师的孩子。头一课，他叫每个人在同探帖上写清楚，若只得一枚玉简，该怎么分。",
    };
  return {
    storm: true,
    title: "雷台上的青玉盘",
    line: "贺崇在冲击元婴时陨于第三重天劫。",
    body: "师父在北台硬接了第三重雷。最后一声过去，阵里只余半面青玉盘。护潮房来收遗物，我才看见他袖底缝着当年那张同探帖。你的名字旁边，只有一句「下回等人把话说完」。我把那一页送还给你。",
  };
}
export const fateLetterId = "old-debt:farewell";
