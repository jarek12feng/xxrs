import { intervene, trace } from "./insight";
import { aidPuzzle } from "./intervention";
import { waterGain, waterStudy, waterTeaching } from "./water-legacy";
import { puzzleBoard, validPosition, type Puzzle } from "./index";
import type { Volume } from "../first-volume/state";
import type { State } from "../world";
const sites = {
  spring: { kind: "valves", depth: 4 },
  sluice: { kind: "valves", depth: 4 },
  well: { kind: "rings", labels: ["井", "影", "月"] },
  shell: { kind: "jars", labels: ["潮", "涡", "渊"] },
  stele: { kind: "maze" },
  pool: { kind: "valves", depth: 6 },
} as const satisfies Record<string, Puzzle>;
type Place = keyof typeof sites;
interface Attempt {
  oldMap?: true;
  bloom?: true;
  seed: number;
  moves: number[];
  result: "trying" | "lost" | "won";
}
export type Shallows = Partial<Record<Place, Attempt>>;
export function validShallows(s: State, version: number) {
  const v = s.qiJourney.volume!;
  if (!Object.hasOwn(v, "shallows")) return true;
  const a = v.shallows;
  if (
    version < 173 ||
    !a ||
    typeof a !== "object" ||
    Array.isArray(a) ||
    !Object.keys(a).length
  )
    return false;
  return Object.entries(a).every(([id, t]) => {
    if (
      !Object.hasOwn(sites, id) ||
      !t ||
      !validPosition(sites[id as Place], t, version) ||
      t.seed > 99
    )
      return false;
    if (id !== "spring" && id !== "pool" && version < 174) return false;
    const realm =
      id === "spring" || id === "sluice"
        ? 0
        : id === "well" || id === "pool"
          ? 1
          : id === "shell"
            ? 2
            : 3;
    if (
      s.realm < realm ||
      (realm === 1 && !s.second) ||
      (realm >= 2 && !s.high) ||
      (id === "pool" && !s.foundationJourney?.moon?.sent)
    )
      return false;
    const verdict = puzzleBoard(
      sites[id as Place],
      version < 187 && id === "stele" ? { ...t, oldMap: true } : t,
    ).verdict;
    if (t.result === "trying")
      return (
        s.realm === realm &&
        (realm === 0
          ? v.scene === id
          : realm === 1
            ? s.second?.scene === id && !s.second.duel
            : s.high?.scene === id && !s.high.duel && !s.high.trip)
      );
    return verdict !== undefined && t.result === (verdict ? "lost" : "won");
  });
}
export function waterBoard(v: Volume, id: Place, s?: State) {
  const t = v.shallows?.[id];
  if (t?.result === "trying") {
    const view = puzzleBoard(sites[id], t);
    if (s) trace(s, sites[id], t, view);
    return {
      ...view,
      title: trials[id].title,
      help: "",
      inspect: true,
      failures: 0,
    };
  }
}
type Add = (
  id: string,
  text: string,
  hint: string,
  run: () => void,
  blocked?: string,
  months?: number,
) => void;
const trials = {
  spring: {
    title: "泉底 · 四道水闸",
    label: "试拨泉底四闸",
    hint: "成可困蟒铸钟，败会惊蟒。再解石涧倒流闸悟筑基分劲",
    intro: "蟒尾扫过泉底，四道铜闸露了出来。",
    win: "泉水缠住蟒尾，一缕灵气沿指尖涌入经脉。",
    loss: "青蟒破水而起。首合当心。",
  },
  pool: {
    title: "沉月台 · 六脉锁潮",
    label: "拨开月下六闸",
    hint: "一月 · 困虺两合，胜后可借月温珠。失手惊虺",
    intro: "隔岸亮了一道剑光。落印要一月，留一月下潭。",
    win: "六道水脉齐暗。灵虺的影子钉在潭底，前两合可乘隙而入。",
    loss: "灵虺卷起碎月。首合来势更猛。",
  },
  sluice: {
    title: "外渠 · 倒流闸",
    label: "试转石栏下的铜闸",
    hint: "借水卸刀，水纹可铸镇岳钟。错则暴露脚步",
    intro: "刀背擦过石栏。脚底的铜闸跟着轻轻一颤。",
    win: "白沫倒卷，可卸段厉首刀。闸后响了七声，铜上刻着「云外」二字。",
    loss: "脚下碎石一响。若交手，提防段厉抢攻。",
  },
  well: {
    title: "沉井 · 三重镜",
    label: "转动井壁三面水镜",
    hint: "合镜可挡暗涌，镜痕能引路寻砚。错则镜光反噬",
    intro: "贺崇剑尖掠过井壁。水里映出了三把剑。",
    win: "三镜合一，暗涌退去。镜底那座雪峰下，还有一座倒悬的山。",
    loss: "暗涌倒灌，破镜首合须防反噬。",
  },
  shell: {
    title: "退潮外府 · 三瓶分潮",
    label: "引潮入甲下三瓶",
    hint: "借暗流掀甲，失手会惊动铜蟹",
    intro: "蟹足才落下，三只石瓶里的水竟越过瓶口，往上游去。",
    win: "潮头掀起铜甲。前两合可直取甲缝。",
    loss: "铜螯夹断瓶颈。首合当心飞石。",
  },
  stele: {
    title: "太虚碑林 · 倒影步罡",
    label: "循碑阴踏十步",
    hint: "一月 · 取图省三万二千石，失手再耗三月",
    intro: "碑阴掉下一枚星石。那人的脚印还亮着。",
    win: "脚印停在归窍。两道神念相合，刻图所用的灵石可省下一半。",
    loss: "那人先走出了碑林。你多走了三个月才绕回来。",
  },
};
export function sluice(
  s: State,
  id: Place,
  add: Add,
  atlas: "alone" | "share" | "ink" = "alone",
) {
  const v = s.qiJourney.volume!,
    t = v.shallows?.[id],
    x =
      id !== "stele" || atlas === "alone"
        ? trials[id]
        : atlas === "share"
          ? {
              ...trials.stele,
              hint: "一月 · 同拓省八千石，失手再耗三月",
              intro: "笔尖停在碑阴。墨痕下，一枚星石翻了个面。",
              win: "脚印停在归窍。八道阵纹一齐亮了，同拓能省八千石。",
            }
          : {
              ...trials.stele,
              hint: "一月 · 只辨旧迹，取图仍须破阵，失手再耗三月",
              intro: "星纸一动，干透的墨迹里浮出一枚星石。",
              win: "脚印停在归窍。苏婉宁当年留下的那道潮痕，在你脚下亮了一瞬。",
            };
  const mirror = v.shallows?.well?.result === "won";
  const gain = waterGain(s, id);
  const reward =
    id === "shell" && mirror
      ? "掀甲两合，合井镜温印省十二中品。失手惊蟹"
      : id === "sluice" && v.shallows?.spring?.result === "won"
        ? "借水卸刀，合泉纹悟筑基分劲。错则暴露脚步"
        : x.hint;
  const months = id === "pool" || id === "stele" ? 1 : 0;
  if (!t) {
    if (
      (id === "pool" && s.month - s.foundationJourney.moon!.sent >= 5) ||
      (id === "sluice" && ["bed", "burn"].includes(v.book)) ||
      (id === "stele" && s.month + 4 > s.high!.due + 24)
    )
      return;
    const benefit = gain ? "修为 +" + gain + " · "
      : id === "shell" || id === "stele" ? "闭关提速 · " : "";
    add("sluiceTrial", x.label, benefit + reward + " · 试排可退，落印一次", () => {
      v.shallows ??= {};
      v.shallows[id] = {
        seed:
          (((s.birthSeed ?? s.seed) % 100) +
            Object.keys(sites).indexOf(id) * 13) %
          100,
        moves: [],
        result: "trying",
      };
      v.cue = id === "stele" ? "stone-echo" : "water-drop";
      v.last = x.intro;
    });
    return;
  }
  const board = waterBoard(v, id);
  if (!board) return;
  for (const a of board.actions)
    add("set" + a.id, a.name, a.hint, () => {
      t.moves.push(a.id);
      v.cue = id === "stele" || id === "well" ? "stone-echo" : "water-drop";
    });
  aidPuzzle(s, sites[id], t, add);
  intervene(s, sites[id], t, board, add);
  if (board.verdict !== undefined) {
    const failed = !!board.verdict;
    const elapsed = months + (failed && id === "stele" ? 3 : 0);
    add(
      "verify",
      id === "stele" ? "踏定星位" : id === "well" ? "合镜落印" : "落印定水",
      id === "stele"
        ? "一月，失手另耗三月 · 落印不可改"
        : "可退一手，落印不可改",
      () => {
        t.result = failed ? "lost" : "won";
        v.cue = failed ? "failure" : "vault-bronze";
        if (failed) {
          v.last = board.verdict + x.loss;
          return;
        }
        if (id === "spring" || id === "sluice") s.qi += gain;
        if (id === "well" || id === "pool") s.foundationJourney.cultivation += gain;
        const study = waterStudy(s);
        const teaching = waterTeaching(s, id);
        const reward =
          (id === "spring" || id === "sluice") &&
          !s.treasures.owned.bell &&
          v.shallows?.[id === "spring" ? "sluice" : "spring"]?.result !== "won"
            ? " 淬脉后、凝元前，去坊市以水纹抵料铸镇岳钟。"
            : id === "shell" && mirror
              ? " 井中月影落进潮纹。温养镇潮印可省十二中品。"
              : "";
        v.last = x.win + reward +
          (study ? " 悟得" + study.name + "，本境闭关可省" + study.percent + "%。" : "") +
          (teaching ? " " + teaching + "。" : "");
      },
      "",
      elapsed,
    );
  }
  if (t.moves.length)
    add("undo", "退一手", "不耗年月", () => {
      t.moves.pop();
      v.cue = "cloth-lift";
    });
  add("closeSluice", "收手", "清空试排，可再看原阵", () => {
    delete v.shallows![id];
    if (!Object.keys(v.shallows!).length) delete v.shallows;
    v.last = id === "stele" ? "碑阴的星光淡了下去。" : "水面重新合拢。";
  });
}
