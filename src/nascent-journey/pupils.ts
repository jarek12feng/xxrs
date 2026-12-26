import type { State } from "../world";
import type { LessonForm } from "./field-lessons";
import { ferrySkills, oldBlade } from "./lesson-effects";

export const pupils = {
  blade: {
    name: "阿砚",
    place: "青岳宗剑院",
    sign: "灯钩下的新剑痕",
    newHand: "阿砚用木剑比着那一寸空处，替师弟在地上描了两个脚印。",
    practising:
      "阿砚用肩抵住灯杆，木剑横在胸前。「师弟若在这儿跌了，剑锋让得再宽也没用。您撞我一下试试？」",
    master:
      "阿砚如今站在队尾。一个孩子绊在石阶上，他横剑托住了孩子的背，灯火连晃都没晃。",
    heirs:
      "灯钩下压着阿砚的旧木剑，剑脊已磨出一道浅槽。末排弟子将剑一横，稳稳托住了失足的同伴。",
    practise: "横剑承灯，试一试剑脊",
    result: "你将剑翻了个面。几柄木剑从两旁接上来，挑着同一盏灯走过长阶。",
    echo: "桥上有人跌了一跤，身后伸来一截剑脊。你横过本命剑，接住天门落下的剑罡。灯影端端正正映在水上。",
    skill: { ...ferrySkills.spring, name: "横剑承灯" },
  },
  spring: {
    name: "梨青",
    place: "药乡梨园",
    sign: "枝头的听霜签",
    newHand: "梨青把剪子埋进落花里，贴着那根枯枝听了许久。",
    practising:
      "梨青拿剪柄贴着树干。「祖母也有看走眼的时候。您听，这两根枝里，只有一根响。」",
    master:
      "梨青在教孩子听霜。孩子一剪落下，干透的那枝应声而断，旁边一枝却渗出青汁。",
    heirs:
      "梨青当年用的铜剪只剩半个柄。园里人拿它一枝枝听过去，把有回声的枝头系上白线。",
    practise: "贴枝听霜，辨一线生息",
    result: "剪柄轻颤了两下。你循声划开一层枯皮，底下藏着两粒尚未吐青的芽。",
    echo: "满山春光里只有一声极轻的响动。你认出梨青当年听的那根枝，隔着门影，替它拂去一层薄霜。",
    skill: { ...ferrySkills.breath, name: "听霜辨芽", hint: "辨影破招后，可免守势借一次归元气刃" },
  },
  breath: {
    name: "石生",
    place: "断潮山",
    sign: "缺口旁的三记凿痕",
    newHand: "石生试着对空山喊了一声。回音还没落，他先把凿子举了起来。",
    practising:
      "石生递来一柄凿子。「等回音过去，石皮就硬了。赶在它回来那一刻下手，您试试。」",
    master:
      "石生带人开泉。山壁才应了一声，三柄凿子一同落下。石皮剥落，泉边的细根一条没断。",
    heirs:
      "石生的凿子锈在岩缝里。采药人听见回声，一齐落凿。石皮落尽，根须上还挂着水珠。",
    practise: "借回声落凿，合两息为一击",
    result: "你在回声抵达时屈指一叩。石壁里应了一声，掌心大的薄片滑进了泉里。",
    echo: "第二声回答刚到，你并指一叩。两道回音合在一处，门影应声剥落，只剩自己的呼吸。",
    skill: { ...oldBlade, name: "叠响破岩", hint: "破绽反击破招时两息并发" },
  },
} as const;

export function pupilAt(s: State, month = s.month) {
  const p = s.nascentJourney.oldSites?.lessons;
  if (p?.first?.choice !== "teach" || p.taughtAt === undefined) return;
  const pupil = pupils[p.first.form];
  if (month < p.taughtAt) return;
  const years = Math.floor((month - p.taughtAt) / 12);
  const text =
    years >= 80
      ? pupil.heirs
      : years >= 20
        ? pupil.master
        : years > 0
          ? pupil.practising
          : pupil.newHand;
  return {
    ...pupil,
    form: p.first.form,
    stage: text,
    years,
    text: (years ? "传艺已过" + years + "年。" : "") + text,
    canLearn:
      years > 0 &&
      !p.last &&
      p.revisedAt === undefined &&
      s.realm === 3 &&
      s.status === "alive" &&
      !s.nascentJourney.ending.snapshot &&
      s.nascentJourney.growth.cultivation < 2400,
  };
}

export function lessonSkill(s: State, f: LessonForm) {
  const p = s.nascentJourney.oldSites?.lessons;
  return p?.revisedAt !== undefined && p.first?.form === f
    ? pupils[f].skill
    : ferrySkills[f];
}
