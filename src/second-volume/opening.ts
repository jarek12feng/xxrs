import { motiveText } from "../qi-journey/narrative";
import { steps, headName } from "../household/head";
import { done, hasAct } from "../household/record";
import { springClaim } from "./spring-claim";
import { ferryFlight } from "./first-flight";
import { qinLife, nextPage } from "../qin-zhaowan/history";
import { advancePlot } from "../foundation-journey/plot";
import { yuArchive } from "../timeline/cultivators";
import { commitments, warning } from "../proof-chronicle/volume-vows";
import { recordFact } from "../proof-chronicle/rules";
import { mayRevisit } from "../first-volume/debts";
import type { Page } from "./page";
import { auction } from "./trade";
import { reforge } from "./reforge";
import { cultivate } from "./practice";

export const paths = { blade: "听松剑经", spring: "长春诀", breath: "归元息" };
export function backAtPeak(s: Page["s"]) {
  const flags = s.second?.flags;
  return !!(flags?.cartSeen || flags?.ravineSeen || s.qiJourney.volume?.flags.revisit);
}
export function opening(p: Page) {
  const { s, q, earn, v, j, main, show, f, add, fight, won, cost, pay, go } = p;
  const h = q.heroine;
  switch (v.scene) {
    case "peak": {
      const back = backAtPeak(s);
      show(
        back ? "试剑坡 · 剑痕犹在" : "试剑坡 · 三道剑光",
        back
          ? "掌门还在松下翻着丹经。你循着石上三道浅痕望去，云隙间便是无名渡。"
          : hasAct(s, "advice")
          ? "丹经末页只剩“凝婴”二字。远处第三声剑鸣落下，剑穗已指向青嶂以东。"
          : steps(s),
        "journey-fork",
        headName(s),
      );
      add("follow", "循剑光去无名渡", "不争洞府 · 暂住普通静室", () =>
        go("oath", "你按住剑穗。剑尖转向青嶂以东。", "cloth-lift"),
      );
      add("home", "先寻一处灵脉", "剑崖、药谷、回风涧均有人争", () =>
        go("spring", "三地的禁制都已松动。"),
      );
      if (!hasAct(s, "advice"))
        add("askHead", "为何丹经只写到结丹？", "向掌门请教 · 不耗年月", () => {
          done(s, "advice");
          p.b.last =
            headName(s) +
            "翻开最后一页。“青岳如今无人能教你凝婴。" +
            (headName(s) === "陆怀真"
              ? "我也困在金丹后期。没走过的路，不敢教你。"
              : "陆掌门也没走过那一步。") +
            "若有一日你能填上，带回来给我看看。”";
        });
      if (mayRevisit(s))
        add("revisit", "翻看未了的旧帖", "选一桩旧约，办完回试剑坡", () => {});
      break;
    }
    case "spring":
      springClaim(p);
      break;
    case "oath": {
      const flight = ferryFlight(s);
      const motive = s.qiJourney.narrative.motive;
      const memory = motive === "unspoken" ? "当年江上那道剑光，一闪就过了山头。" : "当年上山时，你答过一句：“" + motiveText[motive] + "。”";
      show(
        "试剑坡 · 剑上立愿",
        memory + "如今你一松手，长剑便贴着石阶等你。重回渡口，你想许个什么愿？",
        "journey-fork",
      );
      p.frame.route = `御剑赴无名渡 · ${flight.distance} 里 · ${flight.months} 月`;
      for (const [k, name] of [
        ["longLife", "再看百年后的江月"],
        ["unbound", "一人一剑，自在来去"],
        ["inquiry", "寻前人未尽之道"],
        ["devotion", "留一只手接故人"],
        ["summit", "争一争天下第一"],
        ["shelter", "护归 · 给身后人留条归路"],
        ["witness", "留证 · 不灭后来人的凭据"],
        ["keeping", "守契 · 一剑可取也不毁约"],
      ] as const)
        add(
          k,
          name,
          k === "keeping" || k === "shelter" || k === "witness"
            ? commitments[k]
            : "",
          () => {
            recordFact(s, k);
            const r = s.adventure.road;
            r.surveyed = true;
            q.location = "ferry";
            q.ferry = 1;
            h.meeting = "insight";
            h.purpose = "longevity";
            s.social.met = true;
            s.social.affection = Math.max(s.social.affection, 8);
            s.social.metMonth = s.month;
            s.social.answers.meet = "bridge";
            go(
              "ferry",
              "双月相照，剑尖忽沉。三道剑光没入江底，星光聚成一道倒悬的石门。",
              "cloth-lift",
            );
          },
          "",
          flight.months,
        );
      break;
    }
    case "ferry":
      show(
        "无名渡 · 两轮月",
        "“我叫苏婉宁。方才天上那轮月是假的。”她转过裂了缝的盘。“我在追一条断脉。若有器髓，先匀我一块可好？”",
        "wuming-ferry",
        "苏婉宁",
      );
      add("pair", "答应先修她的盘", "她替你照开井门", () => {
        f.partner = true;
        go("well", "她在你剑穗上打了一道活结。水压忽轻。", "reunion");
      });
      add("apart", "各取各的", "先到先取", () =>
        go("well", "她收好盘子，给你让出半条水路。"),
      );
      break;
    case "well":
      show(
        "沉井 · 倒悬洞府",
        "“我叫贺崇，替你截潮！叶照，还差几钉？”横剑的修士迎上暗涌。“最后一枚！”第七枚阵钉落下，镜底一张苍老的人脸睁开了眼。石匣上刻着“试将此念分作两处”。",
        "sunken-entry",
        "贺崇",
      );
      fight("sink", "分念破镜，迎战渊魈", "前两合借筑基灵元破水", "well", (win) => {
        if (win) {
          won("well");
          q.ferry = 2;
          s.spirit.manual = "learned";
          s.sense += 2;
          s.itemGrowth.discovered = true;
          s.itemGrowth.ring = 1;
          go(
            "division",
            "渊魈沉入井底，两重水镜各映出你的一只手。分念诀初成。石匣开启，栖尘戒落进掌中。",
            "vault-bronze",
          );
        }
      });
      break;
    case "division":
      show(
        "石匣 · 一块器髓",
        f.partner
          ? "苏婉宁伸手托住石匣，等你取出那块器髓。盘上的裂缝又长了一寸。"
          : "你先触到器髓。苏婉宁没有伸手，只问了一句。“若我拿断脉的图换呢？”",
        "inheritance-room",
        "苏婉宁",
      );
      add("pan", "嵌进照水盘", "她能辨水 · 自用矿晶可赴晴川竞买，百石起", () => {
        f.pan = f.partner = true;
        go(
          "inherit",
          "她在图角添上你的名字。“将来找到源头，一起去看。”",
          "reunion",
        );
      });
      add(
        "mine",
        f.partner ? "收回承诺，留给自己" : "收入戒中",
        "可重铸旧器，她将另寻水镜" + (f.partner ? warning(s, "ore") : ""),
        () => {
          if (f.partner) f.snatch = true;
          f.ore = true;
          s.itemGrowth.ore++;
          s.itemGrowth.collected++;
          go(
            "inherit",
            f.partner ? "她解下了剑穗上的活结。" : "她记下石匣方位，独自入阵。",
          );
        },
      );
      break;
    case "inherit":
      show(
        "古修遗刻 · 一息传法",
        "三道灵光沿掌纹游走。只能留下一道。你可以把它刻进旧功，也可以留待来日转修。",
        "inheritance-room",
      );
      for (const k of [
        main,
        ...(["blade", "spring", "breath"] as const).filter((k) => k !== main),
      ])
        add(
          k,
          paths[k],
          "承" + (k === main ? "本脉，斗法得力" : "异脉，保留主修"),
          () => {
            q.inheritance = k;
            if (!j.known.includes(k)) j.known.push(k);
            go("trial", paths[k] + "的行气诀落进识海。", "routine-cultivate");
          },
        );
      break;
    case "trial":
      show(
        "试法阵 · 逆行一周天",
        "假月碎成三枚阵眼。简上一行墨字浮起。守简使以笔点了点你的眉心。“方才所学，行给我看。”",
        "well-echo-chamber",
      );
      fight(
        "test",
        "以灵元冲阵",
        q.inheritance === main ? "同脉传承可助主招" : "以原主修行功",
        "trial",
        (win) => {
          if (win) {
            won("application");
            go("seal", "守简使收笔，竹简卷住三枚阵眼。井外一声断喝，归路化成朱砂。");
          }
        },
      );
      break;
    case "seal": {
      const exit = (open: boolean) => {
        won("exit");
        advancePlot(s, {
          kind: "ferryOutcome",
          outcome: open ? "open" : "break",
        });
        q.location = "home";
        go(
          "forge",
          open
            ? "朱印反噬，祝庭松了手。你把井底拓纹送到听松，炉里的火竟循着纹路爬上了纸。"
            : "封印崩散。剑上黏着一缕烧不尽的赤焰，你带它去听松寻炼器师。",
          "sword-passing",
        );
      };
      const archive = yuArchive(s);
      if (q.sister === "none") {
        show(
          "祝庭封府",
          "祝庭以朱印封住江面。“井底那张阵图，交出来。谁敢把它带回山门？”叶照翻过拓纸，一排针孔从印边直通侧院。",
          "sunken-entry",
          "祝庭",
        );
        fight("break", "破封而去", "夺回出路，阵枢随之毁去", "gate", (win) => {
          if (win) exit(false);
        });
        add(
          "publish",
          "顺针孔逆寻阵枢",
          "借叶照的拓纹保住阵图",
          () => {
            advancePlot(s, { kind: "sister" });
            advancePlot(s, { kind: "evidence", evidence: "control" });
            go(
              "seal",
              "阵线压在新灰下。你反扣阵钉，朱印吐出一封三年前的讣帖。",
              "discern",
            );
          },
          "",
          1,
        );
      } else if (q.sister === "promised") {
        show(
          "渡口侧院 · 鱼纹纸",
          archive
            ? "讣帖与院里的旧信，同一排针孔。院墙上嵌着一块留影石。"
            : "“是我姐的针脚。她明明三年前就……”郁青的手停住了。屏风那头，传来缝针穿过药布的声音。",
          "ferry-infirmary-v1",
          archive ? "" : "郁青",
        );
        add(
          "traceSeal",
          "借灯，照两纸的水纹",
          "让封印显出落笔的年岁",
          () => {
            advancePlot(s, { kind: "evidence", evidence: "paper" });
            advancePlot(s, { kind: "reuniteSister" });
            go(
              "seal",
              archive
                ? "今年的药纸，三年前的落款。影中姐弟终于相见。"
                : "今年的药纸，三年前的落款。屏风移开，郁青哑着嗓子喊了一声“姐”。",
              "reunion",
            );
          },
          "",
          1,
        );
      } else {
        show(
          "一印两契",
          archive
            ? "郁晚舟在封签上写道，准署我名，请替病家遮住姓名住处。"
            : "郁晚舟按住名簿。“这阵扣下的，何止我一道传书。道友，我的名字可以写。他们的住处，别让旁人看见。”",
          "ferry-infirmary-v1",
          archive ? "" : "郁晚舟",
        );
        add(
          "consent",
          "遮去旁人姓名，映契破印",
          "只传她允下的那一页",
          () => {
            advancePlot(s, { kind: "evidence", evidence: "registry" });
            advancePlot(s, { kind: "consent" });
            exit(true);
          },
          "",
          1,
        );
      }
      break;
    }
    case "forge": {
      const entries = s.proofChronicle?.entries ?? [];
      const life = qinLife(entries, s.month);
      const first = nextPage(entries, s.month, s.realm) === "forge";
      show(
        "听松地炉 · 听雪问火",
        (first ? "炉前女子掌中浮起一缕赤焰。“我叫秦照晚。借过，小心火。”" : "秦照晚朝你抬了抬下巴。") +
          (life.stage === "筑基"
            ? "听雪刀胚轻颤。"
            : "她从丹火里抽出听雪，正重炼旧刃。") +
          "一人亮出断刀。“这回截住了潮。”她瞥了眼断口。“俞枭，这回的炉钱也叫潮水付？”" +
          "炉边压着晴川拍帖。择火后七个月，" + (f.ore ? "照隙镜百石起。" : "沉纹矿晶、照隙镜各百石起。"),
        "forge-terrace",
        "秦照晚",
      );
      add(
        "watch",
        "请俞枭再演一刀",
        "辨清裂纹，入缝先占两合",
        () => {
          if (first) recordFact(s, "qinLesson");
          f.trace = true;
          go(
            "fire",
            "俞枭横刀一拦，刀镡下露出一个晚字。秦照晚将他推到炉后。“上次你替我挡火，这回别逞强。”",
            "strike",
          );
        },
        "",
        1,
      );
      add("ore", "从炉灰里替她辨寒铁", "得玄铁一块，立即追火", () => {
        if (first) recordFact(s, "qinOre");
        s.workshop.iron++;
        go(
          "fire",
          "秦照晚切下一截寒铁给你，接过俞枭的断刀。刀镡下有个晚字。“俞枭，别再拿手挡火。去炉后等我。”",
        );
      });
      break;
    }
    case "fire":
      show(
        "地缝 · 一灵真火",
        "罗砺把葫口对准火眼。“这缕火，我等了一整炉！”炉蟾抢先吞下火种。秦照晚一刀封住地裂。“快！我只能撑三息！”",
        "forge-terrace",
        "秦照晚",
      );
      fight("seize", "逼炉蟾吐火", "失手，罗砺带走灵火", "fire", (win, withdrew) => {
        if (!win) {
          f.spent = true;
          go("commission", withdrew
            ? "罗砺封火入葫，遁出了地缝。"
            : "罗砺封火入葫，回头扬了扬两柄飞刀。“还惦记这炉火，就来诸宗论道找我！”");
        } else go("commission", "铜轮倒转，炉蟾吐出真火。听雪刀背上映出一线金光。");
      });
      add("sell", "把火眼让给罗砺", "收一百石，他取主焰", () => {
        earn(100);
        f.spent = true;
        go("commission", "秦照晚收刀入鞘。“我会另寻一炉。”");
      });
      break;
    case "commission":
      if (!f.closed) {
        const end = (msg: string) => {
          f.closed = true;
          v.due = s.month + 7;
          go("commission", msg, "vault-bronze");
        };
        if (!f.spent) {
          const bargain = "七月内开炉免360石" + (!j.equipped ? "，缺主器另备80石" : "") +
            (!f.ore ? "，先拍矿晶须留一月赴会" : "");
          show(
            "听雪择焰",
            "“刀胚等不得了。你肯让这一炉，我替你开一次炉，分文不取。”火舌已经缠上秦照晚的手腕。",
            "forge-terrace",
            "秦照晚",
          );
          add(
            "give",
            "让听雪收火",
            bargain + " · 她将习得御火刀术",
            () => {
              f.furnace = f.free = true;
              end("她掌心一合，听雪在身后化出三重刀影。");
            },
          );
          add(
            "keep",
            "引入自己的气海",
            main === "blade"
              ? "淬剑增伤，火伤一重"
              : main === "spring"
                ? "丹火可炼灵蕴草，火伤一重"
                : "养阵眼助辨影，火伤一重",
            () => {
              f.flame = true;
              s.injury++;
              end("赤焰入脉。她把空刀鞘系回腰间。");
            },
          );
          add(
            "share",
            "分念留一炉余焰",
            "她得主火，你留一次炉火，罗砺携矿走脱 · " + bargain,
            () => {
              f.furnace = f.free = f.coal = true;
              end("赤焰分成两股。罗砺卷走了地上的矿晶。");
            },
            !j.equipped ? "缺一件主器稳焰" : "",
          );
          return;
        }
        show(
          "地炉 · 余烬",
          "“听雪只得再等一回。”秦照晚把刀放回匣中。“地火虽没了，这炉子还能替你炼器。”",
          "forge-terrace",
          "秦照晚",
        );
        add("normal", "改用普通地炉", "另付炉钱，仍可重铸", () =>
          end("她拨亮炉底余火。"),
        );
        return;
      }
      const days = v.due - s.month;
      const remaining =
        days > 0 &&
        (f.free || v.mirror === "none" || (!f.ore && !f.bought && !f.alloy));
      show(
        remaining
          ? "地炉 · " +
              (f.free ? "免炉钱" : "晴川议价") +
              "尚余 " +
              days +
              " 月"
          : "地炉 · 余烬",
        f.alloy
          ? "“新器要自己试过才知道趁不趁手。”炉外有人送来了三地灵脉的方位。"
          : f.ore
            ? (f.bought ? "“拍来的沉纹矿晶给我瞧瞧。”" : "“沉纹器髓还在，就趁热铸了吧。”") + "秦照晚敲了敲空着的炉座。"
            : f.bought || days <= 0
              ? "秦照晚收了炉钳。“这炉矿晶没了。带上旧器去吧，三处灵脉都能闯。”"
              : "秦照晚看了一眼空炉。“晴川有块矿晶。等你回来，我再替你掌火。”",
        "forge-terrace",
        "秦照晚",
      );
      if (!f.ore && !f.bought && !f.alloy) auction(p, "crystal");
      if (v.mirror === "none") auction(p, "mirror");
      if (f.ore && !f.alloy) {
        const fee = (f.free ? 0 : 360) + (j.equipped ? 0 : 80);
        for (const item of ["sword", "vial"] as const)
          add(
            item,
            "重铸" + (item === "sword" ? "灵剑" : "灵瓶"),
            fee +
              " 石 · 换作二阶主器" +
              (f.free ? " · 此刻开炉免360石" : "") +
              (item === "sword" ? " · 增强攻势" : " · 护身卸力"),
            () => {
              pay(fee, "qin");
              reforge(s, item);
              go("commission", "她以指作锤，新器浮在掌心。“带去试试。三处灵脉的守禁，都能用它探一探。”", "vault-bronze");
            },
            cost(fee),
            2,
          );
      }
      cultivate(p, 200, "roads", "出山争元");
      break;
  }
}
