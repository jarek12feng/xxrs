// Name the sign before the place. The last two fields describe the side chamber and its trace.
type Trace = {
  sign: string;
  source: string;
  room: string;
  art: string;
  find: string;
  way: "blade" | "spring" | "breath";
  months: number;
};
function trace(
  sign: string,
  source: string,
  room: string,
  art: string,
  find: string,
  way: Trace["way"],
  months: number,
): Trace {
  return { sign, source, room, art, find, way, months };
}
export const traces: Record<string, Trace> = {
  twinRiver: trace(
    "一盏灯逆水漂来",
    "半截灯芯冻在薄冰里。纪闻霜的剑气往北去了，灯焰偏偏指着水下。",
    "失灯渡",
    "ridge-ford",
    "船底有五张脸，只有两张映在水里。",
    "breath",
    9,
  ),
  heavenScale: trace(
    "剑图缺了一角",
    "一枚星石在月下翻了个面。缺口里卡着一缕黑线，和阙行舟剑穗的颜色相同。",
    "悬阶剑室",
    "half-gate",
    "剑鞘落处，石板浮起，背面竟是一道称量旧痕。",
    "blade",
    14,
  ),
  inkstone: trace(
    "水中多了一座山",
    "远山在岸上找不到。水退到第三道墨线时，倒峰下露出一方砚。",
    "砚底青崖",
    "ridge-bank",
    "藤根抱着一片残砚，四角各有一点焦痕。",
    "spring",
    8,
  ),
  starRuins: trace(
    "炉链尽头有星落",
    "断链上有两重星纹。寻着坠星的方向走，能听见地底两声铁响。",
    "断链冰窟",
    "cloud-forge",
    "一双铁环套着同一根轴，内环比外环慢一刻。",
    "blade",
    11,
  ),
  undercurrent: trace(
    "石缝里涌出咸潮",
    "古渡石尺上十二道白痕，压在旧潮线上，恰好能辨出海门何时开合。",
    "海门暗渠",
    "sea-doors",
    "水壁上密密麻麻都是刻度。每三道，便有一道水纹折返。",
    "breath",
    9,
  ),
  palace: trace(
    "霜花开在潮底",
    "逆着潮水飘来的半片霜花，花心裹着一行残字。",
    "霜根下",
    "lotus-pool",
    "寒莲不见天日，根须却分成三股，分别探进玉瓶。",
    "spring",
    10,
  ),
  shuttle: trace(
    "山河砚底裂了一线天光",
    "一缕银丝绷在两山之间。山影交合时，身前的夜色裂开一道门。",
    "梭后暗门",
    "sky-fault",
    "门缝里有旧剑的斫痕。第三剑落下，前两道刻痕同时转了半圈。",
    "blade",
    14,
  ),
  starSea: trace(
    "头顶落下一滴海水",
    "星光在水下亮起。一尾银鱼越过云头，钻进太阳的倒影。",
    "日轮背面",
    "anchor-water",
    "五枚星贝依次张开，第三枚下压着一张颠倒的星谱。",
    "breath",
    8,
  ),
  hangingStone: trace(
    "碑下婴啼",
    "苔痕裹着古字，自下而上，从一息到青冥。",
    "苔下丹室",
    "chamber",
    "旧蒲团底的青苔结成四个古篆，末笔还湿。",
    "spring",
    12,
  ),
  skyWall: trace(
    "山峰生出双影",
    "风从两峰之间切过。山根不动，两道影子却各走半步。",
    "错峰石罅",
    "ridge-bank",
    "三道剑痕切开风口，最浅的一道恰与山影重合。",
    "blade",
    14,
  ),
  thunderWell: trace(
    "一声雷倒着响",
    "雷声先息后起，银线从天顶缩回云心。",
    "云心古窟",
    "thunder-cleft",
    "一滴雷液悬在空中，三重水印正绕着它走。",
    "breath",
    18,
  ),
  headwater: trace(
    "河水向天上流",
    "出窍时一滴水逆流而去。云端的花开了，水里却看不到花影。",
    "青花源",
    "springless-valley",
    "花根从石瓶间穿过。拔起一根，三瓶的水位便同时变了。",
    "spring",
    18,
  ),
  lastStep: trace(
    "界外飘来青木香",
    "门外的脚步声比自己快了一拍。最后一声钟响，仍是从故乡传来。",
    "归人旧阶",
    "spirit-landing",
    "有人一剑削去天阶上的旧名，只留下五道深浅不同的足印。",
    "blade",
    25,
  ),
};
