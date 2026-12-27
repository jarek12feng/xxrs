import { isTideArt, tideRuler, tideSource, tideTrace, type TideArt } from "./tide-inheritance";
import { rulerHandover, yuArchive,luPresent,luLife,lifeAt,lives } from "../timeline/cultivators";
import {wenStory} from "../sect-return/mentor";
import { validSwordHistory } from "./sword-exchange";
import { yuCartMemory } from "../expedition/cart-history";
import type { State } from "../world";
import { firstRosterEnds } from "../timeline/first-roster";
import type { NascentJourney } from "./state";
import { readiness } from "../combat/game";

export interface PeopleRecord {
  que?: { month: number; result: "together" | "opposed" | "bequest" };
  receipt?: "que" | "skiff" | "plate";
  trail?: "tracks" | "exchanged" | "root";
  plate?: "loan" | "copied";
  skiff?: "reserved" | "returned";
  memories?: Witness[];
  postDeliveredAt?: number;
  sisterReunitedAt?: number;
  tide?: TideArt;
  luReply?: "answered" | "closed";
  challenge?: "won" | "yielded";
  duel?: import("./sword-exchange").SwordDuel;
}
export function jiAtWatch(s: State) {
  return s.month < firstRosterEnds && s.qiJourney.narrative.initiation.practice === "passed";
}
export function wenAtCase(s: State) {
  return !wenStory(s).gone && s.month < firstRosterEnds && s.qiJourney.narrative.initiation.kit === "independent";
}
const witnessNames = ["post", "ruler", "watch", "case"] as const;
export type Witness = (typeof witnessNames)[number];
const pattern = ["discern", "guard", "strike"] as const;
export const challenger = {
  name: "守灯的后辈",
  hp: 166,
  attack: 47,
  realm: 2 as const,
  stage: 2,
  pattern,
};
export const queRemedyYears = 60;
function queLastMonth(j: NascentJourney) {
  return (1000 - 620 + (j.valley.outcome === "shared" ? queRemedyYears : 0)) * 12;
}
export function queRemaining(s: State) {
  // He starts at 620 of his original thousand years. One dose carries him sixty further years.
  return queLastMonth(s.nascentJourney) - s.month;
}
export const luPostDeadline = (deliveredAt: number) => deliveredAt + 12;
// A reply or inspection may be much newer than the dated shift itself.
function duty(s: State, which: "post" | "ruler") {
  const p = s.nascentJourney.people;
  const start = which === "post" ? p?.postDeliveredAt : p?.sisterReunitedAt;
  if (which === "post" ? !luPresent(s) || s.story.luchi === "distant" : yuArchive({month:start??0})) return {phase:"undated",age:""} as const;
  if (start === undefined || s.month < start) return { phase: "undated", age: "" } as const;
  const since = s.month - (which === "post" ? luPostDeadline(start) : Math.min(start + 24, rulerHandover - 1));
  if (since < 0) return { phase: "onDuty", age: "" } as const;
  if (since === 0) return { phase: "lastMonth", age: "" } as const;
  const years = Math.floor(since / 12);
  if (years < 20) return { phase: "handedOver", age: "" } as const;
  const age = which === "post"
    ? `照簿上的日子算，陆迟交班已有${years}年了。`
    : `郁青交班的木签是${years}年前的。`;
  return { phase: "decades", age } as const;
}
export const postPhase = (s: State) => duty(s, "post").phase;
export const rulerPhase = (s: State) => duty(s, "ruler").phase;

