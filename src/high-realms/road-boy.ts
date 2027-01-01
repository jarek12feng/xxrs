import { firstAnswer } from "../qi-journey/first-answer";
import { letterIn } from "./home-letter";
import { formatLifeMonths } from "../progression/cultivation";
import { luLife } from "../timeline/cultivators";
import { items, type Page } from "./page";
import type { Road } from "./road-chapter";

// The figure below the water can see only what the player lets him see.
// The passenger above it has a different question and a real letter to deliver.
function tree({ v }: Page) {
  switch (v.homeward?.pear) {
    case "keepPear": return "你展开袖里的拓纸。他把额头抵在纸上，旧刻正好贴着发梢。";
    case "nursePear": return "你掌心尚有一线青光。倒影里的梨枝顶开了芽，少年忙用两只手护住。";
    case "waterPear": return "树根下那股新泉映入江心。少年光脚踩过泉水，沿着一串小脚印找到了老梨树。";
    case "traceDoor": return "你将梨树旁的府门拓印映给他看。他认得树上的旧刻，却还认不出你后来的笔迹。";
    case "measurePear": return "你把方才添的那一笔借水照给他看。他踮起脚，两手交替往上比，越量越慢。";
    default: return "故乡的梨树映在水里。你蹲下，他站直，两个人的额头隔着一道旧刻碰在一起。";
  }
}

function tea({ s, v, has }: Page) {
  const blade = s.story.luchi === "foundation";
  switch (v.homeward?.cup) {
    case "traceSword": return blade ? "你展开裁信刀的拓纸。水中那只手在断口上比了半寸。" : "陆迟练剑的石墩上，三道深痕透过拓纸。水下的手指顺着剑痕走了三遍。";
    case "nameSword": return blade ? "青石渡的听潮十二式在水面走了一遍。少年顾不上看剑，伏在船边认落款。" : "你照出石墩上的新刻。少年念出「陆迟」两个字，又去认旁边那三道旧剑痕。";
    case "oldKnot": return has("carved") ? "第四舟的碑影掠过。你把手指从「槐娘」二字挪到陆家那一岸。" : "青石渡的红绳一头沾了水。你沿绳望去，陆家门前的石阶映在江心。";
    case "oldPact": return "渡口的药签在水中翻过一页。你拂开签影，露出陆家门前的石阶。";
    case "pour": return "青石渡的茶香还留在袖口。你用江水凝成一只小盏，少年捧着它，往对面推了推。";
    default: return "江面掠过青石渡的岸影。你在水上写下「陆迟」两字，水下的少年照着写了一遍。";
  }
}

function sword({ v, has, he }: Page) {
  const dead = has("heDead");
  switch (v.homeward?.sword) {
    case "takeStroke": return dead ? "掌中忽然走过贺崇最后那一下偏锋。少年下意识往后退，脚跟撞上船舷。" : "北台带回的那一剑贴水而过。少年俯身去看剑尖是怎样转回来的。";
    case "recordDuel": return dead ? "北台石刻上，一笔一划都是你刻的。少年认出了最后署的名字，抬头看你。" : "北台那道剑影停在水上三寸。少年脱了鞋，也去踩后来人的脚印。";
    case "leaveLamp": return "你和贺崇重演过的那盏灯在水中亮起。少年伸手去扶，余雷跳过他的指节。";
    case "tryOldForm": return "北台小弟子的木剑从你袖边探出来。少年也挑了根短篙，笑着朝你比了一下。";
    case "salute": return dead ? "你方才俯身一揖的地方，贺崇的断剑还在。少年也低下头，收起了手里的短篙。" : he ? "你和贺崇碰杯的声音在江心响了一下。少年摆出架势，没见你拔剑，又把篙放下了。" : "北台的空剑架在水里晃。你再向那边一揖，水下的少年也依样行了个礼。";
    default: return "江中浮出北台，少年仰着脸看了许久。山风掠过剑架，水面划开一条细缝。";
  }
}

