import { yanHere, peiHere } from "./peers";
import type { Page } from "./page";
import { cultivate } from "./practice";
import { routes } from "./state";
import { vowRecoilQuote } from "../proof-chronicle/rules";

const lands = {
  estate: [
    "晴川灵药谷",
    "药心",
    "herb-estate",
    "长参将遁，先看根须的影子。玄鳞螈已经嗅到了药气。",
  ],
  snow: [
    "雪岭剑冢",
    "寒髓晶",
    "snow-gates",
    "霜角鹿每落一蹄，地底就有一柄旧剑轻轻回应。西门那一痕，却短了三寸。",
  ],
  frontier: [
    "云外古阵",
    "归元阵髓",
    "frontier-valley",
    "叶照按下第七枚阵钉，石柱背后空了一截。踏罡彪就在缺口后面。",
  ],
} as const;
export function zhaoxuan(p: Page) {
  const {
    s,
    b,
    v,
    f,
    pact: t,
    q,
    main,
    show,
    add,
    go,
    cost,
    pay,
    earn,
    fight,
    won,
  } = p;
  const r = v.route,
    [land, item, bg, detail] = lands[r];
  const adept =
    main === "blade" ? "snow" : main === "spring" ? "estate" : "frontier";
  const price = adept === r ? 40 : 110;
  const lead = (site: typeof r) =>
    site === "estate" && b.flags.shortcut
      ? "卢雁回补过的水线"
      : site === "frontier" && b.shallows?.sluice?.result === "won"
        ? "石涧倒流闸的回声"
        : site === "snow" && b.shallows?.well?.result === "won"
          ? "沉井三镜的重影"
          : "";
  const yan = yanHere(s) && !f.yanClaim;
  const pei = peiHere(s);
  const actor =
    r === "estate"
      ? yan
        ? "严策"
        : ""
      : r === "snow"
        ? pei
          ? "裴逐风"
          : ""
        : "叶照";
  switch (v.scene) {
    case "roads":
      show(
        "三处灵脉 · 择一凝元",
        "石门深处的阵纹与三条灵脉相通。取一地之髓便足以凝元。等你炼化归来，另外两处早有人捷足先登。",
        "journey-fork",
      );
      for (const key of routes)
        add(
          key,
          lands[key][0],
          lands[key][1] +
            (key === adept ? " · 本脉擅长" : "") +
            " · " +
            (key === "estate"
              ? "留根可辨深殿莲脉"
              : key === "snow"
                ? "让晶换炉牌，日后可辨悬阶旧痕"
                : "援手或留阵心可辨回星双环") +
            (lead(key) ? " · " + lead(key) : ""),
          () => {
            v.route = key;
            if (key === "estate" && f.yanClaim) f.lost = true;
            q.location = key;
            go(key, lands[key][3], "sword-passing");
          },
          "",
          2,
        );
      break;
    case "estate":
    case "snow":
    case "frontier": {
      const old =
        r === "estate" &&
        (f.dryBed ||
          (b.flags.reconciled &&
            !b.flags.cut &&
            !b.flags.weed &&
            !b.flags.lied &&
            !b.flags.accused &&
            b.book === "lu"))
          ? "卢雁回补过的干涧就在西边。"
          : r === "snow" && f.fourth
            ? "第四道剑痕指向背阴坡。"
            : "";
      show(
        land + " · " + item,
        actor === "严策"
          ? f.sharedRoot
            ? "严策撑开红契，守住分根。“去吧！药心还在它爪下。”"
            : "严策压住订药的红契。“一株，两家要。先谈，还是先动手？”"
          : actor === "裴逐风"
            ? f.metPei
              ? f.sever
                ? "剑圈已经抹平。远处又传来鹿鸣。"
                : "雪下那道剑气又响了一声。"
              : "“北坡那味药总算没白熬。来，试试这几年的剑！”"
            : detail + old,
        bg,
        actor,
      );
      if (!f.spot) {
        const n = old ? 0 : lead(r) ? price - 20 : price;
        add(
          "scout",
          r === "snow"
            ? "辨剑鸣先后"
            : r === "estate"
              ? "封土留生门"
              : "补缺立星位",
          (old ? "旧迹可循 · " : lead(r) ? lead(r) + "省二十石 · " : "") +
            n +
            " 石 · 看清前两合",
          () => {
            pay(n);
            f.spot = true;
            go(
              r,
              (lead(r) ? lead(r) + "又出现了。" : "") +
                "你记住了灵光回折的方向。",
              "discern",
            );
          },
          cost(n),
          1,
        );
      }
      if (
        r === "estate" &&
        yan &&
        !f.sharedRoot &&
        !f.lost &&
        !f.spot &&
        v.cash.yan >= 80
      )
        add("deal", "把头一株让给严策", "他付 80 石，你再争散髓", () => {
          earn(80, "yan");
          f.yanClaim = f.lost = true;
          go(r, "严策带走整株。你只得沿背阴坡寻下一片散髓。");
        });
      if (r === "snow" && !f.record)
        add(
          "trace",
          "拓下季衡旧剑痕",
          "留证查西门，迟一月",
          () => {
            f.record = true;
            go(
              "westGate",
              "剑痕止在主门，西门另一道封令上刻的却是韩肃的名字。",
            );
          },
          "",
          1,
        );
      fight(
        "claim",
        "争取" + item,
        f.spot ? "循痕入阵" : "硬闯，失手须再筹备",
        r,
        (win) => {
          if (!win) {
            if (r === "estate" && yan) f.yanClaim = true;
            f.lost = true;
            go(
              r,
              actor
                ? actor + "已得头一份。旁脉尚有余髓。"
                : "整块灵髓已遁，背阴处仍有散髓。",
            );
            return;
          }
          const route = q.growth.routes[r];
          route.prepared = true;
          route.choice = f.spot ? "careful" : "swift";
          if (r === "estate") won("estate", "salamander");
          else won(r === "snow" ? "deer" : "frontier");
          go(
            "ore",
            f.lost ? "你将散髓重新凝成一份。" : item + "尚有余温。",
            "minor-break",
          );
        },
      );
      if (f.lost)
        add(
          "side",
          "聚散髓，削弱守禁",
          "六个月 · 再战前两合占先",
          () => {
            f.spot = true;
            v.lost[r] = Math.max(v.lost[r] ?? 0, 3);
            go(r, "你从余髓中摸清了守禁的破绽。");
          },
          f.spot && (v.lost[r] ?? 0) >= 3 ? "已聚齐" : "",
          6,
        );
      add(
        "back",
        "转寻别处",
        "放弃此地准备",
        () => {
          delete f.spot;
          delete f.lost;
          go("roads");
        },
        "",
        1,
      );
      break;
    }
    case "ore": {
      const pass = r === "frontier" && !f.passWitness && !f.passLost;
      const share = r === "estate" && f.sharedRoot && !f.lost && yan;
      show(
        f.passWitness ? "云外古道 · 回营" : land + " · 一髓两用",
        r === "snow"
          ? "秦照晚传来火笺。“听雪热得握不住了。道友若肯让晶，我把下一炉留给你。”"
          : r === "estate"
            ? share
              ? "严策将红契按在玉锄下。“你收药心。我那一枝，还留得住么？”"
              : "药心一离土，母根便开始枯萎。须趁生气未散，赶紧护根。"
            : f.passWitness
              ? "闻岑挨个递碗，数到最后才笑了。“这回一个也没漏。听说你要去照玄？我的定潮桩还在，拿去抵半份阵资。”"
              : pass
                ? "阵髓离地，古道翻转。闻岑还在断阶上，背后跟着三个小弟子。叶照喝道：“借阵心把他们引回来！再迟，他们只能碎器遁走了。”"
                : "断阶那边闪过几道遁光。叶照按住阵眼。“他们碎了法器，人已出阵。”",
        f.passWitness ? "roadside-pavilion" : bg,
        r === "snow"
          ? "秦照晚"
          : r === "frontier"
            ? f.passWitness
              ? "闻岑"
              : "叶照"
            : share
              ? "严策"
              : "",
      );
      if (pass)
        fight(
          "turnWind",
          "倒转阵心，接闻岑一行",
          "破回风阵 · 入阵便耗阵心，阵髓仍在",
          "wind",
          (win) => {
            if (win) f.passWitness = true;
            else f.passLost = true;
            go(
              "ore",
              win
                ? "断阶落地。闻岑把最后一个孩子送过风口，领你回了营。"
                : "阵心崩散。闻岑拍碎护身盘，裹着三名弟子遁出风口。",
            );
          },
        );
      const price = share
        ? 100 - Math.min(v.cash.yan, b.flags.help ? 100 : 50)
        : r === "estate" && f.rootLore
          ? 40
          : 100;
      const finish = (msg: string) => {
        q.growth.routes[r].processed = q.growth.refined = true;
        q.heroine.route = r;
        go("chart", msg, "routine-cultivate");
      };
      add(
        "take",
        pass ? "先凝练阵髓" : "就此凝练",
        pass
          ? "闻岑须碎器脱身 · 阵心散尽"
          : "消耗" + item + (share ? " · 违约毁根" : "，不留余脉"),
        () => {
          if (share) f.brokeRoot = f.yanClaim = true;
          finish(
            pass
              ? "闻岑拍碎护身盘，带着三个弟子遁出了断阶。阵髓已融入丹田。"
              : share
                ? "参须化灰。严策撕碎了红契。“这一回，我记住了。”"
                : "灵髓入体。远处一座石门缓缓浮出。",
          );
        },
        "",
        1,
      );
      if (r === "snow") {
        add(
          "cold",
          "让晶给秦照晚",
          "另花 6 月、120 石聚散髓，换炉期",
          () => {
            pay(120);
            f.furnace = f.free = true;
            finish(
              "听雪寒光内敛。秦照晚留下炉牌。“收好。哪天碰上悬空的断索，拿它照照。”",
            );
          },
          cost(120),
          6,
        );
        if (!f.lost)
          fight(
            "shard",
            "再承一道剑意",
            "另取碎晶，可为贺崇续脉",
            "cliff",
            (win) => {
              if (win) {
                f.chill = true;
                finish("完整的一块化入丹田。碎晶留在袖中。");
              } else {
                f.lost = true;
                go("ore", "余晶碎尽，正晶仍在。");
              }
            },
          );
      } else if (!f.lost && !f.passWitness && !f.passLost)
        add(
          "keep",
          "保留" + (r === "estate" ? "参根" : "阵心"),
          price +
            " 石 · " +
            (share
              ? "守约，下一季留给严策"
              : r === "estate"
                ? "分收灵蕴草"
                : "留作行功，闻岑须碎器脱身"),
          () => {
            pay(price);
            if (share) {
              v.cash.yan -= 100 - price;
              v.cash.hall += 100 - price;
              f.keptRoot = f.yanClaim = true;
              finish(
                "阵光绕过两根。严策把你那半边药心推过来。“这回谁也没松手。”",
              );
              return;
            }
            if (r === "estate") f.root = true;
            else f.array = true;
            finish(
              pass
                ? "掌心的阵纹亮了。断阶上传来一声脆响，闻岑碎器带人遁出了古道。"
                : "你等到灵髓再生，留下一线生机。",
            );
          },
          cost(price),
          4,
        );
      break;
    }
    case "chart":
      show(
        "一图两署",
        f.snatch
          ? "苏婉宁把原图收回袖里。“井底说好的那块器髓，我没等到。这回只交换照玄的水路。你先落笔。”"
          : "“你寻金丹，我追断脉。同一段水路，咱们各画半边。”苏婉宁把两张图叠了起来。重合的地方，赫然是照玄两字。",
        "reunion-courtyard",
        "苏婉宁",
      );
      for (const key of ["public", "detour"] as const)
        add(
          key,
          key === "public" ? "同署水图" : "各留一条暗道",
          key === "public" ? "落潮可走下闸" : "涨潮才开上闸",
          () => {
            q.heroine.map = key;
            q.contact = "letters";
            q.departedAt = s.month;
            q.whereabouts = "away";
            q.location = "frontier";
            go(
              "outer",
              "她往断潮崖去，你沿图上的另一道线，飞向照玄。",
              "sword-passing",
            );
          },
        );
      break;
    case "outer":
      if (t.stage === "none") {
        const anchorCost = f.passWitness ? 40 : 80;
        show(
          "照玄外阵 · 三人约",
          "贺崇横剑在你和叶照之间。“我截潮，她立阵，你破眼。遇到独一份的东西，等三人齐了再开。”",
          "zhaoxuan-outer-gate-v1",
          "贺崇",
        );
        for (const joint of [true, false])
          add(
            joint ? "promise" : "solo",
            joint ? "三人立约" : "另寻一门",
            joint
              ? f.passWitness
                ? "闻岑的定潮桩抵半份 · 付 40 石"
                : "出 80 石定锚，叶照留后手"
              : "各争先机，无分宝之约",
            () => {
              if (joint) {
                pay(anchorCost, "ye");
                f.anchor = f.saved = true;
              } else f.alone = true;
              t.promisedMonth = s.month;
              t.stage = "promised";
              go(
                "outer",
                joint
                  ? f.passWitness
                    ? "叶照认得桩上的刻字。“闻岑说是你把他们接回来的。这根，给你守后路。”"
                    : "逆潮一到，贺崇果然先替你挡了一剑。"
                  : "贺崇横身护住叶照那一边。",
              );
            },
            joint ? cost(anchorCost) : "",
            1,
          );
      } else {
        show(
          "照玄外阵 · 一线血色",
          (f.forged ? "他剑上正是晴川那块矿晶。" : "阵眼倒转。") +
            (f.alone
              ? "贺崇从另一道门现身。"
              : "贺崇把分多的一枚灵石推了回来。") +
            "杯沿碰在牙上，响了一声。他悄悄把杯子换到了左手。",
          "zhaoxuan-outer-gate-v1",
          "贺崇",
        );
        if (!f.wrist && !f.cured && !f.lend) {
          add(
            "ask",
            "问他右手的伤",
            "替他按住逆脉，耗 3 草",
            () => {
              s.herbs -= 3;
              f.lend = true;
              go("outer", "“多谢。再拖十年，我就连剑都拿不稳了。”");
            },
            cost(0, 3),
          );
          add("observe", "看他换剑的指法", "记住截潮剑的破绽", () => {
            f.wrist = true;
            go("outer", "右腕受不得回震。他见你盯着，放下杯子。", "discern");
          });
        }
        fight("enter", "破照玄阵眼", "击散回流，亲入内室", "seal", (win) => {
          if (win) {
            t.stage = "inside";
            t.preparation = f.anchor ? "anchor" : "light";
            t.trial = "division";
            go("pact", "石壁上只剩一张能传法的玉简。", "stone-echo");
          }
        });
      }
      break;
    case "pact": {
      const n = Math.min(240, v.cash.he);
      show(
        "照玄内室 · 一简一命",
        f.lend
          ? "“这简能续我的右脉。方才欠你的，我不敢再白拿。”贺崇解下钱袋。"
          : f.alone
            ? "两道神识同时触到玉简。贺崇左手拔剑。“各凭本事，还是开个价？”"
            : "叶照还在收阵。贺崇左手已按住剑柄，指缝里渗出一点血。“我等不起了。”",
        "zhaoxuan-chamber",
        "贺崇",
        "secret-pact/zhaoxuan-jade-slip",
      );
      function resolve(outcome: typeof t.outcome, last: string) {
        t.stage = "resolved";
        t.outcome = outcome;
        t.manual = ["won", "exchange", "seized"].includes(outcome);
        t.trial = t.manual ? "stabilize" : "escape";
        if (!t.manual && outcome !== "left") f.cured = true;
        go("escape", last, "stone-echo");
      }
      add("yield", "让贺崇受法", "他实付 " + n + " 石，你失去护脉法", () => {
        earn(n, "he");
        resolve("yield", "“右手若能再用，有一剑我替你挡。”");
      });
      if (f.chill || f.free || f.root)
        add(
          "trade",
          "用" + (f.chill ? "寒髓" : f.free ? "秦家炉期" : "母根") + "换简",
          "耗尽此物，他另续脉，你受法",
          () => {
            if (f.chill) delete f.chill;
            else if (f.free) delete f.free;
            else delete f.root;
            f.cured = true;
            resolve("exchange", "他收下续脉之物，让开传法石。");
          },
        );
      for (const first of f.alone ? [false] : [false, true])
        fight(
          first ? "steal" : "defend",
          f.alone
            ? "依约斗剑"
            : first
              ? "趁叶照验阵，先夺简"
              : "等叶照回来，拦他的剑",
          first
            ? "背约，失去接应 " + vowRecoilQuote(s, "pactSeize")
            : f.alone
              ? "输者退让"
              : "若他先动手，叶照会看见",
          "he",
          (win) => {
            t.aggressor = first ? "player" : "rival";
            if (first) {
              delete f.saved;
              // captureChronicle records the first grab and applies any broken oath.
            }
            if (f.alone) {
              f.duel = true;
              t.settled = true;
              t.pursuit = "closed";
            }
            if (win) won("pactRival");
            resolve(
              win ? (first ? "seized" : "won") : "retreated",
              win
                ? "玉简化灰。护脉法已入识海。" +
                    (first ? "叶照拔去了你身后的阵钉。" : "")
                : "贺崇受了法。石台上只剩一捧灰。",
            );
          },
        );
      add("leave", "封简离席", "放下这份传承，谁也不受法", () =>
        resolve("left", "封印合拢。贺崇一拳砸在石壁上。"),
      );
      break;
    }
    case "stake":
      show(
        "照玄 · 最后一根外桩",
        "脚下的桩向外一斜。叶照双手攥着归绳，腰间的阵图已经沾水。“别管图，先把另一头钉死！”",
        "zhaoxuan-chamber",
        "叶照",
      );
      add(
        "hold",
        "分念护住人和图",
        "神识十八 · 耗二草承逆冲",
        () => {
          s.herbs -= 2;
          f.heldStake = true;
          f.caughtYe = true;
          go(
            "escape",
            t.aggressor === "player"
              ? "叶照反手接绳。“我欠你这一把。阵眼，不能再托给你。”"
              : "她将绳抛回来。“接住！第七钉落下之前，听那一声空响。”",
            "guard",
          );
        },
        s.sense < 18 ? "须有神识十八" : cost(0, 2),
      );
      add("pull", "扯住归绳救人", "阵图落水 · 她会回接一次", () => {
        delete f.saved;
        f.lostStake = f.caughtYe = true;
        go(
          "escape",
          "叶照踏住你的肩，翻身把绳缠回石上。第七钉的落点被水冲散了。",
          "guard",
        );
      });
      add("breakAway", "抽剑自渡", "她会弃钉脱身 · 失去边路", () => {
        f.lostStake = true;
        delete f.saved;
        go(
          "escape",
          "叶照弃了阵囊，沿石缝遁走。你身后只余一截空绳。",
          "water-drop",
        );
      });
      break;
    case "escape":
      show(
        "照玄 · 逆潮出府",
        f.caughtYe
          ? "“把绳绕在腕上！潮头一过，我便拉你。”"
          : f.saved && t.aggressor === "none"
            ? "“踩着我的钉子走！”叶照从石门另一头朝你伸手。"
            : "退路上的阵钉已不见了。三重暗流正向丹田压来。",
        "zhaoxuan-chamber",
        f.caughtYe || (f.saved && t.aggressor === "none") ? "叶照" : "",
      );
      if (t.aggressor !== "none" && !f.lostStake && !f.heldStake)
        add("stake", "回身看松动的外桩", "叶照还在阵中 · 可接绳", () =>
          go("stake", "一根钉子落在你脚边。", "stone-echo"),
        );
      fight(
        "out",
        t.aggressor !== "none" && !f.lostStake && !f.heldStake
          ? "不回头，先行出阵"
          : "逆转灵元出阵",
        t.manual ? "守后辨影，运照玄护脉" : "循旧法拆解逆流",
        "escape",
        (win) => {
          if (win) {
            if (t.aggressor !== "none" && !f.heldStake && !f.lostStake) {
              f.lostStake = true;
              delete f.saved;
            }
            if (f.caughtYe) t.savedYe = true;
            t.trial = "complete";
            q.location = "inn";
            go("inn", "潮水落下，断碑驿檐下点起了一盏灯。", "water-drop");
          }
        },
      );
      break;
    case "inn": {
      const dispute =
        t.aggressor !== "none" && !t.settled && !f.duel && !f.closedDebt;
      const fault = t.aggressor === "player";
      const witness = dispute && f.caughtYe && t.savedYe;
      show(
        "断碑驿 · 再见截潮剑",
        f.duel
          ? "“那日谁赢谁取，今日喝完这盏，还是同道。”"
          : witness
            ? fault
              ? "叶照把湿透的归绳还给你。“你救了我。可贺崇问起，我还得说，是你先伸的手。”"
              : "叶照解下腕上的绳结。“贺崇，他回头拉我，手上还淌着血。内室里谁先拔的剑，我看得清楚。”"
            : dispute
              ? fault
                ? "贺崇展开旧约。“你先动的手。今日你我两人，总该有个说法。”"
                : "对面空着一张凳子。贺崇把钱袋压在旧约上。“你那份阵资，我退。旁的，谁能作证？”"
              : f.cured
                ? "贺崇右手提壶，稳稳斟满一杯。“好些年没这样斟酒了。”"
                : "贺崇用左手搁下茶壶，隔桌向你点头。",
        "roadside-pavilion",
        witness ? "叶照" : "贺崇",
      );
      if (dispute) {
        const n = fault
          ? 200
          : Math.min(v.cash.he, (f.passWitness ? 40 : 80) + (witness ? 80 : 0));
        add(
          "clear",
          fault
            ? "赔他续脉钱"
            : witness
              ? "请叶照作证，讨回阵资与赔礼"
              : "只讨回阵资",
          n + " 石 · 旧事到此为止",
          () => {
            if (fault) pay(n, "he");
            else earn(n, "he");
            t.settled = true;
            t.pursuit = "closed";
            go(
              "inn",
              fault
                ? "贺崇把旧约送入灯火。“两清了。”"
                : witness
                  ? "贺崇把旧约送入灯火。叶照把一枚阵钉推到你面前。“下次拿这个找我。”"
                  : "贺崇退了阵资。旧约在灯下烧尽。",
            );
          },
          fault ? cost(n) : "",
        );
        add("grudge", "各留一剑", "旧怨留到断潮与大比", () => {
          f.closedDebt = true;
          go("inn", "灯下两柄剑各自入鞘。");
        });
      } else {
        if (t.outcome === "yield" && !t.sparred)
          fight(
            "spar",
            "试一试他新续的右脉",
            "切磋一回 · 他许下的那一剑仍算数",
            "final",
            (win) => {
              t.sparred = true;
              go(
                "inn",
                win
                  ? "贺崇收了剑。“你看出我右手还慢一分。断潮时，换我替你接一剑。”"
                  : "剑尖在你袖口停住。“右手能用了。断潮那一剑，我记得。”",
              );
            },
          );
        cultivate(p, 400, "invite", "赴断潮之约");
      }
      break;
    }
  }
}
