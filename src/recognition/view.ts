import { pactEarnedTrust } from "../secret-pact/rules";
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
function swordEscortGreeting(s: State) {
  if (currentOffice(s)) return "行牌已经交给你了。药站的人在山口等着，这一程该怎样护送，由你定。";
  if (s.recognition.deferred) return "山口的事你已经历过。等想领队了，再来找我取行牌。";
  const settled = s.journey.duties ? "先前的差事，报酬与贡献也结清了。" : "";
  return settled + "你亲自闯过险路，我放心把药队交给你。愿意领这一程，就来取行牌。";
}

export function recognitionView(s: State) {
  const stage = cultivationStageIndex(s),
    r = s.recognition;
  const title = identity(s) + " · " + officeName(s);
  let next =
    "炼气中期可独领一程；先修行，再亲自完成护送或三路历练中的一次实战。";
  if (s.realm || stage >= 1)
    next = hasExperience(s)
      ? "已有亲历，可以受托领队。熟悉的山口，这次由你拿主意。"
      : "你已能持续护住灵息，去完成一次护送或成长路线实战，再来受托领队。";
  if (currentOffice(s))
    next = s.realm
      ? "重返旧阵、踏勘青嶂归路后，可主持筑基委托。"
      : mountainEscortSkill(s)
        ? "山口护送已可凭本领完成，不耗灵草；也可备药领队。"
        : "山口护送可先备药。神识达 8 且心得达 2，或修至炼气后期，即可凭本领护路。";
  if (hasOldRoad(s))
    next =
      s.journey.branch !== "none" && r.innerMonth === null
        ? "青嶂旧路已通，回师门受录内门，再主持一次药运。"
        : "旧阵再挡不住你的脚步，可以主持一次药运；办成后开放熟路差事。";
  if (r.deeds.some((d) => d.tier === 1) || pactEarnedTrust(s))
    next =
      eligibleOffice(s) === 2
        ? pactEarnedTrust(s) ? "照玄府一行，你守住了分取之约；取材炼元也已办成，可受更高任用。" : "已有主持药运的实绩，又亲自取材炼元，可接受更高任用。"
        : "筑基中期亲自取材炼元后，可受托主持远路。";
  if (currentOffice(s) === 2)
    next = "可主持远路、循熟路办差，也可交还行牌，专心闭关。";
  if (s.realm === 2 && currentOffice(s))
    next = s.outerSea.location === "home" ? "山口药队仍循旧路。你可放出丹元，一次护住整队人。" : "药队仍在听松，回山后可再领一程。";
  if (s.realm >= 3)
    next = s.nascentSoul.ability === "done" ? "古渡测绘队已经安稳上岸；今日旧职与行旅可由自己取舍。" : "元婴初成，可决定出关礼数与今后的职责；旧日任职仍按原约处理。";
  const speaker = s.journey.branch === 'dan' ? '温蘅' : s.journey.branch === 'jian' ? '季衡' : '药队管事';
  const latestDeed = [...r.deeds].reverse().find(d=>d.affiliation===s.journey.branch);
  const handedBack = !currentOffice(s) && r.deferred && r.appointments.some(a => a.affiliation === s.journey.branch);
  if (handedBack && s.realm === 0) next = "行牌已交还，过去的交差仍记在册。再领行牌后可继续护送。";
  const speech = recentDutyResponse(s) ?? (handedBack
    ? "行牌我收好了。你安心去修行，哪天想再带队，来找我。"
    : latestDeed
    ? latestDeed.tier===0 ? "你领回来的药队已经交清药篓，名字也记在册上了。熟悉的路，往后可由你自己安排。"
      : latestDeed.tier===1 ? "这批药已经验收，交接簿留着你的名字。往后的熟路，你能独自主持，不必每次等我点头。"
      : "远路的药队已照你的记号走通。归程和交接都记下了；下一趟是否领队，由你自己定。"
    : s.journey.branch === 'jian' && !s.realm && stage >= 1 && hasExperience(s)
      ? swordEscortGreeting(s)
    : s.journey.duties && s.journey.branch !== "none"
      ? "你交回的差事记录已经验过，报酬与贡献也结清了。先歇一歇，下一程不必急着接。"
    : s.journey.branch === "dan"
      ? r.innerMonth !== null
        ? "这批药由你主理。遇到拿不准的药性，再来找我。"
        : hasExperience(s) && (s.realm || stage >= 1)
          ? "你已亲自走过险路。这次药篓交给你，退路也由你来定。"
          : "来，替我看看这几味药。出山的事不急，先把自己的气息养稳。"
      : s.journey.branch === "jian"
        ? r.innerMonth !== null
          ? "旧阵已过，这一程你领队。我替你照看山门。"
          : hasExperience(s) && (s.realm || stage >= 1)
            ? "护送的本事你已有了。下次走哪条路，你来定。"
            : "山口有我。你先看好身旁的人，别只盯着前头的剑。"
        : currentOffice(s)
          ? "行装已齐，何时起行，听你的。"
          : hasExperience(s)
            ? "你闯过险路的事，我们听说了。可愿领上一程？"
            : "这段山路，你先跟着认一认。药车交到领队手里，大伙儿可都指望着他。");
  const quote = `${speaker}：“${speech}”`;
  return {
    title,
    next,
    quote,
    speaker,
    speech,
    invitation: s.realm < 3 && !r.deferred && eligibleOffice(s) > currentOffice(s),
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
    if (cultivation >= 600) return "元婴中期可分念守两处。在两岸试航中合用两份所得，接回空船，再于静室叩后期关。";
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
          : "下一境 · 筑基：重返青嶂旧阵，受录内门或以散修身份主持药运，研修通达功法与二阶灵器。";
  return s.foundationJourney.cultivation < 200
    ? "下一境 · 筑基中期：可往药庄、雪线、古道择路取材。主持药运并炼元后，可受任主事、执事或药队客卿。"
    : s.foundationJourney.cultivation < 400
      ? "下一境 · 筑基后期：可学稳脉、深入古道接应，逐步贯通周天。"
      : s.foundationJourney.cultivation < 600
        ? "下一境 · 筑基圆满：先贯通周天、闯过长风归流，再积累至圆满，归山与故人相见。可通过内比或凝露药圃争取主药，为结丹准备。"
        : "筑基圆满：可访友、主持远路或交还职务，继续同一段人生。可通过内比或凝露药圃争取主药，为结丹准备。";
}
export function advancementChanges(before: State, after: State) {
  if (
    before.realm === after.realm &&
    cultivationStageIndex(before) >= cultivationStageIndex(after)
  )
    return [];
  const meeting = after.realm === 2 && after.conclave.stage === 1 ? seaSchedule(after)[0] : undefined;
  const waiting = meeting && meeting.month > after.month;
  const goldenMiddleUse = waiting
    ? `丹元凝炼已成。距会谷开场还有 ${formatLifeMonths(meeting.month - after.month)}，可在临海静修处边修行边候会。`
    : "丹元凝炼已成，可赴诸宗会争取归潮入境资格。";
  return [
    `${realmStageLabel(before)} → ${realmStageLabel(after)}`,
    after.realm === 3 && before.realm === 3
      ? (after.nascentJourney.growth.cultivation === 2400
        ? "最后一念已归身。可以亲手立碑，再去看两岸的人怎样接手。"
        : after.nascentJourney.growth.cultivation >= 1200
        ? "如今能定住一小片空间。回试航接舟岸定住水阶，可护渡工踏过回潮。"
        : "本体与神念可以分处两点。回青嶂关，可同时分开风雪、护住药车。")
      : after.realm >= 3
      ? "元婴已成，旧日道途与约定仍在；出关安顿后，可亲自试用新成的神通。"
      : after.realm === 2
      ? (before.realm < 2 ? "金丹已成，可以丹元护体越过云壁，独自前往外海。" : (after.conclave.stage === 1 ? goldenMiddleUse : after.conclave.stage === 3 ? "圆满试炼已过。可先核对续篇、试雷和闭关安排，再筹备正式叩关。" : "护神宝物与凝婴法门已融入修行，继续金丹后期道途。"))
      : after.realm === 1 && before.realm === 0
      ? "从前须避开的旧阵，如今可亲自重返。完成青嶂归路后，师门可受录内门，散修可主持药运。"
      : !after.realm && cultivationStageIndex(after) === 1
        ? "已能独自持续护住灵息。三路历练已可前往；亲历之后，可在师门与委托中受托领队。"
        : !after.realm && cultivationStageIndex(after) === 2
          ? "护体灵息已稳。山口护送可凭本领护队，省下护脉草药。遇上内府逆流，也可行气穿过，无须耗用丹草。"
          : !after.realm
            ? "炼气已至圆满。备齐筑基所需，重返青嶂寻找机缘。"
            : after.foundationJourney.cultivation < 400
              ? "三地取材已可择路前往。主持过筑基委托、亲自取材炼元后，可受任主事、执事或药队客卿。"
              : after.foundationJourney.cultivation < 600
                ? "可研习稳脉之法，深入古道接应，筹备周天贯流。"
                : "修为已至筑基圆满，长风归流已过。回听松行前居归山叙旧，也可完成尚未尽兴的行旅与试剑。",
  ];
}
