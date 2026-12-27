import { kinLead } from "../foundation-journey/narrative";
import { pupilAt } from "../nascent-journey/pupils";
import { passedSeat, gateEcho } from "./council";
import { inkYears, verdictLife } from "./ink-years";
import { returnFacts } from "../sect-return/facts";
import { lifeAt, luLife, lives, yuArchive, type Life } from "./cultivators";
import { homeYears } from "../proof-chronicle/home-years";
import type { State } from "../world";
import { firstRosterEnds } from "./first-roster";
import { companionContact } from "../nascent-soul/contact";
import { friendOnJourney } from "../friend-journey/presence";
import { companionIntimacy } from "../companion-voice";
import { parting } from "../foundation-journey/tide-cliff/record";
import { withdrew } from "../nascent-journey/fourth/consequence";
import { bereaved, former, married } from "../ties/record";
import { cartScene } from "../arena/cart-banner";
import { peiChronology, peiPath } from "../arena/pei-path";
import { peiCrossing } from "../arena/pei-crossing";
import { estateGeneration } from "../world-revisits/seasons";
import { teachingHandover } from "../golden-story/teaching";
import { wenStory } from "../sect-return/mentor";
import { rivalFate } from "../conclave/old-debt/fate";
import { snowPouchAge } from "../foundation-journey/snow-reunion";
import {
  luAtPost,
  luPostDeadline,
  postPhase,
  rulerPhase,
  yuKeepsRuler,
  queRemaining,
} from "../nascent-journey/people-history";

export interface Acquaintance {
  name: string;
  status: string;
  trace: string;
  cultivation?: ReturnType<typeof lifeAt>;
}

const years = (m: number) => Math.floor(m / 12);
const elapsed = (m: number) => (years(m) ? years(m) + "年" : m + "个月");

// Duty changes never establish a death. An undated meeting or handover has no invented date.
import { isQin, qinFacts } from "../qin-zhaowan/facts";
import { qinLife, qinLead } from "../qin-zhaowan/history";

