import type { Page } from "./page";
import type { Road } from "./road-chapter";
import { chiRoad } from "../second-volume/return-visits";
import { luLife } from "../timeline/cultivators";
import { formatLifeMonths } from "../progression/cultivation";
import { prior } from "../relationships/visits/record";
import { ferryCast, ferrySpar } from "./ferry-spar";

// 青石渡。听潮剑停在第三声，留给两岸的人各走半招。
function oldLetter({ s, has }: Page) {
  if(s.second!.flags.litShrine)
    return "旧山祠的归灯还亮着。"+(s.second!.flags.leafProof?"引灯叶压在陆家的回信下，叶脉里还照得见陆父背着伤者的影子。":"渡口新挂了一串铜铃，响起来，正是那年废驿里的一长一短。");
  if (s.journey.maps.sea === 3)
    return "陆家的信匣里还夹着一张副联。那行「转交母亲」，墨迹比旁处深。你当年替他把父亲的平安信送回了家。";
  if (s.journey.maps.sea === 2)
    return "你摸到袖中那层旧蜡。守灯人亲笔写了报平安的信。陆家的门就在渡口，信却一直没送进去。";
  if (has("inkLetter"))
    return "你记得古渡石匣里那封未寄的信。陆父的名字下，有一道极淡的水印。展平了看，正是眼前这条回家的水路。";
  if (s.second!.flags.sentChart)
    return "当年你往这里寄过一张图。那时你还要把灵墨研得极细，才能让两道潮痕隔着山海发一点微光。";
  if (s.second!.flags.returnBlade)
    return "渡边的旧木上留着你当年辨潮的剑意。才凝丹时，照亮这一尺，须得提足一口丹元。";
  return "陆家收信的木匣换过好几回了。铜鼻子下方留着一道细缝，走水路的人把归期写在纸角，露在外头。";
}

function oldHands({ b }: Page) {
  const f = b.flags;
  if (f.mail) return "那年你教陆迟回锋，他怕忘了翻腕，连拎起茶壶时都要在空中比一比。";
  if (f.arm) return "你还记得他把你送的护腕扣紧，一边甩手试松紧，一边朝雾岭走。";
  if (f.invited) return "陆迟替你添半盏茶，约定十年后青石渡见。那会儿你们算起十年来，还要掰着指头。";
  if (f.trust) return "你替陆迟按住伤口时，他还认得你手上的绳印，提起山祠里你拉他的那一下。";
  return "当年在山祠里见过的那双手，你还认得。指节粗，握住东西，拇指总要在食指上压两下。";
}

function bottle({ b, s }: Page) {
  const f = b.flags;
  if (f.chiDebt) return "两枚指印压在一处。你应过他，若只有一枚筑基丹，便让他先用。后来那枚丹归了你。这笔旧债，至今也没有划去。";
  if (f.fail) return "旧伤发作，药散在了炉里。你记得那一炉之后，听潮剑的起手低了些。渡边的姑娘使起这招来，手肘也贴着肋下。";
  if (f.repaid) return "迟来的那枚筑基丹，终究交到了陆迟手里。你记得那天，丹瓶在两只手里换了个位置，一眨眼就过去了。此前等它的日子却长。";
  if (f.gift) return "青石遗府里，你把那枚筑基丹留给了陆迟。那时两人都拿不准，空下来的这只手，要到哪年才能再握住一枚丹。";
  if (f.map && !f.alone && s.story.choice === "self")
    return "那年你们一同入府，一同出来。丹在你手里。你低头看自己的手掌，掌中连当初托住丹瓶的那层厚茧都已褪尽。";
  if (f.map && !f.alone) return "当年一同闯过青石遗府，你们带回来一张方子。纸上字太挤，得把两个人的灯凑到一处，才好看清末尾的分量。";
  return "独自走青石遗府的石梁时，脚下每一声都是自己的。过了这么多年，隔着一江水，你还数得清那几步。";
}

