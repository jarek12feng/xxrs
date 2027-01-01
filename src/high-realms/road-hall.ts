import { headName } from "../household/head";
import { hasAct } from "../household/record";
import { arts, items, type Page } from "./page";
import type { Road } from "./road-chapter";
import { firstCast, forms } from "./hall-practice";
import { schools, vault } from "./teaching";

function oldSeat({ s, has, v }: Page) {
  const sword = s.journey.branch === "jian";
  if (hasAct(s, "openPeak")) return "当年你开席讲法的地方，如今垫高了三层。蒲团一直摆出山门，门里门外，都听得见台上的人换气。";
  if (hasAct(s, "keepPath")) return "你留下的演法神念还在。台上金丹一裂，前排那孩子便紧紧攥住师兄的袖子。师兄把手伸过去，等他自己松开。";
  if (hasAct(s, "returnForm")) return sword
    ? "领剑的孩子在雪阶旧图上添了两枚脚印。你认得那一步。季衡的名字下面，已经密密排了三行小字。"
    : "一个小药童正教旁人摸脉。数到第二下，两个人一起笑了。温蘅那一页方子，边角都翻起了毛。";
  if (hasAct(s, "keepForm")) return sword
    ? "剑架上系着季衡那截断绳。领剑的人学他的起手，走到你藏在剑里的那半步，便换了自己的走法。"
    : "药童卷起温蘅留下的针囊，把夹层里那张脉图露在外头。末尾的两个名字，一笔一划，都有人照着描过。";
  if (v.lives?.student?.legacy) return "山门新收了一册渡口送来的《" + arts[v.lives.student.art] + "》。翻开扉页，沈砚舟的名字下面有一枚小小的手印，五根手指沾的墨有深有浅。";
  if (has("discipleLaw")) return "两个孩子隔着台心的一汪水，分演古渡那一式。一个引水，一个收回手指，竟比当年你独自示范时还要快些。";
  return s.journey.branch === "none"
    ? "你当年站过的台阶，石角磨成了圆的。山外来的散修各自带了坐垫。有人把包袱往里挪了挪，给你腾出个空。"
    : sword
      ? "剑院的小弟子在台下排剑。木剑短的站前头，铁剑长的站后头。最小的那个把剑藏在背后，偷偷踮起脚尖。"
      : "一只小药炉支在台角。丹堂弟子把扇子交给同伴，自己往后退了两步。你认出那炉火候，是新弟子头一回亲手控火。";
}

