import { offeredArt } from "./transmission-arts";
import type { State } from "../world";
import { activityInterruption, sceneOwner } from "../scene-activity";
import { roadNews } from "./road-news";

export type Reply = "brace" | "cut";
export type Resonance = { at: number; person: string; choice: Reply };
export type ResonanceCommand = Resonance & { type: "resonate"; id: string };
type Call = {
  person: string;
  opening: string;
  brace: [string, string, string];
  cut: [string, string, string];
};
const chart = "items/route-map",
  cord = "treasures/cord",
  sword = "items/sword",
  lamp = "items/spirit-lantern",
  mirror = "treasures/mirror",
  herb = "items/ziyun-root";
const calls: Record<number, Call> = {
  64: {
    person: "温蘅",
    opening: "九根针，只取回这一根。你听，炉火还在针心里响。",
    brace: [herb, "以药引寒", "对，叶尖先白。护住这一寸，寒气便走不到心口。"],
    cut: [sword, "以锋引火", "你也看见针心那点红了？再催一回，我替你收火。"],
  },
  120: {
    person: "郁青",
    opening:
      "尺给了徒弟，绳头还在我手里。三江的水到了这儿，竟朝三个方向流。你替我试试？",
    brace: [
      cord,
      "系住绳头",
      "绳子在颤……就是这个劲。第一浪让它过去，莫跟水争。",
    ],
    cut: [
      chart,
      "划开分水线",
      "好眼力！第二股水跟上来的时候，两股一道往外送。",
    ],
  },
  127: {
    person: "陆迟",
    opening: "听见那声断响了么？剑短了半寸。来，接我一招。",
    brace: [cord, "缠住断口", "剑气全叫你缠进去了。松手吧，这回伤不到人。"],
    cut: [sword, "短剑贴身", "你倒敢进来！少了这半寸，第二剑竟还快了些。"],
  },
  231: {
    person: "顾沧遥",
    opening: "三股回潮，我撤了水甲才数清。把你的掌印借我一用。",
    brace: [
      chart,
      "按住堤心",
      "呵，旧桩动了，新堤却纹丝未动。你这一掌落得好。",
    ],
    cut: [cord, "抽开束潮索", "再松一寸！好，两潮相叠，这下打得穿外礁了。"],
  },
  259: {
    person: "纪闻霜",
    opening: "雪岭十二畦，霜下有两道剑影。请道友替我留一道。",
    brace: [
      herb,
      "覆霜护苗",
      "叶上这层霜薄得透光。剑落在上头，连露珠都没震下来。",
    ],
    cut: [sword, "挑起双影", "剑尖别偏。看，第二道影子追上第一道了。"],
  },
  350: {
    person: "叶问苓",
    opening: "阵盘交出去了。古渡下那道暗流，我还想亲自量一次。劳你替我掌灯。",
    brace: [lamp, "压低灯火", "莫动，灯芯已稳。原来潮头下面，还有一处静水。"],
    cut: [
      chart,
      "在图上并流",
      "这一笔我等了半辈子。两条水路，在潮落时竟接得上。",
    ],
  },
  420: {
    person: "顾沧遥",
    opening: "旧堤下面长出一道灵脉。你且看它往哪头走。",
    brace: [cord, "缚住脉首", "那阵闷响停了。往后头一股潮，就让它沉进地底。"],
    cut: [chart, "引脉入海", "海底亮了两线。你我一人掌一线，合！"],
  },
  510: {
    person: "纪闻霜",
    opening: "冰湖下有剑鸣。隔着千里，你还接得住么？",
    brace: [mirror, "纳声入镜", "好。镜面未裂，冰下的剑已经静了。"],
    cut: [sword, "叩剑应声", "再叩一次。两声合处，湖面已开。"],
  },
  600: {
    person: "顾沧遥",
    opening: "海眼倒悬在天上。来，帮我挪一挪阵脚。",
    brace: [chart, "倒转堤阵", "天河落在阵背，连个水花都没溅出来。"],
    cut: [sword, "分开天河", "等它回卷……就是此刻！两刃一合，海眼开了。"],
  },
  690: {
    person: "纪闻霜",
    opening: "雪岭投在云端的影子，今夜多了一座峰。",
    brace: [mirror, "定住峰影", "镜里那座山先落了雪。收好镜光，别叫它散了。"],
    cut: [sword, "双峰试剑", "你在云下，我在云上。再递一剑，峰间自有路。"],
  },
  760: {
    person: "顾沧遥",
    opening: "头一根老桩终于浮起来了。掌印还在，你来试一掌。",
    brace: [cord, "收拢桩心", "千年的潮都在这一下里。好，桩心没散。"],
    cut: [chart, "移印入潮", "你的掌印先到，我的随后。你瞧，潮水自己让开了。"],
  },
};
export function validResonance(s: State, version: number) {
  if (!Object.hasOwn(s, "resonance")) return true;
  const r = s.resonance;
  return (
    version >= 141 &&
    s.realm >= 1 &&
    !!r &&
    Object.keys(r).length === 3 &&
    Number.isInteger(r.at) &&
    r.at <= s.month &&
    typeof r.person === "string" &&
    calls[r.at / 12]?.person === r.person &&
    (r.choice === "brace" || r.choice === "cut")
  );
}
export function transmission(s: State) {
  if (
    !s.realm ||
    s.ascension ||
    s.adventure.rescue ||
    s.shortLoops.work ||
    s.rift?.phase === "active" ||
    sceneOwner(s) ||
    activityInterruption(s)
  )
    return;
  for (const { person, at } of roadNews(s)) {
    if (s.month < at || s.month >= at + 12 || at <= (s.resonance?.at ?? 0))
      continue;
    const talk = calls[at / 12];
    if (talk?.person === person)
      return { ...talk, at, left: at + 12 - s.month };
  }
}
export function respond(
  s: State,
  c: ResonanceCommand,
  log: (s: State, text: string) => void,
) {
  const call = transmission(s);
  if (
    !call ||
    call.at !== c.at ||
    call.person !== c.person ||
    !(c.choice === "brace" || c.choice === "cut")
  )
    return s;
  const n = structuredClone(s);
  n.resonance = { at: c.at, person: c.person, choice: c.choice };
  n.seen = [...n.seen, c.id].slice(-512);
  const art = offeredArt(c.at, c.choice);
  log(
    n,
    call.person +
      "传影 · " +
      call[c.choice][1] +
      "。" +
      art.name +
      " · 异象每重一次，" +
      art.hint +
      "（基础值）" +
      "。",
  );
  return n;
}
