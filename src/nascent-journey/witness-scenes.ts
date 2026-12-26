import { yuArchive } from "../timeline/cultivators";
import { lessonAt } from "./field-lessons";
import { oldWays } from "./old-gate";
import { canReachGate } from "./gate-state";
import { pupilAt } from "./pupils";
import { yuCartMemory } from "../expedition/cart-history";
import type { State } from "../world";
import { jiAtWatch, rulerPhase, wenAtCase, yuKeepsRuler } from "./people-history";

export function rulerSpeech(s: State) {
  const phase = rulerPhase(s);
  const read = s.nascentJourney.people?.memories?.includes("ruler");
  if (yuKeepsRuler(s)) {
    if (phase === "lastMonth" && yuArchive({month:s.month + 1}))
      return "下个月起，这把尺就交给我徒弟了。阿姐也要收炉回山，我得趁她动身前再去一趟侧院。";
    if (phase === "lastMonth")
      return "说好掌两年尺，这就到头了。下回你来，认准尺袋上那只药篓。给我姐的信，谁当班都能捎。";
    if (read && yuCartMemory(s) && s.foundationJourney.sister === "reunited")
      return "你也看出来了？篓子是我刻的，旁边那一笔是我姐添的。她说，侧院里那张凳子还给你留着。";
    if (s.foundationJourney.sister === "reunited")
      return read ? "我姐真给我来信了。你瞧，她还笑我那只药篓画得歪。"
        : "我姐真给我来信了。第一封我就在车边拆的，车把式喊了两遍，我都没听见。";
    return s.foundationJourney.sister === "promised"
      ? "你若见着我姐，跟她说一声，往青嶂来的药车都能带信。"
      : "你还记得当年那张缺角的图么？如今药车过水，倒轮到我来量了。";
  }
  if (s.nascentJourney.people?.tide) return s.nascentJourney.people.luReply === "answered"
    ? "您既给陆家捎了信，我也捎一张拓样回去。那半招，能教给下一班船工么？"
    : "陆家那页，您只留了来访一笔。这张拓样，我也替您空着落款吧。";
  if (phase === "handedOver" && yuArchive(s)) return "郁青交了尺，郁晚舟也把炉钥留下了。您要看旧药签，我这就去取。";
  if (phase==="undated" && s.foundationJourney.sister==="reunited")return read?"您翻过的那张签，我给您收在旧图里了。":"这只歪篓子是郁青刻的。尺袋里还有张郁晚舟的药签，您瞧，折痕正对得上。";
  if (phase === "decades" && read && yuCartMemory(s))
    return "师父不许我把篓子描正，也不许磨掉旁边那一笔。您等会儿，我拿张纸来，能给我讲讲那一趟车吗？";
  if (phase === "decades")
    return read ? "您也认得这只歪篓子？我头一天学刻尺，师父就不许我把它描正。"
      : "旧尺早磨平了。每回换新尺，师父都叫我照着旧图，连这只歪篓子一块儿刻。";
  if (phase === "handedOver") return "郁青那两年尺班满了。他留的旧图在袋里，捎往侧院的信也放这儿。";
  if (s.foundationJourney.sister === "promised" && read)
    return "托给郁晚舟的那句话还在。来签我也翻过了，没找着她的名字。";
  return "前辈，劳您往里让让！这根长尺刚从水里提起来，别把您衣裳弄湿了。";
}