function receive({ v, s, main, has, b }: Page) {
  const h = v.homeward!;
  if (h.relic) {
    const name = items[h.relic as keyof typeof items];
    const trace = h.relic === "tideSeal"
      ? "印底的潮水退去，露出一道未曾着墨的印纹。"
      : h.relic === "spiritPearl"
        ? "珠心最后一点熟悉的光熄了。匣盖上又映出一弯清月。"
        : "剑穗垂下来，贴着匣壁。风过鞘口，剑锋低低一鸣。";
    return "你习惯地一招手。" + name + "在匣中纹丝不动。" + trace + headName(s) + "合上匣盖，亲手在入藏的玉简上写下今日的年月。";
  }
  if (h.legacy === "finishBook")
    return (s.nascentSoul.failures
      ? "守阁弟子捧卷读到凝婴失手那一行，回头望了掌门一眼。“这几行……也抄么？”"
      : "守阁弟子照着卷上的朱圈，在纸上点了一笔。抄到第二道雷，笔尖悬在半空。“比头一道迟几息？”") +
      "掌门把自己的砚推了过去。“照原样抄。不明白的，写在旁边。”";
  if (h.legacy === "passArt") return {
    blade: "最后一道剑光散尽，台边还剩一道。你回过头，才看清那是个弟子把出剑的一瞬印在水里。他一松手，水花四溅，满台的人都抬起袖子挡了一下。",
    spring: "你放下木剑。小弟子从剑尖下接住一片叶子，对着光看了好一阵，依着叶脉在掌心描画。手掌一合一开，枯黄的叶柄上浮出了一线浅绿。",
    breath: "你收回气息，山风穿堂而过。台下那些杂乱的呼吸一一分开，长短各异。靠柱子那个孩子终于换过一口气来，一直发抖的手慢慢放平了。",
  }[main];
  if (h.legacy === "oldStep") {
    const older = s.second?.flags;
    if (b.flags.betray && !b.flags.peiPaid && !has("oldDebt"))
      return "小弟子提笔要将这半式抄入你的名下。你用指节轻轻敲了敲末尾三个字。他看了一回，另起一行，端端正正写下「裴逐风」。石上仍留着半式的空处。";
    if (older?.fourth) return "刚才出剑的孩子把木剑反握，交给后头的人。那人接过来，从第四剑倒着往回走了三步。“裴前辈的前三剑，可是这么来的？”台上好几个人同时摇头。";
    if (b.flags.beltKnot) return "孩子将活扣系到灯架上，试着从两头牵动。绳头一偏，悬灯便转了半圈，照亮檐外的石阶。有人问谁教的。你把巩砚的名字念给他们听。";
    return "小弟子沿着你画下的干涧往回描，指尖走到山外，纸已经用尽。他又借了邻座半页，在接缝处添上了卢雁回的名字。";
  }
  return "守阁弟子在你的名下留了一格，提着笔等了半天。你把经卷收入袖中。他会意，将空格移到下一行。最小的孩子伸长脖子，想看看那一行能写几个字。";
}

export function hallRoad(p: Page, r: Road): void {
  const h = p.v.homeward;
  if (h?.path?.length && !h.path[0]!.startsWith("tutor")) return earlierHall(p, r);
  const { main, frame, s } = p;
  const form = forms[main];
  const gift = h?.relic as keyof typeof firstCast | undefined;
  const call = s.journey.branch === "none" ? "前辈" : "老祖";
  frame.actor = "";
  if (h?.legacy || r.at==="solo" || r.at==="legacy") frame.music = "sky-reply";
  else if (r.at!=="start" && !r.at.startsWith("power")) frame.music = "shared-tea";
  function rehearse(trial: "power"|"show"|"release", title: string, line: string, retry = false) {
    // Earlier saves can be in either of the missed gestures. They resume at
    // the same lesson with free practice; a miss no longer costs a command.
    const [hit,early,late,move,next] = ({
      power:["tutorHush","tutorEmpty","tutorHeavy","敛去威压","show"],
      show:["tutorShowRight","tutorShowEarly","tutorShowLate","演完整式","method"],
      release:["tutorFreeRight","tutorFreeEarly","tutorFreeLate","撤手，交给弟子","solo"]
    } as const)[trial];
    const power = trial==="power";
    const ok = [hit, move, next] as const;
    r.beat(title, line, retry ? [ok] : [
      ok,
      [early, power ? "收尽灵力" : "提前收势", trial + "Early"],
      [late, power ? "带着余威演示" : "错过收势", trial + "Late"],
    ]);
  }
  switch (r.at) {
    case "start": {
      const memory = p.v.lives?.lamp?.made || p.v.lives?.lamp?.passed || p.v.lives?.lamp?.stage === "executed"
        ? frame.story : oldSeat(p);
      return rehearse("power", "听松山门 · " + arts[main], memory.split("。", 1)[0] + "。" + form.mistake);
    }
    case "powerEarly":
    case "powerLate":
      return rehearse("power", "演法台 · 敛去威压", r.at === "powerEarly"
        ? "你收得太净。弟子探了半天，连灵力从哪儿起都看不见。"
        : "余威一荡，弟子连手也抬不起来。", true);
    case "show":
      return rehearse("show", "亲演 · " + arts[main], "你敛去元婴威压。“" + call + "，能不能把这三手拆开来，叫我看个明白？”");
    case "showEarly":
    case "showLate":
      return rehearse("show", "慢演 · " + arts[main], (r.at === "showEarly" ? form.early : form.late) + "这回拆开来演。", true);
    case "method":
      return r.beat("演法台 · 他还差半步", form.help, [
        ["tutorMirror", "分念留影", "release", "", "领他起手，让他自己收势"],
        ["tutorHalf", "倒拆招式", "release", "", "先教收势，回头再看起手"],
      ]);
    case "release":
      return rehearse("release", "让他自己来", r.picked("tutorMirror") ? "弟子跟着分念学会了起手。“您一收手，后头我就跟不上了。”" : "弟子从收势往回学。“最后这一下我会了！可前面这两下……”");
    case "releaseEarly":
    case "releaseLate":
      return rehearse("release", "再试一次", r.at === "releaseEarly" ? "你松得早了，" + form.object + "已散，弟子的手还在半空。" : "你的灵力仍压在上面。弟子收回了手。“这一步让我自己来。”", true);
    case "solo":
      return r.beat("演法台 · 独自成招", form.alone, [
        ["tutorWitness", "听掌门唤你", "legacy"],
      ]);
    case "legacy":
      return r.decide("听松 · 留给后来人", schools[main].pass + headName(s) + "捧来名册。“" + call + "，今日这一席，您想留下什么？”");
    case "after":
      if (!gift) return r.leave("下听松，去看山门外的两道光", "听松 · 余韵", receive(p));
      return r.beat("听松 · 旧印已解", "你照旧招了招手，" + items[gift] + "没有动。" + headName(s) + "接过玉匣，等你撤去护持。", [
        ["tutorUnseal", "撤下护持，请掌门试御", "cast"],
      ]);
    case "cast":
      if (gift) return r.beat("初御 · " + items[gift], firstCast[gift], [
        ["tutorBook", {tideBlade:"送剑去试剑台",tideSeal:"随掌门安印入阵",spiritPearl:"将珠子送往静室"}[gift], "end"],
      ]);
      return;
    case "end":
      if (gift) return r.leave("下听松，去看山门外的两道光", "听松 · 入藏", vault[gift]);
  }
}