/** The old family route really put the letter in Lu's hands this month. Older saves carry the delivery but no dated invitation. */
export function luAtPost(s: State) {
  const phase = postPhase(s);
  return luPresent(s) && (
    phase === "onDuty" || phase === "lastMonth" ||
    (phase === "undated" && s.month < firstRosterEnds &&
      ["companion", "foundation"].includes(s.story.luchi))
  );
}
export function postPage(s: State) {
  const record = s.nascentJourney.people;
  return record?.luReply ?? (record?.memories?.includes("post") ? "read" : "first");
}
export function luPostCopy(s: State): { action: [string, string]; witness: string; speech: string; status?: string } {
  const stage = postPage(s);
  if (s.story.luchi === "distant" && (stage === "first" || stage === "read")) {
    return {
      action: [stage === "first" ? "请掌簿人查找陆家的寄处" : "请掌簿人再翻一回转寄簿", ""],
      speech: stage === "first" ? "前辈要找陆迟？渡口那一页还在，他后来去了哪儿，簿上没写。" : "我又替您找了一回。陆家那页还夹在这儿，没添过新字。",
      witness: "掌簿人摊开转寄簿，纸缝里掉出半张旧船票。",
    };
  }
  if(!luPresent(s) && (stage==="first"||stage==="read")){
    const life=lifeAt(luLife(s),s.month);
    return {
      action:[stage==="first"?"请掌簿人翻找陆家回函":"请掌簿人重翻陆家那一页",""],
      speech:s.story.luchi==="foundation"?"前辈，裁信刀您认得么？老陆家的剑磨的。您看，三道刻痕都还在。":"陆家托我收存旧信。前辈，您看看封套上的渡口，还是那一处么？",
      witness:"掌簿人拨开匣口的木签，取出旧信和转寄单。"+life.record,
    };
  }
  const present = luAtPost(s);
  const phase = postPhase(s);
  const parting = present && phase === "lastMonth";
  const yearsLater = !present && phase === "decades";
  const hasReturnLetter = s.journey.maps.sea === 3;
  switch (stage) {
    case "answered":
      return {
        status: "托信已记",
        speech: present && s.month >= firstRosterEnds
          ? parting ? "过了这个月，我就带信回家。你写的这一页，和娘留下的旧笺收在一处。"
            : "这页我带回家去。娘的旧笺上也有你的名字，等我翻出来给你看。"
          : parting ? "过了这个月，我就带信回家。娘若念到你的名字，我替你应一声。"
          : present ? "我把你写的这页也带回去吧。娘要是问起你，我就念给她听。"
          : yearsLater ? "您瞧，簿子重装过几回了，代寄栏里您的名字还跟陆家的挨在一处呢。"
          : "前辈，您的回话在代寄栏里。稍等，我给您翻出来。",
        action: [
          present ? "请陆迟翻到回话的那一页" : "请掌簿人核对托信记录",
          "",
        ],
        witness: present
          ? "陆迟把驿簿转到你手边，指尖按住你写近况的那一行。「你托的那页，记在这儿呢。来，瞧瞧我把寄处和署名写对了没？」"
          : "掌簿人摊开驿簿，沿着代寄栏找到你的名字。「您托的回话就在这儿。再往后翻一页，就是陆家的寄处和署名了。」",
      };
    case "closed":
      return {
        status: "来访已记",
        speech: parting ? "月底我就走。你陪我把这班船看出去吧。"
          : present ? "你肯来就好。信的事，哪天想说了咱们再说。"
          : yearsLater ? "来访栏里还有您的名字。装订的时候，旁边那一行也照旧给您空着呢。"
          : "前辈，您上回来过，这里还记着呢。底下垫了个空信封，留神别带出来了。",
        action: [
          present ? "和陆迟重看来访那一笔" : "请掌簿人翻看来访栏",
          "",
        ],
        witness: present
          ? "陆迟将压在案角的驿簿往你面前挪了挪。「上回你只留了来访的一笔。信可以再看。」"
          : "掌簿人把来访栏指给你看。「您瞧，这儿还记着您上回来访的日子。」他从匣中抽出陆家的封底，摆在簿边。",
      };
    case "read":
      return {
        status: "可再查阅",
        speech: parting ? "这个月一过，我就交班了。你若有话捎给家里，我再等一趟船。"
          : yearsLater ? "陆家那页都快翻透了。前辈，您托着底下的衬纸看吧。"
          : !present ? "前辈，您要看的那页还在呢。我给您翻到陆家的代寄栏。"
          : hasReturnLetter ? "我把信读了好几遍，翻来覆去地找。你说，他怎么就不肯写一句几时回来呢？"
            : "我想再看看我爹的名字。你不赶路的话，陪我一会儿。",
        action: [
          present ? "和陆迟重看驿簿" : "请掌簿人重翻陆家那一页",
          "",
        ],
        witness: present
          ? "陆迟把驿簿翻平，将旧信和转寄单摆在一处。"
          : yearsLater
            ? "掌簿人拨开匣口的木签。隔着薄纸，还看得见背面那句「等下一班船」。"
            : "掌簿人拨开匣口的木签，翻到陆家的寄处和署名，递到你眼前。",
      };
    case "first": {
      return {
        speech: parting ? "赶上了。我月底就走，还当这封信得一个人拆了呢。"
          : yearsLater ? "您找陆迟？前辈稍等，我得去架上翻翻旧簿，给您取那封回函。"
          : !present && phase === "handedOver" ? "陆迟交过班了。他在簿子里给您夹了两张回信纸，您看。"
          : !present ? "前辈是来问陆家的信么？他们托我代收，您这边请。"
          : s.story.choice === "gift" && hasReturnLetter ? "上回你往我手里塞的是颗丹，这回是我爹的信。来，咱俩一道拆。"
          : hasReturnLetter ? "你来了。我一直想当面谢你，那封信要不是你，哪能送回来。"
            : "你也来查我爹的信？有你在，我倒敢往下翻了。",
        action: [
          !present
            ? "请掌簿人翻找陆家回函"
            : hasReturnLetter ? "和陆迟一起拆回函" : "和陆迟核对寄信的地址",
          "",
        ],
        witness: !present
          ? yearsLater
            ? "掌簿人揭开衬纸。末行挤着几个小字：「等下一班船。」"
            : "掌簿人从陆家那一匣取出封底，请你认清寄处和署名。"
          : hasReturnLetter
            ? "陆迟坐在代收席，拆开那封回函，先翻给你看收信人的名字。"
            : "陆迟坐在代收席，拿过两张转寄单，与你把收信人的名字逐一对过。",
      };
    }
  }
}

