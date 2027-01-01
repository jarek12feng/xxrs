import { oldPractice } from "../relationships/visits/inheritance";
import type { Page } from "./page";
import type { Road } from "./road-chapter";
import { moves } from "../combat";
import { formNames, type Footage } from "./court-record";
import { receiveStroke, responseMove } from "./court-play";
import { bout } from "./court-trial";

type Actions = Parameters<Road["beat"]>[2][number][];
const year = (f: Footage) => Math.floor(f.age / 12) + " 岁";

export function courtRoad(p: Page, r: Road): void {
  const { v, frame } = p;
  const first = v.homeward?.path?.[0];
  if (first && !first.startsWith("duel")) return oldCourt(p, r);
  const { gold, north } = v.court ?? {};
  if (r.at === "start") {
    const choices: Actions = [];
    const offer = (id: string, f: Footage) => choices.push([
      id, "重温" + bout[f.source] + " · " + f.name, "place", undefined, year(f) + " · " + formNames[f.form],
    ]);
    if (north) offer("duelNorth", north);
    if (gold) offer("duelGold", gold);
    if (!choices.length) choices.push(
      ["duelBelow", "俯身，循着石上的旧痕", "trace"],
      ["duelRim", "绕到对面，回望来路", "trace"],
    );
    const line = frame.story.length > 106 ? frame.story.split(" ")[0]! + (oldPractice(p.s)?.scene ?? "") : frame.story;
    r.beat("北台 · 旧剑", line, choices);
    return;
  }
  if (r.at === "decision") {
    r.decide("北台 · 这一剑", (gold || north ? northTrace(p) :
      p.has("heDead") ? "断剑还在。旁边有一块空白的石面。" :
      p.he ? "贺崇让开半座台。“要把它留在这儿么？”" : "风吹过空荡荡的剑架。") +
      (oldPractice(p.s) ? "那孩子也举起了木剑。" : ""));
    return;
  }
  if (r.at === "after") {
    // The result of the lasting decision is still in b.last. Show it where
    // the act happened, before the player steps off the platform.
    r.leave("循验脉灯火回听松", "北台 · 雨歇",
      v.homeward?.sword === "recordDuel" ? (p.has("heDead")
        ? "背剑的小弟子把两个人的名字都抄在纸上。走到台下，又回来添了一笔。"
        : "第二个孩子跟着走到第三步，忽然拐了个弯。那道剑影从他肩上掠过去。") :
      v.homeward?.sword === "leaveLamp" ? "“七个徒弟，一个都没教会。今日倒叫我学会了。”贺崇把掌心那点黑灰弹进风里。" :
      v.homeward?.sword === "takeStroke" ? "山风穿过空荡荡的剑架。你垂下手，袖子里跟着响了一声。" :
      v.homeward?.sword === "tryOldForm" ? "那孩子又走了一遍。走到方才你站的地方，回过头来，冲你一笑。" :
      "下了三级石阶，身后响起衣袖抖动的声音。一个抱着木剑的孩子规规矩矩还了一礼。");
    return;
  }
  // No witnessed exchange in this save. Let the player study the stone
  // and cast a present-day form, without naming a former attacker or hit.
  if (!gold && !north) {
    frame.music = "hollow-stone";
    if (r.at === "trace") {
      r.beat("北台 · 旧痕", northTrace(p), [
        ["duelCastBlade", "并指起剑，照出自己的身影", "cast"],
        ["duelCastWind", "拂袖引风，照出自己的身影", "cast"],
      ]);
    } else if (r.at === "cast") {
      r.beat("一念留形", "石上多出一个你。你已放下手，那道影子却停在出手的一瞬。", [
        ["duelSwitch", "移步到对面，看清起手", "mirror"],
        ["duelFollow", "走进影中，试着合上这一步", "mirror"],
      ]);
    } else if (r.at === "mirror") {
      r.beat("北台 · 回锋", r.picked("duelSwitch") ? "从这头看过去，衣袖刚动，手腕已露在外头。"
        : "脚印相合，两道衣袖叠在一处。石下传来一声极轻的剑鸣。", [
        ["duelSheathe", "收势，回到剑架旁", "decision"],
      ]);
    }
    return;
  }
  const f = (r.picked("duelForgetNorth") ? gold : r.picked("duelForgetGold") ? north : r.picked("duelGold") ? gold : north)!;
  const opening = f.turns[0]!;
  const reversed = r.picked("duelAcross") !== r.picked("duelSwitch");
  frame.music = "hollow-stone";
  if (r.at === "place") {
    r.beat(bout[f.source] + " · " + year(f), "你分出一念。台上多出一个人，正是那年修习" + formNames[f.form] + "的你。对面，" + f.name + "已起势。", [
      ["duelNear", "站到当年的自己身后", "watch0"],
      ["duelAcross", "绕到" + f.name + "那一侧", "watch0"],
    ]);
    return;
  }
  const match = /^(?:watch|other)(\d+)$/.exec(r.at);
  if (match) {
    const i = Number(match[1]), t = f.turns[i]!;
    const options: Actions = [];
    if (i + 1 < f.turns.length) options.push(["duelBlade" + i, "看下一合", "watch" + (i + 1)]);
    options.push(["duelShelter" + i, "替他接下这一招", "shelter" + i, undefined, "敛至对手境界 · 可重试"]);
    if (!r.picked("duelSwitch")) options.push(["duelSwitch", "换到对面，重看这一合", "other" + i]);
    options.push(["duelRewind", "将这一战倒回起手", "choice"]);
    r.beat("第 " + (i + 1) + " 合 · " + (reversed ? f.name + "身侧" : "旧我身后"),
      (reversed ? "隔着" + f.name + "的肩头，你看见自己使出「" + t.name + "」。" : "那年你以「" + t.name + "」应" + f.name + "的「" + t.enemy + "」。") +
      "破敌 " + t.damage + "　承伤 " + t.incoming, options);
    return;
  }
  const close: Actions = [["duelPart", "退开，任他走完", "release"]];
  if (gold && north) close.push([r.picked("duelGold") ? "duelForgetGold" : "duelForgetNorth", "从另一战归来", "release"]);
  if (/^shelter\d+$/.test(r.at)) {
    frame.music = "trade-moves";
    r.beat("北台 · 一念护身", "", close);
    return;
  }
  switch (r.at) {
    case "choice":
      r.beat("一念之间", "台上的人影退回原处。「" + opening.enemy + "」将发未发。你伸出手，恰好碰到当年自己的肩。", [
        ["duelEnter", "走进旧影，替他接招", "receive", undefined, "敛至对手境界 · 可重试"],
        ["duelAside", "让他自己来", "release"],
      ]);
      break;
    case "receive":
      r.beat("北台 · 一念护身", "", [
        ["duelParry", moves.guard, "result"],
        ["duelStrike", moves.strike, "result"],
        ["duelDiscern", moves.discern, "result"],
        ...close,
      ]);
      break;
    case "result": {
      const move = responseMove(r.last);
      // During path validation the page has no scene. Only rendered pages
      // need an exchange quote, and its numbers never gate a choice.
      const q = frame.background && receiveStroke(p.s, f, move);
      const options: Actions = [["duelPart","退开一步，把这一合还给他","release"]];
      for (const id of ["duelParry","duelStrike","duelDiscern"]) {
        if (!r.picked(id)) options.push([id, "换用「" + moves[responseMove(id)] + "」", "result"]);
      }
      r.beat("今昔 · " + moves[move], q ? "今日破敌 " + q.damage + "　承伤 " + q.incoming +
        "。那年你用「" + opening.name + "」，破敌 " + opening.damage + "　承伤 " + opening.incoming + "。" : "", options);
      break;
    }
    case "release":
      r.beat("重归旧日", "那年的你从身后赶来，使的仍是「" + opening.name + "」。" +
        (f.name === "贺崇" && p.has("heDead") ? "贺崇收剑时，剑穗拂过石碑上的名字。" :
          f.name === "贺崇" && p.he ? "台边的贺崇咳了一声。“你那天出手，原来是这副神气。”" : "你和他擦肩而过。袖口相触，旧影便散了。"), [
        ["duelSheathe", "回到剑架旁", "decision"],
      ]);
      break;
  }
}

