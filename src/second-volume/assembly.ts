import { peiHere } from "./peers";
import { qinLife } from "../qin-zhaowan/history";
import { firstRosterEnds } from "../timeline/first-roster";
import { companionYears } from "../friend-journey/years";
import { opponents, type Enemy } from "./opponents";
import type { Page } from "./page";
import { people } from "./state";
import { auction, acquire } from "./trade";
import { recordFact, hasFact } from "../proof-chronicle/rules";
export function assembly(p: Page) {
  const { q, v, f, g, s, b, show, add, fight, go, cost, pay, earn, main } = p;
  const rival = v.holder === "none" ? "" : people[v.holder];
  const su = f.scar && !companionYears(s).confirmedGolden;
  const actor = su ? "苏婉宁" : "贺崇";
  // Only an actual defeat left this grievance. Selling the flame or
  // withdrawing from the fissure also marks it spent.
  const lostFire = f.spent && v.lost.fire && !f.flame && !v.lost.guard;
  const challenge = "罗砺拍了拍腰间的赤葫。“地缝里那炉火，还想要？赢我一场，分你一缕！”";
  function reclaimFire(ranked: boolean) {
    const gift = { blade: "淬剑增伤", breath: "养阵助辨影", spring: "可提纯灵蕴草" }[main];
    fight(
      "reclaimFire",
      "向罗砺讨那炉火",
      "胜得火种，" + gift + (ranked ? " · 败退即出局" : " · 不计名次，败则伤一重，不能再争"),
      "guard",
      (win, withdrew) => {
        if (!win) {
          if (ranked) finish(4);
          else go("meet", withdrew ? "罗砺按下葫塞。“想清楚了再来。”" : "罗砺封死葫口。“两清了。”你仍可登台争席。");
          return;
        }
        f.flame = true;
        if (ranked) v.round++;
        go(
          ranked ? "ring" : "meet",
          "你一掌截下两柄飞刀。罗砺拔开葫塞，分出一缕火种。“主焰归我。这缕，你接稳了。”" +
            "地火入脉，" + gift + "。" + (ranked ? "石榜升了一位。" : "请帖还在，正可登台。"),
        );
      },
    );
  }
  function finish(place: number) {
    v.place = place;
    v.holder = place === 1 ? "none" : su ? "su" : "he";
    v.due = s.month + 6;
    go(
      "award",
      (place === 1 ? "你先择宝。" : people[su ? "su" : "he"] + "取了芝心。") +
        (place === 4 ? "灵地与护持也各有归属。" : ""),
      "vault-bronze",
    );
  }
  switch (v.scene) {
    case "meet": {
      const pei = peiHere(s);
      const aid = s.journey.branch !== "none";
      show(
        "诸宗论道 · 四席争宝",
        "奖台上摆着芝心、灵地、护持、器材四样。晴川行收转契，六个月内封匣竞售，400 石起。" +
          (pei
            ? "裴逐风抱臂立在台上，腰间的剑穗无风自动。"
            : b.flags.studyAway
              ? "裴逐风的席位空着。他已出海访师。"
              : s.month >= firstRosterEnds
                ? "试剑石上只剩三道旧痕。"
                : b.flags.betray
                  ? "裴逐风站在台下。“那半式，你还欠着。”"
                  : "裴逐风还在炼气，正替人看剑。") +
          (f.late && !f.scar ? "贺崇剑上泛起一抹月光。" : "") +
          (pei && lostFire ? challenge : ""),
        "court-empty-v1",
        pei && lostFire ? "罗砺" : pei ? "裴逐风" : actor,
      );
      if (pei && lostFire) reclaimFire(false);
      add(
        "join",
        aid ? "持师门帖上台" : "凭照玄战绩入席",
        aid ? "师门付阵资" : "自备 120 石阵资",
        () => {
          if (!aid) pay(120);
          q.location = "home";
          v.round = 0;
          f.join = true;
          go("ring", "入阵前，执事将你的名字刻进石榜。", "vault-bronze");
        },
        aid ? "" : cost(120),
        1,
      );
      add("skip", "谢绝名帖", "看这届实物各归谁手", () => {
        q.location = "home";
        finish(4);
      });
      break;
    }
    case "ring": {
      const prior = v.duel?.source === "bout" ? v.duel.foe : undefined;
      const qin = qinLife(s.proofChronicle?.entries ?? [], s.month);
      const foe: Enemy =
        prior &&
        ((prior === "qin" && v.round === 1 && f.furnace) ||
          (prior === "pei" &&
            !v.round &&
            b.economy.north === "pei" &&
            !b.flags.studyAway))
          ? prior
          : v.round === 0
            ? peiHere(s)
              ? "pei"
              : "guard"
            : v.round === 1
              ? f.furnace && !qin.gone && qin.stage === "筑基"
                ? "qin"
                : f.saved || f.heldStake || companionYears(s).confirmedGolden
                  ? "ye"
                  : f.scar
                    ? "final"
                    : "su"
              : su
                ? "su"
                : "final";
      const lines: Partial<Record<Enemy, string>> = {
        guard: lostFire ? challenge : undefined,
        su: v.mirror === "su"
          ? "晴川那面照隙镜悬在盘中。两轮月光同时落在剑上。“前三合，你可看得清我的剑？”"
          : "她将袖口的结系紧。“药我还缺一味，你也知道。”她向你一揖。“请赐教。”",
        final:
          (f.scar
            ? "贺崇缚紧右腕，换了左手持剑。"
            : f.cured
              ? "贺崇右手一振，剑尖分出三道回锋。"
              : "贺崇左手执剑，盯着你的起手。") +
          (f.closedDebt ? "“照玄的账，今日算。”" : ""),
        qin: "“你见过它还是刀胚的样子。今日，试一试。”听雪悬空，三重刀影一齐转红。",
        ye: v.mirror === "ye"
          ? "叶照翻过晴川买来的照隙镜。" + (f.lostStake ? "六" : "七") + "枚阵钉在镜里转过一圈，地上却没了钉影。“道友，这回听声吧。”"
          : f.lostStake
          ? "叶照收起空阵囊。“少一枚钉，也未必输你。”"
          : f.heldStake
            ? "“你听得出末钉的空响。今日也听得出么？”"
            : "叶照抬手按住钉尾。“别只看我手上。”",
        pei: f.fourth
          ? "“还记得雪下那第四声么？看脚下！”"
          : f.sever
            ? "“剑圈是你划开的。请。”"
            : b.flags.betray
              ? "“灯灭时你欠的那半步，今日我自己取。”"
              : b.flags.taught
                ? "“当年教我的半步，我已想出了破法。”"
                : "“炉边那一剑，今日再试。”",
      };
      show(
        ["诸宗初试", "故人争席", "头名择宝"][v.round]!,
        lines[foe] ?? "罗砺足下移了半步，两柄飞刀悬在肩侧。“我把护舟刀拆成了两路。道友，留神第二刀！”",
        "court-empty-v1",
        opponents[foe].name,
      );
      if (foe === "guard" && lostFire) reclaimFire(true);
      fight("bout", foe === "guard" && lostFire ? "只争名次，不赌火" : "请赐教", "败者收招，按名次取余物", foe, (win) => {
        if (win && v.round < 2) {
          v.round++;
          go("ring", "石榜升了一位。下一席，正是旧识。");
          return;
        }
        finish(win ? 1 : 4 - v.round);
      });
      break;
    }
    case "award": {
      const place = v.place;
      show(
        place === 1
          ? "金榜第一"
          : place === 4 && !f.join
            ? "榜上故人"
            : "列第 " + place + " 席",
        place === 1
          ? "玉匣在最前面。台下有人盯着那一味凝露芝心。只能先取一件。"
          : rival +
              "先取了芝心。" +
              (place > 2 ? "灵地归了叶照。" : "") +
              (place > 3 ? "护持另有其主。" : "轮到你挑了。"),
        "court-empty-v1",
        actor,
      );
      function leave(chosen: number) {
        v.chosen = chosen;
        if (place === 1 && chosen !== 1) v.holder = su ? "su" : "he";
        go(
          "medicine",
          chosen === 1
            ? "你接过药匣。台下有人追来。"
            : people[v.holder === "none" ? "he" : v.holder] + "六个月后开炉。",
          "cloth-lift",
        );
      }
      if (place === 1)
        add("prize", "取凝露芝心", "足一炉，失手丹尽", () => {
          acquire(p);
          leave(1);
        });
      if (place <= 2)
        add("site", "取灵地签", "免租，凝丹可再用", () => {
          g.site = "rented";
          leave(2);
        });
      if (place <= 3)
        add("guard", "取护持签", "仅护一次凝丹", () => {
          g.guard = true;
          leave(3);
        });
      if (f.join)
        add("parts", "取器材", "折 160 石", () => {
          earn(160);
          leave(4);
        });
      else add("news", "记下得主", "去寻主药", () => leave(0));
      break;
    }
    case "medicine": {
      if (
        v.holder === "su" &&
        !f.suSite &&
        s.month < v.due &&
        !f.cut &&
        !f.snatch &&
        (f.wind || f.array)
      ) {
        add(
          "siteSu",
          "让婉宁先用旧灵穴",
          "放弃四十石修穴的机会 · 芝心归她",
          () => {
            f.suSite = f.suBrew = f.discount = true;
            v.holder = "none";
            go(
              "medicine",
              "她在图上点了一点。“这处泉眼正对月华。灵穴我占了，你去哪里？”",
              "reunion",
            );
          },
        );
      }
      if (g.medicine) {
        show(
          "药匣在手",
          v.chosen === 1 &&
            !f.repaid &&
            !g.attempts &&
            !companionYears(s).confirmedGolden
            ? "“我还缺这一味。”苏婉宁没有伸手，只把钱袋放在你面前。“你若另有药床，我想买下它。”"
            : "你从药匣缝里闻到一缕清香。此去还须独过长风归流。",
          "lamp-room",
          v.chosen === 1 &&
            !f.repaid &&
            !g.attempts &&
            !companionYears(s).confirmedGolden
            ? "苏婉宁"
            : "",
        );
        add("retain", "封匣自用", q.epilogue ? "重开丹炉" : "回山稳脉", () =>
          go(q.epilogue ? "core" : "stable", "你仔细封住了这一缕药气。"),
        );
        if (
          v.chosen === 1 &&
          !f.repaid &&
          !g.attempts &&
          !companionYears(s).confirmedGolden &&
          v.cash.su > 0
        )
          add(
            "yield",
            "让她先用",
            "她付 " + v.cash.su + " 石 · 自己另寻一株",
            () => {
              earn(v.cash.su, "su");
              g.medicine--;
              g.gathered--;
              f.repaid = true;
              go("medicine", "她当面封药。你的玉匣里只剩一层薄蜡。");
            },
          );
        break;
      }
      const left = v.due - s.month;
      show(
        "丹药缺一味",
        rival && left > 0
          ? rival +
              "还有 " +
              left +
              " 个月开炉，肯听一次报价。晴川行刚封好的匣子，蜡下竟有两道脉纹。"
          : "柳知微在图上画了两道弧线。“两床共用一条母根。道友若要取芝，留神脚下的木鹿禁。”",
        "herb-estate",
        rival && left > 0 ? rival : "柳知微",
      );
      if (rival && left > 0) auction(p, "medicine");
      add(
        "garden",
        "赴凝露药圃",
        "与柳知微论分季，或独闯木鹿禁",
        () => go("garden", "两座药床下只有一根青须。"),
        "",
        2,
      );
      if (!f.plant)
        add(
          "snow",
          "雪岭养芝",
          "预付 240 石 · 霜合需 24 月",
          () => {
            pay(240);
            f.plant = true;
            v.opened = s.month;
            go("medicine", "霜纹还差一圈。第 " + (s.month + 24) + " 月合拢。");
          },
          cost(240),
        );
      else {
        const n = v.opened + 24 - s.month;
        if (n >= -2)
          add(
            "grow",
            "候霜合，护根取芝",
            Math.max(0, n) + " 月 · 再付 160 石阵资",
            () => {
              pay(160);
              delete f.plant;
              acquire(p);
              go("medicine", "霜纹闭合，孢根完好。");
            },
            cost(160),
            Math.max(0, n),
          );
        else
          add("miss", "重辨霜纹", "已错过本季，只余孢根", () => {
            delete f.plant;
            go("medicine", "这一季已过，再育须重新布阵。");
          });
      }
      break;
    }
    case "garden": {
      const traced =
        q.cliff?.end === "returnMap" && q.cliff.turns?.includes("rope");
      const fee =
        (main === "spring" ? 80 : 140) +
        (f.brokeRoot ? 40 : f.keptRoot ? -40 : 0) -
        (traced ? 20 : 0);
      show(
        "凝露双床",
        (traced ? "柳知微认出婉宁的尺痕，撤去探根阵。“省二十石。”" : "") +
          (f.brokeRoot
            ? "柳知微亮出撕破的红契。“严策来过。你要分季，得多花四十石另设一道禁。”"
            : f.keptRoot
              ? "“严策把分枝送来了。少用一层护根阵，省四十石。”"
              : "") +
          (f.guide
            ? "两条根须一亮一暗。可以分季护住母根，也可以趁木鹿回身，独自去另一处药穴。"
            : "木鹿脚下，两片叶子同时颤了颤。柳知微收起玉铲。“你若只想拔了就跑，趁早请回。”"),
        "estate-root-channel-v1",
        "柳知微",
      );
      if (
        !f.asked &&
        (v.due > s.month || v.duel?.source === "hidden") &&
        q.won.includes("well")
      )
        fight(
          "hidden",
          s.tideLetters?.skiff?.choice === "crew"
            ? "持红绳入药穴"
            : "循沉井水纹寻药穴",
          "破禁留根 · 先采一次，失手便归药主",
          "wood",
          (win) => {
            f.asked = true;
            if (win) {
              acquire(p);
              go(
                "medicine",
                "木鹿收蹄，孢根未损。先采的一株已入药匣。",
                "apothecary-bell",
              );
            } else go("garden", "药主先一步入穴，带走了那一株。");
          },
          "",
          () => {},
          1,
        );
      if (!f.guide)
        add("look", "分念探根", "辨明两床先后", () => {
          f.guide = true;
          go("garden", "你在第二座药床下听见同一声心跳。", "discern");
        });
      for (const joint of [true, false]) {
        const n = joint ? fee : 210;
        fight(
          joint ? "share" : "alone",
          joint ? "分季取芝" : "独入沉井支脉",
          n + " 石 · " + (joint ? "待她先采，耗六个月" : "一月内独破禁制"),
          "wood",
          (win) => {
            if (win) {
              acquire(p);
              if (!joint && hasFact(s, "unbound")) recordFact(s, "soloGarden");
              go(
                "medicine",
                joint
                  ? "木鹿把花角垂回叶间。柳知微把第二季的药匣递给你。"
                  : "你沿井底旧纹破开木鹿禁，取了一株凝露芝。",
                "apothecary-bell",
              );
            } else go("garden", "禁制未解。阵石已耗，柳知微仍在等下一季。");
          },
          joint && !f.guide ? "先看根须" : cost(n),
          () => pay(n),
          joint ? 6 : 1,
        );
      }
      add("back", "另寻药床", "回去看雪岭的消息", () => go("medicine"));
      break;
    }
  }
}