export function watchSpeech(s: State) {
  const read = s.nascentJourney.people?.memories?.includes("watch");
  if (jiAtWatch(s)) return read
    ? "手松些。今夜你跟我站后头，让他们自己把灯送过去。"
    : "还认得这个站法么？当年你送药篓过去，手里还留着一圈绳。今夜轮到他们走了。";
  const pupil = pupilAt(s);
  if (pupil?.form === "blade" && pupil.years > 0)
    return pupil.years >= 80 ? "您也认得阿砚那柄木剑？您看灯钩底下，剑脊上那道槽，托过好几代弟子了。"
      : "阿砚把木剑翻过来使了。走，咱们去灯钩下头试试。";
  const j = s.nascentJourney;
  if (read && canReachGate(j) && !j.gate.opened) {
    if (j.oldSites?.ward) return "旧闸回信了。岸工照着咱们的脚印系好了副索。您摸摸，绳上还是湿的。";
    const lamp = j.oldSites?.readings.lamp;
    return lamp?.inspect && lamp.measure
      ? "前辈，小师弟我背得动。可一让灯，就空不出手护他。趁开闸前，陪我走一趟？"
      : "到偏开的木桩旁来吧。您看看剑痕，再从我肩头量一量灯。师弟，过来搭把手。";
  }
  if (j.oldSites?.readings.lamp?.proved && lessonAt(s)?.site === "lamp")
    return "前辈，歪桩前还有人等您传剑。您留半道，让他自己走完，成么？";
  if (s.nascentJourney.oldSites?.readings.lamp?.proved)
    return "前辈接灯那半步，能再走一遍么？这回我站到小师弟那边看。";
  if (read) return "季教习的旧图我照着走了。您从后头瞧瞧，这回灯还晃眼么？";
  return s.qiJourney.narrative.initiation.practice === "passed"
    ? "前辈，您方才让出的那半步，跟季教习画在灯底下的一样。"
    : "前辈稍等，我得先送他们过去。灯举得太高，回来的人反倒看不清脚下。";
}

export function caseSpeech(s: State) {
  const read = s.nascentJourney.people?.memories?.includes("case");
  if (wenAtCase(s)) return read
    ? "别急着替他添柴。你坐我这把椅子试试，正好看得见炉膛。"
    : "过来坐。我今日只在旁边听。那孩子讲到收火，比我当年讲得明白。";
  const pupil = pupilAt(s);
  if (pupil?.form === "spring" && pupil.years > 0 && s.nascentJourney.location === "orchard")
    return "梨青那把剪子，听霜比剪枝好使。您往梨树下瞧，枝头系着白线的，都留过冬了。";
  if (read) return s.nascentJourney.location === "estate"
    ? "您再闻闻这盏。照温执事的方子，把寒叶晚下半刻，苦味就淡了。"
    : "风大，劳您替我压个纸角。温执事那句「夜里睡得好么」，我每回出诊都问。";
  return s.qiJourney.narrative.initiation.kit === "independent"
    ? "咦，这枚印怎么跟您那张药队契纸上的一样？您请坐，我去翻温执事的底方。"
    : "前辈当心，案边的药罐还烫着呢。您要看旧方，请往这边来。";
}

// Memories record what was examined, not who was there or when a reply arrived.
export function witnessPages(s: State): string[] {
  const p = s.nascentJourney.people;
  const pages: string[] = [];
  if (p?.memories?.includes("post")) {
    pages.push(p.luReply === "answered" ? "古渡驿簿里，陆家的寄处旁多了一行你的字。那一页，写的是你自己走过的归路。"
      : p.luReply === "closed" ? "那天你合上了陆家的信。古渡驿簿里，来访栏多了一笔，代寄栏还是空的。"
      : "你在古渡翻过陆家的驿簿。翻到末页，笔尖在纸上方停了许久。");
  }
  if (p?.memories?.includes("ruler")) {
    const sister = s.foundationJourney.sister;
    pages.push(sister === "reunited" ? "青嶂的旧尺旁，郁晚舟的来签和郁青的药篓印挨在了一起。"
      : sister === "promised" ? "青嶂的尺袋里，托给郁晚舟的那句话还折得方方正正。"
      : "青嶂换过几班药车，尺尾的旧签还在。");
  }
  if (p?.memories?.includes("watch")) pages.push("剑院换灯簿上，一行行名字接下去。季衡画的那一步，仍给身后的人留着。");
  if (p?.memories?.includes("case")) pages.push("温蘅的底方只占了半页。余下的地方，留给后来人记病家睡得好不好。");
  const { witness, witnessVia, ridgeSkiff: rescue } = s.nascentJourney.gate;
  if (witness && witnessVia) pages.push(oldWays[witness].memory);
  if (rescue === "dial") pages.push("闸下捞起的半截旧梁钉在掌尺棚里。后来教人拆盘的老师傅，每回都让徒弟先把一只手留给船外的人。");
  if (rescue === "hull") pages.push("掌尺棚多了一张浅汊图。画图人落款处刻着一只空盘座，旁边添了郁青的歪药篓。");
  return pages;
}