/** After the reunion he accepts two years on the local medicine route. */
export function yuKeepsRuler(s: State) {
  const phase = rulerPhase(s);
  return !yuArchive(s) && (
    s.adventure.road.map &&
    s.adventure.road.surveyed &&
    ((phase === "undated" && s.month < firstRosterEnds) || phase === "onDuty" || phase === "lastMonth")
  );
}
export function oldWitness(s: State, which: Witness) {
  switch (which) {
    case "post": {
      const father =
        s.journey.maps.sea === 3
          ? "末封改寄给了母亲。夹页是你从雾海带回的亲笔，父亲写信那年仍在守阵，还不能回家。"
          : s.journey.maps.peak === 3
            ? "末封仍投雾海守灯处。名字对得上，当值人翻遍回函匣，却找不到送达家中的那一封。"
            : s.story.luchi === "distant"
              ? "最后一封无人来领，投往山外的转寄栏空着。"
              : "同一个笔迹几度改投山路和渡口；末封托路过的药工转寄，回执栏没有写下父亲的归宿。";
      const pill =
        s.story.choice === "gift"
          ? "封底还记着你赠丹的日子。"
          : s.story.choice === "self" && s.story.luchi === "distant"
            ? "取丹那页只写着你一个人的名字。"
          : s.story.choice === "self"
            ? "分丹那页记着你带丹离府，他先归家陪母亲过冬。"
            : "青石小簿没有你赠丹给他的签字。";
      return luPostCopy(s).witness + (luAtPost(s) ? "" : duty(s, "post").age) + father + pill + tideTrace(s);
    }
    case "ruler": {
      const present = yuKeepsRuler(s);
      const mark = tideRuler(s) + (yuCartMemory(s)?.mark ?? "");
      const { phase, age } = duty(s, "ruler");
      if (present && phase === "lastMonth" && yuArchive({month:s.month + 1}))
        return mark + "郁青把旧尺袋递给弟子，嘱咐他留好郁晚舟的来签。离开时，他又回身摸了摸尺尾那只歪药篓。";
      if (present && phase === "lastMonth")
        return mark + "郁青把郁晚舟的来签摊在掌心，又按原样折好，塞回尺袋深处。「这张留给接班的，免得把我姐的名字写错。」";
      if (!present && phase === "decades")
        return mark + "掌尺人把药队旧图贴到新尺旁。尺换过好几根，那只歪篓子却一笔笔描了下来。" +
          age + "尺袋深处，来签上还能辨出「郁晚舟」三字。";
      return mark + (
        (present
          ? "郁青把自己画错的水线压在尺下：「那次量的是退潮，不能搬来量涨水。你再照一次。」"
          : s.adventure.road.map
            ? "掌尺人把药队旧图翻到背面。你认得郁青画在图角的药篓，也认得如今量水的尺尾上同一笔旧签。"
            : "当班人取下旧渡尺，尺是药队传下来的，只认证得出的旧签。") +
        (s.foundationJourney.sister === "reunited"
          ? "侧院来签写着郁晚舟的名字。你把它压在旧图的折角上，正好合缝。"
          : s.foundationJourney.sister === "promised"
            ? "寻姐的托话还夹在尺袋里，没有重逢的回执。"
            : "尺袋没有郁家的家书，掌尺人也说不出后来两地可曾通信。")
      );
    }
    case "watch":
      return (
        (s.month >= lives.ji.end ? "弟子把一张拓片铺在雪上。「季师祖冲关伤了丹田，最后那点剑气全用在山道上了。您瞧，步步都在回头。」" : "") +
        (jiAtWatch(s)
          ? "季衡把木剑搁回架上，亲自替值夜弟子压低灯芯，让回身的人不至于花眼。"
          : "值夜弟子把灯挂到第二根柱上，第一根留给回头护队的人。") +
        (s.qiJourney.narrative.initiation.practice === "passed"
          ? "你当年在季衡的护路绳阵里走过这个脚位。旧簿把持灯人的名字划掉，另换了今夜的弟子。"
          : "季衡在旧图上画了两双脚印。小的那双踩在大的里面，鞋尖只到半掌。")
      );
    case "case": {
      const wen = wenStory(s);
      return (
        (wen.lost ? "温蘅遇袭那天，药案断了半行。续方的人在下头另署了姓名。" :
          wen.late ? "针谱末页有两遍小字，头一遍记着凝婴未成，第二遍只写了「火候再减两成」。" :
          wen.saved ? "后山捎来一封改方，封口的药泥上，针形烙痕清清楚楚。" : "") +
        (wenAtCase(s)
          ? "温蘅将教席让给年轻药工，自己从矮椅底下抽出旧底方，指给你看两味药改煎的缘故。"
          : "掌药人抽出温蘅署名的底方。烈根与寒叶同煎那一行，边上挤满了小字。今夜值班的弟子又添了一句：「病人睡着了。」") +
        (s.qiJourney.narrative.initiation.kit === "independent"
          ? "你当年的药队契纸与药案押着同一枚印；她准你外修的抄方仍夹在案底。"
          : s.qiJourney.narrative.initiation.kit === "sect"
            ? "山门抄本的缠线与你入门领取的药册相同。"
            : "案前那把矮椅空着，值班牌只写当值人的姓名。")
      );
    }
  }
}
export function validPeople(j: NascentJourney, world?: State) {
  const p = j.people;
  if (p === undefined) return true;
  if (
    !p ||
    typeof p !== "object" ||
    Array.isArray(p) ||
    (!j.boat.landed &&
      Object.keys(p).some(
        (k) => k !== "postDeliveredAt" && k !== "sisterReunitedAt",
      ))
  )
    return false;
  if (
    !Object.keys(p).length ||
    Object.keys(p).some(
      (key) =>
        ![
          "que",
          "trail",
          "plate",
          "skiff",
          "receipt",
          "memories",
          "luReply", "tide",
          "postDeliveredAt",
          "sisterReunitedAt",
          "challenge",
          "duel",
        ].includes(key),
    )
  )
    return false;
  if (
    p.trail !== undefined &&
    (!["tracks", "exchanged", "root"].includes(p.trail) ||
      !j.valley.lured ||
      j.valley.outcome !==
        ({ tracks: "none", exchanged: "shared", root: "seed" } as const)[
          p.trail
        ])
  )
    return false;
  if (
    p.postDeliveredAt !== undefined &&
    (!Number.isSafeInteger(p.postDeliveredAt) ||
      p.postDeliveredAt < 1 ||
      (world &&
        (p.postDeliveredAt > world.month ||
          world.journey.maps.sea !== 3 ||
          world.realm !== 3)))
  )
    return false;
  if (
    p.sisterReunitedAt !== undefined &&
    (!Number.isSafeInteger(p.sisterReunitedAt) ||
      p.sisterReunitedAt < 1 ||
      (world &&
        (p.sisterReunitedAt > world.month ||
          world.foundationJourney.sister !== "reunited" ||
          world.realm !== 3)))
  )
    return false;
  if (p.que !== undefined) {
    const q = p.que;
    if (
      !q ||
      !["bequest", "opposed", "together"].includes(q.result) ||
      !Number.isSafeInteger(q.month) ||
      q.month < 0 ||
      (world !== undefined && q.month > world.month) ||
      j.growth.cultivation < 1200
    )
      return false;
    const base = queLastMonth(j);
    if (
      (q.result !== "bequest" && q.month >= base) ||
      (q.result === "bequest" && q.month < base)
    )
      return false;
  }
  if (
    p.plate !== undefined &&
    (!["loan", "copied"].includes(p.plate) ||
      (!j.boat.inscription && !j.boat.blade) ||
      (p.plate === "copied" && !j.gate.archive))
  )
    return false;
  if (
    p.skiff !== undefined &&
    (!["reserved", "returned"].includes(p.skiff) ||
      !j.voyage.nearRead ||
      (p.skiff === "returned" && !j.voyage.returned))
  )
    return false;
  if (
    p.receipt !== undefined &&
    (!j.gate.backup ||
      !(
        (p.receipt === "skiff" &&
          p.skiff === "returned" &&
          j.gate.response === "bank") ||
        (p.receipt === "plate" &&
          p.plate === "copied" &&
          j.gate.response === "brake") ||
        (p.receipt === "que" &&
          p.que &&
          p.que.result !== "opposed" &&
          j.gate.response === "boat")
      ))
  )
    return false;
  if (
    p.luReply !== undefined &&
    (!["answered", "closed"].includes(p.luReply) ||
      !Array.isArray(p.memories) ||
      !p.memories.includes("post"))
  )
    return false;
  if (
    p.memories !== undefined &&
    (!Array.isArray(p.memories) ||
      new Set(p.memories).size !== p.memories.length ||
      p.memories.some((k) => !witnessNames.includes(k)))
  )
    return false;
  if (Object.hasOwn(p, "tide") &&
      (!isTideArt(p.tide) || !p.luReply ||
       !p.memories?.includes("ruler") ||
       (world && (world.version < 136 || world.realm !== 3 || tideSource(world) !== p.tide))))
    return false;
  if (p.duel !== undefined || p.challenge !== undefined) {
    if (j.ending.outcome !== "stay" || !j.pilgrimage.pass) return false;
    if (p.duel !== undefined) {
      const d = p.duel;
      if (
        !d ||
        typeof d !== "object" ||
        Object.keys(d).some((key) => !["hp", "enemy", "turn", "previous", "rival"].includes(key)) ||
        p.challenge ||
        j.location !== "pass" ||
        j.travel ||
        !validSwordHistory(d, challenger.name, world?.version) || ![d.hp, d.enemy, d.turn].every(Number.isSafeInteger) ||
        d.hp < 1 ||
        (world !== undefined && d.hp > readiness(world, 1).hp) ||
        d.enemy < 1 ||
        d.enemy > challenger.hp ||
        d.turn < 0 ||
        d.turn >= 6
      )
        return false;
    }
    if (p.challenge !== undefined && !["won", "yielded"].includes(p.challenge))
      return false;
  }
  return true;
}
