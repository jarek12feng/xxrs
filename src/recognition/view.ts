import {authority,holds} from "../sect-return/records";
import { dutyMentor } from "./mentors";
import { standing } from "./standing";
import { pactEarnedTrust } from "../secret-pact/rules";
import { handedBackOffice, playerSalutation, recognitionGreeting } from './greeting';
import { recentDutyResponse } from './duty-response';
import type { State } from "../world";
import { cultivationStageIndex, formatLifeMonths, realmStageLabel } from "../progression";
import { seaSchedule } from "../outer-sea/calendar";
import {
  currentOffice,
  eligibleOffice,
  hasExperience,
  hasOldRoad,
  officeName,
  mountainEscortSkill,
  identity,
} from "./rules";
export function recognitionView(s: State) {
  const stage = cultivationStageIndex(s),
    r = s.recognition;
  const title = identity(s) + " · " + officeName(s);
  let next =
    "炼气中期可独领一程；先修行，再亲自完成护送或三路历练中的一次实战。";
  if (s.realm || stage >= 1)
    next = hasExperience(s)
      ? "已有亲历，可以受托领队。熟悉的山口，这次由你拿主意。"
      : "你已能持续护住灵息。走一趟护送，或在药谷、宗门、古阵中任选一处通过试炼，就能回来领队。";
  if (s.realm === 1) next = "青嶂旧阵灵压有变。可受任后回山探阵。";
  if (currentOffice(s))
    next = s.realm
      ? "重返旧阵、踏勘青嶂归路后，可主持筑基委托。"
      : mountainEscortSkill(s)
        ? "山口护送已可凭本领完成，不耗灵草；也可备药领队。"
        : "山口护送可先备药。神识达 8 且心得达 2，或修至炼气后期，即可凭本领护路。";
  if (hasOldRoad(s))
    next =
      s.journey.branch !== "none" && r.innerMonth === null
        ? "青嶂旧路已通，回师门受录内门，再主持一次筑基委托。"
        : "旧阵再挡不住你的脚步，可以主持一次筑基委托；办成后开放熟路差事。";
  if (r.deeds.some((d) => d.tier === 1) || pactEarnedTrust(s))
    next =
      eligibleOffice(s) === 2
        ? pactEarnedTrust(s) ? "照玄府一行，你守住了分取之约；取材炼元也已办成，可受更高任用。" : "已有主持筑基委托的实绩，又亲自取材炼元，可接受更高任用。"
        : "筑基中期亲自取材炼元后，可受托主持深山修行。";
  if (currentOffice(s) === 2)
    next = "可主持深山修行、循熟路办差，也可交还行牌，专心闭关。";
  if (s.realm >= 2) {
    next = s.outerSea.location !== "home"
      ? "山口的车铃仍有人传。日后若回听松，可去旧路看看。"
      : s.journey.branch === "none"
        ? r.deeds.some(d => d.tier === 0)
          ? "石阶磨浅了，车辙却比从前深了几寸。"
          : "山下仍走旧日的药路。后辈已能独自行走。"
        : "山门请你主持阵务。旧日的行牌和师承仍记在册，不必先领职。";
  }
  if (s.social.gender==="male"&&s.journey.branch!=="none"&&s.realm>=2&&s.nascentJourney.ending.outcome==="none") {
    const lead = s.realm===3 && s.nascentJourney.growth.cultivation>=600 && !holds(s,"judgeInk")&&!holds(s,"cutInk")&&!holds(s,"inkGrave");
    if(lead) next = "回听松山问剑台，分念循钉，追查盗印的幕后主使。";
    else if(authority(s).command) next = "山门印信已交到你手里。可回听松山问剑台查看调令。";
  }
  const { successor, speaker } = dutyMentor(s);
  const dan = s.journey.branch === 'dan';
  const handedBack = handedBackOffice(s);
  if (handedBack && s.realm === 0) next = "行牌已交还，过去的交差仍记在册。再领行牌后可继续护送。";
  const recent = recentDutyResponse(s);
  const address = s.social.gender==="male" ? standing(s).address : s.realm >= 2 ? "前辈" : "道友";
  const speech = !successor ? recognitionGreeting(s, recent, handedBack)
    : s.realm >= 2 && recent ? `${address}，上回停阵时的图还留着。可要我取来？`
    : handedBack ? `行牌已收妥。${address}且安心修行。`
    : recent ? `上回那趟没结清，簿上留着空。${address}还要再看一回么？`
    : dan ? `${address}，温执事的针样还在匣里。您瞧，沿着这根青线，我们又添了三种走针的法子。`
    : `${address}，第二根柱上那盏灯，我们一直照季教习的老规矩挂着。头一根得空出来，好让后队回身。`;
  const letter = s.realm >= 2 && s.outerSea.location !== "home"
    ? s.journey.branch === "none"
      ? "前辈，今春山口换了新绳。后生们试过，满车药也拉得上去。旧辙旁添了两道白线，山里起雾也看得见。"
      : successor
        ? dan ? `${address}，随信附上新针谱。青线是温执事当年留下的，朱笔三处，是今年新添的。`
          : `${address}，季教习留下的第二盏灯，今夜交给新入门的弟子了。隔着山谷也能看清。`
        : dan ? "寄你一张新方子。海上湿气重，记得把药匣多晒一晒。哪日回来，给我说说海上的草木。"
          : "山口安稳。上次你站的那个位置，如今有人守着了。在海上也别忘了照看身后。"
    : undefined;
  const quote = `${speaker}：“${speech}”`;
  return {
    title,
    status: s.social.gender==="male" ? standing(s).status : "",
    next,
    quote,
    speaker,
    successor,
    speech,
    letter,
    salutation: successor
      ? recent && s.realm >= 2 ? "把上回的阵图取来。你当时站在哪里？指给我看。" : dan ? "让我看看如今用的针样。哪一笔是你们添的？" : "灯还在老地方。把这几年的护山阵图也拿来，我一起看看。"
      : playerSalutation(s, recent, handedBack),
    invitation: s.realm < 2 && !r.deferred && eligibleOffice(s) > currentOffice(s),
    realm: realmStageLabel(s),
  };
}
export function advancementPromise(s: State) {
  if (s.realm === 3 && s.nascentSoul.ability === 'done') {
    const cultivation = s.nascentJourney.growth.cultivation;
    if (cultivation === 2400) return s.nascentJourney.ending.outcome === "stay" ? "留界的行卷已落款，仍可重访两岸。" : s.nascentJourney.pilgrimage.monument ? "人界工程已立碑。古渡静室可查验三关强弱，旧闸可正式叩门。" : "元婴圆满。工程现场可立碑，旧地还能亲自回去走走。";
    if (cultivation >= 1800) return "元婴后期，已进入归一准备。静室中能依小试读数再修，并核对叩门底子。";
    if (cultivation >= 1200) return s.nascentJourney.works.complete ? "工程小试已有实测。婴元积至1799，可在静室定下归一之法。" :
      s.nascentJourney.gate.solved ? "已查清活地脉承压，可选一项工程做小试。" : "后期已能定域。试航空舟已回，可循古渡云路去旧闸，亲看开门时两岸的变化。";
    if (cultivation >= 600) return "元婴中期可分念守两处。在两岸试航中合用两份所得，寄念穿过潮隙，再于静室叩后期关。";
    return "在天炉、药谷或碑林带回一份亲证，修到瓶颈时可合念入中期，让本体与神念各守一处。";
  }
  if (s.realm >= 3) return "元婴初成：安顿出关、与故人相见，再以新成的神通亲自探路。";
  if(s.realm === 2) return s.conclave.stage===0?"金丹中期：凝炼丹元后可与诸宗修士斗法，争取凝婴秘境资格。":s.conclave.stage===1?"金丹后期：以护神宝物与新法融汇丹元，继续筹备凝婴。":s.conclave.stage === 2 ? "金丹圆满：亲历离照洞天，完成圆满试炼，明辨自身承诺。" : "凝婴：备齐化婴丹、灵地与护法安排，再行三段叩关。";
  if (!s.realm)
    return cultivationStageIndex(s) === 0
      ? "下一境 · 炼气中期：可走药谷、宗门或散修历练；亲自闯关后，受邀领队，赚取护送报酬。"
      : cultivationStageIndex(s) === 1
        ? "下一境 · 炼气后期：已受托的山口护送可凭灵力完成，不再必需护脉药。内府也将向你开放。"
        : cultivationStageIndex(s) === 2
          ? "下一境 · 炼气圆满：修为将抵炼气尽头，可着手筑基药物、心法与旧阵行前整备。"
          : "下一境 · 筑基：重返青嶂旧阵，受录内门或以散修身份主持筑基委托，研修通达功法与二阶灵器。";
  return s.foundationJourney.cultivation < 200
    ? `下一境 · 筑基中期，可往药庄、雪线、古道择路取材。主持筑基委托并炼元后，可受任${officeName(s, 2)}。`
    : s.foundationJourney.cultivation < 400
      ? "下一境 · 筑基后期：可学稳脉、深入古道接应，逐步贯通周天。"
      : s.foundationJourney.cultivation < 600
        ? "下一境 · 筑基圆满：先贯通周天、闯过长风归流，再积累至圆满，归山与故人相见。可通过内比或凝露药圃争取主药，为结丹准备。"
        : "筑基圆满：可访友、主持深山修行或交还职务，继续同一段人生。可通过内比或凝露药圃争取主药，为结丹准备。";
}
export function advancementChanges(before: State, after: State) {
  if (
    before.realm === after.realm &&
    cultivationStageIndex(before) >= cultivationStageIndex(after)
  )
    return [];
  const meeting = after.realm === 2 && after.conclave.stage === 1 ? seaSchedule(after)[0] : undefined;
  const waiting = meeting && meeting.month > after.month;
  const returning = after.social.gender === "male";
  const goldenMiddleUse = waiting
    ? `丹元凝炼已成。距会谷开场还有 ${formatLifeMonths(meeting.month - after.month)}，可在临海静修处边修行边候会。`
    : "丹元凝炼已成，可赴诸宗会争取归潮入境资格。";
  return [
    `${realmStageLabel(before)} → ${realmStageLabel(after)}`,
    after.realm === 3 && before.realm === 3
      ? (after.nascentJourney.growth.cultivation === 2400
        ? ({
            lamp: "碑成后，去看药农怎样轮流开渠。药庄的末畦和故乡的老梨树，都在等这道水。",
            locks: "碑成后，回古渡把水尺交给当值船工。再到接舟岸，等第二班船靠岸。",
            beacon: "碑成后，炉台的测路人想借一枚归锚。旧闸那头，可有人能循副标独自回来？",
            none: "故地还有未尽的因缘。也可回古渡静室，查验叩门三关。",
          })[after.nascentJourney.works.plan]
        : after.nascentJourney.growth.cultivation >= 1200
        ? "沿试航旧路回接舟岸。往后再观天门回潮，参悟两岸潮息如何合一。"
        : returning ? "回古渡静室，在左上「切换行旅」选「外海归路」，循归山海路回听松山问剑台，试着循阵钉追到母印。或去青嶂关，试试能否同时照看两处。"
        : "本体与神念可以分处两点。回青嶂关，可分念镇地脉，本体破雪罡。")
      : after.realm >= 3
      ? returning ? "元婴已成。安顿后从古渡乘舟回听松，三峰剑阵等你一念同镇。" : "元婴已成，旧日道途与约定仍在；出关安顿后，可亲自试用新成的神通。"
      : after.realm === 2
      ? (before.realm < 2 ? "金丹已成，可以丹元护体越过云壁，独自前往外海。" + (returning ? "青岳宗金钟响了，先去山门看看。" : "") : (after.conclave.stage === 1 ? goldenMiddleUse : after.conclave.stage === 3 ? "圆满试炼已过。可先核对续篇、试雷和闭关安排，再筹备正式叩关。" : "护神宝物与凝婴法门已融入丹元。去离照洞天，寻圆满试炼的线索。"))
      : after.realm === 1 && before.realm === 0
      ? "从前须避开的旧阵，如今可亲自重返。完成青嶂归路后，师门可受录内门，散修可主持筑基委托。"
      : !after.realm && cultivationStageIndex(after) === 1
        ? "已能独自持续护住灵息。走通一条历练路线后，可在「" + (after.journey.branch === "none" ? "药队委托" : "师门与委托") + "」中受邀领队。"
        : !after.realm && cultivationStageIndex(after) === 2
          ? "护体灵息已稳。山口护送可凭本领护队，省下护脉草药。遇上内府逆流，也可行气穿过，无须耗用丹草。"
          : !after.realm
            ? "炼气已至圆满。备齐筑基所需，重返青嶂寻找机缘。"
            : after.foundationJourney.cultivation < 400
              ? `药庄、雪线、古道已可择路取材。主持过筑基委托、亲自炼元后，可受任${officeName(after, 2)}。`
              : after.foundationJourney.cultivation < 600
                ? "可研习稳脉之法，深入古道接应，筹备周天贯流。"
                : "修为已至筑基圆满，长风归流已过。回听松行前居归山叙旧，也可完成尚未尽兴的行旅与试剑。",
  ];
}
