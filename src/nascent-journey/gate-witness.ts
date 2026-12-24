import type { State } from "../world";
import { spiritReadiness } from "../spirit/profile";
import { formatStones } from "../economy";
import { mainTraining } from "../techniques";
import type { NascentJourney } from "./state";
import { oldBook } from "./old-sites";
import { gateArts, oldWays, hasOldWay } from "./old-gate";
import { ridgeSkiffTell } from "./gate";

export const witnessSites = { rootCradle: ["gate"], shearCog: ["gate"], twinSounding: ["gate"] } as const;
export type WitnessMove = keyof typeof witnessSites;
export const isWitnessMove = (kind: string): kind is WitnessMove => Object.hasOwn(witnessSites, kind);

export const witnesses = {
  rootCradle: {
    round: 1,
    response: "bank",
    point: "gate-bank",
    target: "岸工 · 长春诀",
    label: "长春诀 · 以活根托起伤员",
    detail: "护住伤员与岸灯，远岸浮标会丢。救回的药师可在护婴失手时接脉。",
    needs: "需长春诀通达、根骨 8、护过赤须参，或曾与叶照共渡逆流。",
    event:
      "岸灯下，湿透的担架撑开了绿芽。你让根须沿灯架攀住石阶，把担架托出急水。远岸浮标沉了下去。药师抹去口边的水，把一粒青种按进你手心。「护婴若走岔了，把它含在舌下。」",
    reminder: "护婴失手时，岸上药师留下的青种能帮你接脉。",
    expired: "旧闸换了班。你摊开掌心，青种只剩一层空壳。",
    call: "含住药师留下的青种",
    use: "重新接回婴身，保留养神丹和归标。",
    reply: "青种在舌下破开。半闸下那副担架也曾这样抽芽。你循着一点生息接回了婴身。",
  },
  shearCog: {
    round: 0,
    response: "brake",
    point: "gate-winch",
    target: "铜盘 · 听松剑经",
    label: "听松剑经 · 斩下逆齿",
    detail: "断齿卡住门轴，保全旧档末行，无须补拓。探舟搁浅。断齿可在裂界失手时撑开门缝。",
    needs: "需听松剑经通达、剑意 4 或截流手。",
    event:
      "剑脊一震，逆转的铜齿应声断落，卡在石叶合缝处。值闸人抽出完好的旧档，把余下的半齿递给你。「船搁浅了，人都上来了。这一半，你留着撑门。」",
    reminder: "裂界失手时，可用值闸人递来的半枚铜齿撑门。",
    expired: "旧闸换了班。你扣紧断齿，门轴那头再没传来咬合声。",
    call: "将半枚断齿楔入门缝",
    use: "重新裂界。若本可留下掌印，仍能留印。",
    reply: "半枚铜齿咬住云壁，剑锋从旧缺口挑开一线天光。",
  },
  twinSounding: {
    round: 2,
    response: "boat",
    point: "gate-boat",
    target: "探舟 · 归元息",
    label: "归元息 · 分念引舟护针",
    detail: "以两道回声接舟护针，无须拆舟。舟工留下回音，定标失手时能循声再辨真岸。",
    needs: "需归元息通达、有效神识 36 或分流法。",
    event:
      "一息落在测针，一息绕过船篷。两名舟工一前一后撑篙，沿针声滑出涡眼。针身完整，掌篙人隔着江敲了两下船帮。「哪天雾大，你敲一下，岸上总有人应你两下。」",
    reminder: "定标失手时，敲响船帮，能借舟工的应声重辨真岸。",
    expired: "旧闸换了班。你叩了叩门石，水面上没再响起那两声回篙。",
    call: "叩门石，听舟工回篙",
    use: "循真岸重定归标，无须牺牲岸上的备具。",
    reply: "你叩响门石，探舟上两声回篙帮你找回了真岸。",
  },
} as const;

