import {pilotHelp} from "../ties/record";
import type { State } from "../world";
import { artifactReady } from "../equipment";
import { arrayPassage, type PassageLine } from "./array-passage";
export type CrossingFocus = "none" | "main" | "shore" | "wide";
export type CrossingMove =
  "main" | "shore" | "wide" | "seal" | "release" | "advance";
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
    currentLabel: done ? "舟队已登岸" : fixed ? "印下浪平" : main ? "浪头已低" : c.position === "eddy" ? "舟队已过" : "横截航道",
    currentReading: done ? "船都系在彼岸。隔着主潮，能看见新立的测杆。" :
      fixed ? "镇潮印悬在浪头上，印下的水纹贴着船舷过去。" :
      main ? "浪头低了下去，两道白沫之间露出一条水路。" :
      c.position === "eddy" ? "主潮的浪又高了起来。舟队已经过了这道浪，正泊在回水湾。" :
      "横浪截住了船头。前舟收了桨，在这边岸下等着。",
    boat:
      c.position === "near"
        ? "舟队在此岸候行"
        : c.position === "eddy"
          ? "舟队停靠中段回水湾"
          : "舟队已登岸设标",
    hint: done
      ? "循着岸上的测杆望去，方才走过的水路已经画进了航图。"
      : passage?.ready
        ? passage.held
      : c.position === "eddy"
        ? shore
          ? "舟队停在中段回水湾，侧岸回流已被护持分开，可以引舟登岸；也可收势等候。"
          : "舟队泊在回水湾。侧岸的回流正把船往外推，先护住侧岸再靠岸。也可收势等候。"
        : fixed && c.focus === "shore"
          ? "镇潮印守着主潮，彼岸也已护稳。舟队还系在此岸，可以连续引航两段。"
          : main
            ? "主潮已经压低，舟队可以出发。先引舟越过浪墙，去回水湾落脚。"
            : "护送测绘队平安渡过潮隙。主潮横截航道，侧岸回流冲击落脚处。",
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
    error = "先勘察潮隙；已完成的护渡不必重做";
  const route = line !== undefined && move === "advance" && v.passage?.ready &&
    v.passage.lines.find(choice => choice.id === line);
  if (line !== undefined && !route)
    return { error: error || "眼下的舟位与护持看不清这道水路。", months, next, note, done: false };
  switch (move) {
    case "main":
    case "shore":
    case "wide":
      if (next.focus === move)
        error ||= "护持已经落在此处，可观察或安排舟队行进";
      next.focus = move;
      if (v.passage?.focus === move) {
        note = v.passage.held;
        break;
      }
      note =
        move === "main"
          ? "你将元婴护持集中在主潮，横截航道的浪墙被压低；侧岸回流仍须另行照看。"
          : move === "shore"
            ? "护持沿彼岸铺下，回流从落脚处两侧分开，舟队有了可靠的登岸位置。"
            : help?help+"。你铺开护持，舟队每段只需一月。":"你将护持铺开，同时照住主潮与侧岸。覆盖更广，舟队需分批缓行，每段耗两月。";
      break;
    case "seal":
      if (!v.sealReady)
        error ||= "须先温养并装配镇潮印；没有此宝也可分段护持或铺开缓渡";
      if (next.seal && v.sealReady) error ||= "镇潮印已镇住主潮，无须重复布置";
      next.seal = true;
      note =
        "镇潮印悬于潮头，独自压住横浪。你可以把元婴护持转往侧岸，让主潮与登岸处同时安稳。";
      break;
    case "release":
      if (next.focus === "none" && !next.seal)
        error ||= "已经收势，舟队正在安全处等候";
      next.focus = "none";
      next.seal = false;
      note =
        next.position === "eddy"
          ? "你示意舟队系泊回水湾，收回护持与法宝。队伍、器材与已过主潮的程途仍在，可重整后继续。"
          : "舟队仍系在此岸，你收回护持与法宝。准备好后可重新安排。";
      break;
    case "advance":
      if (route) {
        months = 1;
        next.position = route.position;
        note = route.note;
      } else if (next.position === "near" && v.fixed && next.focus === "shore") {
        months = 2;
        next.position = "shore";
        note =
          "镇潮印守住主潮，你沿侧岸连续延展护持。舟队不必停湾等你换势，满载测杆的船只接连穿过两段水道，抵岸设标。";
      } else {
        if (next.position === "near" && !v.main)
          error ||= "主潮仍拦住航道；先护主潮、铺开护持，或用镇潮印固定潮头";
        if (next.position === "eddy" && !v.shore)
          error ||= "舟队已过主潮；先将护持转到侧岸，或铺开护持，才能靠岸";
        months = next.focus === "wide" && !help ? 2 : 1;
        next.position = next.position === "near" ? "eddy" : "shore";
        note =
          next.position === "eddy"
            ? "你护住主潮，舟队载着测杆与航图越过浪墙，在中段回水湾系泊。" +
              (v.shore ? "侧岸也已稳住，船头的测绘员抬桨指向彼岸。" : "眼前船只已过险流，下一步须照看侧岸落脚处。")
            : "侧岸回流被你分向两边，舟队沿安稳水面靠岸。队员卸下测杆、立起路标，在新到的岸地铺开航图。";
      }
      if(help&&next.focus==="wide")note=help+"。"+note;
      if (next.position === "shore") {
        next.focus = "none";
        next.seal = false;
        note +=
          "最后一条船系稳了，掌尺的朝后招手：“把那张图拿来！我报水深，你沿着路标往回画。”";
      }
      break;
    default:
      error ||= "未知护渡操作";
  }
  return { error, months, next, note, done: next.position === "shore" };
}
