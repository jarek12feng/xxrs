import { springRoots } from "../arena/spring-seeds";
import { stoneOpenings } from "./stone-opening";
import { trainedWithSmith } from "./lesson-source";
import { peerDates } from "../arena/peer-dates";
import type { State } from "../world";
import type { Move } from "../combat";
import type { VaultBeat, VaultSign } from "./vault-trail";

export const bellActions = ["bell:edge", "bell:root", "bell:hollow"] as const;
export type BellAction = (typeof bellActions)[number];
export const isBellAction = (id: string): id is BellAction =>
  bellActions.some((key) => id === key);

// Investigating is free. Only leaving the bell for the platform commits a passage.
const ways = {
  "bell:edge": {
    probe: "拨钟舌",
    label: "截断铜销",
    recovery: 6,
    herbs: 0,
    move: "strike",
    sign: "钟舌将落未落，守台石像已抬起左臂，胸甲只合了一半。",
    use: "趁胸甲未合抢入，须当心回震",
    missing: "钟舌比手快了半拍。若见过快剑半途变向……",
  },
  "bell:root": {
    probe: "捻青苔",
    label: "以草引根",
    recovery: 22,
    herbs: 1,
    move: "guard",
    sign: "你牵了一下苔根。石像的右肘也跟着一沉，裂缝里还挂着几缕青丝。",
    use: "借根须缠臂，趁势蓄力",
    missing: "苔根一碰就缩回去了，它顺着一线药香钻回了石缝。",
  },
  "bell:hollow": {
    probe: "叩钟腹",
    label: "循声踏阵",
    recovery: 10,
    herbs: 0,
    move: "discern",
    sign: "一声钟响，两处回音。石像肩上的亮纹先灭，胸口那圈却还在颤。",
    use: "辨清阵路，先看清第一合的虚实",
    missing: "几声回响混在一起，听不出哪一声来自阵枢。",
  },
} as const;

function insight(s: State, key: BellAction) {
  const { main } = s.journey;
  const { people, narrative, traces } = s.qiJourney;
  switch (key) {
    case "bell:edge":
      if (main === "blade") return "听松剑经 · 以快截快";
      if (peerDates(s).pei !== undefined)
        return "想起裴逐风那一剑，你抢在钟舌落下前转腕。";
      break;
    case "bell:root":
      if (main === "spring") return "长春诀 · 引根入石";
      if (narrative.notes === "shared")
        return "你认出了与卢雁回分抄的那页根脉图。";
      if (traces?.includes("gather"))
        return "照檐下采药的手法，你留住了一截活根。";
      break;
    case "bell:hollow":
      if (main === "breath") return "归元息 · 听隙辨阵";
      if (people.constructLesson)
        return trainedWithSmith(s.qiJourney)
          ? "裴铸教你辨枢时，也曾这样轻叩两下。"
          : "你循着辨枢时的回光，听出钟腹里迟了半拍的那一声。";
      if (traces?.includes("listen"))
        return "如同那年檐下听水，你把一口气拖长了。";
  }
}

export function atBell(s: State) {
  const q = s.qiJourney;
  return (
    !s.realm &&
    q.gates === 1 &&
    q.node === 2 &&
    !!q.route &&
    !q.trial &&
    !q.duel
  );
}
export function bellPlan(s: State, key: BellAction) {
  const way = ways[key];
  const roots = key === "bell:root" && springRoots(s);
  const source = roots ? "巩砚留在车辕里的草籽也这样生根。你绕开细须，顺着主根往下一捋。" : insight(s, key);
  const herbs = roots ? 0 : way.herbs;
  const cost = (herbs ? "灵草 1 株" : "不耗材") + " · " + way.use;
  return {
    ...way,
    herbs,
    cost,
    source,
    ward: 0,
    injury: 0,
    error: !atBell(s)
      ? "此处没有残钟"
      : !source
        ? way.missing
        : herbs > s.herbs
          ? "缺一株灵草，苔根拴不住石臂。"
          : "",
  };
}
export const bellMove = (key: BellAction) => ways[key].move;
export const bellProbe = (key: BellAction) => ways[key].probe;

