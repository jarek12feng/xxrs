import {learned} from "../insights/lessons";
import { burn } from "../economy/peers/house";
import type { State } from "../world";
import type { Page } from "./page";
export const crossings = [
  ["split", "裂界关"],
  ["protect", "护婴关"],
  ["mark", "定标关"],
] as const;
export interface Passage {
  remaining?: number;
  wife: "su" | "qin";
  mode: "first" | "together" | "independent";
  step: number;
  seed: number;
  turn: number;
  training: number;
  helped: boolean;
  backed: boolean;
  since: number;
}
export function validPassage(s: State, version: number) {
  const v = s.high!,
    r = v.passage,
    has = (m: string) => v.marks.includes(m);
  if (!Object.hasOwn(v, "passage")) return v.scene !== "crossing";
  return (
    !!r &&
    version >= 176 &&
    (!Object.hasOwn(r,"remaining") || (version>=182 && r.step>0 && r.step<=2 && Number.isSafeInteger(r.remaining) && r.remaining!>0 && r.remaining!<=1e6)) &&
    ["crossing", "otherGate"].includes(v.scene) &&
    (r.mode === "independent"
      ? version >= 177 &&
        r.wife === "su" &&
        v.bond !== "su" &&
        v.marks.includes("returnFire") &&
        !["suAhead", "suTurned", "suWaited"].some(has)
      : r.wife === v.bond) &&
    (r.wife === "qin"
      ? !v.bladeTrial || !!v.bladeTrial.formed
      : r.wife === "su" && has("suLearn")) &&
    (r.mode === "together"
      ? has("markDone") && has(r.wife === "qin" ? "qinShared" : "jointSky")
      : (r.mode === "first" || r.mode === "independent") &&
        !has("markDone") &&
        !has("jointSky") &&
        !has("qinShared")) &&
    !["loneStep", "suCross", "qinCross", "firstSu", "qinLed"].some(has) &&
    [r.step, r.turn, r.since, r.seed].every(
      (x) => Number.isSafeInteger(x) && x >= 0,
    ) &&
    r.since >= v.formed &&
    r.since <= s.month &&
    Number.isInteger(r.training) &&
    r.training >= 0 &&
    r.training <= 2 &&
    r.step < 3 &&
    !(r.helped && v.scene === "otherGate") &&
    (v.scene !== "otherGate" || r.turn === 0) &&
    r.turn < 12 &&
    r.seed <= 0xffffffff &&
    typeof r.helped === "boolean" &&
    typeof r.backed === "boolean" &&
    (v.scene !== "crossing" || !v.duel) &&
    !v.trip &&
    !v.raid
  );
}
export function beginPassage(p: Page, mode: Passage["mode"]) {
  const { s, v, go } = p,
    qin = mode !== "independent" && v.bond === "qin",
    key = qin ? "qin" : "su";
  const formed = qin ? v.bladeTrial?.formed : v.tide?.formed;
  const seasons = formed ? Math.floor((s.month - formed) / 600) : 0;
  // A second blade rehearsal needs a working forge. The map-reader can
  // instead set a second marker if the protagonist gave up the gate stone.
  const capacity = qin
    ? p.has("stoveHome") || p.has("splitFire")
      ? 2
      : 1
    : mode === "independent"
      ? p.has("suOriginal")
        ? 2
        : p.has("suRubbing") || p.has("suSold")
          ? 1
          : 0
      : p.has("starGift")
        ? 2
        : 0;
  const training = Math.max(
    0,
    Math.min(capacity, seasons, Math.floor((v.funds[key] - 24000) / 32000)),
  );
  v.funds[key] -= 24000 + 32000 * training;
  burn(s, key);
  v.passage = {
    wife: key,
    training,
    mode,
    step: 0,
    turn: 0,
    seed:
      ((s.birthSeed ?? s.seed) +
        (mode === "independent" ? (v.tide?.formed ?? v.formed) : v.wedding) +
        (qin ? 37 : 83)) >>>
      0,
    helped: false,
    backed: false,
    since: s.month,
  };
  go(
    "crossing",
    qin
      ? "照晚把自己的阵石一颗颗嵌进刀鞘。最后一颗，她用拇指按了两遍。"
      : mode === "independent"
        ? "苏婉宁独自踏入潮中，偏了半寸的两轮月亮渐渐重合。"
        : "婉宁拿出自己的阵石，沿潮线排开。两轮月一前一后升了起来。",
  );
}
export function separated(p: Page) {
  const { v, go } = p,
    r = v.passage!;
  delete v.passage;
  if (r.mode === "independent") {
    go("gate", "第三十七里，潮水退回了井底。她重新铺开潮图。", "suTurned");
    return;
  }
  go(
    r.mode === "first" ? "gate" : "beyond",
    r.wife === "qin"
      ? "一截刀穗被风吹回你手上。另一头，她还紧紧攥着。"
      : "水面合拢前，她在雾上写了个「等」字。",
    r.mode === "first"
      ? r.wife === "qin"
        ? "qinStayed"
        : "suStayed"
      : "loneStep",
  );
}
export function cleared(p: Page) {
  const { v, go } = p,
    r = v.passage!,
    qin = r.wife === "qin";
  const title = crossings[r.step]![1];
  r.turn = 0;
  if (++r.step < 3) {
    go(
      "crossing",
      title +
        "已过。" +
        (qin
          ? "她抬了抬刀尖，指向下一道缝。"
          : "她翻过潮图，背面还有一道水线。"),
    );
    return;
  }
  delete v.passage;
  if (r.mode === "independent") {
    go(
      "gate",
      "苏婉宁已在门外。第三十七里亮起一道水线，贴着你的脚尖。",
      "suAhead",
    );
    return;
  }
  const first = r.mode === "first";
  go(
    first ? "gate" : "beyond",
    qin
      ? "星海里，听雪敲了三下。第三声，落在你手心那把钥匙上。"
      : "第三轮月在门外升起。月下有人提笔，把两条归路接在了一起。",
    first ? (qin ? "qinLed" : "firstSu") : qin ? "qinCross" : "suCross",
  );
}
export function observePassage(p: Page) {
  const { v, has, show, add, b } = p,
    r = v.passage!,
    qin = r.wife === "qin",
    title = crossings[r.step]![1];
  const lines = qin
    ? [
        "照晚把听雪横在身前。“从左数，第三道白线。你看我能不能只断这一道。”",
        has("qinThunder")
          ? "刀背里那缕紫雷绕住她的元婴。她松了松握刀的手。"
          : "反震沿刀柄爬上她的手腕。她咬住刀穗，腾出一只手结印。",
        "听雪映出满天星火。她闭上眼，侧耳听着一声极轻的炉鸣。",
      ]
    : [
        r.mode === "independent"
          ? "苏婉宁逆着两轮月落笔。“潮来了。谁都别动我的线。”"
          : "两轮月贴上界壁。婉宁把笔锋压弯，悄声道：“夫君，潮要翻了。”",
        "定神珠滚入掌心。她按住自己的脉门，把散开的水纹拢回一处。",
        has("starGift")
          ? "你留下的神石在图上压出一处凹痕。她一笔落在凹痕中央。"
          : "两张一模一样的潮图在她身后展开。她抹去一轮月，星光从纸背透出来。",
      ];
  show(
    (qin ? "秦照晚" : "苏婉宁") + " · " + title,
    lines[r.step]!,
    "last-threshold",
    qin ? "秦照晚" : "苏婉宁",
    r.step === 0 ? "sky-weight" : r.step === 1 ? "split-echo" : "heavens-close",
  );
  if (!r.step && !r.turn)
    p.frame.story += " 她自备" + (24000 + r.training * 32000) + "石。";
  if(r.remaining) p.frame.story += " 余势"+r.remaining+"。";
  const hint =
    (qin ? "听雪" : "定神珠") +
    (r.training ? " · 已推演" + r.training + "重" : "") +
    " · 第" +
    (r.turn + 1) +
    "合";
  const traces = qin
    ? ["scale", "lightning", "plate"]
    : ["star", "source", "chime"];
  const proof = traces[r.step]!;
  if (!r.turn && !r.backed && learned(p.s, proof)) {
    const call = (
      qin
        ? ["以剑图开路", "引雷入刀", "替听雪定星"]
        : ["倒置悬海", "以源水接潮", "听余钟校星"]
    )[r.step]!;
    add(
      "lendTrace",
      call,
      "借旧地所悟，替她推演两重 · 此关不能再送回灯",
      () => {
        r.backed = true;
        b.last = qin
          ? [
              "剑图在刀背上展开。她错了半步，刀锋正落在裂口。",
              "“别截！”听雪迎着雷光翻了个面。",
              "星盘一转，她的刀尖在暗里亮了。",
            ][r.step]!
          : [
              "两片海倒悬。她按住图纸，沿着水下的星子落笔。",
              "一股清水漫过裂口。她借着水光续上半截潮线。",
              "钟声传来。她挪开手指，指腹下的星子亮起来了。",
            ][r.step]!;
        b.cue = "discern";
      },
    );
  }
  add("watchGate", "看她闯过这一关", hint, () => {});
  add("watchTurn", qin ? "循刀声看下一合" : "循潮声看下一合", hint, () => {});
  if (
    !r.turn &&
    !r.backed &&
    has("returnAid") &&
    !(r.mode === "independent" && has("suHe") && has("heDead"))
  )
    add("lendLamp", "送去北台那盏回灯", "只能用一次，替她稳住这一关", () => {
      r.backed = true;
      v.marks = v.marks.filter((m) => m !== "returnAid");
      b.last = "剑下那点余雷穿过两界。她抬手接住了。";
    });
}
