import type { State } from "../world";
import { cultivationStageIndex } from "../progression";
import { currentOffice, hasExperience, hasOldRoad } from "./rules";
import { recentDutyResponse } from "./duty-response";

export function handedBackOffice(s: State) {
  return !currentOffice(s) && s.recognition.deferred &&
    s.recognition.appointments.some(a => a.affiliation === s.journey.branch);
}

function recentDeed(s: State) {
  return [...s.recognition.deeds].reverse().find(d =>
    d.affiliation === s.journey.branch && (!s.realm || d.tier > 0));
}

export function recognitionGreeting(s: State, recent = recentDutyResponse(s), returned = handedBackOffice(s)): string {
  const branch = s.journey.branch;
  const office = currentOffice(s);
  const r = s.recognition;
  if (recent) return recent;
  if (returned) {
    if (s.realm === 1) return {
      dan: "行牌我收好了。你安心去闭关吧，药炉这边还有我呢。",
      jian: "行牌我收好了。等你出关，来剑院试试我新排的剑阵。",
      none: "行牌我收好了。下次灵脉再有异动，我把阵图给您送去。",
    }[branch];
    if (s.realm >= 2 && branch !== "none") return "行牌收好了。如今领队的是你师弟，来，坐下喝盏茶。";
    if (branch === "dan") return "行牌我收好了。你安心去闭关吧，药炉这边还有我呢。";
    if (branch === "jian") return "行牌我收好了。哪天想再带队，来剑院找我。";
    return s.realm >= 2 ? "行牌我收好了。多谢前辈这些年照应我们。"
      : "行牌我收好了。哪天想再带队，来找我就是。";
  }

  // The roster is a record of earlier work. At higher realms acknowledge the return first.
  if (s.realm >= 2) {
    if (branch === "dan") return s.realm === 3
      ? "都说该我向你请教了。那好，你给我讲讲，结婴时那一口气是怎么续上的？"
      : "我带过那么多弟子，能结丹的才有几个呀。来，坐到我这边，让我也摸摸金丹的脉。";
    if (branch === "jian") return s.realm === 3
      ? "我这一剑藏在阵心，另一剑藏在阵外。你不出鞘，光凭元婴神识，能找出几道剑意？"
      : "都结丹了，还往后排站？来，用丹元催一回剑气，让师弟们听听剑鸣。";
    if (r.deeds.some(d => d.tier === 0)) return "前辈，山口那段路，后生们如今都能自己走了。您听，又是末车先打铃。";
    return s.realm === 3 ? "前辈，您还认得咱们这条药路啊！来，我给您挪个座。"
      : "前辈，山口添了间茶棚。要去坐坐么？";
  }

  const deed = recentDeed(s);
  if (deed) {
    const lines = {
      dan: [
        "这篓药已经交清了。来，手伸过来，方才护着药性走了一路，腕上酸不酸？",
        "药会的方子我看过了。下回开炉，你自己拿主意吧，遇上拿不准的再叫我。",
        "地火退了，炉底还留着三圈青纹。你最后那道收火诀，再掐一遍给我瞧瞧。",
      ],
      jian: [
        "药篓已经交清了。要是末车掉了队，在哪儿能把它接回来？来，拿树枝画给我看。",
        "第三道剑光到你跟前，竟偏了半寸。来，咱俩换个位置，这回你主阵。",
        "山腹里那道剑煞一消，我匣中这把旧剑也不响了。你听，静得很。",
      ],
      none: [
        "药篓已经交清了，一个也没少。下回再过山口，还请你领路啊。",
        "道友，阵图上这道暗纹，落在山泉底下。劳您指一指，灵压是从哪边起的？",
        "两股暗脉在山腰交汇。照您的图往下探了三丈，果真涌出了一眼灵泉。",
      ],
    };
    return lines[branch][deed.tier]!;
  }
  const experienced = hasExperience(s) && (s.realm || cultivationStageIndex(s) >= 1);
  if (branch === "jian" && !s.realm && experienced) {
    if (office) return "行牌已经交给你了。药队在山口等着，你去点一遍人，别漏了押尾的。";
    if (r.deferred) return "好，不催你。哪天想领队了，再来找我取行牌。";
    return (s.journey.duties ? "先前的差事办妥了，报酬与贡献也结清了。" : "") +
      "你亲自走过险路，我才敢把药队交给你。想领这一程，就来取行牌吧。";
  }
  if (s.realm === 1) {
    if (branch === "dan") return r.innerMonth !== null
      ? "今日你来主炉。我就在旁边拣药，有哪味拿不准，叫我一声。"
      : "筑基了？快坐下，让我搭个脉。跟你头一回来药坪时比，脉息可稳多了。";
    if (branch === "jian") return r.innerMonth !== null
      ? "旧阵里的三道剑光，我在最后一道里藏了个变招。你去试试。"
      : hasOldRoad(s) ? "青嶂那段路，你已走通了。进来吧，把你的名字添在内门册上。"
      : "筑基以后，连脚步都轻了。再去一趟青嶂吧。这回，留心脚下的阵纹。";
    return office ? "道友，青嶂的旧阵图我带来了。近来山根下又生了道暗纹。" : "道友，山中灵压有变。能请您入阵一探么？";
  }
  if (s.journey.duties && branch !== "none" && !office && !r.deferred)
    return branch === "dan" ? "差事办妥了，报酬与贡献也结清了。过来让我瞧瞧，你这两日是不是又没睡好？"
      : "差事办妥了，报酬与贡献也结清了。先把剑放下，歇口气吧。";
  if (branch === "dan" && office) return "药单你收好。路上若有药性相冲的，分两篓装。回头我来验药。";
  if (branch === "dan" && experienced && r.deferred) return "好，行牌先放我这儿。哪天想试试独自护药了，再来找我。";
  if (branch === "dan") return experienced
    ? "这趟试试自己护药吧。若是药气冲得手心发烫，可别硬撑。"
    : "来，把手搁在药篓上。先调匀了气，再告诉我，哪一味药最先暖起来？";
  if (branch === "jian") return "山口有我守着。你回头瞧瞧，方才那一步，身后的人跟得上么？";
  if (office) return "领队，车都套好了。您看几时动身？";
  if (experienced && r.deferred) return "不急，我另找人领队。哪天得空了，来车马行喝碗茶。";
  return experienced ? "听说你走过那条险路。下次能不能带大伙儿走一趟？"
    : "小道友，先跟着大伙儿走一趟吧。山里起了雾，头一辆车就看不见后头了。";
}