const openings: Record<Move, VaultBeat> = {
  strike: {
    sign: "pin",
    tell: "铜销断了，胸甲卡在半途。石臂从你背后回扫，掌风已贴到肩上。",
    coreOpen: true,
    responses: ["strike", "guard"],
    adjustments: {
      strike: {
        phase: "exchange",
        damage: 10,
        incoming: 4,
        note: "断销卡甲，抢入多削势 10，回震多承伤 4。",
      },
      guard: { phase: "power", armor: 3, note: "贴着断销侧身，石掌擦肩而过。" },
    },
  },
  guard: {
    sign: "root",
    tell: "苔根扣住了右肘，石臂愈挣愈紧。它胸前空着，脚下青丝却在一根根绷断。",
    responses: ["guard", "strike"],
    adjustments: {
      guard: {
        phase: "power",
        armor: 6,
        damage: -3,
        note: "顺着苔根卸力，多挡 6，少削势 3。",
      },
      strike: {
        phase: "exchange",
        damage: 4,
        incoming: 3,
        note: "扯断苔根抢进，多削势 4，碎石多伤 3。",
      },
    },
  },
  discern: {
    sign: "echo",
    tell: "钟声落在石像胸口，肩头的亮纹没有回音。胸前的光圈渐小，掌底又响了一声。",
    responses: ["discern", "strike"],
    adjustments: {
      discern: {
        phase: "power",
        armor: 4,
        note: "沿钟声避开虚掌，护体添了 4。",
      },
      strike: {
        phase: "exchange",
        damage: 5,
        incoming: 3,
        note: "循钟声直取阵心，多削势 5，掌风多伤 3。",
      },
    },
  },
};

// An actual crossing move fits in the existing previous-move slot. Once a
// combat round resolves, only that round's move determines the reply.
const replies: Partial<Record<Move, VaultBeat>> = {
  strike: {
    sign: "elbow",
    tell: "铜甲吃力内陷，两处阵眼一同亮起。它收肘撞来，脚下石砖已被犁出一道深沟。",
    responses: ["discern", "guard"],
    adjustments: {
      guard: {
        phase: "power",
        damage: -4,
        armor: 2,
        note: "顺沟退步卸开肘击，多挡 2，少削势 4。",
      },
    },
  },
  discern: {
    sign: "rib",
    tell: "你盯住的阵眼忽明忽暗，石像偏身想遮住它，肋下的缝隙却张开了。",
    responses: ["discern", "strike"],
    adjustments: {
      strike: {
        phase: "exchange",
        damage: 6,
        incoming: 4,
        note: "抢在阵眼闭合前攻入肋下，多削势 6，反震多伤 4。",
      },
    },
  },
};
export function vaultBeat(s: State, identity: string) {
  const { node, gates, trial, duel } = s.qiJourney;
  if (
    identity !== "platform-guardian" ||
    gates !== 1 ||
    node !== 3 ||
    trial ||
    !duel
  )
    return;
  const previous = duel.effect;
  if (previous !== "strike" && previous !== "discern" && previous !== "guard")
    return;
  if (!duel.turn && duel.stoneEntry && s.qiJourney.breathStone)
    return stoneOpenings[s.qiJourney.breathStone.action];
  if (!duel.turn) return openings[previous];
  if (duel.turn === 1) return replies[previous];
}

// Compare the actual response, including the opening and the player's last move.
export function vaultSign(s: State): VaultSign | undefined {
  const { duel, gates, node, trial } = s.qiJourney;
  if (!duel || gates !== 1 || node !== 3 || trial) return;
  return vaultBeat(s, "platform-guardian")?.sign ??
    (["arm", "falseEye", "core", "quake"] as const)[duel.turn % 4];
}

// Recover the applied observation from the settled report, even after reload.
const details = [...Object.values(stoneOpenings), ...Object.values(openings), ...Object.values(replies)]
  .flatMap((beat) => Object.values(beat.adjustments ?? {}))
  .map((adjustment) => adjustment.note)
  .filter((note): note is string => !!note);
export function vaultObservation(report: string) {
  return details.find((note) => report.includes(note));
}
