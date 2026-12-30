import {firstRosterEnds} from "./timeline/first-roster";
import { yuArchive } from "./timeline/cultivators";
import {warReview} from "./nascent-journey/war/news";
import {relation as fourthRelation} from "./nascent-journey/fourth/consequence";
import {fateLetterId} from "./conclave/old-debt/fate";
import { endingReview } from "./nascent-journey/ending-legacy";
import { worksTerms } from "./nascent-journey/works-state";
import { trialReadings } from "./nascent-journey/tide-readings";
import { foundationBoard } from "./foundation-journey/view";
import { trialBoard } from "./world-ambition";
import type { State } from "./world";
import { passSolutions } from "./pass-solutions";

export function lifeReview(s: State) {
  const records: string[] = [];
  const pact=s.secretPact;
  if(pact.promisedMonth!==null)records.push(`修行第 ${pact.promisedMonth} 月，与贺崇、叶照约定中期同探照玄遗府。`);
  if(pact.stage==='resolved')records.push(pact.last);
  if(pact.aggressor==='player')records.push('照玄府中，你先毁约夺简，叶照不再应邀同行。');
  if(s.conclave.rival?.answer==='witness')records.push('渡劫台外，你与贺崇同在公簿上落名，两座雷台各守一方。');
  else if(pact.aggressor==='rival'&&s.nascentJourney.war?.origin!=="thunder")records.push(pact.settled?'与贺崇的夺宝旧怨已传信了结。':'贺崇毁约夺简，旧怨未了。');
  const wick=s.conclave.rival?.wick;
  if(wick?.choice)records.push("修行第 "+wick.decided+" 月，"+{
    retain:"我独留回灯谱。贺崇当面折断了弟子席的铜环。",
    teach:"我把回灯谱拓给贺崇。只看一遍，他便照着我的手势灭了灯。",
    petition:"我把宗令交给阮芷。她和贺崇双双撤下北台。"
  }[wick.choice]);
  const fate=s.correspondence.letters.find(l=>l.id===fateLetterId);
  if(fate)records.push("贺崇 · "+fate.title+"。阮芷来信写道，「"+fate.body+"」");
  records.push(...warReview(s));
  const fourth=s.nascentJourney.fourth;
  if(fourth?.reply)records.push(fourth.reply==="bless"?"古渡重逢，我补了一杯迟来的喜酒。":"我在贺崇面前，告诉婉宁我还会想她。");
  if(fourth?.end)records.push("修行第 "+fourth.decided+" 月，云外铸天炉。"+(fourth.tide==="hold"?"我救起第四舟，贺崇得了潮心。":fourth.tide==="both"?"我分念护舟，同时收回潮心。":"我取潮心，贺崇负伤救舟。")+(fourth.end==="share"?"《四渡真解》留了副本。":fourth.end==="keep"?"我留下了原简。":"贺崇带走了原简。")+{enemy:"贺崇撕了同探帖。",ally:"我与贺崇化敌为友。",rival:"我与贺崇各行其道。"}[fourthRelation(fourth)]);
  const lamp = s.nascentJourney.ruan;
  if (lamp?.end) records.push("修行第 " + lamp.decided + " 月，" + {
    ally: "我与阮芷在归舟上合署新谱。她接下了回星墟的前三道绳结。",
    admit: "我在供词上认下撤印后的追击。阮芷带着我的手书去了两宗。",
    solo: "我胜了阮芷，留下那一招独修。她带走了剑帖。",
    part: "我把剑帖还给阮芷。渡口灯灭，各自离舟。"
  }[lamp.end]);
  const h=s.nascentJourney.hearing;
  if(h?.decision) records.push("修行第 "+h.decided+" 月，古渡公议。阮芷出庭"+(h.su?"，苏婉宁也递了证词":"")+"。"+{
    cleared:"两宗销案，我领了澄渊宗内库铜牌。",
    limited:"孤证存疑，澄渊宗只借我外库铜牌。",
    penitent:"我认下了撤印后的追击，伤船一案从轻。",
    barred:"澄渊宗以撤印后追雷封了我的名帖。"
  }[h.decision]+(h.served?"后来我"+(h.served==="labor"?"替渡工补了归索":"送了药草")+"，销了船债。":"")+(h.prize?"鸣潮密库里，我"+({herbs:"带回星草",cord:"编成副索",both:"分念双引，带回星草与副索"}[h.prize])+"。":""));
  const r = s.recognition;
  if (r.innerMonth !== null && s.qiJourney.volume) records.push(`修行第 ${r.innerMonth} 月，筑基，名列内门。`);
  else if (r.innerMonth !== null) records.push(`修行第 ${r.innerMonth} 月，凭青嶂亲历受录内门。`);
  for (const a of r.appointments) records.push(`修行第 ${a.month} 月，受任${a.tier === 1 ? '领队' : a.affiliation === 'dan' ? '丹房主事' : a.affiliation === 'jian' ? '护路执事' : '药队客卿'}。`);
  for (const d of r.deeds) records.push(`修行第 ${d.month} 月，${['首次独领山口药队','首次主持筑基委托','首次主持深山修行'][d.tier]}，${d.method === 'supplies' ? '以药护脉，稳行归来' : '运转亲习功法'}。`);
  const unfinished: string[] = [];
  if (s.adventure.rescueChoice === "roots")
    records.push(
      "你把药工救回山下，留下成株护住药圃；山下的伤者等了另一队送药。",
    );
  if (s.adventure.rescueChoice === "supplies")
    records.push(
      "你把药工与成株送回山下，救了眼前的伤者；祠边药圃因此暂歇一季。",
    );
  if (s.realm >= 1)
    records.push("你已由炼气踏入筑基，能够承受旧阵深处的灵流。");
  else records.push("尚未筑基，已经走过的路仍记在卷宗里。");
  if (s.expedition.cleared === 3)
    records.push("你护送药队、查清古阵，击败蚀阵木魈并取出转运册。");
  else if (s.expedition.accepted)
    unfinished.push(
      `护送与旧阵已完成 ${s.expedition.cleared}/3 段，转运册尚未取出。`,
    );
  const route = s.adventure.road.solution;
  if (route !== "none" && route !== "legacy") {
    records.push(
      `你选择了${passSolutions[route].name}。${passSolutions[route].consequence}`,
    );
  } else if (route === "legacy") records.push("你沿旧路越过青嶂山口。");
  else unfinished.push("青嶂关尚未留下你的归路选择。");
  if (s.adventure.mist.revisited)
    records.push("你带回探灵灯，重访山祠，点亮了归灯。");
  else if (s.adventure.mist.stage !== "dormant")
    unfinished.push("雾海来信仍有未完的追寻；归灯尚未点亮。");
  if (s.journey.maps.sea === 3)
    records.push(s.month>=firstRosterEnds?"陆家的旧信匣里收着守灯人的亲笔。写信那年，他仍在雾海守灯。":s.journey.encounters.sea?.aid === "luchi"
      ? "陆迟在孤灯认出父亲，亲手把父亲的信交给母亲。父亲仍在雾海守灯。"
      : "陆迟父亲的亲笔信已经送回陆家，他仍在雾海守灯。");
  if (s.social.arena.wins)
    records.push(
      `听松试剑榜：${trialBoard(s).title}，胜 ${s.social.arena.wins}/3 场。`,
    );
  const q = s.foundationJourney;
  if (q.board.wins.length)
    records.push(
      `听松试剑榜 · 筑基组：${foundationBoard(s).title}，首胜 ${q.board.wins.length}/5 场，奖励已入袋。`,
    );
  if (q.ferry === 4)
    records.push(
      `无名渡传承与离渡已完成：${{ open: "隐去病人身份，公开证据", escort: "先护送离渡", break: "破禁开放出口", none: "" }[q.ferryOutcome]}。`,
    );
  if (q.sister === "reunited")
    records.push(
      yuArchive(s)?"无名渡查清了郁家的假讣帖。那时郁晚舟还在侧院照料伤者。":"郁青与郁晚舟在侧院当面重逢。矮凳挪到了弟弟脚边。",
    );
  if (q.bond === "covenant") records.push("你与知己在窗下交换信物，结为道侣。");
  if (q.reunion)
    records.push("分别远行后，你们在听松重逢，交换了新图或修阵所得。");
  if (q.rescue === 4)
    records.push(
      q.target === "companion"
        ? `与${q.bond === "covenant" ? "道侣" : "同行故人"}内外接应，和探索队一起安全撤回。`
        : "与闻岑内外接应，探索队安全撤回。",
    );
  if (q.condensation)
    records.push("筑基修行圆满，已将沉井传承与古道稳脉接成周天贯流。");
  else if (q.ferry && s.realm === 1)
    unfinished.push("仍在积累筑基修行与古道稳脉机缘，凝丹准备尚未完成。");
  if (q.won.includes("culmination"))
    records.push("独自走完长风归流阵，完成筑基圆满试炼。");
  if (q.epilogue) records.push("长风归山：你已完成筑基圆满历练，亲自走回山门。");
  if (q.sharedMoment)
    records.push("与道侣在行前居共度雨夜，留下各自远行前的一顿饭。");
  for (const side of ["estate", "snow", "inn"] as const)
    if (q.aftermath[side])
      records.push(
        `${{ estate: "药庄", snow: "雪线", inn: "旅亭" }[side]}回访：亲手参与了自己选择留下的后续。`,
      );
  if (s.realm >= 2) records.push('你凝成金丹，将一身修行带往外海。');
  if (s.goldenCore.farShore) records.push('越过穿云壁，亲自看见了山外与外海相连的天地。');
  const sea = s.outerSea;
  if (sea.seal) records.push(`退潮遗迹所得镇潮印${sea.attuned ? '已经温养，可主动御使' : '已收入行囊'}。`);
  if (sea.manual) records.push('你取得澄息篇，留下另一条运功的可能。');
  if (sea.cleared === 1) unfinished.push('内府观潮记录尚未取回，另一件机缘的封印未解。');
  const bell = s.conclave.bell?.choice;
  if (bell === "cut") records.push("归潮深殿，独凭整符参透截潮真诀。");
  if (bell === "join") records.push("归潮深殿，我先贺崇半步踏上水脊，夺得截流步。");
  if (bell === "carve" || bell === "send") records.push("贺崇取走截潮真诀，你循断缆入沉钟洞府，悟得听澜回响。" + (bell === "carve" ? "你托贺崇把槐娘的名字刻上渡碑。" : "你托贺崇将旧缆送还阿满。"));
  if (s.conclave.wins) records.push(`诸宗会中取得 ${s.conclave.wins} 场胜绩。`);
  if (s.lizhao.cleared) records.push('你从离照内层取得定性辅药，为凝婴备下实物。');
  if (s.lizhao.route !== 'none' && !s.lizhao.cleared) unfinished.push('离照药池的辅药尚未取回。');
  if (s.lizhao.recipeVerified) records.push('离照试炉完成，亲手验证了分潮与定性药理。');
  if (s.goldenStory.companionConfirmedAt !== null) records.push('你已收到可靠消息，确认苏婉宁独立凝丹。');
  const n = s.nascentSoul;
  if (n.brews) records.push(`你曾炼成化婴丹 ${n.brews} 炉，为叩问天关备下丹药。`);
  if (s.realm >= 3) records.push(n.thunder.cleared ? '三重天关已过，金丹化婴；你曾真正站上新的境界。' : '你已成就元婴，走过的修行仍留在今生的履历里。');
  else if (n.thunder.practiced || n.brews) unfinished.push('凝婴的准备已留下痕迹，元婴天关却未跨过。');
  if (n.ability === 'done') records.push('元婴初成后，你以神识勘破层层岸影，将界锚钉入真岸。');
  if (s.nascentJourney.furnace.recalled) records.push('你曾登上云外铸天炉，把盘背所见的炉纹和自己的神念一并带回。');
  if (s.nascentJourney.growth.cultivation >= 600) records.push('元婴中期，已能让本体与神念各守一处。');
  if (s.nascentJourney.valley.outcome !== "none") records.push('你到过断潮山，在无春药谷测清了活根所依的水脉。');
  if (s.nascentJourney.steles.recalled) records.push('无字碑林的星光曾照进识海，你循自己留下的标记，带回了归路。');
  if (s.nascentJourney.voyage.returned) {
    const tide = trialReadings(s.nascentJourney);
    records.push(`你从古渡放出空舟，在另一岸亲手接回。水签仍夹在航册里。
${tide.nearText}
${tide.farText}`);
  }
  if (s.nascentJourney.growth.cultivation >= 1200) records.push('你用两岸水势在静室重定一域，自此跻身元婴后期。');
  if (s.nascentJourney.gate.solved) records.push(s.nascentJourney.gate.veinRead ? '你亲验半门两岸及支脉水压，用旧档查明当年的封门缘由。' : '你在半开的天门前收住余压，查清当年封门的缘由。');
  const works = s.nascentJourney.works;
  if (works.complete && works.plan !== "none") records.push(`你主持了${worksTerms(works.plan).name}小试，在人界留下了一份能复验的读数。`);
  const { pilgrimage, fullWorks } = s.nascentJourney;
  if (fullWorks.phase === 3 && works.plan !== "none") {
    records.push({
      lamp: '你撤去神念，梨园的水仍沿新渠流到了药庄最后一畦。',
      locks: '你松开手，两岸的船工照着新刻的水则，自己把船过了闸。',
      beacon: '主标熄灭后，你循着暗星，一路走回云外炉台。',
    }[works.plan]);
  }
  if (s.nascentJourney.growth.cultivation === 2400) records.push('你从两岸收回最后一缕神念，归一圆满。');
  if (pilgrimage.monument) records.push('两岸的人把这一世留下的工程刻上了碑。');
  if (pilgrimage.first && pilgrimage.second) records.push('立碑后，你重访两处旧地，亲眼看过工程交给当地人以后的日子。');
  if (s.nascentJourney.growth.cultivation >= 1800) records.push('元婴后期，你依此生小试所见立下归一之法。');
  if (s.nascentJourney.pass.cleared) records.push('青嶂山口风雪最急的那一日，你一念定住地脉，本体迎风破罡。');
  if (['married', 'renewed'].includes(n.ceremony)) records.push('你们依彼此的选择完成结契礼，留下今生的约定。');
  if (q.whereabouts === 'away' && s.social.met) unfinished.push('故人仍在自己的远行途中，你们尚未再次相见。');
  if (s.status === 'dead' && s.realm < 3 && !unfinished.some(x => x.includes('天关'))) unfinished.unshift(`${['筑基', '凝丹', '凝婴'][s.realm]}之愿尚未实现，此生的修行止在这里。`);
  if (s.nascentJourney.ending?.legacy.witnessed) {
    const ending = endingReview(s);
    records.push(ending.title, ending.body, ...ending.records);
  }
  return { records, unfinished };

}