// Bring out the cut already in the stone. It has no opponent, damage or
// victory condition. The choice at the rack remains the original one.
function northTrace({ has, he }: Page) {
  if (has("ambushHe"))
    return "潮图上那条退路，在石下转了个弯。你布的阵恰好从这里合拢。那天阮芷揭起半张图时，手上也沾着这层细砂。";
  if (has("lifeDuel"))
    return "两人按过血印的生死帖，曾压在这里。阮芷替师父合眼前，贺崇还伸出一根手指，把那张纸往剑底下推了推。";
  if (has("heDead"))
    return "贺崇的剑先落了台。石沿上磕出来的那道豁口，比你最后出手的地方低了一级。阮芷当时就站在这一级上。";
  if (has("brokenVow"))
    return "碎桩早叫人拔了。那年贺崇挑开暗桩，把断阵摔在台前。你布下的阵脚还嵌在石缝里，一粒一粒，全朝着他的退路。";
  if (has("heClosed"))
    return "铜环断处，一边缠过灯线，一边磨出了握痕。你把两头轻轻一碰，石缝里应了一声，像剑尖在帖上划过。";
  if (has("sworn"))
    return "那年贺崇让出先入天炉的时日，阮芷也得以观火。台上少了一场胜负，石面却添了许多极浅的剑痕，起手全从台下。";
  if (has("hePeace"))
    return "石沿上有两块白斑，一块是贺崇当年落剑处。另一块往下低了三寸，剑柄在那儿撑了两回，他才从地上起来。";
  return he
    ? "贺崇用靴尖蹭去青苔。“你那回来去匆匆。我把这一招拆给人看了几百回，倒还缺你这一回。”"
    : "当年那张战帖已经收进楼里。台边最老的一道痕没入石缝，后来的剑尖到了这儿，十有八九要绕开它。";
}

