import type { State } from "../world";
import { quoteSettlement, settleResources } from "../economy";
import { activityInterruption } from "../scene-activity";
import { withinPeerYears } from "./peer-dates";
import {
  raceWindows,
  raceOwner,
  contests,
  wonRace,
  answer,
  type Race,
  type RaceMove as Move,
} from "./pei-path";
export type { Race, RaceRecord } from "./pei-path";
export type RaceCommand = {
  id: string;
  type: "arenaRace";
  race: Race;
  move: Move;
};

const moves: readonly Move[] = ["hold", "cross", "wait"];
const points = {
  ford: {
    peer: "peizhufeng",
    name: "裴逐风",
    title: "古渡行舟图",
    prize: "药船酬谢 · 清心丹 1 枚",
    reward: { clarity: 1 },
  },
  spring: {
    peer: "gongyan",
    name: "巩砚",
    title: "石涧春眼",
    prize: "灵草 4 株",
    reward: { herbs: 4 },
  },
  bridge: {
    peer: "peizhufeng",
    name: "裴逐风",
    title: "断桥剑痕",
    prize: "拓印酬金 · 灵石 16",
    reward: { stones: 16 },
  },
} as const;

export function hasRaces(s: State) {
  return Object.hasOwn(s.social?.arena ?? {}, "races");
}
export function validRaces(s: State) {
  if (!hasRaces(s)) return true;
  const r = s.social.arena.races;
  if (
    Number(s.version) < 110 ||
    !r ||
    typeof r !== "object" ||
    Array.isArray(r) ||
    !Object.keys(r).length ||
    !Array.isArray(s.correspondence?.letters)
  )
    return false;
  const windows = raceWindows(s);
  return Object.keys(r).every((key) => {
    const id = key as Race,
      entry = r[id],
      period = windows.find((w) => w.id === id);
    return (
      !!period &&
      !!entry &&
      Object.keys(entry).length === 2 &&
      Number.isSafeInteger(entry.month) &&
      entry.month <= s.month &&
      (entry.move === "late"
        ? entry.month === period.end
        : (moves.includes(entry.move) || (entry.move === "loop" && id === "ford" && !!s.social.arena.bridgeLesson)) &&
          entry.month >= period.start &&
          entry.month < period.end)
    );
  });
}

// Freeze only deadlines crossed by this command. Loading a newer version cannot lose a race.
export function settleRaces(before: State, s: State) {
  if (
    !s.social.arena.wins ||
    s.status !== "alive" ||
    before.life !== s.life ||
    before.month >= s.month ||
    before.realm > 1
  )
    return;
  const a = s.social.arena;
  for (const { id, end } of raceWindows(s)) {
    if (!a.races?.[id] && before.month < end && end <= s.month)
      (a.races ??= {})[id] = { month: end, move: "late" };
  }
}