function oldFerryRoad(p: Page, r: Road): void {
  const { s, v, b, frame, has } = p;
  const lu = chiRoad(s);
  const together = !lu.lost && !lu.traveling && !lu.retreating && !lu.distant;
  const blade = s.story.luchi === "foundation";
  const elapsed = s.month - luLife(s).end;
  const fromWater = r.picked("chiRiver");
  const named = r.picked("chiName");
  const pair = r.picked("chiPair");
  const carried = r.picked("chiCarry");
  const banner = prior(s, "banner");
  const atTable = ["table", "decide", "after", "send", "leave"].includes(r.at);
  if (!atTable) {
    frame.actor = "";
    // A familiar ferry tune surfaces with Lu's keepsakes. The rhythm
    // picks up during the two-bank exchange and recedes at the tea table.
    frame.music = ["edge","boat","grip","name","learn","pill","speak","letters"].includes(r.at)
      ? "ferry-letter"
      : ["far","near","sound","pair","solo"].includes(r.at) ? "green-stone" : "one-brush";
  }

  switch (r.at) {
    case "start": {
      const arrival = lu.lost
        ? (elapsed ? "陆迟故去已有 " + formatLifeMonths(elapsed) + "。" : "陆迟这个月寿尽了。") +
          (blade ? "渡亭里，断剑磨成的裁信刀压着一页旧纸。" : "他练剑的石墩还在，旧痕上叠满新痕。")
        : together ? "陆迟在渡亭支起了小炉，伸手朝你比了个噤声的手势。" : lu.message;
      r.beat("青石渡 · 潮来三声", arrival +
        "江上两声剑鸣，一远一近。第三道浪打上来，剑声却断了。你散在江心的那一念，偏在这时动了一下。" +
        (v.homeward?.pear === "keepPear" ? "袖中那张拓纸轻轻一响。" : "一股炒茶的香气随风过来。"), [
        ["chiRiver", "分念入江，循剑音逆流", "river"],
        ["chiStone", "敛去灵光，踏上青石阶", "bank"],
      ]);
      return;
    }
    case "river":
      r.beat("水底 · 两道白线",
        "江底极静。你放出两缕神识，各衔住一道余音。头一道在石罅中打了个旋，第二道擦着水草过去，齐齐指向渡亭。第三重浪底，只有一串细小的气泡。最小的那颗，照得出一片天。", [
        ["chiRipple", "托起气泡，照一照水面", "edge", "泡影里，一双湿鞋踩上石阶。"],
        ["chiWave", "把两道余音放回潮里", "edge", "涟漪绕过石阶，在同一级台阶两端各亮了一下。"],
      ]);
      return;
    case "bank":
      r.beat("石阶 · 两双鞋",
        "青苔长到水线上便断了。有人在这里练步，石头上磨出两处浅窝，隔着一臂远。一头的脚印朝江心去，另一头却朝岸上来，鞋底的花样也不同。几条小鱼在积水中摆尾，脚尖一近，倏地散开。", [
        ["chiFoot", "踩着朝江心去的脚印走", "edge", "你踏到最后一步，恰把另一处空位让了出来。"],
        ["chiTurn", "循着上岸的脚印回身", "edge", "这一转，江上的两道剑音正好从你肩头擦过。"],
      ]);
      return;
    case "edge": {
      const object = lu.lost
        ? blade
          ? "你追到那把裁信刀前。陆迟冲击金丹那年，丹纹散在第三道潮声里，剑也短了半寸。刀下旧纸的末页只写了四个字，「别等满潮」。"
          : "石墩上最深的三道痕，是陆迟练剑留下的。练满千遍，便添一道。后来他在灯塔下足足练了七年的收势，一次也没拔剑。"
        : together
          ? "炉边那人拿蒲扇压了压火，扇柄在膝上连点两下。第三下悬在半空。他朝阶下努一努嘴，等你去看。"
          : "渡边挂着一把给过路人试手的木剑。拇指按住的地方磨得又薄又亮，剑尾缠着的几道麻线，尽是江水的腥气。";
      r.beat("听潮 · 收势", object + "一根竹篙点上石沿。有人问道，“客人也会这一手？”", [
        ["chiAsk", "“这最后一声，怎么没响？”", "boat", "船边探出一张晒得黝黑的脸。"],
        ["chiHand", "照着头两声比给她看", "boat", "你并起两指，篙头那滴水跟着画了道弧。"],
      ]);
      return;
    }
    case "boat":
      r.beat("摆渡人 · 一篙作剑",
        (r.picked("chiAsk") ? "“您也在等第三声呀。”" : "“对，就这么起手。您再看我这招。”") +
        "撑船的姑娘把竹篙当剑，平推，斜挑，到了第三下，右手忽然空了。篙尾打了个转，眼看就要落进水里。她偏不去捞。倒是你的食指，先一步搭上了拇指。", [
        ["chiCatch", "伸手接过篙尾", "grip", "竹篙落进手里。她松开五指，笑了。"],
        ["chiHold", "以一线灵力悬住竹篙", "grip", "竹篙悬在两人之间。她试着推了推，篙头纹丝不动。"],
      ]);
      return;
    case "grip":
      r.beat("半篙 · 接手",
        (r.picked("chiCatch") ? "“这下倒接得准。平日里我爹站您那儿。”" : "“好本事！可这么攥牢了，下一人怎么接呢？”") +
        "她把竹篙横放在膝上，照着方才的手势又握了一回。" + oldHands(p), [
        ["chiName", "“我跟陆迟，早年就认识。”", "name", "姑娘翻过竹篙，篙底刻着个小小的「陆」字。"],
        ["chiLearn", "“这一路篙法，是跟谁学的？”", "learn", "姑娘朝对岸一指，江雾里藏着一片芦苇荡。"],
      ]);
      return;
    case "name":
      r.beat("渡边 · 说起陆迟",
        (lu.lost
          ? blade ? "“听潮十二式，就是守灯人从他手里学来的。您……那您得有多大年纪？”"
            : "“我爹说，那石墩是陆迟留给船上人的。您认得他？”她仰起头，重新打量了你一遍。"
          : "“原来是陆家的相识。他们说修行人赶路，抬脚就能过江。”姑娘低头瞧了瞧你鞋底的泥。") +
        "她取下腰间的小瓷瓶，拔了半天，才把茶叶倒出来。", [
        ["chiTea", "替她拢住风里的茶叶", "pill", "你捧起那几片卷曲的茶叶，指腹沾上一点青末。"],
        ["chiJar", "问她为何用丹瓶装茶", "pill", "“口小，船摇起来也洒不出几片。您瞧，还是旧物好用。”"],
      ]);
      return;
    case "learn":
      r.beat("渡边 · 师承",
        "“爹教的，爹跟我阿婆学的。”她掰着手指算到第四辈，便笑了。" +
        (lu.lost && blade ? "“再往前得问守灯的师父。他们有十二式，我们只用这一式。”" : "“再往前，就得问这条江了。”") +
        "她从怀里摸出一只装茶的旧丹瓶，朝掌心磕了磕。", [
        ["chiSlip", "替她叠张盛茶的纸", "pill", "她把纸角折起，抹了抹手。"],
        ["chiLid", "拿指节轻叩瓶口", "pill", "几片茶叶打着旋儿飘下来，瓶中还剩一片。"],
      ]);
      return;
    case "pill":
      r.beat("青石遗府 · 一枚丹", bottle(p) + "姑娘向你递来茶叶。“您那会儿，也在这里等过船？”", [
        ["chiTruth", "说起当年那趟青石遗府", "speak", "你拈起一叶茶梗，搁在摊开的掌心。“那时，有座石梁……”"],
        ["chiPage", "指给她看陆家收信的地方", "letters", "“水急的时候，连封信也得等上好几趟船。”"],
      ]);
      return;
    case "speak":
      r.beat("江上 · 一席话",
        (b.flags.chiDebt ? "“我欠他一枚丹。”你伸手蘸了江水，在石上按下指印。姑娘没来替你擦，蹲在一旁，看它慢慢干。"
          : lu.given ? "“丹给了他。后来我才知道，拿到丹，离踏过那道关还有好远。”姑娘低头，把瓶里的最后一片茶也倒了出来。"
            : "你从石梁下的水声说起。姑娘听到一半就挪近些，把竹篙横在石上，照着你说的地方比量那一步有多宽。") +
        "她正要再问，对岸桅上忽地挑起一面小旗。", [
        ["chiFar", "分一念，去看对岸的旗", "far"],
        ["chiBow", "踏上船头，看她如何应旗", "near"],
      ]);
      return;
    case "letters":
      r.beat("渡口 · 收信处", oldLetter(p) + "姑娘顺着你手指的去处看了一阵。“那边也在等呢。”对岸有人升起了小旗，旗角一闪，又没入江雾。", [
        ["chiSight", "以神念越江，借对岸的风听潮", "far"],
        ["chiDeck", "随她上船，沿旧日的水路望去", "near"],
      ]);
      return;
    case "far":
      r.beat("两岸 · 先听见的人",
        "神念渡江的一刹那，对岸的潮声先到了。一个老船工举起半截短篙，眼睛望着这边。江心水雾重，他看不清姑娘的手，便把耳朵贴在空心的竹节上。篙头也缠着一截磨白了的布。", [
        ["chiTap", "隔着水面，轻叩老人的篙头", "sound", "老人抬头，回了两声，极轻，极脆。"],
        ["chiFog", "在水雾里让出一线天光", "sound", "他看见自家船头，伸手比了个接篙的架势。"],
      ]);
      return;
    case "near":
      r.beat("船头 · 最后半步",
        "姑娘把竹篙的一端浸入江中，另一端抵住耳朵。江风鼓满了衣袖。你听见两声极细的响动，从竹节里传出来。她一下站直了。“爹在那头，问我可有伴。”她挪开身子，腾出半块船板。", [
        ["chiListen", "借她的竹篙听一听", "sound", "竹节里两记轻叩，恰好叠上江心的剑鸣。"],
        ["chiStep", "站到她让出的空位上", "sound", "船身一沉，篙尾自然落到你掌边。"],
      ]);
      return;
    case "sound":
      r.beat("一江 · 隔水传剑",
        (fromWater ? "先前水底那两道白线，一头牵着这只船，一头直抵对岸。" : "两处脚窝隔着一臂，恰好容两个人换一次手。") +
        "如今你一念能照遍两岸。神识轻轻一抖，江上浮出半道剑光，末梢还空着，恰如她方才松开的手。", [
        ["chiPair", "将剑光送到她手边，等她接", "pair", "“照你平日的走法来。慢些也无妨。”"],
        ["chiAlone", "一念留在此岸，一念去对岸接剑", "solo", "刹那间，两岸的脚印，都落在了你的足下。"],
      ]);
      return;
    case "pair":
      r.beat("第三声 · 迟了半息",
        "姑娘伸篙去够，差了半寸。你将剑光往回送了送。她用篙尾一挑，那道剑光从江面跳起，擦过对岸老人的竹节。第三声终于响了。迟了半息，带着一声笑。“您这剑，原来肯等人的！”", [
        ["chiCarry", "收起这迟了半息的剑音", "table"],
        ["chiScatter", "松手，让剑音沿江传下去", "table"],
      ]);
      return;
    case "solo":
      r.beat("第三声 · 分念两岸",
        "隔着江，你自己接住了自己递出的那一剑。三声一般齐整，水面平得看不出一条船走过。姑娘听了听，举篙在船沿补敲了一声。“这一下，算我的。”白亮的水线在她脚下打了个小结。", [
        ["chiCarryFour", "将她添的这一声也收入袖中", "table"],
        ["chiRelease", "收回剑光，让余音留在江上", "table"],
      ]);
      return;
    case "table": {
      const place = lu.lost
        ? blade ? "裁信刀旁空着一只茶盏，杯口朝下。屋檐上的水滴答落在盏底。" : "石墩旁搁着一只空茶盏，盏底有个浅浅的「陆」字。"
        : together ? "陆迟掀开炉盖。“总算舍得上来了。方才那一声，我可听得清楚。”" : lu.message;
      r.beat("渡亭 · 茶将沸", place +
        (named ? "姑娘给你让出桌边的长凳。“我去接爹。您慢慢坐。”" : "姑娘放下茶叶，提着竹篙往船头去了。") +
        "你把手搁在桌沿，江心那缕分念一动，瓷盏便跟着颤了一下。", [
        ["chiBrew", "掌心引火，煮一壶旧茶", "decide", "壶嘴冒出一小缕白汽。"],
        ["chiClear", "拂去盏上水汽，望一回江心", "decide", "窗外船影落进了盏底。"],
      ]);
      return;
    }
    case "decide":
      r.decide("青石渡 · 茶已温",
        (lu.lost
          ? (b.flags.chiDebt ? "那两枚未划去的指印，还在旧纸上。" : blade ? "一行「别等满潮」，正压在刀下。" : "石墩上，又多了一道浅浅的新刻。")
          : together ? "陆迟把壶推到你跟前。“这一回你来。茶叶少搁几片。”" : "陆家门前静悄悄的。") +
        (has("cable") ? "第四舟的红绳系在亭外。" : has("carved") ? "亭外立着第四舟的旧碑。" : "") +
        "江心那缕分念回到桌前，悬在你伸出的手上。");
      return;
    case "after": {
      const end = v.homeward?.cup;
      const left = end === "nameSword" ? "姑娘从水上回望，隔着一江水，也看清了那两个字。"
        : end === "traceSword" ? "袖中拓纸贴着小臂，随着脉搏轻轻一动。"
        : end === "oldKnot" ? "第四舟的旧事还在岸上，船已走远。"
        : end === "oldPact" ? "旧药签合拢，纸沿沾着一点茶香。"
        : together ? "陆迟把杯子倒扣在桌上。“好茶。下回还在这儿喝。”"
        : "风把最后一片茶叶吹到桌沿，你用一指按住了它。";
      r.beat("潮落 · 一声回信", left +
        (carried || r.picked("chiCarryFour") ? "你屈起手指，袖里藏着的那一声也跟着响了起来。" : "隔了好一阵，江下游还有人用竹篙敲出方才的调子。") +
        "对岸小旗又动了。", [
        ["chiAnswer", "回她一声，送船离岸", "send", "你用指节轻敲桌沿。桌上的瓷盏响了一下。"],
        ["chiQuiet", "按下袖中剑气，听她自己起手", "send", "风卷起一角船帆。姑娘转过身，迎着风站稳了。"],
      ]);
      return;
    }
    case "send":
      frame.actor = "";
      r.beat("江心 · 归舟",
        (r.picked("chiAnswer") ? "你的剑音先走了一程，竹篙随即敲在船边。" : "你垂下手。江上第一声，果然从她的竹篙上传了出来。") +
        (banner
          ? banner.pick ? "渡外六道活扣一齐绷紧，最小的飞舟从风眼里荡了出来。" : "领舟听见末舟回铃，七盏阵灯一齐亮起。"
          : "她爹在对岸挥篙，一道银亮的水痕从芦花深处直划过来。") +
        "两岸的声音在江心碰了个正着。", [
        ["chiLook", "回身看渡亭", "leave", "你沿石阶走下，江水刚好漫过鞋底。"],
        ["chiMist", "乘潮升到云上，再听一回", "leave", "你借着这一声踏出江雾，水光渐渐远了。"],
      ]);
      return;
    case "leave":
      frame.actor = "";
      r.leave("循剑鸣，往北台去", "青石渡 · 过江",
        (r.picked("chiLook") ? "回头看去，渡亭已隔了半江。" : "云下的两条船，已小得像两片茶叶。") +
        (pair ? "第三声仍慢了半息。你也慢了半息，等那声落稳，才踏出下一步。" : "三声过后，果然又多出一声。你用指尖在袖里和了一下。") +
        "更远处，北台传来一声金铁相击的长鸣。");
  }
}