function answerTrace({ has, he }: Page) {
  if (has("heDead")) {
    if (has("ambushHe"))
      return "光走到桩眼前便折断了。你把藏在暗处的阵纹一并照出来，断处才续上。那天，贺崇从台心看过来，恰好看不见这半段。";
    if (has("cutLamp"))
      return "阮芷刻在鞘上的小字映进了水里。光从灯芯旁擦过，连一丝麻絮也没断。再往前半分，便是那天剑锋去过的地方。";
    return "断剑的影子落在水上。那一回阮芷问起最后一剑，指的便是这里。水里两道光靠得极近，留在石上的却只有更深的那一道。";
  }
  if (he && has("brokenVow"))
    return "贺崇拿剑鞘在你脚下点了点。“再往左一步。”你依言挪开，暗桩的残印露出来。他把酒壶移到另一边。“这回别挡着。”";
  if (he && has("taughtLamp"))
    return "“松手？”贺崇挑了挑眉，把灯移到身后。“从前我怕一松手，就叫旁人替我受了。你看好，这回我只松一根指头。”";
  if (he)
    return "贺崇把酒倒在石缝上。酒水从两边流下，偏在剑痕最深的地方汇成一股。“往日我看你，只看你那把剑。脚下这一步，今日才瞧清。”";
  if (has("heClosed"))
    return "铜环在椅背上轻轻一晃。两道光没在台心相交，各绕开了半尺。坐在这把椅子上的人，恰好能看清中间那点空处。";
  return "台下有人收了木剑，隔着好几级台阶望上来。那孩子把你的手势学了个十足，剑光一转，他的脚却稳稳落在了另一边。";
}

function firstBlade({ has, main }: Page) {
  if (has("sharedBook")) return "你记得那一声纸响。贺崇将符折成两半，各取半卷。如今剑影起步的地方，还留着一线折痕。";
  if (has("heBook")) return "昔日从贺崇手里争来的截潮剑，你早使得熟了。如今从剑尖那头看，起手时竟露出了小半截手腕。";
  if (has("taughtLamp")) return "你认出了回灯的起手。那天你教他将灯挑起，留在剑尖的那一点余光，到今天还没散干净。";
  return {
    blade: "你将神念分作两道。两道剑影起时一般长，临到回锋，一道还在原处，另一道已绕到背后。",
    spring: "石缝里一株小草迎着剑气挺了起来。你以神念循根而下，在土里摸到一道比草根还细的剑痕。",
    breath: "一呼一吸之间，石缝里的剑鸣也跟着一高一低。你在换气处稍一停顿，那声音便独自往下走了半拍。",
  }[main];
}

