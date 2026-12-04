import type { Undertaking } from "./state";
export type DutyKind = Extract<Undertaking, "herbs" | "watch" | "copy">;
export const dutyCompletions = {
  herbs: "温蘅收起回诊药签，又翻看最后一位伤者换下的布条",
  watch: "末车过了山门，季衡这才收灯，在夜巡簿上划下归来的时辰",
  copy: "藏卷执事翻到水损的那行，把一张待查的白签夹进去，收下了校本",
} satisfies Record<DutyKind, string>;
export const dutySituations = {
  herbs: [
    {
      clue: "病人用两手拢着药碗，指尖冰凉，牙关还在打颤。碗边结了一层薄霜。",
      answer: "warm",
      success: "温药驱散外寒，病人的手指渐渐回暖。",
      mistake: "病人的牙关还在打颤，连药碗也端不住。你放下手上的药，先摸了摸他的指节。",
    },
    {
      clue: "病人额头烫手，刚饮过半碗水，又伸手去够水壶。你搭上两指，腕脉跳得很急。",
      answer: "cool",
      success: "清凉药液压住热势，脉息逐渐平稳。",
      mistake: "病人把手缩回去，腕脉仍在急跳。你把药先搁下，重新翻看碗边的签。",
    },
    {
      clue: "旧布勒在伤者臂弯，断口垂着一缕线。你揭开一角，新血已经渗到肘后。",
      answer: "bind",
      success: "你清创包扎，止住出血，并把调养药另行交代。",
      mistake: "旧布下又渗出一圈红。你把药碗挪开，俯身看清血从哪里出来。",
    },
  ],
  watch: [
    {
      clue: "风从坡口横着扫过来，几盏灯齐齐伏下。末车一贴石壁，后轮边那盏灯的火苗倒直了起来。",
      answer: "shelter",
      success: "队伍沿背风石壁通过，灯火没有熄灭。",
      mistake: "灯芯朝一边倒下，后头有人喊看不见鞋尖。你停住脚，拿袖子挡住风。",
    },
    {
      clue: "浅桥已被涨水漫过，右侧旧路的高处路标仍清晰可见。",
      answer: "detour",
      success: "你带队绕上高路，避开了桥下急流。",
      mistake: "水拍上桥板，头车的轮子打滑。你抬手叫停，灯照见高处还露着半截路牌。",
    },
    {
      clue: "前方是仅容一人的窄坡，后队有伤者，石桩上留着可系归绳的孔。",
      answer: "rope",
      success: "归绳系稳，你逐个接引，伤者也平安通过。",
      mistake: "后队刚挪一步，伤者脚下的碎石便滚下了坡。你叫众人站定，回身摸到石桩的绳孔。",
    },
  ],
  copy: [
    {
      clue: "账页写着“桂枝八钱”，原药签却清楚记着“三钱”，两页的收药人和日期一致。",
      answer: "restore",
      success: "你以同日原签校正误字，保留了校改记号。",
      mistake: "笔尖碰到纸时，你又见着原签上那个清楚的「三」字。你吸去墨滴，把两页重新对齐。",
    },
    {
      clue: "第二页整行浸成一团，夹原签的夹口也是空的。前页署着徐三，后页的病人却姓沈。",
      answer: "omit",
      success: "你标明缺文待查，没有把猜测写成药方。",
      mistake: "两页的病人署名不同。你停笔，把刚挪来的药方放回原处。",
    },
    {
      clue: "两张原签日期不同，同一药名分别记了三钱与五钱；旁注分别写着初诊和复诊。",
      answer: "annotate",
      success: "你保留两次用量并注明先后，避免将复诊处方误作抄错。",
      mistake: "两张药签叠起来，日期还是对不上。你将它们重新分开，指腹压着复诊那一栏。",
    },
  ],
} as const;
export const dutyOptions = {
  herbs: [
    ["warm", "温药散寒"],
    ["cool", "清药退热"],
    ["bind", "清创包扎"],
  ],
  watch: [
    ["shelter", "沿背风石壁护灯通过"],
    ["detour", "循高处路标绕行"],
    ["rope", "系好归绳逐个接引"],
  ],
  copy: [
    ["restore", "据同日原签校正"],
    ["omit", "留出缺文，注明待查"],
    ["annotate", "保留两条，注明诊次"],
  ],
} as const;
export const isDuty = (k: Undertaking): k is DutyKind =>
  k === "herbs" || k === "watch" || k === "copy";