// Saved journeys already on the old crossing must replay their own first beat.
export function ferryRoad(p: Page, r: Road): void {
  const { s, v, frame, b } = p;
  const first = v.homeward?.path?.[0];
  if (first && !first.startsWith("staff")) return oldFerryRoad(p, r);
  const legacy = first === "staffRiver:ferrier";
  const lu = chiRoad(s);
  const blade = s.story.luchi === "foundation";
  const here = !lu.lost && !lu.traveling && !lu.retreating && !lu.distant;
  const elapsed = s.month - luLife(s).end;
  const memorial = lu.lost
    ? (elapsed ? "陆迟故去已有 " + formatLifeMonths(elapsed) + "。" : "陆迟这个月寿尽了。") +
      (blade ? "裁信刀还压着旧纸。" : "石墩上添了几道新痕。")
    : here ? "陆迟在渡亭煮茶。" : lu.message;
  const phase = r.at;
  if (!["tribute", "after"].includes(phase)) frame.actor = "";
  if (["start", "ferrier", "lesson", "catch", "miss"].includes(phase))
    frame.music = "one-brush";
  if (["young", "cross", "spar", "quiet"].includes(phase))
    frame.music = "long-reunion";
  switch (phase) {
    case "start":
      r.beat("青石渡 · 听潮", memorial + "摆渡的姑娘平篙、斜挑，最后一收，竟是陆迟的听潮剑。", [
        [legacy ? "staffRiver" : "staffWatch", "走近看她收篙", "ferrier"],
      ]);
      break;
    case "ferrier":
      r.beat("半篙作剑", "“您也会？这第三式，我一个人使不出来。”她把竹篙一转，空出半步。", [
        ["staffHand", "循她的腕势试一回", "lesson"],
        ["staffLearn", "“这是谁教你的？”", "lesson"],
      ]);
      break;
    case "lesson":
      r.beat("两个人的一招", r.picked("staffLearn")
        ? (lu.lost && blade ? "“守灯的师父说，陆迟传下十二式。我爹只教我这一式。”" : "“爹教的。他说，先学会把手松开，才有人接得住。”")
        : oldHands(p), [["staffWave", "分念入水，接她第三式", "catch"]]);
      break;
    case "catch":
    case "miss": {
      const head = ferryCast(s) === "staffParry";
      r.beat("听潮第三式", phase === "miss"
        ? (head ? "篙头从你掌下滑走。“看上头。水珠一落，您就顺着它卸力。”" :
          "篙尾一顿，擦过了你的手。“看下头。水珠一落，您就挑起来。”")
        : "“眼睛跟着篙走。哪头落了水珠，您就接哪头。”她收篙一抖。", [
        ...(head || legacy || phase === "catch" ? [["staffParry", "接篙头，沉腕卸力", head || legacy ? "young" : "miss"] as const] : []),
        ...(legacy && phase === "catch" ? [["staffDrop", "篙尾落水", "miss"] as const] : []),
        ...(!head || legacy || phase === "catch" ? [["staffSweep", "接篙尾，翻腕回挑", !head || legacy ? "young" : "miss"] as const] : []),
      ]);
      break;
    }
    case "young":
      r.beat("江上 · 当年少年", (r.last === "staffParry" ? "你顺势沉腕。" : "你翻腕挑起篙尾。") +
        "分念追着一滴水落进江心。那头有人喊你的名字。“" + s.name + "！接剑！”", [
        ["staffSword", "出剑，接完那半招", "cross"],
      ]);
      break;
    case "cross": {
      const pill = lu.given || b.flags.chiDebt || b.flags.fail || (b.flags.map && !b.flags.alone);
      const letter = s.journey.maps.sea >= 2 || p.has("inkLetter");
      const words = b.flags.mail ? "当年你教他的回锋，如今从他掌中递了回来。"
        : b.flags.arm ? "剑锋相触。少年腕上，还是你留给他的那副护腕。"
          : b.flags.chiDebt ? "两剑交错。那张字据，两枚指印，连你按偏的地方都看得分明。"
            : b.flags.repaid ? "少年把丹瓶攥得紧紧的。那一枚丹，终究赶上了。"
              : lu.given ? "他伸过来的那只手，你曾亲手放进去一枚筑基丹。"
                : b.flags.invited ? "“十年之约，青石渡见。”你还能听见当年的那一句。"
                  : lu.tale;
      r.beat("陆迟 · 剑锋相接",
        r.last === "staffBottle" ? bottle(p) : r.last === "staffLetter" ? oldLetter(p) : words, [
        ["staffMatch", "压回炼气，再同他斗一场", "spar", "", "只动分念，不耗丹药，不伤本身"],
        ...(pill && !r.picked("staffBottle") ? [["staffBottle", "当年入府", "cross"] as const] : []),
        ...(letter && !r.picked("staffLetter") ? [["staffLetter", "雾海家书", "cross"] as const] : []),
        ...(legacy ? [["staffBlade", "与他平分这半招", "quiet"] as const] : []),
        ["staffYield", "让他赢这半招", "quiet"],
      ]);
      break;
    }
    case "spar": {
      const bout = ferrySpar(s, r.path);
      r.beat(bout.title, bout.line, bout.options);
      break;
    }
    case "quiet":
      r.beat("潮声落尽", (r.picked("staffYield") ? "剑尖沾衣便收。“让我的？下回可得来真的。”" :
        r.picked("staffSalute") ? "少年也学你一揖，抬起头来，还在笑。" : "两剑抵在一处，谁也没退。") +
        (lu.lost ? "水影散了。渡亭里，朝江的位子空着。" : here ? "水影散了。亭里有人催你。“茶凉了！”" : "水影散了。渡亭的茶还温着。"), [
        ["staffTable", "收剑，回渡亭", "tea"],
      ]);
      break;
    case "tea":
      r.beat("渡亭 · 一壶茶", here ? "“茶叶少搁两片。”陆迟把自己的杯子推到你面前。"
        : b.flags.invited ? "那年他替你添了半盏。今日，换你来斟。"
          : blade && lu.lost ? "裁信刀下，末页只留了四个字。「别等满潮」。"
            : "你把朝江的杯子翻过来，用袖口拭净杯沿。", [
        ["staffTea", "为陆迟斟茶", "tribute"],
        ["staffHalfTea", "只斟半盏", "tribute"],
      ]);
      break;
    case "tribute": {
      const tea = p.list.find(a => a.id === "pour");
      if (tea) tea.text = here ? "举杯，与陆迟相碰" : lu.lost ? "陪他坐到潮落" : "把这盏茶留在窗前";
      const half = r.picked("staffHalfTea");
      const cup = half
        ? here ? "半盏刚好。陆迟一把接过茶壶。“下半盏，归我。”"
          : b.flags.invited ? "正好半盏。那年陆迟手里的壶嘴，也是在这里停下的。"
            : "你斟到一半就停了。空下的半盏，正好盛住江心一轮月。"
        : here ? "茶刚斟满，陆迟便低头吸了一口，直喊烫。" : "你把茶续到杯沿。风一吹，茶水漫过对座那一边。";
      r.decide(half ? "青石渡 · 半盏茶" : "青石渡 · 茶已满", cup + "江心的分念落回掌中。" +
        (v.marks.includes("cable") ? "檐下，第四舟的红绳随风轻摆。" : v.marks.includes("carved") ? "第四舟的碑就在亭外。" : ""));
      break;
    }
    case "after":
      r.leave("循剑鸣，往北台去", "青石渡 · 过江",
        "两声剑鸣，一远一近。第三声慢了半息，这回有人接住了。");
  }
}