/** The returning disciple speaks first. Their cultivation never cancels a teacher's seniority. */
export function playerSalutation(s: State, recent = recentDutyResponse(s), returned = handedBackOffice(s)): string {
  const branch = s.journey.branch;
  if (recent && s.realm >= 2 && branch !== "none") return "师父，方才阵势有变。您替我看一眼，这一步换个走法如何？";
  if (returned && s.realm >= 2 && branch === "none") return "新领队走得稳。那面旧牌，就留在车头吧。";
  if (recent && branch === "none") return "管事，上回那趟没办成。我再核一遍路簿。";
  if (recent) return branch === "dan"
    ? "我……上回的差事没办成。您能陪我再从头理一遍么？"
    : "师父，上回那趟没办成。弟子想再试一回，劳您看着点儿。";
  if (returned) {
    if (s.realm === 1) return {
      dan: "师父，行牌交还给您。炉火已经熄了，弟子想闭关几日。",
      jian: "师父，行牌交还给您。弟子想闭关再参一参剑诀。",
      none: "管事，行牌您收好。若有灵脉异动，还请传信。",
    }[branch];
    if (branch === "dan") return "我要闭关一阵子，行牌先还给您。等我出关了，再回来帮您看炉子。";
    if (branch === "jian") return "师父，行牌先交还给您。等我回来，还想跟您走一趟山路。";
    return "管事，行牌您收好。这阵子我领不了队了，有劳您另找人接手。";
  }
  const deed = recentDeed(s);
  if (s.realm === 1 && deed) {
    if (branch === "dan") return deed.tier === 1
      ? "师父，这回护脉丹出炉早了半刻。您替我看看方子？"
      : "师父，地火比丹房的炉火急，最后一诀我收得快了些。";
    if (branch === "jian") return deed.tier === 1
      ? "师父，最后那道剑光，我往左让了半步。您瞧见了？"
      : "师父，山腹里的剑煞已经压住了。您那把旧剑还响么？";
    return deed.tier === 1
      ? "管事，取盏灯来。阵图上多了一道暗纹，透着光才看得清。"
      : "管事，两股暗脉我都标在图上了。山腰那处可曾探过？";
  }
  if (!s.realm && deed) {
    if (branch === "dan") return "药都交齐了。您瞧瞧，弟子这回护得还成么？";
    if (branch === "jian") return "师父，人都回来了。您看，下趟要不要在山口多留个人接应？";
    return "管事，这趟大伙儿都辛苦了。还有热茶么？给押尾的也留一壶吧。";
  }
  if (!s.realm && currentOffice(s)) return {
    dan: "师父，这趟要护送哪几味药？我先对一遍药单。",
    jian: "师父，弟子领了行牌，来问问这趟带哪些人过山口。",
    none: "管事，车马备齐了么？我来领这一程。",
  }[branch];
  if (!s.realm && s.recognition.deferred && hasExperience(s)) return {
    dan: "师父，弟子还想再练练，这趟先不领队了。",
    jian: "师父，弟子想把这几步走稳了，再领人上路。",
    none: "管事，劳您另请一位领队吧。我还得回山修行。",
  }[branch];
  if (branch === "none") {
    if (s.realm >= 2 && s.recognition.deeds.some(d => d.tier === 0)) return "管事，刚才听见车铃响了两声。押尾的还是走那条小路么？";
    if (s.realm >= 2) return "管事，别忙着招呼我了。大伙儿近来走山路还顺当么？";
    if (s.realm === 1) return "管事，青嶂旧阵的阵图可还在？";
    return hasExperience(s)
      ? "管事，山口的雾散了么？我来看看大伙儿。"
      : "见过管事。在下初来乍到，山里的规矩还得劳您指点。";
  }
  if (branch === "dan") {
    if (s.realm === 3) return "师父，您还记得我头一回学调息么？这趟结婴，倒又想起您当年教我的法子了。";
    if (s.realm === 2) return "师父，我结丹了！还没进门就想告诉您。来，您再替我搭一回脉吧。";
    if (s.realm === 1) return s.recognition.innerMonth !== null ? "师父，弟子来试炉。您替我看一回火候？"
      : "师父，弟子回来了。您瞧，我现在运气，手腕一点儿也不抖了。";
    return "师父，弟子来给您搭把手。今儿从哪一味药学起？";
  }
  if (s.realm === 3) return "师父，弟子回来了。您这剑还没出鞘，院里的风怎么先停了？";
  if (s.realm === 2) return "师父，我回来了。站惯了队尾，一进院门，脚下还往老地方走。";
  if (s.realm === 1) return s.recognition.innerMonth !== null ? "师父，弟子想试试主阵。还是上回那三道剑光么？"
    : hasOldRoad(s) ? "师父，青嶂旧路已经走通，弟子回来复命。"
    : "师父，弟子筑基了。您再瞧瞧我的步子，还有哪儿不稳？";
  return "师父，劳您看看弟子的步子，是不是迈得急了些？";
}
