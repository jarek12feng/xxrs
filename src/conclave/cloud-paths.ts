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
// Each pair leaves the same physical trace, so an existing traveller
// can resume mid-route without inventing another object in their save.
const alternatives: Trace[] = [
  {
    name: "云壁试锋",
    art: "realm-cinema/wall",
    clue: "一道剑光倒悬云壁。剑风掠过，浮云向两旁退去，只有剑脊下的云纹留在原地。",
    marks: ["散往西天的云絮", "凝在半空的白线", "落入谷底的云团"],
    answer: 1,
    wrong: "剑光从云外穿过，指尖只沾了水。",
    end: "你按住白线，半道剑痕烙在掌中，剑尖直指海底。",
  },
  {
    name: "废殿闻铎",
    art: "secret-pact/zhaoxuan-chamber",
    clue: "残殿无风，三根悬索都在动。尘土只在最重的一根下积成圆环。",
    marks: ["扫出圆痕的粗索", "垂在空井上的细索", "绞上梁柱的断索"],
    answer: 0,
    wrong: "悬索一松，殿内再无动静。",
    end: "梁上落下一只青铜铃。铃身完好，铃舌却锈在一侧。",
  },
  {
    name: "踏雪寻简",
    art: "wayfaring/snow-panorama",
    clue: "雪原上留有三行足印。携简的修士凌空而来，足尖从未触地。",
    marks: ["深陷的靴印", "露出冻土的长痕", "雪上悬着的霜花"],
    answer: 2,
    wrong: "足印尽头，风卷起一地残雪。",
    end: "霜花落在手心，凝成半面刻着雪纹的玉简。",
  },
];
const otherSecond: Trace[] = [
  {
    name: "水下问剑",
    art: "outer-sea/inner",
    clue: "水下的剑意直指上游。三道暗流交错，唯有一处鳞片逆水而行。",
    marks: ["随沙下沉的黑鳞", "贴壁不动的银鳞", "直上泉眼的青鳞"],
    answer: 2,
    wrong: "水流把剑意冲散了。",
    end: "青鳞化为七道剑光，依次没入丹田。",
  },
  {
    name: "隔海应钟",
    art: "horizon-cinema/archipelago",
    clue: "铜铃照见三座岛。铃舌不动，远山却先响了，只有一岛的鸟群惊起。",
    marks: ["群鸟扑出的岛", "沉入雾中的岛", "空滩无人之岛"],
    answer: 0,
    wrong: "隔海只有一阵风。",
    end: "鸟影过尽，哑铃隔着群山回了三声。",
  },
  {
    name: "霜下辨字",
    art: "realm-cinema/ridge",
    clue: "简上旧字遇光即散。背阳处的霜纹还在向外延伸。",
    marks: ["朝日的崖顶", "山阴的石缝", "霞光中的雪坡"],
    answer: 1,
    wrong: "霜纹淡去，只剩一片白。",
    end: "岩影覆上玉简，五个古字映入识海。",
  },
  {
    name: "剑火照海",
    art: "wayfaring/sea-panorama",
    clue: "掌上丹火落入海中，剑痕贴着水底延伸。海面有一线水汽，自近而远依次升起。",
    marks: ["向天散的白雾", "渐次升腾的细烟", "飘回掌中的火星"],
    answer: 1,
    wrong: "剑痕偏斜，火光散在浪里。",
    end: "细烟断开七次，海底剑意随之归窍。",
  },
  {
    name: "地火熔锈",
    art: "world-story/lizhao/chamber",
    clue: "铃上旧锈已侵入铜骨。炉壁刻着一行字。色青伤铜，色赤化锈，色白熔金。",
    marks: ["青焰", "白焰", "赤焰"],
    answer: 2,
    wrong: "铃身一颤，你及时收了火。",
    end: "锈屑落尽，铜铃在掌中连响三回。",
  },
  {
    name: "烛照雪书",
    art: "realm-cinema/wick",
    clue: "玉简见火便化，倒影却在烛下露出字迹。",
    marks: ["把简影投在墙上", "将简送入烛心", "吹熄灯烛"],
    answer: 0,
    wrong: "暗处的字迹没了。",
    end: "五点烛光从简影里浮出，一一点亮丹窍。",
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
      ? ((seed ^ (seed >>> 6)) & 4 ? alternatives : openings)[route]!
      : i === 1
        ? (seed ^ (seed >>> 5)) & 8
          ? otherSecond[route + (inwardTurn ? 0 : 3)]!
          : (inwardTurn ? inward : alchemy)[route]!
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
