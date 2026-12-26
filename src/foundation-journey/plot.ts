import { yuArchive } from "../timeline/cultivators";
import { adultAgeMonths } from "../hero-age";
import { yuCartMemory } from "../expedition/cart-history";
import { estateChangedHands, inheritedDecision, nextEstate } from "./estate-shift";
import { inheritanceUse, wellForms } from "./ferry-passage";
import { activeCombatScale } from "../combat";
import { grantTechnique } from "../techniques";
import { maleMainline } from "./heroine";
import type { State } from "../world";
import { revisit, chapterEnding } from "./aftermath";
import { destinations, estateReliefHerbs, sideChoices, snowLanternTrainingCap } from "./content";
import type { JourneyAction } from "./state";
import { departureReceipt, reunionReceipt } from "./reunion";
import { laterDecision, laterGate, snowHandedOver } from "./snow-reunion";
export function advancePlot(s: State, a: JourneyAction) {
  const q = s.foundationJourney,
    shen = s.social.gender === "male",
    /** These teaching receipts quote battle bonuses, which settle in realm units. */
    unit = activeCombatScale(s);
  const late=yuArchive(s);
  switch (a.kind) {
    case "revisit":
      revisit(s, a.side);
      return;
    case "epilogue":
      q.epilogue = true;
      q.last = chapterEnding(s).join("\n");
      return;
    case "sharedMoment":
      q.sharedMoment = true;
      q.last = shen
        ? "雨打着窗纸。苏婉宁把湿图摊开，你挪过饭碗压住一角。她在图上补了两段回程，又把笔递给你：“你上回在哪儿等雨停？画给我看。”饭在锅里焖软了。临睡前，她在你的行囊上系了一截蓝线。"
        : "尹照川照着你的口味煮面，却忘了先放盐。你递过盐罐，他笑着说往日总等交班才吃，面早坨了。饭后你们一起修好摇晃的桌脚，他把明日的工单留在门边，陪你听完了这场雨。";
      return;
    case "travel":
      q.location = a.destination;
      const firstFerry = a.destination === "ferry" && !q.ferry;
      if (firstFerry) q.ferry = 1;
      q.last = `你来到${destinations[a.destination].name}。` + (firstFerry ? `井口寒气扑面，你运转筑基灵元便将它压回石沿。守渡修士收起原本要递来的护符，将通往井底的石阶让给你。进入沉井后，前两合灵元初运伤害 +${6 * unit}、承伤 −${6 * unit}；渡边旧图还标着晴川药庄、雪线旧门与云外古道，三条路都在听雨旅亭分岔。你照着渡夫的指点，将方位抄入随身路图。` : "");
      return;
    case "inherit": {
      q.inheritance = a.technique;
      grantTechnique(s, a.technique);
      s.growth.training[a.technique] = 2;
      const form = wellForms[a.technique];
      q.last = form.impression + `你把这一路「${form.name}」拓下，对应功法研修至通达。` + inheritanceUse(s)
        + "井门外，筑基中期的执卫已在催办名籍。你可以去试他的枪，也可先循另一侧石壁的回声取得分念诀，研修后用原主修试运灵元。";
      return;
    }
    case "sister":
      q.sister = "promised";
      if(late){q.last="守案药师从旧尺袋里抽出一张讣帖。纸角折了两回，背面是郁青的笔迹。「我姐从不把自己的舟字写成这样。」";return;}
      q.last =
        "郁青将讣帖摊开，写着三年前的日子，纸上却还有新药的气味。“我认得她写的药签。这几个字……不像。”他抹平折角，请你" +
        (q.ferry < 2 ? "探沉井时留意侧院的消息" : "去侧院的药案上找找郁晚舟的名字") +
        "，自己去渡头找送信人。";
      return;
    case "reuniteSister":
      q.sister = "reunited";
      if(s.realm===3 && s.nascentSoul.ability==="done") (s.nascentJourney.people??={}).sisterReunitedAt=s.month;
      if(late){
        q.last="你把郁青的渡尺横在两封旧信上。一封写着「初三，阿姐忌日」，纸角折了两回。另一封里夹着同年初七的药案，朱印正是郁晚舟。「阿青，别再往废驿跑了。来侧院，矮凳给你留着。」两封信背面都盖着「扣存」。";
        return;
      }
      q.last =
        "你走进侧院，一个女子正背对着门替伤者换药。郁青在门口站了半晌：“姐。”郁晚舟的手一顿，把药布系好才回头：“阿青？”他把讣帖搁在案上。郁晚舟看了两眼：“我在废驿照料伤员，托渡头捎过信。你一封也没收到？”郁青低头看着案上：“我只等来了这个。”她把矮凳挪到他脚边。他坐下，双手捧住她递来的水。" +
        (yuCartMemory(s) ? "他把水搁下，从案下拖出一张凳子，朝你拍了拍。“坐啊，给你留着的。”" : "") +
        (s.adventure.mist.station
          ? "她说的那处废驿，正是你在交接簿上见到的驿名。"
          : "你在案角瞥见一枚旧药队木签，上头还刻着那处废驿的名字。") + (s.nascentJourney.people?.sisterReunitedAt===s.month?"郁青在药签背面押下两年青嶂的当值日期：「这两年我掌渡尺，给侧院捎信也方便。」":"");
      return;
    case "evidence":
      q.evidence.push(a.evidence);
      q.last = {
        paper:late?"你把讣帖和邮递存根举到窗前，纸上的水纹合成了一尾鱼。渡头开始用这批纸时，离讣帖上的日子已过了三年。":
          "送信人认得封口的针孔，取来今年的邮递存根。你将讣帖贴在灯前，新药纸透出的水纹也与存根相同。郁青盯着那个三年前的日期：“为什么今年才做一张旧讣帖？”送信人摇头，只记得信是从渡口收的。",
        registry:
          "一个渡客将还清药债的凭据摊在桌上，离渡申请却连盖三次“缓行”。祝庭伸手要收，渡客按住纸角：“你上回说，付清就能走。”你把两张纸对在一起。祝庭改口说船期未定，窗外却正有人登船。",
        control: q.ferryOutcome === "break"
          ? "副联上有一行被河水洇开了。掌簿人取来当日的救济凭证，入库数目正好补上缺字。你将两张纸并封，记明原簿已损，复核时须看这两份。"
          : "古院石刻只教人导流行功，通向名籍房的铜线却压在新灰下面。你循线找到被扣的信，又将维护副簿与救济凭证相对：补药已入库，却被祝庭转记到了私账。你抄好副本，封住接线处，留下能复查的原样。",
      }[a.evidence];
      return;
    case "consent":
      q.consent = true;
      if(late){q.last="你揭开郁晚舟留下的封签。「可署我名。病家的姓名、住处，请替我遮去。」守案药师取来一条窄纸。你按住纸条，只拓下她准许公示的几行。";return;}
      q.last =
        "郁晚舟将自己的证言推过来，却按住病人的那一页：“我的名字可以写。他们住哪里，先别传出去。”郁青想替旁人一并答应，她摇了摇头，挨个走到床前询问。你留下遮去姓名住处的副本，将原页封好。";
      return;
    case "ferryOutcome": {
      const previous = q.ferryOutcome;
      q.ferry = 4;
      q.ferryOutcome = a.outcome;
      if (a.outcome === "break")
        q.evidence = q.evidence.filter((x) => x !== "control");
      if(late){
        q.last={
          open: (previous === "break"
            ? "守案药师把晾干的副联与救济凭据并在一处，另记下原簿泡坏的几页。"
            : previous === "escort"
              ? "守案药师翻到离渡的那一页。先走的渡客都已平安上岸。"
              : "执卫卸下拦船的禁牌，头一条船载着背药筐的老人离岸。") +
            "你将旧讣帖钉在渡牌上，旁边是遮去病家姓名和住处的证言。两堂各签收一份。",
          escort:"你横身拦在石阶前，药队把愿走的渡客接上船。两封旧信留在侧院，案底还在。",
          break:"铜线一断，禁光熄灭。众人踩着水冲出门去。原簿已湿透，守案药师抢出维护副联，压在船板上晾着。"
        }[a.outcome];
        return;
      }
      q.last =
        {
          open: previous === "break"
            ? "郁青把晾干的维护副联连同救济凭据递给两堂见证人，先说明原簿损在哪里。证词依约遮去病人姓名住处，两堂各签了一份收据。上回断开的铜线仍垂在阶下。"
            : previous === "escort"
              ? "上回先送走的渡客已在对岸。今日两堂来人，为扣信、私账和药债逐项签收副本。郁晚舟按住病人的住处，见那一行遮严了，才把公示放上渡牌。"
              : "祝庭还想拿药债拦人，渡客已将还清的凭据举到他面前。丹堂与剑院来的见证人各收一份副本，逐项记下扣人、截信和挪用救济的凭据；公示中隐去病人身份。执卫卸下强制留渡的牌子时，郁青先扶一个背药筐的老人上了船。",
          escort:
            "“先让他们上船。”你站到石阶前，郁青带愿离开的人依次过渡。祝庭喊着还有账没清，已经没人替他拦路。药队接手短途接应，收好尚待核查的记录；未答应公开姓名的人，也安静地坐进了船舱。",
          break:
            "铜线一断，出口的禁光熄了。第一只湿鞋踏过门槛时，回水已掀翻簿架。渡工用篙钩挑出原簿，揭开的两页没有一个整字。郁青从药队行囊里找出维护副联，压在船板上：“这张还有数。等干了，再和入库的凭据对。”",
        }[a.outcome] +
        (q.sister === "reunited"
          ? "郁晚舟约初七写信，郁青说：“姐，可别再省那张新纸了啊。”"
          : "郁青收起行囊，还想再去侧院问一次消息。");
      return;
    }
    case "sideInvestigate":
      q.sides[a.side].step = a.side === "inn" ? 2 : 1;
      q.last = {
        estate: estateChangedHands(s) ? nextEstate.opened :
          "阙明棠先拿出传庄的遗嘱：“祖父把药圃交给我，总不能断在我手里。”许芦从匣底抽出另一页，印一样，日子更晚，添着先偿工钱。他看到假账末尾父亲的签名，声音也低了：“是我爹签的。可我们几家起早贪黑挣的工钱，怎么也给抹了？”你将两页留底，翻到育苗记录：同一片老圃，阙家的账和药工的记法竟对不上。得开渠看根。",
        snow: snowHandedOver(s) ? laterGate.investigate : "季衡把主门令摊平，按住自己的印：“外阵碎了。主闸再抬，雪会顺着山梁下去。”温蘅把原诊页推过去，指尖压在归队册少掉的几行上：“我挨个儿验过伤，却少报了这几个人。照这页念吧，别再漏了谁。”你从库房副联里翻出韩肃挪售阵石的凭单，下面夹着另一道封门令。季衡把两张令分开放：“那晚我没去验西门。走，去看绳槽。”",
        inn: "你沿泥脚印过了桥。阿团放下嘴里的旧灯，两只山雀从草窝里探出头来。老人追到檐下，举到半空的手停住了。",
      }[a.side];
      return;
    case "sideResolve":
      q.sides[a.side] = { step: 3, outcome: a.outcome };
      q.last = (a.side === "snow" ? laterDecision(s, a.outcome) : a.side === "estate" && estateChangedHands(s) ? inheritedDecision(a.outcome) : undefined) ?? sideChoices[a.side][a.outcome]!.result;
      if (a.side === "estate") {
        s.herbs += estateReliefHerbs;
        q.last +=
          `灵草 ${estateReliefHerbs} 已收入行囊。${estateChangedHands(s) ? nextEstate.worker : "许芦"}抱着救急的药，与等在门外的同伴先行一步。`;
      }
      if (a.side === "snow") {
        const learned = grantTechnique(s, "lantern");
        const canAdvance = s.growth.training.lantern < snowLanternTrainingCap;
        s.growth.training.lantern = Math.min(snowLanternTrainingCap, s.growth.training.lantern + 1);
        q.last += "你把雪中辨认阵痕的心得记入照夜篇。";
        if (learned) q.last += "照夜篇已习得。";
        q.last += canAdvance ? "研修提升一阶。" : "照夜篇已经通达。";
      }
      if (a.side === "inn") {
        const recovered = s.injury > 0;
        s.injury = Math.max(0, s.injury - 1);
        q.last += recovered ? "热汤与歇脚让伤势减少 1。老人说，下回路过也来坐坐。" : "你本无伤，热汤暖了身子。老人说，下回路过也来坐坐。";
      }
      return;
    case "contact":
      q.contact = a.contact;
      q.last =
        a.contact === "letters"
          ? shen
            ? "苏婉宁在信封上画了一座小亭：“托药队捎到这儿。住处就别写了。”她把封口压平，又添了一句：“闭关时不用回信。出关那天，给我报个平安。”"
            : "尹照川从值簿上撕下一条空纸，写了药队歇脚的铺名：“信送到这儿就成，别写住处。我下了值就去取。你若闭关，等出关再回我。”"
          : shen
            ? "苏婉宁在图背画了座小亭：“路上若要改道，就把信封好，托云栈旅亭的亭主收着。咱们还是回行前居碰头。”"
            : "你们在旅图背面记下云栈旅亭，约好出关后在那里碰面；临时改道就留下封好的口信，亭主在簿上留了两行空白，问你们到时想喝什么茶。";
      return;
    case "propose":
      q.bond = "promised";
      q.last = shen
        ? "苏婉宁放下刻刀，把两张测路图并在一起：“我愿意呀。往后咱俩在哪个渡口碰头？你来添这一笔吧。”她在约书上写下自己的名字，把笔推给你。"
        : "尹照川把修单翻过去，背面画着几格空白：“我愿意。你别笑，我昨夜守阵，连咱俩哪天能一同出门都算过了，偏没想好这会儿该说什么。”他斟一杯茶，推到你面前。";
      return;
    case "covenant":
      q.bond = "covenant";
      q.last = shen && q.cliff?.end ? (q.cliff.token==="print"?"苏婉宁取出那枚挤着两个姓的小印。你们的手叠在一起，在道契上落下朱红的一方。":q.cliff.token==="thread"?"苏婉宁将当年系在腕上的尺绳解开，一圈一圈缠好你们的道契。你轻轻牵了一下，她也回牵了一下。":"你们各执半张旧图，在背面写下同一日的年月。")+"「道侣。」她试着唤了你一声，又笑着唤了一遍。" :
        "你们在窗下交换了信物。灯芯烧短时，纸上写满了两个人想去的地方。你翻到背面，郑重写下今日的年月。自今日起，你们便是道侣了。";
      return;
    case "prepareTogether":
      s.herbs -= 2;
      q.aid = true;
      q.last =
        `你们用灵草 2 配好护脉药，封入行囊。下次筑基挑战每合承伤 −${2 * unit}，开战即用，不可叠加，独战亦有效。结契并远行重逢后，道侣可在协作关口助战。若分别前未用上，药包便留给远行的人。`;
      return;
    case "depart":
      q.last = departureReceipt(s);
      q.whereabouts = "away";
      q.departedAt = s.month;
      q.aid = false;
      return;
    case "reunion":
      q.whereabouts = "returned";
      q.reunion = true;
      if(shen)s.social.affection=Math.min(100,s.social.affection+10);
      q.last = reunionReceipt(s);
      if(shen&&s.age>=adultAgeMonths&&!s.social.bonded)q.last+="窗下却多了一只青玉盘，压着两张连号的船票。她伸手去收，指尖停在另一张票上。";
      s.study = Math.min(4, s.study + 1);
      return;
    case "oldFriend":
      q.oldFriend = true;
      q.last =
        (s.journey.maps.sea === 3
          ? "陆迟已经把父亲亲笔信带回家，知道父亲还在守灯；信纸折了又展，边角已有些起毛。"
          : "陆迟仍在沿药路找父亲的消息。他把新问来的地名圈在图上，请你有空时也替他留意。") +
        (s.story.choice === "gift"
          ? "他提起你当年赠丹：“那枚丹没白费。下回碰上险处，让我走前头。”"
          : "他看了看你腰间的丹瓶：“你先走。我再练练，赶得上。”") +
        "他选择留在药路轮值一季，教新药工辨路；温蘅和季衡则把程砚的行路指点交给你，温蘅另包了些干药叶，嘱咐他别误了晚饭。";
      return;
    case "report": {
      q.rescue = 1;
      q.target = (maleMainline(s) || q.bond === "covenant") && q.reunion ? "companion" : "party";
      if (q.target === "companion") q.whereabouts = "missing";
      q.aid = false;
      const missedContact = q.contact === "letters"
        ? "约好的回信还没捎到。"
        : q.contact === "station" ? "先前说好改道就去旅亭留信，亭里至今没有口信。" : "";
      q.last =
        q.target === "companion"
          ? `陶泊把半截行牌递给你，断口里还卡着石屑。上次重逢后，${shen ? "苏婉宁" : "尹照川"}随闻岑进了古道，带的正是同一队的牌子。${missedContact}陶泊说：“石峡口的山壁挪了，船进不去。我只捞到了这块牌，没见到人。”`
          : "陶泊把半截行牌翻过来给你看：“是闻岑那条船的牌子。今早在石峡口捞的，刚捞起来，断口还夹着沙。”";
      q.last += "你在外围发出问讯灯号，等内侧回讯后再判断去向。";
      return;
    }
    case "signal":
      q.rescue = 2;
      if (q.target === "companion") q.whereabouts = "shelter";
      q.last =
        (q.target === "companion"
          ? shen
            ? "崖缝里露出一角白布，上面画着苏婉宁惯用的折线。每逢石壁一动，她便将布往里移一丈，后头的人跟着她一起退。"
            : "崖缝里的灯两短一长。是尹照川的暗号。正中的阵灯熄了，侧边的几盏却一盏接一盏地亮了起来。"
          : "闻岑从内侧送出标记，带着同伴退到了稳定石室。") +
        "山石轰然相撞，灯火全暗了。你数到第七息，石室口又亮起了一点光。你这才松开攥着行牌的手。程砚钉牢外旗：“石室底下是整块岩基，守得住。我照应这里，你先把气调稳，再开外缘送补给。”";
      return;
    case "supply":
      s.herbs -= 2;
      q.heroine.supplied = true;
      q.last = "你取出两株灵草，用布角把细根裹好，扣在绳头。绳子绷紧又松开，内侧回了两次灯讯。程砚收回绳头，上面的扣结已经解了。灵草 −2。";
      return;
    case "mentor":
      q.rescue = 3;
      if (q.growth.steady !== "none") {
        q.last = "你顺着腕间的逆流吐出一口气，归绳稳在掌中。程砚见你已会稳脉，便把旗脚交给你：“内侧灯亮两次，我松绳，你来拆支点。”";
        return;
      }
      q.growth.steady = "mentor";
      q.last =
        `补给送入后，你再试那股逆流，灵息却在腕间撞作一团。程砚用两指压住你的脉：“你一直想把它推回去。让它过去，再接回来。”你照着沉井的行功路线重试，指尖终于不再发麻。他将外旗换到另一只手，示意你先练熟；内侧的归绳已有回应。学会稳脉：古道后续交锋每合承伤 −${2 * activeCombatScale(s)}。内层禁制有筑基后期的压迫，备好功法与灵器后可入内接应。`;
      return;
    case "finish":
      q.condensation = true;
      q.last =
        `你将沉井传承与稳脉法接成一个周天，积在经脉间的涩意渐渐消散。${q.rescue >= 2 ? "程砚撤去半幅护阵旗：“换一口气，别沿着原来的劲硬顶。试着自己走完。”" : "你放开扶着石栏的手，让下一股逆流穿过腕间，再顺着它换了一口气。"}领悟周天贯流：此后筑基挑战中，相邻两合换招，伤害 +${5 * activeCombatScale(s)}、承伤 −${2 * activeCombatScale(s)}。可往长风归流试炼；胜后修行至 600，圆满归山。`;
      return;
  }
}
