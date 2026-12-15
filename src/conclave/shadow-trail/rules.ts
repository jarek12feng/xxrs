import type { State } from "../../world";
import { activityInterruption } from "../../scene-activity";
import { atMedicineBoat, type SnowCase, type Answer, type Imprint } from "./record";

export type SnowAction = "open" | "prints" | "cloth" | "gate" | "room" | Imprint | Answer;
export function snowError(s: State, action: SnowAction) {
  const blocked = activityInterruption(s);
  if (blocked) return blocked;
  const c = s.conclave,
    r = c.snowCase;
  if (
    s.realm !== 2 ||
    s.ascension ||
    s.nascentSoul.attempt ||
    s.nascentSoul.trial ||
    !c.introduced ||
    c.stage < 1 ||
    s.spirit.trial ||
    s.itemGrowth.trial
  )
    return "须先在会谷与来客相识";
  if (action === "sign" || action === "silent")
    return c.location === "away" && atMedicineBoat(s) && !r?.answer ? "" : "药船还没有新的回音";
  if (c.location !== "court" || s.lizhao.location !== "away" || s.outerSea.location !== "ferry")
    return "须在诸宗会谷";
  switch (action) {
    case "open":
      return r ? "已经启过留影玉" : "";
    case "prints":
    case "cloth":
      return r && !r[action] ? "" : "雪影里没有新痕迹";
    case "gate":
    case "room":
      if (!r?.prints || !r.cloth || r.witnessed) return "要拿脚印和药架上的布条对一对";
      return action === "gate" ? "月门外的印子又浅又齐。那人出去时独自一人，步子很轻。再看他负重时往哪儿去。" : "";
    case "trail":
    case "pulse":
      return r?.witnessed && !r.art ? "" : "留影只够再照一回";
    default:
      return "不识此物";
  }
}
const results: Record<Exclude<SnowAction, "gate">, string> = {
  open: "阮芷打开贺崇的旧药箱。留影玉里落起了雪。",
  prints: "月门边两行脚印，一深一浅。深的那行，鞋尖朝着药房。",
  cloth: "药架上挂着半条缠腕布。阮芷把右手放在旁边，两半红梅恰好合上。",
  room: "方砚背着昏迷的阮芷走进药房。贺崇亲手把续脉丹递给他。",
  trail: "你循浅印追到月门外，看清了方砚的去路。悟得踏雪寻踪。",
  pulse: "你把最后一缕灵光留在药房，循着贺崇的指势复得续脉残篇。",
  sign: "你在信末写下自己的名字，作证那枚丹药用在了谁身上。",
  silent: "你把笔还给阮芷。她铺开赔罪书，在末尾只写下自己的姓名。",
};
export function runSnowCase(input: State, action: SnowAction, id: string): State {
  if (!id || input.seen.includes(id) || snowError(input, action) || action === "gate") return input;
  const s = structuredClone(input);
  const r: SnowCase = (s.conclave.snowCase ??= { opened: s.month });
  switch (action) {
    case "prints":
    case "cloth":
      r[action] = true;
      break;
    case "room":
      r.witnessed = true;
      break;
    case "trail":
    case "pulse":
      r.art = action;
      r.learned = s.month;
      break;
    case "sign":
    case "silent":
      r.answer = action;
      r.answered = s.month;
      break;
  }
  const text = results[action];
  if (action === "silent" || action === "sign") s.lizhao.last = text;
  else s.conclave.last = text;
  s.log.unshift({ month: s.month, kind: "story", text });
  s.log = s.log.slice(0, 180);
  s.seen = [...s.seen, id].slice(-512);
  return s;
}
