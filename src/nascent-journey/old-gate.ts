import type { State } from "../world";
import type { WitnessMove } from "./gate-witness";

// The margin of the record matters only after the player has seen it in this life.
export const oldWays = {
  shearCog: {
    via: "watch",
    aid: {
      call: "踩季衡的回身步，楔入断齿",
      reminder: "裂界时若收不住剑，循季衡的回身步退半步，断齿便能卡住门缝。",
      reply: "你照季衡当年教的退了半步。闸下灯绳一紧，断齿正好嵌进裂缝。",
    },
    target: "铜盘 · 季衡绳阵",
    label: "循季衡回身步，以绳牵住逆齿",
    clue: "换灯簿背面也画了旧闸的铜齿。灯绳绕回第二根柱子，绳头坠着半枚断齿。",
    event:
      "你依季衡当年的站法退了半步。绳头绕柱回转，你借着闸轮自身的力道，一剑剔下倒齿。断齿卡住门轴，旧档末行露了出来。浅滩上传来舟工报平安的声音。值闸人把另半枚铜齿递过来：「试剑的时候，垫在裂口底下。」",
    memory:
      "旧闸第二根柱子上，换灯绳磨出一道深槽。季衡画在纸上的那双脚印，印在槽下的石灰里。",
  },
  rootCradle: {
    via: "case",
    aid: {
      call: "循温蘅的护根结，含住青种",
      reminder: "护婴时若气脉断了，还能照温蘅的方子含住那粒青种。",
      reply:
        "青种抵在舌下，细根绞成一个熟悉的结。你循着温蘅方上标的先后，接回婴身。",
    },
    target: "岸工 · 温蘅旧方",
    label: "按温蘅旧方，以细根系住担架",
    clue: "底方旁粘着一截打过结的细根。纸边有行新字：「旧闸石阶湿滑，缚担架也用此结。」",
    event:
      "你将当年留根的结打在担架脚边，依温蘅的底方分开寒叶和烈根。湿根抽芽，缠紧了每一根担杠。灯架下的人都上了岸，远岸浮标却没入水下。药师把一粒青种塞进你掌心：「前辈，护婴时若断了气脉，含在舌下。」",
    memory:
      "药案的末页压着一片干叶。有人临摹了你在旧闸打的根结，又在细根底下添了两根担杠。",
  },
  twinSounding: {
    via: "post",
    aid: {
      call: "循陆家信号，叩石听回篙",
      reminder: "若辨不出真岸，还记得陆家信匣上那一长两短么？",
      reply:
        "你在门石上叩了一声。云下传回两声短响，恰合陆家回信匣上的三道刻痕。你循声认出了真岸。",
    },
    target: "探舟 · 陆家回信",
    label: "照陆家回信的暗号，隔水应舟",
    clue: "回信匣底刻着一长两短三道印。「旧闸的船认这个。雾大时，岸上先敲一声。」",
    event:
      "你在测针座上叩了一声。舟工回了两声，齐齐收篙。你循回声将一缕神念分到舟尾，另一缕仍扶着针。小舟转出涡眼。掌篙人探身喊道：「您上去那日也敲一声，我们在底下应您！」",
    memory: "陆家代寄栏的墨迹已淡。旧闸两岸至今还在用那三声长短不一的回响。",
  },
} as const;
export type OldWay = (typeof oldWays)[WitnessMove]["via"];

export const gateArts = {
  watch: {
    art: "swordRush",
    source: "季衡回身步",
    hint: "未携剑也能借一次追风连剑，借剑时先辨影再击破绽更强",
  },
  case: {
    art: "springBind",
    source: "温蘅护根结",
    hint: "耗一草借一次青木缚形，迎重压保全攻势、护一次失手",
  },
  post: { art: "qiWave", source: "陆家叩舟声", hint: "守后可借一次归元气刃" },
} as const;

export function hasOldWay(s: State, move: WitnessMove) {
  const p = s.nascentJourney.people;
  if (
    s.version < 137 ||
    !Array.isArray(p?.memories) ||
    !p.memories.includes(oldWays[move].via)
  )
    return false;
  switch (move) {
    case "shearCog":
      return s.qiJourney?.narrative?.initiation?.practice === "passed";
    case "rootCradle":
      return s.adventure?.rescueChoice === "roots";
    case "twinSounding":
      return (
        p.luReply === "answered" &&
        (s.story?.choice === "gift" || s.story?.choice === "self")
      );
  }
}

export function oldWayHint(s: State, via: string) {
  if (s.nascentJourney.gate.opened) return "";
  const move = (Object.keys(oldWays) as WitnessMove[]).find(
    (k) => oldWays[k].via === via,
  );
  return move && hasOldWay(s, move) ? oldWays[move].clue : "";
}