function hall({ v, main }: Page) {
  const h = v.homeward;
  if (h?.relic) return "演法台上的匣子里，" + items[h.relic as keyof typeof items] + "还亮着。你伸出手去，那件宝物已不再随你而来。";
  if (h?.legacy === "finishBook") return "听松山上，方才留下的那卷凝婴心得已经摊开了。有人在旁边另铺了一张纸。";
  if (h?.legacy === "oldStep") return "山门外的孩子们还围在你停步的地方。一个人蹲在石上画，几个人跟着比画。";
  if (h?.legacy === "nextYear") return "山门的题名石上只留下了你的名字。你用手指在空中写了最后一笔，那孩子仰起脸来。";
  if (h?.legacy === "passArt") return {
    blade: "演法台上，方才跟着你学剑的孩子正放慢最后一道剑光的去势。木剑尖上，雨珠飞散。",
    spring: "演法台上，那柄生出两片小叶的木剑还在。两片幼叶一开一合，恰似人在吐纳。",
    breath: "演法台的吐纳声顺风而下。起先参差不齐，过了一会儿，你听见了几道绵长的气息。",
  }[main];
  return "听松山的验脉灯亮了。新入门的弟子在台下等着，石阶一级高过一级。";
}

export function boyRoad(p: Page, r: Road): void {
  const {v, s, frame, has} = p;
  const h = v.homeward ?? {};
  const letter = letterIn(s,h.reply);
  const first = h.path?.[0];
  if (first && !first.startsWith("brook")) return previousBoy(p,r);
  if (h.answer) frame.music = "herb-lamplight";
  switch (r.at) {
    case "start":
      return r.beat("听松渡 · 水下有船",
        "岸上有人喊靠船。江中倒映着两艘药舟，一艘往岸边来，一艘仍往江心去。水下的少年回过头来，露出你当年的脸。", [
        ["brookPalm","把掌心贴到水上","palm"],
      ]);
    case "palm":
      return r.beat("听松渡 · 咱们走了多久",
        (letter?.turned ? "“阿禾看完了？”“正反两面，都看了。”" :
        h.petal?.startsWith("herb") ? "少年吸了吸鼻子。“爹晒的白芷！”" : h.petal ? "“阿禾还带着那只花篮么？”" : "") +
        tree(p) + "“离家多久了？”“已有" + formatLifeMonths(s.month) + "。”他看着你摊开的手。“这一路，你带回了什么？”", [
        ["brookTea",h.cup==="pour"?"请他尝尝陆迟那一盏茶":"让他看看青石渡","wish",(h.tea==="half"?"半盏茶映出少年陆迟。":"")+tea(p)],
        ["brookSword",has("heDead")?"给他看断剑留下的痕迹":"让他看看北台那一剑","wish",sword(p)],
        ...letter ? [["brookLetter",letter.turned?"让他看看拆信的阿禾":"给他看没寄走的「"+letter.keep.name+"」","wish",
          letter.turned?"阿禾翻过信纸。少年探出半个身子，一直看到她把信收好。":"你展开袖里那一半。“"+letter.keep.line+"”"]] as const : [],
      ]);
    case "wish":
      // Keep the original oath and any broken promise on the same screen as the answer.
      return r.decide("听松渡 · 若再启程", frame.story + "水里的你抬起头。“若再来一回，你还上船么？”");
    case "answered":
      frame.actor = "";
      return r.beat("听松渡 · 又一声靠岸",
        (h.answer==="boardAgain"?"水下的你往旁边挪了挪，给你腾出个座。":h.answer==="newRoad"?"水下的你探出脚，试了试浅滩。":"水下的你松了口气，朝你伸出一只手。") +
        "船头擦过倒影。“前辈，让一让！”一个背着药包的少年跳上岸，包里飘出半张江图。", [
        ["brookMap","接住江图，还给岸上的少年","ask"],
      ]);
    case "ask":
      return r.decide("听松渡 · 断在云里的江",
        "“我爹跑了一辈子船，只到这儿。我想学飞，把这条江画完。”他指着断在云里的河道，又摸出引荐帖。" +
        (has("proofDone") ? "帖角仍临着桑月的字。" : "") + "“前辈，山上……真有长生么？”");
    case "after":
      return r.beat("听松渡 · 第一笔", "一缕分念循着山风回到听松。" + hall(p) +
        "你收回分念。岸上的少年已在江图上添了一座山。“头一回飞到这儿，我就回来补这一段。”水下的你忽然松了缆绳。", [
        ["brookReach","向水里的自己伸出手","stamp"],
        ["brookBack","让出上岸的位置","stamp"],
      ]);
    case "stamp":
      return r.decide("听松渡 · 最后一张帖",
        (r.picked("brookReach") ? "掌心相贴，幼时的掌纹合进了你的手。江上只剩一艘药舟。" :
          "一双湿脚印走上岸，最后一步恰好落在你脚下。药舟与倒影已经同向了。") +
        "岸上的少年双手捧起引荐帖。最后一缕分念悬在印下。");
  }
}

