import { inheritanceUse, wellForms } from "./ferry-passage";
import { activeCombatScale } from "../combat";
import { grantTechnique } from "../techniques";
import { maleMainline } from "./heroine";
import type { State } from "../world";
import { revisit, chapterEnding } from "./aftermath";
import { destinations, estateReliefHerbs, sideChoices, snowLanternTrainingCap } from "./content";
import type { JourneyAction } from "./state";
import { departureReceipt, reunionReceipt } from "./reunion";
export function advancePlot(s: State, a: JourneyAction) {
  const q = s.foundationJourney,
    shen = s.social.gender === "male",
    /** These teaching receipts quote battle bonuses, which settle in realm units. */
    unit = activeCombatScale(s);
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
        ? "雨下得急，苏婉宁把湿图摊在桌边。你将饭碗挪开，帮她压住翘起的纸角。她说小时候总以为画到山外就算走远，如今倒想把回来的路也画好。锅里的饭煮软了，你们谁也没先提。临睡前，她在你的行囊上系了一截蓝线。"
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
      q.last =
        "郁青将讣帖摊开，写着三年前的日子，纸上却还有新药的气味。“我认得她写的药签。这几个字……不像。”他抹平折角，请你探沉井时留意侧院的消息，自己去渡头找送信人。";
      return;
    case "reuniteSister":
      q.sister = "reunited";
      if(s.realm===3 && s.nascentSoul.ability==="done") (s.nascentJourney.people??={}).sisterReunitedAt=s.month;
      q.last =
        "你循药布的气味走进侧院。一个背对门口的女子正在替伤者换药，打结时将线头绕了三回。郁青停在门边，半晌才叫了一声“姐”。郁晚舟的手一顿，先压好伤口，才转身叫了弟弟的名字。郁青问：“你若只是不想回去，至少也该告诉我。”她说：“起初是我没写。后来写了，没能送出去。这两件事，我都得跟你说清楚。”郁青把讣帖放在她面前，没有立刻接她递来的水。她拉过一张矮凳：“你坐一会儿。这副药换完，我从头说。”" +
        (s.adventure.mist.station
          ? "你记得废驿交接簿写她随队救治；如今终于当面核实。"
          : "她亲口说明当年随队救治的经历；你直到此刻才知道，她当年也走过那条药路。") + (s.nascentJourney.people?.sisterReunitedAt===s.month?"郁青在药签背面押下两年青嶂的当值日期：「这两年我掌渡尺，给侧院捎信也方便。」":"");
      return;
    case "evidence":
      q.evidence.push(a.evidence);
      q.last = {
        paper:
          "送信人认得封口的针孔，取来今年的邮递存根。你将讣帖贴在灯前，新药纸透出的水纹也与存根相同。郁青盯着那个三年前的日期：“为什么今年才做一张旧讣帖？”送信人摇头，只记得信是从渡口收的。",
        registry:
          "一个渡客将还清药债的凭据摊在桌上，离渡申请却连盖三次“缓行”。祝庭伸手要收，渡客按住纸角：“你上回说，付清就能走。”你把两张纸对在一起。祝庭改口说船期未定，窗外却正有人登船。",
        control: q.ferryOutcome === "break"
          ? "副联上有一行被河水洇开了。郁青取来当日的救济凭证，入库数目正好补上缺字。你将两张纸并封，记明原簿已损，复核时须看这两份。"
          : "古院石刻只教人导流行功，通向名籍房的铜线却压在新灰下面。你循线找到被扣的信，又将维护副簿与救济凭证相对：补药已入库，却被祝庭转记到了私账。你抄好副本，封住接线处，留下能复查的原样。",
      }[a.evidence];
      return;
    case "consent":
      q.consent = true;
      q.last =
        "郁晚舟将自己的证言推过来，却按住病人的那一页：“我的名字可以写。他们住哪里，先别传出去。”郁青想替旁人一并答应，她摇了摇头，挨个走到床前询问。你留下遮去姓名住处的副本，将原页封好。";
      return;
    case "ferryOutcome": {
      const previous = q.ferryOutcome;
      q.ferry = 4;
      q.ferryOutcome = a.outcome;
      if (a.outcome === "break")
        q.evidence = q.evidence.filter((x) => x !== "control");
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
            "你斩断通向名籍房的铜线，出口的禁光骤然熄灭。渡客拥下石阶，水浪却冲散了维护原簿，几页字迹再也辨不清。郁青从药队行囊里找出副联，晾在船板上。渡工接手通行，你收稳气息，沉井所得仍在经脉间运转。",
        }[a.outcome] +
        (q.sister === "reunited"
          ? "郁晚舟约初七写信，郁青说：“别省那张新纸。”"
          : "郁青收起行囊，还想再去侧院问一次消息。");
      return;
    }
    case "sideInvestigate":
      q.sides[a.side].step = a.side === "inn" ? 2 : 1;
      q.last = {
        estate:
          "阙明棠先拿出传庄的遗嘱：“祖父把药圃交给我，总不能断在我手里。”许芦从匣底抽出另一页，印一样，日子更晚，添着先偿工钱。他看到假账末尾父亲的签名，声音也低了：“这笔他签过。我认。可我们几家的工钱，不能因此抹了。”你将两页留底，翻到育苗记录：同一片老圃，阙家的账和药工的记法竟对不上。得开渠看根。",
        snow: "季衡摊开当年的主门封闭令：“风雪已压碎外阵，再开，后面的人也守不住。”温蘅把原诊页压在他手边：“可西门还有人在等。我后来少报了几名伤者，怕药队就此被撤掉。”你从仓库副联找到韩肃挪售阵石的凭单，后面另夹着一道封西门的令。季衡反复看着落款，终于松开主门令：“西门那夜，我没去验。”纸上的两道令，到底怎样落在两道门上，还得进雪线看。",
        inn: "你沿泥脚印过了桥。阿团放下嘴里的旧灯，两只山雀从草窝里探出头来。老人追到檐下，举到半空的手停住了。",
      }[a.side];
      return;
    case "sideResolve":
      q.sides[a.side] = { step: 3, outcome: a.outcome };
      q.last = sideChoices[a.side][a.outcome]!.result;
      if (a.side === "estate") {
        s.herbs += estateReliefHerbs;
        q.last +=
          `灵草 ${estateReliefHerbs} 已收入行囊。许芦抱着救急的药，与等在门外的同伴先行一步。`;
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
          ? "你们约好由药队递信，信封只留投递点，不公开住处。“闭关时不必急着回。”说罢，将信封压好，“出关后告诉我一声就好。”"
          : "你们在旅图背面记下云栈旅亭，约好出关后在那里碰面；临时改道就留下封好的口信，亭主在簿上留了两行空白，问你们到时想喝什么茶。";
      return;
    case "propose":
      q.bond = "promised";
      q.last = shen
        ? "苏婉宁放下刻刀：“我愿意同你走，也会有自己要画的山。结契之后，我们都得说清楚想去哪里。”她将刻刀收进匣里，看着你，等你回答。"
        : "尹照川合上修单：“我愿意。但我不能把你也写进每个夜班里。我们都得留出闭关与远行的时间。”他将手边的空杯斟满，推到你面前，等你的回答。";
      return;
    case "covenant":
      q.bond = "covenant";
      q.last =
        "你接过信物，把自己的那一枚放进对方掌心。你们在窗下坐到灯芯烧短，将各自想去的地方写在同一页纸上。今后是道侣，也是各有远路的修行人。";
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
      s.study = Math.min(4, s.study + 1);
      return;
    case "oldFriend":
      q.oldFriend = true;
      q.last =
        (s.journey.maps.sea === 3
          ? "陆迟已经把父亲亲笔信带回家，知道父亲还在守灯；信纸折了又展，边角已有些起毛。"
          : "陆迟仍在沿药路找父亲的消息。他把新问来的地名圈在图上，请你有空时也替他留意。") +
        (s.story.choice === "gift"
          ? "他提起你当年赠丹：“那枚丹没白费。下回同行，你且看我的本事。”"
          : "他看了看你腰间的丹瓶：“你走得比我快些。下回见面，我也该拿点新本事给你看。”") +
        "他选择留在药路轮值一季，教新药工辨路；温蘅和季衡则把程砚的行路指点交给你，温蘅另包了些干药叶，嘱咐他别误了晚饭。";
      return;
    case "report":
      q.rescue = 1;
      q.target = (maleMainline(s) || q.bond === "covenant") && q.reunion ? "companion" : "party";
      if (q.target === "companion") q.whereabouts = "missing";
      q.aid = false;
      q.last =
        q.target === "companion"
          ? `${shen ? "苏婉宁带上新图" : "尹照川带上备用阵盘"}，在上次重逢后又随探索队进了古道。${q.contact === "letters" ? "药队没有带来约好的回信。" : "你先前去旅亭赴约，只见到了等候的亭主，连改道口信也没有。"}如今陶泊递来一枚断裂行牌，边缘还卡着新石屑：“山壁换了位置，船进不去。我只捡到这个，没见到人。”你攥住行牌，程砚却让你先把灯举高：“别跟着回声走。用你们自己的记号问。”`
          : "你来古道寻找稳脉机缘，却在渡头捡到一枚断裂的行牌。陶泊认出是闻岑小队的东西：“昨晚还看见他们的灯，现在山里只剩回声。”";
      q.last += "你在外围发出问讯灯号，等内侧回讯后再判断去向。";
      return;
    case "signal":
      q.rescue = 2;
      if (q.target === "companion") q.whereabouts = "shelter";
      q.last =
        (q.target === "companion"
          ? shen
            ? "你认出双方约定的路标：苏婉宁正在内部标出安全带，带人避开移动崖壁。"
            : "你听见约定的亮灭节奏：尹照川正用备用节点维持内部避险处。"
          : "闻岑从内侧送出标记，带着同伴退到了稳定石室。") +
        "信号忽然被回声盖住，隔了片刻，又按原来的次序完整响了一遍。你这才松开攥着行牌的手。程砚钉牢外旗：“石室底下是整块岩基，守得住。我照应这里，你先把气调稳，再开外缘送补给。”";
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