function oldCourt(p: Page, r: Road): void {
  const { frame, has, he, v } = p;
  const blood = has("heDead");
  const lesson = oldPractice(p.s);
  const fromBelow = r.picked("courtBelow");
  const held = r.picked("courtHold") || r.picked("courtStill");
  const moved = r.picked("courtStep") || r.picked("courtEdge");
  const took = v.homeward?.sword;
  if (["water","dust","still","run","side","view"].includes(r.at)) frame.music = "hollow-stone";
  if (took && !he) frame.music = "empty-yard";
  const [greeting, ...notes] = frame.story.split(" ");
  const details = notes.filter(line => line !== lesson?.scene);
  const spread = frame.story.length > 106;
  switch (r.at) {
    case "start": {
      // Keep the opening words and the visiting disciple's actual form.
      const text = spread ? greeting + (lesson?.scene ?? "") : frame.story;
      r.beat("北台 · 旧剑", text + (text.length < 54 ? "一声剑鸣在空中散尽，石缝里紧跟着又响了一声，低了半调。" : ""), [
        ["courtBelow", "走下石阶，从台下看剑痕", "trace", "石缝里的剑鸣追着你的脚步，一声比一声近。"],
        ["courtRim", "沿石台外缘，探入一缕神念", "trace", "你循声放出一念。风挟着水汽，从石缝里扑了出来。"],
      ]);
      break;
    }
    case "trace":
      r.beat("剑锋落处", (fromBelow ? "你站到与台面齐眉的地方。青苔底下露出一线寒光。" : "神念透过石皮，沿着旧痕钻进三寸深处。") + northTrace(p), [
        ["courtDew", "引檐下一滴积水入痕", "water", spread && details[0] || "一滴水落下，剑鸣突然歇了。"],
        ["courtSand", "拂去石粉，照出剑路", "dust", spread && details[0] || "石粉从你指缝间飞出，带起一阵低啸。"],
      ]);
      break;
    case "water":
      r.beat("水往高处流", "水珠碰到旧痕，沿着石阶一级一级往上滚。到了台心，珠中现出一柄极小的剑。剑尖朝外，剑柄朝着你。你才一伸手，它便倒转过来。珠中的人也抬起了手。", [
        ["courtHold", "将水珠悬在剑尖上", "still", "一念笼住整座北台。那滴水离剑尖还有一线。"],
        ["courtFollow", "放它沿旧痕走到底", "run", "指尖一松，水珠沿着石缝滚了出去。"],
      ]);
      break;
    case "dust":
      r.beat("剑痕里的一线天", "石粉被风吹起，到了台心，忽地排成一道剑脊。你从剑脊上看见了天光。剑刃才有米粒宽，里面竟容得下整座北台，连石阶上的人影都在。", [
        ["courtStill", "把石粉定在半空", "still", "你的神念铺开，细如尘埃的石屑在风里一一现形。"],
        ["courtWind", "顺着风，看它往哪里落", "run", "一线石粉沿着旧痕向外飞去。"],
      ]);
      break;
    case "still":
      r.beat("剑停，影未停", "你一念定住台上风物。檐边的雨悬在半空，剑影却又往前走了一寸。你垂下手，指节还在微微发紧。" + (he ? "贺崇盯着你的手。“你方才，握的什么？”" : "掌心空空的，只有一道指甲印。"), [
        ["courtStep", "松开五指，走到剑锋那一头", "side", firstBlade(p)],
        ["courtPalm", "翻过手掌，再照一次", "side", firstBlade(p)],
      ]);
      break;
    case "run":
      r.beat("崖边一寸", "剑影沿石缝直奔台外。你追到崖边，往下一看，它已倒悬在脚底。你退一步，它便跟一步。檐边积水落下来，水面上又浮出一只握剑的手。" + (he ? "贺崇笑了一声。“认得么？”" : ""), [
        ["courtEdge", "踏出崖外，回头看去", "side", firstBlade(p)],
        ["courtMirror", "摊开手，与水中倒影相合", "side", firstBlade(p)],
      ]);
      break;
    case "side":
      r.beat(moved ? "剑锋所向" : "手中无剑", (moved ? "回望来处，那缕分念还站在原地。" : "指掌一合，水里露出你自己的脸。") + answerTrace(p), [
        ["courtLift", "把两道剑影引到台前", "view", spread && details[1] || "剑影飞出，台下忽然安静了。"],
        ["courtHide", "收进袖里，独自再看一遍", "view", spread && details[1] || "你垂下衣袖，剑光一闪而没。"],
      ]);
      break;
    case "view":
      r.beat("北台 · 回锋", (r.picked("courtLift")
        ? "台下的孩子们挤到前排。头一个看见了起手，最后一个只见到收势。几个人拿树枝在地上拼凑，拼到最后，竟空下一小截。"
        : "袖中自成一方小天地。你将剑影放慢了百倍，连落雨被分成两半都看得分明。剑锋转向时，偏有一小截被你的袖口遮住。") +
        (held ? "正是定住剑影的那一寸。" : "正是它折返的地方。"), [
        ["courtFull", "连同自己的身影一并照出", "decision", blood ? "你站回当年出手的位置。这一回，剑尖朝着自己。" : "你松开剑诀，让那道影子越过你的肩。"],
        ["courtQuiet", "让雨落尽，走回剑架旁", "decision", "一滴雨落到眉心，整座北台的风都活了过来。"],
      ]);
      break;
    case "decision":
      r.decide("北台 · 这一剑", (r.picked("courtFull")
        ? "你将那一寸补全。水光里，一只手在最后关头换了握法。"
        : "积水从石阶上流下去，剑影散了，最深的那一道刻痕还在。") +
        (blood ? "断剑上留着贺崇握过的指痕。石面还有一处空白。" : he ? "贺崇侧过身，给你让出半座台。“这回，轮到你了。”" : "风把木剑吹得轻轻相碰，架下铺了一层细细的松针。") +
        (lesson ? "那孩子也举起了木剑。" : ""));
      break;
    case "after": {
      const answer = took === "leaveLamp"
        ? "贺崇背过手，给你看掌心。灯芯上那层黑灰全留在他手里。“七个徒弟，一个都没教会。今日倒叫我学会了。”他朝台下一扬下巴，几个孩子正抢着去点第二盏。"
        : took === "tryOldForm"
          ? "孩子把木剑递给你，自己挪回刚才站的地方。“您照我这招再试试。”你将灵力尽数敛起，木剑在掌中忽然沉了。台下一片窃笑，接着有人替你数起步子。"
          : took === "recordDuel"
            ? blood
              ? "一个背剑的小弟子拿出纸笔，先抄下贺崇的名字，再抄你的。写到最后一划，他停了好一会儿，把纸翻过来，又从头描了一遍那一战。"
              : "第一个登台的孩子才走了三步，便被剑影拦住。他把两只鞋一左一右摆在地上，权当先后落脚的记号。第二个人走到鞋边，忽地拐了个弯。"
            : took === "takeStroke"
              ? "你的手已经收回袖中，风过指间，仍带着北台独有的一点啸声。一个抱着木剑的孩子凑近，侧着耳朵听。风停了，他低头拨了拨自己的剑穗。"
              : "你刚从台心退开，身后也响起衣袖抖动的声音。一个抱着木剑的孩子规规矩矩行了礼。等你回身，他又往旁边挪开半步，把台心空出来。";
      r.beat("后来登台的人", answer, [
        ["courtAsk", "“你站在台下，看到哪一步？”", "reply", "你将声音送到那孩子耳边。他先看看左右，才指了指自己的脚。"],
        ["courtWatch", "让出石阶，看他走完", "reply", "你用袖风扫开碎石。木剑的影子落在你的靴面上。"],
      ]);
      break;
    }
    case "reply":
      r.beat("三寸之外", (r.picked("courtAsk")
        ? "“我站得矮，只瞧见脚。”孩子把木剑往腰后一插，蹲下身比给你看。"
        : "孩子走到半途，忽然蹲下身，把木剑横在地上。") +
        (fromBelow ? "他眼前正是你初来时见到的那线寒光。" : "石沿挡住了剑锋，台上人的脚跟却看得一清二楚。") +
        (blood ? "“这里再退半步，还站得住么？”" : "“您看，脚跟先动，剑才动。”"), [
        ["courtPrint", "踩着他的脚印，亲自试那半步", "end", "你散去足下的御风诀。身后，云海翻涌。孩子伸手来牵你的衣角，你把袖子递给了他。"],
        ["courtListen", "收起威压，让他自己量", "end", "你在石沿外留了一缕护身的神念。孩子把木剑递给同伴，像你方才那样松开了五指。"],
      ]);
      break;
    case "end":
      frame.actor = "";
      r.leave("循验脉灯火回听松", "北台 · 雨歇", (r.picked("courtPrint")
        ? "你往后退了半步。鞋跟悬空，脚掌还踏着石头。孩子俯下身，把木剑贴在你脚边。"
        : "孩子把半只脚伸到台外，晃了两晃，自己站稳了。他把这半步记在木剑背上。") +
        (blood ? "断剑仍在身后。孩子试过的半步，离那道旧痕极近，终究没能盖住它。" : he ? "临下山，贺崇追上两步，把剩下半壶酒塞进你手里。“记着，先迈脚。我从下头看得真真切切。”" : "再回头，剑架旁已经换人登台。才上来的少年绕开旧痕，往旁边挪了半步。"));
      break;
  }
}
