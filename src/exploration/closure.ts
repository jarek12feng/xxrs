import type { Encounter, Place, State } from "../world";
import { luPostDeadline } from "../nascent-journey/people-history";

export function peakLead(approach: State["journey"]["approach"]): string {
  if (approach === "rescue")
    return "岔路石上也有三道刻痕。获救的采药人说过，最长的那一道朝着海。你顺着长痕登上岭头，海面果然亮着灯。守灯人或许知道陆迟父亲的下落，得去灯下问他。";
  if (approach === "trace")
    return "你把营地笔记压在石壁旁。雨水冲掉的末行，在石上还留着后半句：去雾海，找守灯人。";
  return "石壁上刻着一行前人留下的小字：去雾海，找守灯人。";
}

function passageRecord(encounter: Encounter | null): string {
  if (encounter?.outcome === "peace")
    return "石角亲手撤了瘴阵，还替过路的人把草根边的碎石拨开。";
  if (encounter?.outcome === "win")
    return encounter.kind === "guardian"
      ? "你是从石角的瘴阵中闯过去的。再走这段，仍记得草尖伏下时的那条缝。"
      : "乌灯客在此拦过路，伸手要夺你的旧图。你破阵以后，才把图纸重新展开。";
  return "";
}

/** The person holding the letter when the lighthouse keeper returns to his post. */
export function keeperLetterScene(s: State) {
  const trail = s.journey.approach === "rescue"
    ? "你照采药人指的方向到了塔下。"
    : s.journey.approach === "trace" ? "你把从石壁上抄下的那行字递过去。" : "";
  const aid = s.journey.encounters.sea?.aid;
  if (aid === "luchi") return {
    context: trail + "陆迟认出了父亲。等远船转过礁石，守灯人腾出手写信，将封口按进儿子掌心。",
    line: "回去给你娘。海上还有船。",
  };
  if (aid === "mentor") return {
    context: trail + "执事替你稳住阵眼。守灯人把刚写好的信交给你，转身去添灯油。",
    line: "劳你带回去，让她亲手拆。",
  };
  return {
    context: trail + "守灯人把亲笔信交给你。海上又响起船铃，他只送到门槛。",
    line: "劳你替我带回去。还有船在外头。",
  };
}

export function keeperEntrustsLetter(s: State): string {
  const { context, line } = keeperLetterScene(s);
  return context + `守灯人嘱咐：“${line}”`;
}

export function familyDelivery(s: State): string {
  const arrival = s.journey.encounters.sea?.aid === "luchi"
    ? "陆迟一路把信攥在掌里。到了家门口，他松开手，把信递给母亲：“娘，是爹亲手交给我的。”"
    : s.journey.encounters.sea?.aid === "mentor"
      ? "在塔下，执事替你守住阵眼；到了陆家门前，亲笔信的封口还好好的。你把信交给陆迟母亲，她摸到落款才展开：“这个收笔，还是老样子。”"
      : "你把守灯人的亲笔信交到陆迟母亲手里。她摸到落款才展开：“这个收笔，还是老样子。”陆迟把窗边的灯挪近了些。";
  return arrival + "读到他还须守灯，她按住信纸，叫陆迟取笔：“既然信能送来，就替我回一句，家里的门没换。”";
}

/** Rereads completed facts without spending time or issuing a second reward. */
export function explorationClosure(s: State, place: Place) {
  const j = s.journey;
  if (j.maps[place] !== 3) return;
  if (place === "valley") {
    const rescue = j.approach === "rescue";
    return {
      title: "旧营地的刻痕已辨清", speaker: rescue ? "采药人临别的话" : "营地笔记",
      body: rescue ? "采药人已经脱险。歇过气，他把药篓翻了个面，握着你的手指认最长的那道刻痕。" : j.approach === "trace" ? "夹在油布里的笔记保住了。回到崖边时，采药人已让同伴接走，他那段见闻你没有听到。" : "药篓上的刻痕与旧笔记已经记下，下一段寻访通往雾岭。",
      quote: rescue ? "三道杠里头，长的那道朝海。见着陆迟，告诉他我好好地回来了。" : j.approach === "trace" ? "雨从页边洇进来，那个‘岭’字还认得。余下半句，得去石上找。" : "药篓三刻，循痕入岭。",
      kept: j.known.includes("herb") ? "《辨草录》已收入功法，可选作采药辅修。" : "雾岭的位置已标在图上。",
      next: j.maps.peak === 3 ? "后来抄下的雾海航图，仍在雾岭那一页。" : "沿三道刻痕，可去雾岭找旧栈道。",
    };
  }
  if (place === "peak") return {
    title: "雾海航图已收入行囊", speaker: "航图背记",
    body: passageRecord(j.encounters.peak) + peakLead(j.approach),
    quote: "灯不灭，归人便有路。",
    kept: j.known.includes("lantern") ? "《照夜篇》和雾海航图已收妥。" : "航图上留着通往孤灯的航线。",
    next: j.maps.sea === 3 ? "这条航线后来送回了一封家书。" : "下一站是雾海孤灯。",
  };
  const post = s.nascentJourney.people;
  const deliveredAt = post?.postDeliveredAt;
  const postDeadline = deliveredAt === undefined ? undefined : luPostDeadline(deliveredAt);
  return {
    title: "家书已到，家门仍在", speaker: "陆迟母亲留下的话",
    body: j.encounters.sea?.aid === "luchi" ? "陆迟在灯塔亲手接过父亲的信，又亲手递给母亲。信纸上说海里还有船，父亲得留下守灯。"
      : j.encounters.sea?.aid === "mentor" ? "执事守住灯塔的阵眼，让你把守灯人的亲笔信带回陆家。母亲抚过落款，叫陆迟取了回信纸。"
      : "守灯人的亲笔信已经送到了陆家。母亲读到他仍须留守，陆迟已替她铺开回信纸。",
    quote: "既然信能送来，就替我回一句，家里的门没换。",
    kept: "送信谢礼 20 灵石已领。",
    next: post?.luReply === "answered" ? "古渡驿簿已记下你托出去的回话。陆家的寄处和署名可在代收席重看。"
      : post?.luReply === "closed" ? "古渡驿簿留着你到访的那一笔。陆家的寄处和署名可在代收席重看。"
      : postDeadline === undefined ? "陆迟与母亲的近况，可在人物档案中重看。"
      : s.month <= postDeadline ? `最晚第 ${postDeadline} 月，可去外海古渡找陆迟一起拆回函。`
      : "代收的约期已过，仍可去外海古渡请掌簿人查陆家的信。",
  };
}
