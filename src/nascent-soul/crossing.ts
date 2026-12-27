import {pilotHelp} from "../ties/record";
import type { State } from "../world";
import { artifactReady } from "../equipment";
import { arrayPassage, type PassageLine } from "./array-passage";
export type CrossingFocus = "none" | "main" | "shore" | "wide";
export type CrossingMove =
  "main" | "shore" | "wide" | "seal" | "release" | "advance" | "thread" | "cleave";
export function isCrossingAction(kind: string) {
  return kind === "crossing" || kind === "shelter" || kind === "cross";
}
export interface Crossing {
  focus: CrossingFocus;
  seal: boolean;
  position: "near" | "eddy" | "shore";
}
export const freshCrossing = (): Crossing => ({
  focus: "none",
  seal: false,
  position: "near",
});
export function upgradeCrossing(
  ability: State["nascentSoul"]["ability"],
): Crossing {
  return ability === "done"
    ? { ...freshCrossing(), position: "shore" }
    : ability === "sheltered"
      ? { ...freshCrossing(), focus: "wide" }
      : freshCrossing();
}
export function validCrossing(
  x: unknown,
  ability: State["nascentSoul"]["ability"],
) {
  const c = x as Crossing | undefined;
  if (
    !c ||
    !["none", "main", "shore", "wide"].includes(c.focus) ||
    typeof c.seal !== "boolean" ||
    !["near", "eddy", "shore"].includes(c.position)
  )
    return false;
  if (ability === "done")
    return c.position === "shore" && c.focus === "none" && !c.seal;
  if (c.position === "shore") return false;
  if (ability === "none" || ability === "surveyed")
    return c.position === "near" && c.focus === "none" && !c.seal;
  return true;
}
export function splitRescue(s: State) {
  const n=s.nascentSoul,c=n.crossing;
  if (s.social.gender!=="male" || s.realm!==3 || n.ability!=="sheltered" || c.focus!=="wide" || c.position!=="near") return;
  const main=s.journey.main;
  return {
    answer:main==="blade"?"thread":"cleave",
    sight:main==="blade"
      ? "岸上少年一脚踩空。鸦面铁判胸印已灭，背后那根银丝却还在牵着它的右臂。"
      : "岸上少年一脚踩空。鸦面铁判的银丝早断了，胸口的残印却还在催动铁掌。",
    technique:main==="blade"?"剑分两道，一道斩丝，一道托住少年的衣领。"
      :main==="spring"?"一缕青气封住残印，另一缕护住少年心脉。"
      :"你一念缚住残印，一念将少年摄回岸上。",
  };
}