export function raceMemories(s: State) {
  return contests.flatMap((id) => {
    const owner = raceOwner(s, id);
    if (!owner) return [];
    const { name, title } = points[id];
    const away = s.social.arena.races?.[id]?.move === "late";
    const line =
      id === "ford"
        ? owner === "player"
          ? s.social.arena.races?.ford?.move === "loop"
            ? "你把缆索送入回水，药船拐了个弯，稳稳靠岸。你在图上添了道弧线。船主奉上清心丹一枚。裴逐风把湿透的图抖开。「断桥底下还有这一笔？那天我光顾着抢拓了。」"
            : "药船顺着你描的水道过了浅滩。船主奉上清心丹一枚。裴逐风收起湿图。「你走水面，我去找条桥底的路。」"
          : "药船先沿裴逐风的墨线靠了岸。他没收清心丹，拿那张图换了一条船。船头刻着一道断桥剑痕。"
        : id === "spring"
          ? owner === "player"
            ? "四株灵草连根入篓。巩砚甩掉一袖水，回头喊道「裴逐风，刚才那一步，瞧清了么？」"
            : (away ? "药车回信说，" : "你脚下的石头一翻，") +
              "巩砚已把四株灵草移上药车。他从篓里掐了两粒草籽，塞进车辕的裂缝。"
          : owner === "player"
            ? "你先拓全剑痕，渡工付了灵石 16。裴逐风拾起半张湿纸。「我沿河往下找，断下去的那截桥呢？」"
            : (away
                ? "断桥下只剩两道浅浅的鞋印。"
                : "纸被水打透，墨迹全散了。") +
              "裴逐风把整张剑拓交给渡工，领了灵石，留下半幅摹本练剑。";
    return [
      { id, name, title, owner, line, month: s.social.arena.races![id]!.month },
    ];
  });
}
export function peerRace(s: State) {
  if (!s.social.arena.wins || s.realm > 1 || activityInterruption(s)) return;
  const period = raceWindows(s).find(
    (w) => s.month >= w.start && s.month < w.end,
  );
  if (
    !period ||
    raceOwner(s, period.id) ||
    (period.id !== "ford" && !withinPeerYears(s))
  )
    return;
  const { id, end } = period;
  const outside = answer(s, id) === "cross";
  const error = quoteSettlement(s, {}, points[id].reward).error;
  if (id === "ford") {
    const labels = ["守中桩描线", "贴外礁引舟", "等水落再渡"];
    return {
      id,
      ...points[id],
      remaining: end - s.month,
      error,
      greeting: outside
        ? "笑我吧，半张摹本就练了五年，好歹也筑基了！药船要活水图，咱俩各引一舟，再比比？"
        : "你拿走全拓，害我在水里捞了八年！嘿，也值了。想看我从断桥上悟的这一剑么？",
      clue: outside
        ? "裴逐风抢在中桩落笔，笔下水纹却在打转。外礁旁的几片药叶，眨眼就漂到了下游。"
        : "裴逐风沿当年的旧路往外礁抢去，船底传来一阵刮擦声。中桩两侧，深水汇作一线，水位还在降。",
      choices: [
        ...moves.map((id, i) => ({ id, label: labels[i]! })),
        ...(s.social.arena.bridgeLesson ? [{ id: "loop" as const, label: "断桥回缆 · 借暗流引舟" }] : []),
      ],
    };
  }
  const greeting =
    id === "spring"
      ? "可别揪叶子啊，得连土一块儿托。咱俩谁先把这窝草托上来，就归谁！"
      : outside
        ? "在石涧倒叫你抢了先！我可都瞧清了。渡工悬了赏，这回看谁先拓全剑痕！"
        : "半截桥埋在水底。渡工只收头一张全拓。敢不敢跟我比比脚程？";
  const clue =
    id === "spring"
      ? outside
        ? "巩砚的脚刚踩上正中的石头，底下就翻起一串浑泡。外沿的青苔却一动也没动。"
        : "泉眼正往上顶，草根绷得笔直。方才水声一歇，整块根土便浮起了半寸。"
      : outside
        ? "裴逐风提早封住退潮的石阶。石阶旁的断栏上，剑痕拖出一道干白的尾巴。"
        : "裴逐风一步跨上桥栏，栏上只有半道剑痕。浪退时，石阶上露出了另一半。";
  const labels =
    id === "spring"
      ? ["踏稳中石拔草", "沿苔边托土", "等下一次泉歇"]
      : ["压住桥心的纸", "翻过断栏取拓", "等浪退上石阶"];
  return {
    id,
    ...points[id],
    remaining: end - s.month,
    error,
    greeting,
    clue,
    choices: moves.map((id, i) => ({ id, label: labels[i]! })),
  };
}

export function resolveRace(s: State, c: RaceCommand) {
  const race = peerRace(s);
  if (!race || race.error || race.id !== c.race || !race.choices.some(choice => choice.id === c.move))
    return false;
  if (wonRace(s, c.race, c.move) && settleResources(s, {}, race.reward).error)
    return false;
  (s.social.arena.races ??= {})[c.race] = { month: s.month, move: c.move };
  return true;
}
