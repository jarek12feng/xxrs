import type { State } from "../../world";
import { reunionAvailable } from "../../golden-reunion";
import { friendOnJourney } from "../../friend-journey/presence";
import { activityInterruption } from "../../scene-activity";
import { finishedMirror, reliefReady, type LampRecord, type Hearing, type Verdict, type MirrorUse } from "./record";

export type LampAction =
  | "west"
  | "east"
  | "hear"
  | "seal"
  | "rope"
  | "slack"
  | "haul"
  | "learn"
  | "develop"
  | Hearing
  | Verdict
  | MirrorUse;

// Left and right are stable across a reload. The ripples are decoration, not a real-time test.
export function mooring(s: State) {
  return Math.floor(s.month / 3) % 2 ? "west" : "east";
}

export function lampPartner(s: State) {
  return reunionAvailable(s) && !friendOnJourney(s) && !["none", "invited"].includes(s.goldenStory.reunion.stage)
    ? "su"
    : "wen";
}

export function lampError(s: State, action: LampAction) {
  const blocked = activityInterruption(s);
  if (blocked) return blocked;
  if (s.ascension || s.nascentSoul.attempt || s.itemGrowth.trial || s.spirit.trial) return "先完成眼前行功";
  const o = s.outerSea,
    r = o.lamp;
  if (
    s.realm !== 2 ||
    o.cleared !== 2 ||
    !o.met ||
    o.location !== "ferry" ||
    s.conclave.location !== "away" ||
    s.lizhao.location !== "away"
  )
    return "须在外海古渡，且已走通内府";
  switch (action) {
    case "east":
    case "west":
      if (r) return "回单已经捞起";
      return mooring(s) === action ? "" : "那点红随浪散了，水里只有灯影。";
    case "hear":
      return r && !r.heard ? "" : "驿吏还没露面，或已说过此事";
    case "seal":
    case "rope":
      return r?.heard && !r[action] ? "" : "此刻无从查验";
    case "slack":
    case "haul":
      return r?.seal && r.rope && !r.rescue ? "" : "闸下没有人求援";
    case "learn":
      return r?.verdict && !r.learned ? "" : "等旧案有了着落，再来试这一手";
    case "develop":
      return r?.rescue && !r.evidence ? "" : "镜上还缺能合缝的旧印和麻线";
    case "question":
    case "charge":
      return r?.evidence && !r.hearing ? "" : "先查清底联，再问当年的掌印人";
    case "public":
    case "family":
      return r?.hearing && !r.verdict ? "" : "先听完那夜的口供";
    case "fleet":
    case "glass":
      return r?.verdict && !r.mirror ? "" : "先安置底联，蚌镜只有一面";
    default:
      return "不识此物";
  }
}

export const discoveries: Record<LampAction, string> = {
  west: "你从西桩下捞起一只蜡封竹筒。筒里一张收药回单，洄灯驿的印泥还黏着手。",
  east: "你从东桩下捞起一只蜡封竹筒。筒里一张收药回单，洄灯驿的印泥还黏着手。",
  hear: "闻苇压下灯芯。石阶在海水里一层层亮起，尽头挂着一盏小灯。",
  seal: "朱印缺了右角，恰合回单。印匣下粘着半张底联，墨迹洗净了，纸上还留着细密的压痕。",
  rope: "七道活结，第七道里裹着一缕红线。绳尾紧紧系在驿内的闸柄上。线结的花样和闻苇袖口一样。",
  slack: "你顺着第三响送出半尺绳。闸板一松，水底那只手翻腕一推，借回潮翻出了闸口。",
  haul: "你一收绳，闸板猛往下沉。水底那只手松了主索，割断袖子，攀住侧链翻出水面。石缝间还夹着一截湿袖。",
  learn: "潮头撞腕，你松开半寸，反掌把浪送了回去。木桩背面裂开一道细纹。悟得回澜劲。",
  develop: "红线绷在蚌镜的两枚铜钉间。斜光沿纸面掠过，凹下去的字显了出来。",
  question: "顾沧遥从腰间解下一把旧钥匙。齿缝里，缠着褪成白色的红线。",
  charge: "顾沧遥按住底联。闻苇把他的手指一根根拨开，让船工看清那枚印。",
  public: "叶问苓将底联拓成七份。顾沧遥把渡印搁上长案，推到她面前。",
  family: "闻苇将底联封入娘亲的旧药匣。顾沧遥在六封手书上逐一按了指印，提着名册跟她走到船边。",
  fleet: "顾沧遥拆下引灯的铜圈，把蚌镜嵌了进去。桩脚还缺一截托木，他向船匠借了把刨子。",
  glass: "叶问苓用软绢裹起蚌镜。「磨薄一分才看得清暗流。下个月试试。」",
};

export function runLamp(input: State, action: LampAction, id: string): State {
  if (!id || input.seen.includes(id) || lampError(input, action)) return input;
  const s = structuredClone(input);
  const r: LampRecord = (s.outerSea.lamp ??= { foundAt: s.month });
  switch (action) {
    case "east":
    case "west":
      break;
    case "hear":
      r.heard = true;
      break;
    case "seal":
    case "rope":
      r[action] = true;
      break;
    case "slack":
    case "haul":
      r.rescue = action;
      r.rescuedAt = s.month;
      r.partner = lampPartner(input);
      break;
    case "learn":
      r.learned = true;
      break;
    case "develop":
      r.evidence = true;
      break;
    case "question":
    case "charge":
      r.hearing = action;
      break;
    case "public":
    case "family":
      r.verdict = action;
      r.filedAt = s.month;
      break;
    case "fleet":
    case "glass":
      r.mirror = action;
      r.mountedAt = s.month;
      break;
  }
  const text =
    action === "slack" || action === "haul"
      ? (r.partner === "su" ? "苏婉宁" : "闻苇") + "的衣袖绞进闸缝。" + discoveries[action]
      : discoveries[action];
  s.outerSea.last = text;
  s.log.unshift({ month: s.month, kind: "story", text });
  s.log = s.log.slice(0, 180);
  s.seen = [...s.seen, id].slice(-512);
  return s;
}

export function lampLabel(s: State) {
  const r = s.outerSea.lamp;
  if (!r) return reliefReady(s) ? "双灯下的红影" : "忽明忽灭的船灯";
  if (!r.heard) return "岸边的陌生女子";
  if (!r.evidence) return lampPartner(s) === "su" && !r.rescue ? "洄灯驿 · 苏婉宁" : "洄灯驿 · 石阶";
  if (!r.hearing) return "闻苇与底联";
  if (!r.verdict) return "渡印与旧账";
  if (!r.learned && r.mirror) return "潮桩 · 试劲";
  if (!r.mirror) return "拆下的蚌镜";
  return finishedMirror(s) === "fleet" ? "药船夜灯" : "洄灯驿旧案";
}