function previousBoy(p: Page, r: Road): void {
  const { s, v, b, frame, has } = p;
  const h = v.homeward ?? {};
  const pick = (id: string) => r.picked(id);
  const years = formatLifeMonths(s.month);
  // A saved reply to the old, shorter visit has no river map or reflection.
  if (h.path?.[0] === "~:after") return r.decide(frame.title, frame.story);
  if (h.answer) frame.music = "herb-lamplight";
  switch (r.at) {
    case "start":
      return r.beat("听松渡 · 水下有船", "雨丝落在听松渡。你从云中望下去，一艘药舟正往岸上靠，水里却有一艘往江心去。岸上人都在招呼船家，谁也没瞧见底下那一艘。最后一缕分念就系在它的缆绳上。", [
        ["boyRain", "停住江心一尺雨，照船头", "wake"],
        ["boySound", "闭目，循缆绳听水下的动静", "wake"],
      ]);
    case "wake": {
      const see = pick("boyRain");
      const start = see
        ? "雨珠悬在水面。底下那艘船被大浪顶起，白沫中忽然露出半张少年的脸。"
        : "橹声底下还藏着一声脆响。缆绳断了，篓子撞在舷边。你睁眼往水下看。";
      const motion = b.flags.boat ? "船工滑出去半个身子，少年两手死死攥着他的腕子。" : b.flags.rope ? "少年已经扑到篓边。青线勒进肉里，他用指甲挑松那枚铜扣。" : "少年伏在船头，怀中紧紧护着从故乡带来的药包。";
      return r.beat("听松渡 · 那一双手", start + motion + "你低头一看，自己的手指也蜷了起来。", [
        ["boyPalm", "把掌心贴到水上，与他对一对", "height"],
        ["boyHeight", "引故乡梨树的影子入江", "height"],
      ]);
    }
    case "height": {
      const same = pick("boyPalm") ? "两只手一大一小，掌纹却一道不差。" : "少年扒住船舷。“这棵树，我家也有！”";
      return r.beat("听松渡 · 梨树作尺", same + tree(p) + "那是当年上船的你。他把脸凑近水面。“咱们出门多久了？”", [
        ["boyAge", "“从那一日算起，已过" + years + "。”", "homeVoice"],
        ["boyTree", "让他看着旧刻，数过一树春秋", "homeVoice"],
      ]);
    }
    case "homeVoice": {
      const first = firstAnswer(s.qiJourney.narrative?.motive, "ferry");
      const time = pick("boyTree") ? "花开花落，转眼已过" + years + "。" : "他扳着手指，才数了一会儿，手就停了。";
      return r.beat("听松渡 · 临行那日", time + (first ? "临行那日，" + first : "风一吹，药包散出晒透了的白芷香。") + "水下的人摸着背带。“上了山，咱们也有能说这些话的朋友么？”", [
        ["boyLu", "“有个使剑的，叫陆迟。”", "friend"],
        ["boyQuay", "让他从江里望一眼青石渡", "friend"],
      ]);
    }
    case "friend": {
      const lost = s.month - luLife(s).end;
      const time = lost > 0 ? "“他还在么？”“陆迟过世，已有" + formatLifeMonths(lost) + "了。”少年抬起的手悬在半空。" : lost === 0 ? "“陆迟这个月才走。”少年把手放下了。" : "“他有他自己的路要走。”少年往岸边张望。";
      return r.beat("听松渡 · 青石渡那一岸", (pick("boyLu") ? "少年跟着念了一遍他的名字。" : "你指向岸边。“我在这里看过一位故人。”") + tea(p) + time, [
        ["boyAskBlade", has("heDead") ? "“也有人，再见时只剩一把断剑。”" : "“还有些人，相逢就要拔剑。”", "court"],
        ["boyShowBlade", "把北台的剑痕给他看", "court"],
      ]);
    }
    case "court":
      return r.beat("听松渡 · 剑光尽处", sword(p) + (pick("boyAskBlade") ? "“那一回，你怕不怕自己也回不来？”" : "“山上的剑这么快，你也有来不及的时候么？”") + "你把掌心慢慢摊开。水里又只剩一双空手。", [
        ["boyScar", "告诉他碎丹那夜，你怎样过的心关", "life"],
        ["boyLimit", "让他看见元婴身上的岁月", "life"],
      ]);
    case "life": {
      const memory = v.heart?.choice === "cut" ? "“碎丹那夜，我一剑斩破旧事化成的影子。”少年看了看自己，又看看你的手。“那我呢？”" : v.heart?.choice === "carry" ? "“碎丹那夜，我认下了心魔照出来的事。第一道雷落下时，掌心就这样摊着。”少年也试着松了手。" : "“碎丹时，三道雷一道接一道。有那么一刻，我连自己的呼吸都听不见。”";
      const time = "元婴立在掌心，身上流过了" + years + "的江水。你让他看清最后一寸光。“这一身修为，也有寿尽的时候。”";
      return r.beat("听松渡 · 少年一问", (pick("boyScar") ? memory : time) + "江面慢慢静了。水下的少年终于抬眼。“后来……你求到长生了吗？”", [
        ["boyYears", "“还没有。我还想往前走。”", "wish"],
        ["boyCost", "“我也有寿尽的一天，只是比旁人迟些。”", "wish"],
      ]);
    }
    case "wish":
      return r.decide("听松渡 · 若再启程", frame.story + (pick("boyYears") ? "“那……咱们还求当年所求的么？”" : "“早知道这些，你还上这条船么？”"));
    case "answered":
      frame.actor = "";
      return r.beat("听松渡 · 两只药包", (h.path?.[0] === "~:answered" ? "药舟的倒影里，少年时的你正望着岸上。" : h.answer === "boardAgain" ? "水下的你往旁边挪了挪，给你腾出个座。" : h.answer === "newRoad" ? "水下的你把脚探出船舷，试了试浅滩的深浅。" : "水下的你笑了，手掌贴着水面，和你的掌纹合在一起。") + "“前辈，让一让！”身后一声喊。你回过头，药舟已靠岸，又一个少年背着药包跳下来，鞋底溅了你一身水。", [
        ["boyPack", "托住他肩上快滑下来的药包", "riverMap"],
        ["boyStep", "让开石阶，问他要去哪里", "riverVoice"],
      ]);
    case "riverMap":
      return r.beat("听松渡 · 半张江图", "他稳住包袱，忙向你道谢。包角散出半张图，墨线从听松渡起，一直往上游去，到了云中便断了。“我搭了三回药舟，都只走到这儿。船家说上头的水是从天上来的。”", [
        ["boyGap", "“这半张图，是你自己画的？”", "spring"],
        ["boyHigh", "带他借一息神念，向云上看", "spring"],
      ]);
    case "riverVoice":
      return r.beat("听松渡 · 江从何来", "“去山上学飞。”他指着半空。“前辈方才从云里下来，瞧见这条江从哪儿来的么？”他从药包里翻出半张图。沿江标了许多细字，每一个拐弯都画了两遍，最上头却空着。", [
        ["boyTurn", "“同一道弯，怎么画了两遍？”", "spring"],
        ["boySky", "以一捧江水照出云上的河道", "spring"],
      ]);
    case "spring": {
      const glimpse = pick("boyHigh") || pick("boySky");
      return r.beat("听松渡 · 看不见的江源", (glimpse ? "山川在他眼里缩成一掌大。只一息，他就把眼睛闭上了。“太快了！连我家门前那个弯，我都没认出来。”" : "“涨水时走一趟，落水时再走一趟。有的山，换个时候就不往江里淌水了。”他用指甲比给你看。") + "“我要一段一段飞过去，把江源画完。”", [
        ["boyTeach", "“上山以后，你想学哪一门本事？”", "book"],
        ["boyTell", "把你方才在听松山留下的事告诉他", "book"],
      ]);
    }
    case "book":
      return r.beat("听松渡 · 山门那边", hall(p) + (pick("boyTeach") ? "“先学认路。飞得再快，认错一座山，整条江就接不上了。”" : "他对着山顶望了望。“那我画完这张图，也能留一份在山上么？”") + "他从衣襟里取出一张引荐帖。", [
        ["boyInk", "替他遮雨，看看引荐帖", "ask"],
        ["boyPaper", "“要等多少年，你算过么？”", "ask"],
      ]);
    case "ask":
      return r.decide("听松渡 · 山上可有长生", (pick("boyInk") ? "雨停在离纸半寸的地方。他把江图和引荐帖并排递过来。“我爹跑了一辈子船，才到这张图的尽头。”" : "他屈起指头算了一遍，又算一遍。“若只活到我爹那个岁数，只怕连这一半都画不完。”") + (has("proofDone") ? "帖角照着旧样临的字，落款仍是桑月。" : "纸角已叫他捏湿了。") + "他抬起脸。“前辈，山上……真有长生么？”");
    case "after":
      return r.beat("听松渡 · 他的第一笔", (h.child === "writeBack" ? "他抄完你写的往事，指着半张江图。“前辈，您说路长，这儿还能添多少座山？”" : h.child === "leaveSpace" ? "他在纸背写下今日的日子，余下的地方一笔也没动。“头一回飞到没见过的山，我就记在底下。”" : "他沿着你折过的纸角，将半张江图也折了起来。再展开时，那道折痕正好指向云外。") + "水下的少年也探过头来。两张脸一上一下，都在等你。", [
        ["boyChart", "只点出图上缺的第一道弯", "own"],
        ["boyFold", "把江图转正，交回他手里", "own"],
      ]);
    case "own":
      return r.beat("听松渡 · 这一程由谁走", (pick("boyChart") ? "你在纸上虚虚一点。少年提起笔，却只落了个小圈。“涨水那一趟还没去过。等走过两回，我再把线接上。”" : "他把图叠得正合掌心，塞进贴胸的口袋。“明年这时候，我先去看看那条断在云里的河。”") + "水下的你忽然松开了缆绳。“他要找的，跟咱们不一样啊。”", [
        ["boyReach", "向水里的自己伸出手", "stamp"],
        ["boyBack", "给当年的自己让出上岸的地方", "stamp"],
      ]);
    case "stamp":
      return r.decide("听松渡 · 最后一张帖", (pick("boyReach") ? "水下的小手搭上来。掌心相贴的一刻，江上只剩一艘药舟。你低头，幼时的掌纹一点点合进了自己的手。" : "一双湿脚印从水里走上来，最后一步恰好落在你脚下。再看江中，药舟与它的影子已经同向了。") + "岸上的少年双手捧起引荐帖。最后一缕分念悬在印下。");
  }
}