export function crossingView(s: State) {
  const c = s.nascentSoul.crossing;
  const sealReady =
    s.treasures.artifacts.includes("tideSeal") && artifactReady(s, "tideSeal");
  const fixed = c.seal && sealReady;
  const main = c.focus === "main" || c.focus === "wide" || fixed;
  const shore = c.focus === "shore" || c.focus === "wide";
  const done = s.nascentSoul.ability === "done";
  const passage = arrayPassage(s);
  return {
    ...c,
    passage,
    sealReady,
    fixed,
    main: !done && main,
    shore: !done && shore,
    currentLabel: done ? "两岸已定" : fixed ? "印下浪平" : main ? "浪头已低" : c.position === "eddy" ? "界锚已过" : "阵纹隐没",
    currentReading: splitRescue(s)?.sight ?? (done ? "界锚贯通两岸。收回神识后，彼岸仍在原处。" :
      fixed ? "镇潮印独镇潮眼，印下显出半道断裂的阵纹。" :
      main ? "浪墙低垂，一道阵纹直指回水湾。" :
      c.position === "eddy" ? "主潮再起，界锚已钉入回水湾的阵眼。" :
      "神识方入浪墙便从背后折返。主潮扭曲了两岸的方位。"),
    boat:
      c.position === "near"
        ? "界锚在此岸"
        : c.position === "eddy"
          ? "界锚暂定回水湾"
          : "界锚已贯通两岸",
    hint: done
      ? "测杆上的两道刻痕合在了一处。你留的界锚已能指引后来人穿过潮隙。"
      : passage?.ready
        ? passage.held
      : c.position === "eddy"
        ? shore
          ? "侧岸回流已分开。将界锚打入彼岸阵眼，接通两岸。"
          : "回水湾已定。侧岸倒影仍在移位，先以神念分开回流。"
        : fixed && c.focus === "shore"
          ? "镇潮印已钉住主潮，你可沿侧岸一举贯通两段阵纹。"
          : main
            ? "主潮已稳。将界锚送入回水湾，再转向侧岸。"
            : "彼岸每息换一次方位。以元婴神识穿透主潮，再分开侧岸回流，把界锚钉入真岸。",
  };
}
/** All movement is committed by the command, never by an animation or clock. */
export function crossingQuote(s: State, move: CrossingMove, line?: PassageLine) {
  const help=pilotHelp(s);
  const v = crossingView(s),
    next = { ...s.nascentSoul.crossing };
  let error = "",
    months = 0,
    note = "";
  if (!["surveyed", "sheltered"].includes(s.nascentSoul.ability))
    error = "先勘察潮隙。界锚落定后无须重做。";
  const route = line !== undefined && move === "advance" && v.passage?.ready &&
    v.passage.lines.find(choice => choice.id === line);
  if (line !== undefined && !route)
    return { error: error || "此处的阵纹尚未显现。", months, next, note, done: false };
  switch (move) {
    case "main":
    case "shore":
    case "wide":
      if (next.focus === move)
        error ||= "神识已落在此处，可探看阵纹或推进界锚";
      next.focus = move;
      if (v.passage?.focus === move) {
        note = v.passage.held;
        break;
      }
      note =
        move === "main"
          ? "元婴离体三尺，掌心下压。主潮的浪墙伏入水底，侧岸仍有一道逆涌。"
          : move === "shore"
            ? "神识在侧岸分成两股。重叠的岸影分开，露出真正的阵眼。"
            : help?help+"。你循旧尺分念，同镇两处，每段只需一月。":"两道神念同时镇住主潮与侧岸，界锚每段需两月才能落稳。";
      break;
    case "seal":
      if (!v.sealReady)
        error ||= "须先温养并装配镇潮印；没有此宝也可分段定界或分念同镇";
      if (next.seal && v.sealReady) error ||= "镇潮印已镇住主潮，无须重复布置";
      next.seal = true;
      note =
        "镇潮印悬于潮眼，独自压住横浪。神识可转向侧岸，一举贯通两段阵纹。";
      break;
    case "release":
      if (next.focus === "none" && !next.seal)
        error ||= "已经收势，界锚仍在原处";
      next.focus = "none";
      next.seal = false;
      note =
        next.position === "eddy"
          ? "你收回神识与法宝。界锚留在回水湾，阵纹仍亮着。"
          : "你收回神识与法宝。界锚仍在此岸。";
      break;
    case "thread":
    case "cleave": {
      const rescue=splitRescue(s);
      if(!rescue) {error ||= "须在此岸分念同镇，才能看清鸦面铁判的动作";break;}
      months=1;
      if(move===rescue.answer) {
        next.position="shore";
        next.focus="none";
        next.seal=false;
        note=rescue.technique+"鸦面铁判的铁掌砸进浪底，阵眼现形。你借这一击把界锚送入真岸。少年低头看了看自己，连靴尖都没湿。";
      } else {
        next.position="eddy";
        note="你先救下少年。鸦面铁判那只手竟又抬了起来，你回身震碎铁掌，界锚却只送到了回水湾。";
      }
      break;
    }
    case "advance":
      if (route) {
        months = 1;
        next.position = route.position;
        note = route.note;
      } else if (next.position === "near" && v.fixed && next.focus === "shore") {
        months = 2;
        next.position = "shore";
        note =
          "镇潮印定住主潮，你从侧岸牵动阵纹。界锚一闪，穿过回水湾，直入彼岸阵眼。";
      } else {
        if (next.position === "near" && !v.main)
          error ||= "主潮仍遮住阵纹。先镇主潮、分念同镇，或以镇潮印定住潮头";
        if (next.position === "eddy" && !v.shore)
          error ||= "界锚已过主潮。先将神识转到侧岸，或分念同镇，才能锁定真岸";
        months = next.focus === "wide" && !help ? 2 : 1;
        next.position = next.position === "near" ? "eddy" : "shore";
        note =
          next.position === "eddy"
            ? "你屈指弹出界锚，锚身穿透浪墙，钉进回水湾。" +
              (v.shore ? "侧岸阵眼也已显现。" : "侧岸倒影未散，须再分开回流。")
            : "你循着神识一引，界锚自回水湾拔起，越过重重岸影，钉入真岸。";
      }
      if (splitRescue(s)) note = "掌尺使抛索将少年拽回舟里。" + note;
      if(help&&next.focus==="wide")note=help+"。"+note;
      if (next.position === "shore") {
        next.focus = "none";
        next.seal = false;
        note +=
          "两岸贯通。你收回元婴，真岸仍在原处。远处的测杆忽然映出一线天光。";
      }
      break;
    default:
      error ||= "未知定界操作";
  }
  return { error, months, next, note, done: next.position === "shore" };
}
