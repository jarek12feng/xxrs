import { luPresent } from "../timeline/cultivators";
import { firstRosterEnds } from "../timeline/first-roster";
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
  const trail = (s.second?.flags.returnBlade ? "旧剑上的两道潮痕与灯下的水线一一相合。你循着那缕剑意，认出了陆家的船号。" : "") + (s.journey.approach === "rescue"
    ? "你照采药人指的方向到了塔下。"
    : s.journey.approach === "trace" ? "你把从石壁上抄下的那行字递过去。" : "");
  const aid = s.journey.encounters.sea?.aid;
  if (s.month >= firstRosterEnds) return {
    context: trail + (luPresent(s) && aid === "luchi" ? "陆迟按住旧信封，辨出父亲的笔迹。灯下的值簿已经续了好几册。" :
      "当值人从几册旧簿下取出一封信。封上是陆家的门址，封泥都干裂了。"),
    line: "这是前人换班时传下来的。你瞧，灯油把最后一行都洇透了。劳你把信捎回陆家吧。",
  };
  if (aid === "luchi") return {
    context: trail + "陆迟喊了声爹。守灯人提灯照了照他的脸，半晌才应。等远船绕过礁石，他写了封家书，亲手交给陆迟。",
    line: "阿迟，给你娘带回去。她要是气得不肯拆，你就念给她听。先念后头那句，说我好好的。",
  };
  if (aid === "mentor") return {
    context: trail + "执事在塔下守着阵眼。守灯人封好信，又把陆家的门址写在封上。",
    line: "劳道友跑一趟。陆迟他娘见了信，多半先问我伤没伤。你替我带句话，我好好的。",
  };
  return {
    context: trail + "守灯人把亲笔信交给你。海上又响起船铃，他只送到门槛。",
    line: "有劳道友。陆迟他娘若问我几时回去，你照实说，我得等人来替班。",
  };
}

export function keeperEntrustsLetter(s: State): string {
  const { context, line } = keeperLetterScene(s);
  return context + `守灯人嘱咐：“${line}”`;
}

const motherReply = "你给他写，家里的门没换。等换了班，叫他自己回来，我还有话问他。";

export function familyDelivery(s: State): string {
  if (s.month >= firstRosterEnds)
    return (s.second?.flags.returnBlade ? "你引动剑意，木剑上的潮痕在信封旁亮了一瞬。收信人认出旧剑，忙把门推开。" : "") + "陆家门上的旧号只剩半边。收信人捧来一匣旧笺，逐字对过落款，把亲笔信放进写着「转交母亲」的那一格。";
  if (s.story.luchi === "distant")
    return "陆迟来开的门。隔着门槛，他看了你一会儿，才接过亲笔信。屋里有人问是谁。他回过头：“娘，是听松渡口那位。带了爹的信来。”他把门开大了些，给你让出路。";
  if (s.month >= 30 * 12)
    return (s.journey.encounters.sea?.aid === "luchi" ? "陆迟捧着信凑到灯下。「娘，是爹亲手交给我的。」" : "") + "陆迟母亲眯眼认了半晌，才把油灯移近些。她扶着灯盏，白发落在信纸上。「阿迟，念慢些。你爹写的这行，再念一遍。」";

  const arrival = s.journey.encounters.sea?.aid === "luchi"
    ? "陆迟进门就把信递给母亲：“娘，是爹亲手交给我的。”她拆开信，读了两行，又抬头看他一眼。"
    : s.journey.encounters.sea?.aid === "mentor"
      ? "在塔下，执事替你守住阵眼。到了陆家，你把信递过去，陆迟母亲指着封上的门址：“他还记得这条巷子怎么写。”"
      : "陆迟母亲接过亲笔信，先问你路上可有碰见风浪。读到落款，她把信凑近了些：“这个收笔，还是老样子。”";
  return arrival + `看见他说还要守灯，她叫陆迟拿笔：“${motherReply}”`;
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
      quote: rescue && !luPresent(s)?"三道杠，长的那道朝海。我们师父的师父就这么刻。":rescue ? "三道杠里头，长的那道朝海。见着陆迟，告诉他我好好地回来了。" : j.approach === "trace" ? "雨从页边洇进来，那个‘岭’字还认得。余下半句，得去石上找。" : "药篓三刻，循痕入岭。",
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
    title: "家书已到，家门仍在", speaker: s.month >= firstRosterEnds ? "陆家旧信匣" : "陆迟母亲留下的话",
    body: s.month >= firstRosterEnds ? "陆家的旧门牌换过了。信匣里收着守灯人的亲笔，末页写着那年他还不能离塔。旁边的收转簿已经换过几种笔迹。" :
      s.story.luchi === "distant" ? "自青石之约分别后，你又在陆家门前见到了陆迟。他接过你带来的信，读到落款，忙进屋替母亲点了灯。" :
      j.encounters.sea?.aid === "luchi" ? "陆迟在灯塔亲手接过父亲的信，又亲手递给母亲。信纸上说海里还有船，父亲得留下守灯。"
      : j.encounters.sea?.aid === "mentor" ? "执事守住灯塔的阵眼，让你把守灯人的亲笔信带回陆家。母亲认得封上的字，叫陆迟取了回信纸。"
      : "守灯人的亲笔信已经送到了陆家。母亲读到他仍须留守，陆迟已替她铺开回信纸。",
    quote: s.month >= firstRosterEnds ? "匣底一行小字，「灯不灭，归人便有路」。" : motherReply,
    kept: "送信谢礼 20 灵石已领。",
    next: post?.luReply === "answered" ? "古渡驿簿已记下你托出去的回话。陆家的寄处和署名可在代收席重看。"
      : post?.luReply === "closed" ? "古渡驿簿留着你到访的那一笔。陆家的寄处和署名可在代收席重看。"
      : !luPresent(s) || s.story.luchi === "distant" ? "古渡掌簿人替陆家存着回函，可去翻阅旧簿。"
      : postDeadline === undefined ? "陆家的寄信旧事，可在人物档案中重看。"
      : s.month <= postDeadline ? `最晚第 ${postDeadline} 月，可去外海古渡找陆迟一起拆回函。`
      : "代收的约期已过，仍可去外海古渡请掌簿人查陆家的信。",
  };
}