export function witnessMove(s: State): WitnessMove | undefined {
  const j = s.nascentJourney;
  if (j.location !== "gate" || j.travel || !j.gate.opened || j.gate.response !== "none") return;
  switch (s.journey.main) {
    case "spring":
      return "rootCradle";
    case "blade":
      return "shearCog";
    case "breath":
      return "twinSounding";
  }
}

export function witnessSource(s: State, move: WitnessMove) {
  if (move === "rootCradle") {
    if (s.secretPact.savedYe) return "照玄共渡";
    if (s.qiJourney.springFind === "liftRoot") return "赤须参";
    if (s.root >= 8) return "根骨 " + s.root;
  }
  if (move === "shearCog") {
    if (s.qiJourney.vaultFind === "cutPin") return "截流手";
    if (s.mastery >= 4) return "剑意 " + s.mastery;
  }
  if (move === "twinSounding") {
    if (s.qiJourney.springFind === "traceEcho") return "分流法";
    const sense = spiritReadiness(s).effectiveSense;
    if (sense >= 36) return "有效神识 " + sense;
  }
  return mainTraining(s) === 2 ? "主修通达" : "";
}
interface GateChance {
  move: WitnessMove;
  source: string;
  via?: import("./old-gate").OldWay;
  target: string;
  point: string;
  label: string;
  detail: string;
  event: string;
  response: typeof witnesses[WitnessMove]["response"];
}
export function gateChances(s: State): GateChance[] {
  const primary = witnessMove(s);
  const j = s.nascentJourney;
  if (j.location !== "gate" || j.travel || !j.gate.opened || j.gate.response !== "none") return [];
  return (Object.keys(witnesses) as WitnessMove[]).flatMap<GateChance>(move => {
    const action = witnesses[move];
    const trained = primary === move;
    const source = trained ? witnessSource(s, move) : "";
    if (!source && hasOldWay(s,move))
      return [{ move, ...action, ...oldWays[move], source: "",
        detail: action.detail + "劫云二、三重" + gateArts[oldWays[move].via].hint + "。" }];
    if (!trained) return [];
    // Same technique, one rescue. Keep the memory visible without granting a second art.
    const trace = source && hasOldWay(s, move) ? gateArts[oldWays[move].via].source : "";
    return [{ move, ...action, source, via: undefined,
      detail: trace ? trace + "与本门同路。" + action.detail : action.detail }];
  });
}

export function witnessError(s: State, move: WitnessMove) {
  const option = gateChances(s).find(a => a.move === move);
  if (!option) return "眼前的潮势或主修已不合。";
  return option.source || option.via ? "" : witnesses[move].needs;
}
export function resolveWitness(s: State, move: WitnessMove) {
  const j = s.nascentJourney;
  j.gate.witnessAt = s.month;
  const g = j.gate,
    action = gateChances(s).find(a => a.move === move)!;
  if (action.via) g.witnessVia = action.via;
  g.witness = move;
  g.response = action.response;
  if (move === "rootCradle") oldBook(j).bank = "both";
  else {
    g.backup = true;
    if (move === "twinSounding") oldBook(j).needle = true;
  }
  if (j.voyage.ridgeAnchor) g.ridgeSkiff = "drifting";
  return action.event + (g.ridgeSkiff === "drifting" ? ridgeSkiffTell(j) : "") + watchNotice(s);
}

export function promisedAid(j: NascentJourney) {
  const move = j.gate.witness;
  if (!move) return;
  const aid = witnesses[move];
  return j.gate.witnessVia ? { ...aid, ...oldWays[move].aid } : aid;
}

