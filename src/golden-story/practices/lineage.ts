import type { State } from "../../world";
import type { PracticeState as Cups } from "./pill";
import type { PracticeState as Tray } from "./method";
import type { PracticeState as Bank } from "./ground";

// A cast rearranges the actual practice pieces. The player still tests the
// tide or opens the jade ring. The ordinary apparatus always stays usable.
export function lineageCast(s: State, field: Tray | Bank | Cups) {
  const practice = s.goldenStory.practice;
  const form = s.journey?.main;
  if (!form || practice?.step !== 1 || practice.topic !== field.topic) return;
  const sword = s.journey.equipped === "sword";
  const bottle = s.journey.equipped === "vial";
  const move = `${field.topic}-cast-${form}` as const;
  if (field.topic === "method") {
    const m = field;
    if (m.released) return;
    if (form === "blade") return {
      move, form, label: "听松灵剑 · 截流入盏",
      error: !sword ? "须御听松灵剑" : m.backwash ? "先疏回涌" : !m.right ? "右槽尚无剑影" : m.buffer === "charged" ? "盏已满" : "",
      next: {...m, left:false, buffer:"charged" as const}, herbs:0,
      note:"剑影在右槽一闪。你从新流下削过，截下的旧流正落进空盏。玉环还暗着。",
    };
    if (form === "spring") return {
      move, form, label: bottle ? "长春 · 以瓶中余露催根" : "长春 · 借一株灵草搭桥",
      error:m.backwash ? "先疏回涌" : !m.left ? "旧槽干涸，根须无处着力" : m.right ? "根须已经抵达右槽" : !bottle && !s.herbs ? "缺灵草" : "",
      next:{...m, calm:true, right:true}, herbs:bottle ? 0 : 1,
      note:"旧槽里钻出一线新绿。细根越过空盏，探入右槽，叶尖的水珠落在玉环上。",
    };
    return {
      move, form, label:"归元 · 纳回涌为一息",
      error:m.calm && m.left && m.right ? "两息已合" : !m.backwash && !m.right ? "先听右槽里的回声" : "",
      next:{...m, left:true, right:true, backwash:false, calm:true}, herbs:0,
      note:m.backwash ? "你顺着逆流收息，侧槽里的水倒卷入环。旧流和新流贴着盏沿相接。" : "你在新流将尽时吐息。旧流应声而起，两股水一前一后抵住环口。",
    };
  }
  if (field.topic === "pill") {
    if (field.collected) return;
    if (form === "blade") return {
      move, form, label:"听松灵剑 · 横锋分雾",
      error:!sword ? "须御听松灵剑" : field.muddled ? "先去混流" : field.breath!=="joined" ? "双息已分" : field.haze!=="floating" ? "先温盏，让灰雾浮出剑锋" : "",
      next:{...field, breath:"sidecup" as const, haze:"clear" as const}, herbs:0,
      note:"剑锋横过盏沿，灰雾撞进侧孔。你翻腕一挑，青息沿剑脊滑入旁盏。",
    };
    if (form === "spring") return {
      move, form, label:bottle ? "长春 · 灵瓶生根吸浊" : "长春 · 借灵草吸浊",
      error:field.breath==="joined" ? "先分开双息，以免伤了青息" : field.haze==="clear" ? "浊丝已尽" : !bottle && !s.herbs ? "缺灵草" : "",
      next:{...field, haze:"clear" as const, muddled:false}, herbs:bottle ? 0 : 1,
      note:"白根贴着盏底舒开。你提起根须，灰丝一缕缕挂在上头，盏中金息未动。",
    };
    return {
      move, form, label:"归元 · 倒卷双息",
      error:field.haze!=="floating" ? "先温盏，看灰雾升到孔边" : field.breath!=="joined" ? "双息已分" : "",
      next:{...field, breath:"dual" as const, muddled:false}, herbs:0,
      note:field.muddled ? "你沿侧孔倒吸一口气，混进药里的灰丝重新浮起。青、金双息各自回旋。" : "你在雾起时收息，两道药息贴着盏壁逆向回旋。灰雾还悬在侧孔边。",
    };
  }
  const b = field;
  if (b.outcome !== "pending") return;
  if (form === "blade") return {
    move, form, label:"听松灵剑 · 劈木开渠",
    error:!sword ? "须御听松灵剑" : !b.debris ? "通道已通" : !["outer","divided"].includes(b.guard) ? "先护住剑锋所过的通道" : "",
    next:{...b, debris:false, outlet:true}, herbs:0,
    note:"一剑剖开浮木，碎枝顺着回流口冲入外渠。剑光照出直通高台的石径。",
  };
  if (form === "spring") return {
    move, form, label:bottle ? "长春 · 灵瓶催藤护药" : "长春 · 耗一株灵草结藤",
    error:b.rack!=="edge" ? "灵药阵眼已离岸" : !["inner","divided"].includes(b.guard) ? "藤根要攀住内圈阵石" : !bottle && !s.herbs ? "缺灵草" : "",
    next:{...b, rack:"inner" as const, soaked:false}, herbs:bottle ? 0 : 1,
    note:"藤梢卷起低处的灵药阵眼，湿叶上的水沿根须渗入石缝。灵药阵眼已稳在阵中。",
  };
  return {
    move, form, label:s.outerSea.attuned ? "归元 · 借镇潮印送架" : "归元 · 引回潮退木",
    error:!b.outlet ? "回潮无路可退" : b.rack!=="edge" || !b.debris ? "阵下已无浮木可借" : "",
    next:{...b, debris:false, rack:s.outerSea.attuned ? "high" as const : "inner" as const}, herbs:0,
    note:s.outerSea.attuned ? "镇潮印一沉一浮，回水托起浮木，灵药阵眼沿浪脊滑上高台。" : "你倒引回潮，浮木退入外渠，灵药阵眼却滑到了内圈石边。潮头又要到了。",
  };
}