export function acquaintances(s: State) {
  const rows: Acquaintance[] = [];
  const add = (
    name: string,
    status: string,
    trace: string,
    life?: Life | ReturnType<typeof lifeAt>,
  ) =>
    rows.push({
      name,
      status,
      trace,
      ...(life
        ? { cultivation: "steps" in life ? lifeAt(life, s.month) : life }
        : {}),
    });
  const qin=s.proofChronicle?.entries.slice().reverse().find(e=>isQin(e.fact));
  if(qin && isQin(qin.fact)){
    const life=qinLife(s.proofChronicle!.entries,s.month);
    const hint=life.gone?"":qinLead(s,qin.fact,s.month-qin.month);
    add("秦照晚",qinFacts[qin.fact][0],qinFacts[qin.fact][1].replace("{name}",s.name)+hint,life);
  }
  const q = s.foundationJourney,
    j = s.nascentJourney,
    p = j.people;
  const roster = s.month >= firstRosterEnds;
  const worn = s.month >= 20 * 12;
  const pupil = pupilAt(s);
  if (pupil) add(pupil.name, pupil.place + " · " + pupil.sign, pupil.text);
  if (s.proofChronicle?.entries.some((e) => e.fact === "pouch")) {
    const home = homeYears(s);
    add(
      "阿禾",
      home.stage === "heirs" || home.stage === "register"
        ? home.sender
        : "与你同年 · " + home.age + "岁",
      home.now,
    );
  }
  if (s.social.gender === "male" && s.social.met) {
    const c = companionContact(s);
    const apart = !c.reliable;
    const bond = companionIntimacy(s);
    const onTrip = friendOnJourney(s);
    const relationship = married(s) ? "已与贺崇结契"
      : former(s) ? "旧约已还"
      : bond === "spouse" ? "道侣"
      : s.ties?.choice === "apart" ? "相许，各修其道"
      : s.ties?.choice === "wait" || s.nascentSoul.ceremony === "deferred" ? "相许，暂缓结契"
      : bond === "beloved" ? "两心相许" : "同道";
    const voyage = j.ending.legacy;
    const title = apart ? "近讯未至" : bereaved(s)
      ? "故人服丧"
      : voyage.pilot === "returned"
        ? "已返航"
        : voyage.pilot === "sailed"
          ? "已领舟出航"
          : onTrip || q.whereabouts === "away"
            ? "已出行"
            : relationship;
    const met = c.known ? "相识那年她二十四岁。" : "";
    const history = c.confirmedGolden
      ? "报喜信上的落款还在，她已结成金丹。"
      : "";
    const now = apart ? "旧图还能展开，纸上那行小字却再没添过一笔。" : bereaved(s)
      ? "渡房把公图和旧信分开收了。此后只谈公事。"
      : voyage.pilot === "returned"
        ? "测舟已经回航，古渡的簿页上又多了一道水线。"
        : voyage.pilot === "sailed"
          ? "她领舟出了渡口，渡房只留了一张潮图。"
          : withdrew(j.fourth)
              ? "护航牌已经交还，往后由渡房交接公图。"
              : onTrip
                ? "图匣不在案上，驿路还可捎信。"
                : c.invitationCurrent
                  ? "会面的约期还没过。"
                  : s.nascentSoul.contactedAt !== null && s.month - s.nascentSoul.contactedAt > 120
                    ? "上回约的日子已过，旧信上压着半道褪了色的潮线。"
                    : parting(s)
                      ? "那张副图的事已经了结。再遇见时，只以同道相称。"
                      : q.reunion
                        ? "重逢后改过的水线，墨色比底下那道深些。"
                        : "山路图边还留着她的笔迹。";
    add(
      "苏婉宁",
      title + (!apart && !bereaved(s) ? " · " + years(c.age) + "岁" : ""),
      met + history + now,
    );
  }
  if (s.story.stage !== "unmet" || s.adventure.step !== "ferry") {
    const at = p?.postDeliveredAt,
      phase = postPhase(s);
    const old = (roster || phase === "handedOver" || phase === "decades") && !luAtPost(s);
    const signed =
      p?.luReply === "answered"
        ? "你捎的回话已落款。"
        : p?.luReply === "closed"
          ? "你只留了来访的一笔。"
          : "";
    const route =
      s.story.luchi === "distant"
        ? s.story.choice === "self" ? "青石遗府一行，你独自取了丹。山外没留下陆迟的转寄处。" : "渡口一别，各走一程。山外没留下陆迟的转寄处。"
        : s.story.choice === "gift"
          ? "青石小簿上有你赠丹的那一笔。"
          : s.story.choice === "self"
            ? "分丹那年，他先回家陪母亲过冬。"
            : "渡口的药篓旁，你们见过一面。";
    add(
      "陆迟",
      phase === "lastMonth"
        ? "古渡当值末月"
        : phase === "onDuty"
          ? "古渡代收席"
          : s.story.luchi === "distant"
            ? "渡口一别 · 去向不明"
            : old
              ? "古渡掌簿人接手"
              : s.story.luchi === "foundation"
                ? "已筑基"
                : "渡口旧识",
      route +
        (s.journey.maps.sea === 3
          ? "陆家收到过守灯人的亲笔，写信那年他仍在守阵。"
          : "") +
        (old && phase !== "undated" && at !== undefined
          ? "他交班已有" + elapsed(s.month - luPostDeadline(at)) + "。"
          : "") +
        signed,
      s.story.luchi === "distant" ? undefined : luLife(s),
    );
  }
  if (s.adventure.step === "home" || s.adventure.step === "done") {
    const stitch = snowPouchAge(s);
    const wen = wenStory(s);
    if (s.realm >= 2 && s.social.gender === "male" && (wen.saved || wen.gone))
      add("温蘅", wen.status, wen.trace, wen.cultivation);
    else
      add(
        "温蘅",
        roster ? "药案已交掌药人" : worn ? "雪线旧识" : "山门药庐",
        (stitch !== undefined
          ? "囊口那道青线是" +
            (stitch ? elapsed(stitch) + "前" : "本月") +
            "补的。"
          : "") +
          (roster
            ? "针匣里还压着她的旧样，底方旁又添了几行新字。"
            : worn
              ? "她低头捻线，鬓边的白发滑出了发簪。"
              : "药篓倚着檐柱，压着一角药方。"),
        wen.cultivation,
      );
  }
  if (
    s.qiJourney.narrative.initiation.practice !== "none" ||
    s.qiJourney.narrative.initiation.kit !== "none"
  )
    add(
      "季衡",
      roster ? "守门弟子接灯" : worn ? "护路教习" : "山门绳阵",
      roster
        ? "值簿上换了姓名。灯仍挂在第二根柱头，头一根给回身的人留着。"
        : worn
          ? "他挪开第一根桩旁的灯，叫新弟子再走一次回身的脚位。"
          : "他托着篓底，空出一只手指点松绳。",
      lives.ji,
    );
  if (s.adventure.road.met) {
    const phase = rulerPhase(s);
    const passed = (roster || phase === "handedOver" || phase === "decades") && !yuKeepsRuler(s);
    add(
      "郁青",
      passed
        ? "渡尺已交班"
        : phase === "lastMonth"
          ? "掌尺最后一月"
          : yuKeepsRuler(s)
            ? "青嶂掌尺"
            : "药队旧识",
      (q.sister === "reunited"
        ? "郁晚舟的来签，收在郁青的旧尺袋里。"
        : q.sister === "promised"
          ? kinLead(s) || "托话还在，没等到姐弟重逢的回执。"
          : "药队的旧图上歪着一只药篓。") +
        (passed
          ? "掌尺人把那一笔描到了新尺上。"
          : "旧尺上还留着他量水的刻痕。"),
      lives.yu,
    );
    if (q.sister === "reunited")
      add(
        "郁晚舟",
        yuArchive(s) ? "旧药案" : "侧院药师",
        q.consent
          ? "她的证言只许署自己的名字。"
          : "她在侧院给弟弟留了一张矮凳。",
        lives.wan,
      );
  }
  if (s.social.gender === "male") {
    const c = inkYears(s);
    const copied = s.proofChronicle?.entries.some(e => e.fact === "sangCopy");
    if (copied && !c.blood) {
      add("桑月", c.archived ? "抄帖人 · 音讯已断" : "青岳宗抄帖人",
        "你那张引荐帖是她抄的。纸角往里一折，只露出半截松针。",
        c.archived ? undefined : lives.sang);
    }
    if (c.blood) {
      add(
        "桑月",
        c.blood.fact === "bloodInk" || c.vault?.fact === "judgeInk"
          ? "沉冤已雪"
          : "血帖旧案",
        (copied ? "她当年替你抄过一张引荐帖。" : "") +
          (c.blood.fact === "bloodHand" ? "案房收下了你验印的手书。" : "她用指甲在血印下刻出「俞枭」二字。"),
        lifeAt(lives.sang, s.month, { month: c.incident, cause: "遇害" }),
      );
      if (c.blood.fact !== "bloodHand") add(
        "俞枭",
        c.bladeEcho
          ? "铜印留影"
          : c.blood.fact === "bloodEdge"
            ? "伏诛"
            : "古渡画供",
        c.blood.fact === "bloodEdge"
          ? "断刀夹层藏着半幅绢谱。"
          : "暗账交到了古渡公堂。",
        c.bladeEcho
          ? lives.xiao
          : verdictLife(
              lives.xiao,
              c.blood.month,
              c.blood.fact === "bloodEdge",
            ),
      );
    }
    if (c.vault)
      add(
        "乔砚",
        c.vault.fact === "inkGrave" ? "墓前折钉" : c.vault.fact === "cutInk" ? "母印已毁" : "三宗会审",
        c.vault.fact === "inkGrave" ? returnFacts.inkGrave[2] :
        c.verdict === "inkSpare" || c.verdict === "inkMaster" ? returnFacts[c.verdict][2] : c.sealEcho
          ? "会主早已寿尽。七道暗门靠母印中的神念支撑。"
          : "七处暗门一齐开了。",
        c.sealEcho
          ? lives.qiao
          : verdictLife(lives.qiao, c.vault.month, c.vault.fact === "cutInk"),
      );
  }
  if (s.outerSea.met) {
    add(
      "顾沧遥",
      "澄渊宗",
      "他留下的回流掌印，正对着当年修好的缺口。",
      lives.gu,
    );
    if (s.month >= lives.ye.steps[0]![0] * 12)
      add(
        "叶问苓",
        passedSeat(s) ? "议席已交班" : "衡璇院",
        "阵盘边沿磨出了一圈浅浅的水线。",
        lives.ye,
      );
  }
  if (s.conclave.introduced)
    add("纪闻霜", "照霜门", "残卷末页，只有「抱元」二字。", lives.frost);
  const war = j.war;
  if (
    war?.siege || war?.invitations?.inviteShen ||
    (war && j.pilgrimage.monument && Object.keys(war.claims).length)
  ) {
    const killed =
      war.siege === "broke" && !gateEcho(s) && war.finale !== undefined;
    add(
      "沈渡虚",
      killed
        ? "阵破身陨"
        : s.month >= lives.shen.end
          ? "界闸旧簿"
          : "界闸掌簿人",
      "五根界桩下，都是他的落款。",
      lifeAt(
        lives.shen,
        s.month,
        killed ? { month: war.finale!, cause: "战亡" } : undefined,
      ),
    );
  }
  const cart = cartScene(s);
  if (
    cart ||
    s.social.arena.wins ||
    s.qiJourney.breathStone?.action === "stone:cart"
  ) {
    const late = s.social.arena.races?.spring?.move === "late";
    add(
      "巩砚",
      cart?.title ?? "药队车旗",
      (late ? "那回你误了泉边的约。" : "") +
        (cart?.passed
          ? cart.way === "bell"
            ? "末车的铃还在响，拉车的人已换了几班。"
            : cart.way === "fork"
              ? "后车认得旗结，急药仍从崖径走。"
              : "旗换了主人，头车空出的位置留给了山里老人。"
          : cart
            ? "老三扛着头旗往前跑，他在车尾喊人。"
            : "那道车辙留在山路上。"),
    );
  }
  const path = peiPath(s),
    quay = peiCrossing(s);
  if (s.social.arena.wins >= 2) {
    const missed =
      s.social.arena.races?.ford?.move === "late" ||
      s.social.arena.races?.bridge?.move === "late";
    add(
      "裴逐风",
      quay?.title ?? (path ? "桥下剑痕" : "试剑旧识"),
      (missed ? "赴约迟了一步。" : "") +
        (quay?.line ??
          (peiChronology(s)
            ? "桥下藏着旧船样，水线已被人描过几遍。"
            : "擂台旧榜上并排写着你们的名字。")),
    );
  }
  if (
    q.sides.estate.step ||
    q.growth.routes.estate.processed ||
    q.location === "estate"
  ) {
    const estate = estateGeneration(s),
      passed = estate?.stage === "successors";
    const season =
      estate?.stage === "teach"
        ? "已带徒"
        : estate?.stage === "measure"
          ? "分水量药"
          : "药庄账案";
    add(
      "阙明棠",
      passed ? "阙家掌柜接手" : "药庄旧账",
      passed
        ? "阙明棠留下的旧匣，要两家人到齐才能开。"
        : "庄账上几垄苗的数目，还得循水渠核对。",
    );
    add(
      "许芦",
      passed ? "许家药工接手" : season,
      passed
        ? "他圈过的错账还在。领药凭单的折痕已经磨穿。"
        : estate && estate.months >= 480
          ? "徒弟们抢在前面开水闸，留了把椅子给他看拣药。"
          : "分水签背后刻着他的名字。",
    );
  }
  if (s.conclave.introduced || s.goldenStory.teachings.length) {
    const handed = s.month >= teachingHandover;
    add(
      "沈观微",
      handed ? "传讲人接席" : "会谷讲席",
      (s.goldenStory.teachings.length
        ? "问过的那几门功课，翻开讲录还找得到。"
        : "") +
        (handed
          ? "案边换了人，石上灵光仍循讲录上的次第亮起。"
          : "论法的石案旁还留着一个坐席。"),
    );
  }
  if (s.secretPact.trial === "complete" || s.conclave.rival) {
    const feud = j.war?.feud,
      fate = rivalFate(s);
    if (feud === "slain" || feud === "honor" || feud === "ambush")
      add("贺崇", "已陨于交锋", "旧战帖夹在卷中，北台再没有他的回帖。");
    else if (feud === "truce")
      add("贺崇", "古渡和解", "两人各留半张生死帖。");
    else if (feud === "defeated")
      add("贺崇", "终身封关", "他交还了长老印，澄渊宗的先遣船已开走。");
    else if (feud === "exile")
      add("贺崇", "离境", "战帖留在古渡，他的船已经走远。");
    else
      add(
        "贺崇",
        fate?.title ?? "照玄旧识",
        fate?.line ?? "那一招的起手式还记得，北台的消息却未到。",
      );
  }
  if (p?.que || p?.trail || j.valley.outcome === "shared") {
    const remaining = queRemaining(s);
    add(
      "阙行舟",
      remaining <= 0 ? "寿尽" : remaining <= 240 ? "寿元将尽" : "药谷旧识",
      (j.valley.outcome === "shared"
        ? "分给他的那枚药果，多留了六十年。"
        : "") +
        (remaining <= 0
          ? p?.que?.result === "bequest"
            ? "旧闸遗物已经取出。"
            : "山径再没有新脚印。"
          : p?.que?.result === "opposed"
            ? "旧闸前，你们各执一端。"
            : "沿药谷的石阶，还能认出他的步子。"),
    );
  }
  return rows;
}