// A keeper's post lasts a century and a half. The original rescue stands after it closes.
export const watchYears = (j: NascentJourney) => j.confluence ? 300 : 150;
export const watchTerm = (j: NascentJourney) => j.confluence ? "两班接应共三百年" : "当班接应一百五十年";
// Each crew covers 150 years. A permanent endowment costs fifteen years of work.
export const watchPrice = 2_880_000;
export const watchCost = (s:State) => s.tideLetters?.bell?.choice==="watch" ? 0 : watchPrice;
export const watchLabel = "托付下一班守闸人 · " + formatStones(watchPrice) + " 灵石";
export function watchDeadline(j: NascentJourney) {
  return (j.gate.witnessAt ?? -Infinity) + watchYears(j) * 12;
}
export function activeAid(s: State) {
  const j = s.nascentJourney;
  if (j.gate.watchPaidAt !== undefined || s.month <= watchDeadline(j)) return promisedAid(j);
}
/** Undefined for a lapsed, permanent or absent promise. The deadline itself is playable. */
export function remainingWatch(s: State) {
  const j = s.nascentJourney;
  if (s.realm === 3 && j.gate.watchPaidAt === undefined && activeAid(s))
    return watchDeadline(j) - s.month;
}
export function watchNotice(s: State) {
  const j = s.nascentJourney,
    aid = promisedAid(j);
  if (!aid) return "";
  if (j.gate.watchPaidAt !== undefined)
    return "守闸人已把接应写入轮值簿，后辈接班，行期不限。" + aid.reminder;
  const left = watchDeadline(j) - s.month;
  if (left < 0) return "旧闸当班的人已经散去，轮值簿上的约定也到期了。";
  const time = left
    ? "还有" + (left >= 12 ? Math.floor(left / 12) + "年" : "") + (left % 12 ? (left % 12) + "月" : "")
    : "只余本月";
  return (
    "旧闸接应" +
    time +
    "。" +
    (j.pilgrimage.monument
      ? aid.reminder
      : !watchCost(s) ? "立碑前、当班期内持灯去旧界闸铜盘，可免资续守。" : "立碑前可在旧界闸铜盘付" + formatStones(watchPrice) + "灵石续守，约合十五年镇守界隙的酬劳。须在当班期内办妥。")
  );
}
export function mayEndow(s: State) {
  const j = s.nascentJourney;
  return (
    j.location === "gate" &&
    !j.travel &&
    !j.pilgrimage.monument &&
    j.gate.ridgeSkiff !== "drifting" &&
    !!activeAid(s) &&
    j.gate.watchPaidAt === undefined
  );
}
export function endowWatch(s: State) {
  s.stones -= watchCost(s);
  s.nascentJourney.gate.watchPaidAt = s.month;
  return "守闸人把铜盘翻过来，在背面刻下轮值的次序。" + watchNotice(s);
}

export function validWitness(s: State, version: number) {
  const j = s.nascentJourney,
    g = j?.gate;
  if (!Object.hasOwn(g ?? {}, "witness"))
    return !Object.hasOwn(g ?? {}, "witnessVia") && !Object.hasOwn(g ?? {}, "witnessAt") && !Object.hasOwn(g ?? {}, "watchPaidAt");
  const start = g.witnessAt,
    paid = g.watchPaidAt;
  if (
    !Number.isSafeInteger(start) ||
    start === undefined ||
    start < 0 ||
    start > s.month ||
    !Number.isSafeInteger(watchDeadline(j))
  )
    return false;
  if (
    Object.hasOwn(g, "watchPaidAt") &&
    (!Number.isSafeInteger(paid) ||
      paid === undefined ||
      paid < start ||
      paid > s.month ||
      paid > watchDeadline(j) ||
      g.ridgeSkiff === "drifting")
  )
    return false;
  if (
    version < 124 ||
    s.realm !== 3 ||
    typeof g.witness !== "string" ||
    !isWitnessMove(g.witness) ||
    !g.opened ||
    g.response !== witnesses[g.witness].response
  )
    return false;
  if (Object.hasOwn(g, "witnessVia") &&
      (version < 137 || g.witnessVia !== oldWays[g.witness].via || !hasOldWay(s, g.witness))) return false;
  if (g.witness === "rootCradle") return j.oldSites?.bank === "both";
  return g.backup && (g.witness === "shearCog" || j.oldSites?.needle === true);
}
