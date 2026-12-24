// The birth seed fixes the first landmark. Closing a scene or loading
// the same save cannot move a clue or advance the world's next draw.
type Take = "core" | "insight";
type Trace = {
  name: string;
  art: string;
  clue: string;
  marks: readonly string[];
  answer: number;
  wrong: string;
  end: string;
};
const chapters = [
  {
    name: "访沉剑礁",
    art: "wayfaring/sea-panorama",
    clue: "叶问苓将三片竹叶抛入潮中。「我师父留下的剑痕，只在退潮时向海里送水。」",
    marks: ["回岸的竹叶", "逆浪离岸的竹叶", "打转的竹叶"],
    answer: 1,
    wrong: "叶片贴在湿沙上，剑痕里没有水声。",
    end: "礁底拔起一线白浪，竟在岸上刻出半道剑痕。",
  },
  {
    name: "寻海底生门",
    art: "outer-sea/ruins",
    clue: "旧剑痕在海床上断了。三扇门中，两处水草朝外倒伏。只有活着的阵眼还在吸水。",
    marks: ["枯草伏向外海", "碎藻漂回岸边", "细叶探入门内"],
    answer: 2,
    wrong: "水将神念送回原处。再看叶尖朝向。",
    end: "长草尽头，一颗石心隔了七息才跳一下。",
  },
  {
    name: "赴云台试法",
    art: "golden-core/cloud-survey-ledge-v1",
    clue: "顾沧遥在云上覆掌。「海底石心跳得慢。哪一重浪是它送来的？」",
    marks: ["七息一浪", "三息两浪", "连绵白沫"],
    answer: 0,
    wrong: "浪影一触便碎，掌下的潮声还在。",
    end: "掌印落空。顾沧遥收起衣袖。「这一合，留到会谷再分高下。」",
  },
] as const;

const openings: Trace[] = [
  chapters[0],
  {
    name: "望孤帆倒影",
    art: "outer-sea/ferry",
    clue: "渡头只系着一条船，水里却有三道帆影。舟子举篙往江心一指。「东风吹不动海底的帆。」",
    marks: ["向西倒的帆影", "贴岸飘的帆影", "直指水底的帆影"],
    answer: 2,
    wrong: "篙尖一挑，帆影便乱了。",
    end: "帆影裂开，一只青铜铃浮出水面。铃舌已经锈死。",
  },
  {
    name: "听两岸霜钟",
    art: "wayfaring/river-panorama",
    clue: "上游来了一片寒雾。远钟只响了一次，冰面却留下三圈裂痕。最早一圈已经碰到芦苇。",
    marks: ["没入苇丛的大圈", "贴着雾脚的小圈", "两岸间的弧线"],
    answer: 0,
    wrong: "冰纹散尽，寒气仍在往上游走。",
    end: "冰下封着一段白玉简。指腹一触，简上浮出半片雪纹。",
  },
];
const inward: Trace[] = [
  chapters[1],
  {
    name: "海窟还音",
    art: "outer-sea/inner",
    clue: "铜铃一入海窟便颤。你封住六识，隔水轻叩铃身。两处洞口都有回音，第三处把声音吞了。",
    marks: ["水声振耳的洞口", "听不见回音的暗隙", "有两声回响的石门"],
    answer: 1,
    wrong: "铃身反震，旧锈没有松动。",
    end: "暗隙中，一缕清气穿过铜铃。铃舌连叩了三回。",
  },
  {
    name: "寻雪入脉",
    art: "wayfaring/snow-panorama",
    clue: "玉简贴上岩面，半片雪纹渐渐化开。山腹有火，薄雪只在一条石脉上落不住。",
    marks: ["埋在雪下的黑石", "倒悬的冰棱", "冒白气的岩缝"],
    answer: 2,
    wrong: "冷气沿指骨钻来，玉简结了霜。",
    end: "简上的雪纹与地火相合，亮起五瓣。",
  },
];
const alchemy: Trace[] = [
  {
    name: "追剑入潮",
    art: "outer-sea/ruins",
    clue: "丹火烘热半道剑痕。浪花一落，礁下亮起三道线，只有一道从断痕处续了出去。",
    marks: ["首尾相接的圆纹", "横过剑脊的短纹", "从剑尖延出的细线"],
    answer: 2,
    wrong: "丹火掠过，剑痕仍是半截。",
    end: "剑尖所指，礁下一朵火莲开了七瓣。",
  },
  {
    name: "炉底开铃",
    art: "golden-core/herbal-furnace-v1",
    clue: "丹火卷住哑铃。炉外有风，内壁有盐。要让铃舌脱锈，先找出哪一股火不受海风牵引。",
    marks: ["向下垂的青焰", "贴壁斜飞的红焰", "随风摇的白焰"],
    answer: 0,
    wrong: "盐花炸开，铜锈又厚了一层。",
    end: "铜锈脱尽，铃舌敲出三声。",
  },
  {
    name: "以火读简",
    art: "realm-cinema/wick",
    clue: "炉边，雪纹已经融去一半。你把丹火压成一线。要读出旧刻，火须贴着纹路走，不能触及那层薄霜。",
    marks: ["烧开表面薄霜", "循简背凹痕引火", "以烈火贯穿玉心"],
    answer: 1,
    wrong: "玉简烫手，简背的小字还没透出来。",
    end: "霜层透亮，简背上现出五个火点。",
  },
];
const echoes = ["七", "三", "五"];
const endings = ["云台试法", "悬海问铃", "峰顶合简"];
const skies = [
  "golden-core/cloud-survey-ledge-v1",
  "horizon-cinema/archipelago",
  "realm-cinema/ridge",
];
export function cloudPath(seed: number, lessons: Take[], legacy = false) {
  const i = lessons.length;
  if (i >= 3) return;
  if (legacy) return { ...chapters[i]!, favored: undefined };
  const route = ((seed ^ (seed >>> 3)) >>> 0) % 3;
  const inwardTurn = lessons[0] === "insight";
  const core = lessons[1] === "core";
  const count = echoes[route]!;
  const trace: Trace =
    i === 0
      ? openings[route]!
      : i === 1
        ? (inwardTurn ? inward : alchemy)[route]!
        : {
            name: endings[route]!,
            art: skies[route]!,
            clue: core
              ? "你循上程留下的节律，依次点亮" +
                count +
                "处灵窍。风入丹田，一息走一窍。走完这一周天便收火。"
              : "顾沧遥在云上覆掌。你记起上次留下的数目「" +
                count +
                "」。他的掌力一息一转，转足此数时，云影才与真身相合。",
            marks: ["七", "三", "五"].map((n) =>
              core ? "第" + n + "息收火" : "第" + n + "息出手",
            ),
            answer: route,
            wrong: core
              ? "火星四散，丹窍仍在漏气。"
              : "掌影碎了。云上的衣袖没动。",
            end: core
              ? "火归丹窍，一线霞光从丹田透到眉心。"
              : "一道掌风擦过鬓边。顾沧遥收袖道：「下一合，留到会谷。」",
          };
  const shift =
    ((seed >>> (4 + i * 3)) +
      route +
      i +
      (inwardTurn ? 1 : 0) +
      (core ? 2 : 0)) %
    3;
  const favored: Take =
    (seed + route + i + (core ? 1 : 0)) % 2 === 0 ? "insight" : "core";
  return {
    ...trace,
    marks: [...trace.marks.slice(shift), ...trace.marks.slice(0, shift)],
    answer: (trace.answer + 3 - shift) % 3,
    favored,
  };
}