function earlierHall(p: Page, r: Road): void {
  const { s, v, frame, main } = p;
  const local = s.journey.branch !== "none";
  const title = local ? "老祖" : "前辈";
  const front = r.picked("hallFront");
  const pair = r.picked("hallPair");
  const slow = r.picked("hallSlow");
  const gift = v.homeward?.relic;
  const left = v.homeward?.legacy;
  if (left) frame.music = "sky-reply";
  switch (r.at) {
    case "start": {
      const cut = frame.story.length > 108 ? frame.story.lastIndexOf("。", 97) + 1 : frame.story.length;
      const echo = frame.story.slice(cut);
      r.beat("听松 · 有人接灯", frame.story.slice(0,cut), [
        ["hallBell", "循钟声，落在当年的石阶上", "seat", echo || "你从云上步下来，山门的钟响了。"],
        ["hallCloth", "敛去云光，混在听讲的人里", "seat", echo || "你将笼在山门上的灵光收进袖底。"],
      ]);
      break;
    }
    case "seat":
      r.beat("演法台 · 旧座", (r.picked("hallBell")
        ? "钟声落下，阶前的人纷纷退让。你抬掌免了礼，朝台下看去。"
        : "靠后的人递来半张草席。你刚坐下，钟声便从脚下的石阶传了过来。") + oldSeat(p), [
        ["hallFront", "去前排，听孩子向教习发问", "ask", "一只小手在人群里举了半天，刚刚才叫教习看见。"],
        ["hallBack", "留在末席，看看最后一排", "back", "钟余音里，有个细细的声音在数数。"],
      ]);
      break;
    case "ask":
      r.beat("灯里有几道光", "教习把灵力渡进验脉灯，七道光一起落在白壁上。孩子往前挤了两步。“师叔，您把手挪开，我想看头一道是怎么亮的。”教习依言撤手。七道光一齐灭了。", [
        ["hallWick", "分出一缕神念，探入灯芯", "wick"],
        ["hallPalm", "照一照他藏在袖中的手", "hand"],
      ]);
      break;
    case "back":
      r.beat("灯照不到的地方", "七道灵光落在演法台的白壁上。前排已有人低头运气，最后一排的孩子只顾数墙上的影子。他拿两根指头比出一道窄缝，来回看了几遍。“怎么一亮，就全亮了？”", [
        ["hallSeek", "越过人群，分念入灯", "wick"],
        ["hallFinger", "借他的指缝，照一照灵脉", "hand"],
      ]);
      break;
    case "wick":
      r.beat("灵火初分", "灯芯细如发丝。神念入内，七条火脉却宽如长河。你顺流而上，找到它们分开的那一点。外头只过了一眨眼的工夫，教习的灵力已经在这里转了数十周天。", [
        ["hallSlow", "将这一眨眼拆作七息", "show"],
        ["hallDrop", "只取一星火，送到孩子眼前", "show"],
      ]);
      break;
    case "hand":
      r.beat("指掌间的一寸", "一线青光沿着孩子的手腕往上爬。爬过第一节指骨，便散作七缕，哪一缕都走不到指尖。你将神念收细，轻轻搭上他的脉门。七缕微光一齐向你涌来。", [
        ["hallDivide", "分念托住六缕，留一道给他", "show"],
        ["hallSpring", "松开脉门，引他循第一缕青光", "show"],
      ]);
      break;
    case "show":
      r.beat("一灯七脉", (slow
        ? "第一息，灯花还未绽开。第二息，一点火从下往上走。第三息，孩子忽地站起来。“后面我自己看！”"
        : r.picked("hallDivide")
          ? "六缕光停在你的指节上。余下一缕沿着他的经脉走完一圈，指尖终于亮了。他仰着脸。“旁边那六道，能再等我一等么？”"
          : "一星微光映进他眼里。他把手慢慢抬到灯前，第一道光从掌心穿出去，照到了墙根。“我看见它拐弯了！”") +
        headName(s) + "领着教习下阶行礼。“" + title + "，后头的人也想看看。”", [
        ["hallPair", "请孩子找个同伴，背对着背坐下", "teach", "孩子跑到最后一排，牵回一个同他一般高的同伴。"],
        ["hallPage", "取张白纸，叫他画给众人看", "teach", "掌门从案上取来一管朱笔。孩子摇摇头，伸手去蘸墨。"],
      ]);
      break;
    case "teach":
      r.beat("借一双眼", (pair
        ? "两人背靠着背，一个看灯，一个闭眼。看灯的说了三次「往左」，闭眼的指头便撞了三次墙。第四次，他索性把左手贴到同伴的右手上。"
        : "第一笔，他把七道全画了上去。纸传到最后一排，又原样传了回来。孩子闷头想了片刻，拿起笔，在第一道将要分开的地方蘸了一大团浓墨。") +
        (front ? "教习也凑了过来。" : "末席的人坐直了。"), [
        ["hallBook", "慢演一遍《" + arts[main] + "》的起手", "hands", "你将元婴的气息收尽，只留最初引气时的那一点灵力。"],
        ["hallWait", "停住神念，等他试出自己的法子", "hands", "孩子几次回头望你。你朝他点了点头。"],
      ]);
      break;
    case "hands":
      r.beat("听松 · 撤手", (r.picked("hallBook")
        ? {
            blade: "你以指为剑，慢慢引出一线剑光。剑锋划过，灯脉分开的地方亮了一亮。孩子使劲眨了眨眼。",
            spring: "你让一片松针在掌中抽芽。新叶张开，七条细脉依次转青。孩子对着灯，把松针翻了个面。",
            breath: "你轻轻吐出一口气。灯焰低下去，一道细光沿灯芯往上爬。孩子也跟着吸了一口气。",
          }[main]
        : "你按兵不动。灯下的人试过十来种手势，终于有人把手里的笔搁下，去听那点极轻的灯花爆响。") +
        (pair ? "两只小手一同翻过来，掌心各亮了一点。" : "墨点底下透出一线光。纸背的人看得最清楚。"), [
        ["hallWithdraw", "收回分念，让他独自试一次", "decision", "你屈指一招。千百道金丝从堂前收回掌中。"],
        ["hallCover", "用袖子遮住灯火，请他背演", "decision", "那孩子闭了眼，挨个数起自己的手指。"],
      ]);
      break;
    case "decision":
      r.decide("听松 · 留在山中的一课", (r.picked("hallWithdraw")
        ? "你的分念一收，七道火脉便暗下去。墙根那一点却没灭。"
        : "袖中灯火被你尽数遮住。墙根上，一粒米大的光点歪歪斜斜爬了出来。") +
        "孩子举着发酸的手，朝同伴使眼色。" + headName(s) + "捧来名册。“" + title + "，今日这一席，您想留下什么？”");
      break;
    case "after":
      r.beat(gift ? "旧印已解" : "落在别人手里", receive(p), [
        ["hallRead", gift ? "请掌门念一遍入藏的题记" : "听一听孩子们怎么讲", "echo"],
        ["hallDoor", "走出殿门，从门外回望", "echo"],
      ]);
      break;
    case "echo": {
      const lesson = gift
        ? (r.picked("hallRead") ? "掌门展开玉简。“" : "隔着门槛，你听见掌门宣读玉简。“") +
          items[gift as keyof typeof items] + "，今入青岳。后世门人领用，须亲书姓名、所往之地及归期。”匣边落下第一道宗门封印。"
        : left === "nextYear"
          ? "“只写了名字，也算留了一课么？”孩子挠挠头。旁边的人摊开手掌。“你再教我一回。我刚才看见你自己点着了。”"
          : (r.picked("hallRead") ? "你把位置空出来。" : "你往门外走了几步。") +
            "孩子爬上讲席，学着你的样子抬了一下手。台下笑起来。他红着脸把手放回去，忽然开口。“有一步，我想换个法子教。”";
      r.beat("第一回讲席", lesson + (gift ? "名册旁，有人举起了手。" : "听席上的教习收起折扇，等他往下讲。"), [
        ["hallTest", "让末席的人来试灯", "test", "后头那个听得最费劲的人，头一回站到了灯前。"],
        ["hallSolo", "请教习撤去灯座上的灵石", "test", "教习依言卸下灵石，一颗不剩地摆在台边。"],
      ]);
      break;
    }
    case "test":
      r.beat("无人托灯", (r.picked("hallTest")
        ? "末席那人方才只看见半边墙。他将手伸向灯芯，又缩了回去。"
        : "灵石刚撤，整盏灯便没了颜色。孩子捧起灯盏，挨个儿请人试。") +
        (pair
          ? "孩子拉过一只手，背过去坐好。那人还没开口，两人的掌心便一前一后亮了。"
          : "孩子把那张纸反过来举到灯前。有人跟着墨点走了一遍，第一道青光竟从纸外亮了起来。") +
        "你一直拢着袖子。", [
        ["hallName", "把讲席让给这孩子", "end", "你亲自扶他上座。教习把袖里的扇子交到他手里。"],
        ["hallSeat", "回到末席，向他拱手", "end", "教习转过身来，跟着你向讲席行了一礼。"],
      ]);
      break;
    case "end":
      r.leave("下听松，去看山门外的两道光", "灯下新声", (r.picked("hallName")
        ? "孩子两手撑着讲席，往下望了望。“后头看不见的，坐到我这边来。”最靠外的几张蒲团陆续挪到了灯边。"
        : "孩子慌忙从讲席上跳下来还礼。再爬回去时，脚下垫了只矮凳。他眼下能看见最后一排的人了。") +
        (left === "passArt" ? "门里传出他念《" + arts[main] + "》的声音。" : "你跨出山门，灯下又多了一道人影。"));
      break;
  }
}
