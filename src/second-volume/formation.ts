import { reforge } from "./reforge";
import { pulseArt, pulseCombo, pulseGate, tempered } from "../progression/trial-preparation";
import { materialStock, materialError } from "../economy/realm";
import { corePulse } from "../ascension/core-pulse";
import { formatLifeMonths } from "../progression/cultivation";
import { opponents } from "./opponents";
import { breakRemnant } from "../progression/combat-gains";
import { freshHigh } from "../high-realms/state";
import { chiRoad } from "./return-visits";
import { volumeMonth } from "../chapter";
import {
  goldenQuote,
  runGolden,
  type GoldenAction,
} from "../golden-core/rules";
import {
  goldenChance,
  goldenBreakthroughDetails,
} from "../progression/breakthrough";
import {
  ascensionOptions,
  ascensionError,
  ascensionCommitError,
  phaseName,
  runAscension,
  type AscensionAction,
} from "../ascension/rules";
import { daoForms } from "../golden-core/lineage";
import { recordFact } from "../proof-chronicle/rules";
import type { State } from "../world";
import { commissionWork, cultivate, gather } from "./practice";
import type { Page } from "./page";

function tick(s: State) {
  volumeMonth(s);
  return s;
}
function failedCore(s: State, next: State) {
  const a = s.ascension!;
  const g = next.goldenCore;
  const gain = Math.min(10, g.attempts * 5) - Math.min(10, s.goldenCore.attempts * 5);
  // Only replay a pulse whose recorded strain increased. A later cure can erase it.
  const strain = a.history.map(line => Number(/紊乱 (\d+)。$/.exec(line)?.[1]));
  const step = [2, 1].find(i => strain[i] > strain[i - 1]) ?? 0;
  const pulse = step > 0 ? corePulse({ ...s, ascension: { ...a, step } }) : undefined;
  const lesson = !a.strain ? "行气无误" : "紊乱 " + a.strain + " 重";
  const retry = a.strain && pulse && !a.history[step]!.includes("强行推动")
    ? ["", "第二息", "第三息"][step] + ({ apart: "两流离散，宜合脉", tangled: "两流相绞，宜错开", leaking: "丹气外泄，宜收息", cracking: "丹壳内裂，宜分流" })[pulse.sign] + "。"
    : "";
  return lesson + "，把握 " + g.lastChance + "%，丹气未凝。" + retry +
    "耗丹一枚，伤二重。" + (gain ? "体悟 +" + gain + "。" : "体悟已满。") +
    "灵地仍在" + (s.goldenCore.guard ? "，护持已用" : next.workshop.ward ? "，护脉丹尚在" : "") +
    "。先养伤，再去药圃备药。";
}
export function formation(p: Page) {
  const { v, g, s, q, f, show, go, add, main, won, fight, pay, cost } = p;
  function service(id: string, label: string, a: GoldenAction) {
    const x = goldenQuote(s, a);
    const hint = [
      x.stones && x.stones + " 石",
      x.materialCount && x.materialCount + " 灵蕴草",
      x.herbs && x.herbs + " 草",
      x.ward && "护脉丹一枚",
    ]
      .filter(Boolean)
      .join(" · ");
    const missing = x.materialCount - materialStock(s, 1);
    const blocked = missing > 0 && x.error === materialError(s, 1, x.materialCount)
      ? "还缺灵蕴草 " + missing + " 株"
      : x.error;
    add(id, label, hint, () => {}, blocked, x.months).special = (key) => {
      const next = runGolden(s, a, key, tick);
      const b = next.qiJourney.volume!;
      b.last =
        label + "已毕。" + (a.kind === "temper" ? daoForms[main].sign : "");
      b.cue = a.kind === "brew" ? "apothecary-bell" : "routine-cultivate";
      return next;
    };
    return x;
  }
  function rite(id: AscensionAction, label: string, hint: string, error = "") {
    add(id, label, hint, () => {}, error).special = (key) => {
      const next = runAscension(
        s,
        id,
        key,
        (t, c) => runGolden(t, { kind: "break" }, c.id, tick),
        tick,
      );
      const b = next.qiJourney.volume!;
      b.cue = "routine-cultivate";
      if (next.ascension) {
        next.second!.scene = "ascend";
        b.last = next.ascension.history.at(-1) ?? label;
      } else if (id === "withdraw") {
        next.second!.scene = "core";
        b.last = "丹药尚在。你缓缓散去逆流。";
      } else if (id === "commit") {
        if(next.realm===2 && s.ascension?.strain===0)next.second!.flags.trueCore=true;
        next.second!.scene = next.realm === 2 ? "crown" : "medicine";
        b.cue = next.realm === 2 ? "promotion" : "failure";
        b.last =
          next.realm === 2
            ? "金丹凝定，第一口丹息化成了云。"+(next.second!.flags.trueCore?"丹纹无漏，悟得「无漏金身」。第二合换招破敌，丹纹自会护身反震。":"")
            : failedCore(s, next);
      }
      return next;
    };
  }
  switch (v.scene) {
    case "stable":
      show(
        "长风入脉",
        q.growth.steady === "none"
          ? "三股逆流直冲腕骨。" + (pulseArt(s) ? "循「" + pulseArt(s) + "」可将它们引开。" : "岑霁在药方旁添了一行字。寒髓能截流，活参根可续脉。")
          : "三股灵流各归其位。还要将它们引回同一处。",
        "chamber",
      );
      if (q.growth.steady === "none") {
        const combo = pulseCombo(s);
        if (combo) p.frame.story += " 先守，辨准逆行的一脉再截，可使「" + combo.name + "」。";
        for (const k of ["practice", "medicine"] as const)
          fight(
            k,
            k === "medicine" ? "依岑霁药方稳脉" : "照程砚水纹自行稳脉",
            k === "medicine" ? "耗四草，药气护脉" : "听准脉动再起势",
            "pulse",
            (win) => {
              if (win) {
                won("steady");
                q.growth.steadyStudy = q.growth.steady = k;
                go("stable", "你引动「" + pulseArt(s) + "」，三道逆流在腕间分开。逆脉已平。", "minor-break");
              }
            },
            pulseGate(s) || (k === "medicine" ? cost(0, 4) : ""),
            () => {
              if (k === "medicine") {
                s.herbs -= 4;
                f.batch = true;
              } else delete f.batch;
            },
            2,
          );
        if (!tempered(s)) {
          p.frame.story += " 废矿深处，玄鳞螈盘住了一条沉纹矿脉。取出器髓，便可重开一炉。";
          for (const item of ["sword", "vial"] as const) {
            if (s.itemGrowth.reforged[item]) continue;
            const sword = item === "sword";
            const name = sword ? "听松灵剑" : "归元灵瓶";
            fight(sword ? "temperSword" : "temperVial", "入废矿 · 重铸" + name,
              "逐走玄鳞螈 · 胜后付三百六十石，二阶" + (sword ? "剑助攻" : "瓶护身"),
              "root", (win, withdrew) => {
                if (!win) {
                  go("stable", withdrew ? "你沿旧矿道退回静室。器髓未取，炉钱仍在。" : "你负伤退出矿道。器髓未取，炉钱仍在。养伤后可再探。");
                  return;
                }
                pay(360, "qin");
                reforge(s, item);
                go("stable", "玄鳞螈钻回岩缝。你取髓回到听雪炉前，付了三百六十石。炉火熄时，二阶" + name + "已在御。", "vault-bronze");
              }, cost(360), undefined, 3);
          }
        }
      } else cultivate(p, 500, "flow", "贯通周天");
      break;
    case "flow":
      show(
        "长风归流 · 独试",
        q.won.includes("culmination")
          ? "山风沿剑身绕了一圈，重新归入丹田。余下这一程，只须自己静坐。"
          : "风先动，石后响，最后才是经脉中那一线凉意。三道逆流将至。" +
              (f.study ? "辨影后反击，可使折潮诀。" : ""),
        "frontier-valley",
      );
      p.frame.current = q.won.includes("culmination")
        ? "strike"
        : f.before
          ? "discern"
          : "guard";
      if (!q.condensation)
        add(
          "channel",
          "贯通周天",
          "三股逆流先后入脉",
          () => {
            q.condensation = true;
            go("flow", "你独自踏上风口。", "routine-cultivate");
          },
          "",
          1,
        );
      else if (!q.won.includes("culmination")) {
        if (!f.before)
          add(
            "sign",
            main === "blade"
              ? "剑悬风隙"
              : main === "spring"
                ? "含草承流"
                : "错开阵眼",
            main === "spring" ? "耗二草 · 辨前两合" : "凝神一月 · 辨前两合",
            () => {
              if (main === "spring") s.herbs -= 2;
              f.before = true;
              go(
                "flow",
                "叶贴地便守，两风交会辨影，三股合一时出手。",
                "discern",
              );
            },
            main === "spring" ? cost(0, 2) : "",
            main === "spring" ? 0 : 1,
          );
        fight(
          "finish",
          "独入长风",
          "叶贴地守，交错辨影，合流出手",
          "flow",
          (win) => {
            if (win) {
              won("culmination");
              go(
                "flow",
                "风停了。那条在井底见过的路，已在你的丹田里转完一周。",
                "minor-break",
              );
            }
          },
          pulseGate(s,true),
        );
      } else cultivate(p, 600, "core", "圆满归山");
      break;
    case "core": {
      if (!q.epilogue) {
        const reunion = f.sharedTea ? "茶盏已收好。" : chiRoad(s).message;
        show(
          "听松归山 · 封卷",
          reunion + "旧图还缺一个落款。窗外，云停在山腰。",
          "chamber",
        );
        for (const k of ["shareCharts", "sealCharts"] as const)
          add(
            k,
            k === "shareCharts" ? "誊给同道" : "封好旧稿",
            "归山，交接闭关前的旧约",
            () => {
              q.epilogue = true;
              recordFact(s, k);
              go("core", "你合上行记，取出丹经。", "cloth-lift");
            },
          );
        break;
      }
      const odds = goldenBreakthroughDetails(s);
      const ready = !!g.pills && g.site !== "none";
      show(
        "凝丹静室 · 余寿 " + formatLifeMonths(s.limit - s.age),
        !g.pills
          ? "打开丹经，最后一行写着，须以灵蕴草收束芝心。药囊里尚有 " +
              (s.materials?.foundation ?? 0) +
              " 株。"
          : g.site === "none"
            ? "药已成。旧居经不住凝丹时的灵压，还要择一处灵穴。"
            : "丹药一枚，灵穴已成。" +
              (g.guard ? "护持已备。" : "未请护持。") +
              (g.temper
                ? daoForms[main].sign
                : "此去六个月。叩关失手，药尽，灵地仍在。"),
        "chamber",
      );
      const fees: string[] = [];
      let fee = 0;
      if (!g.pills) {
        const self = service("self", "亲自炼丹", { kind: "brew", method: "self" });
        const hired = service("commission", "请丹师开炉", {
          kind: "brew",
          method: "commission",
        });
        if (g.medicine) {
          const canBrew = s.study >= 2;
          gather(p, canBrew ? self.materialCount : hired.materialCount);
          fee += canBrew ? self.stones : hired.stones;
          fees.push(canBrew ? "自炼炉钱" : "丹师酬金");
        }
      }
      if (g.site === "none") {
        const borrow = (f.wind || f.array) && !f.discount;
        const patch = 40;
        if (borrow)
          add(
            "borrow",
            "借旧阵修补灵穴",
            "借旧阵 · 只耗 " + patch + " 石",
            () => {
              pay(patch);
              f.discount = true;
              g.site = "repaired";
              go("core", "旧阵的最后一道裂隙合拢了。");
            },
            cost(patch),
            2,
          );
        const repair = service("repair", "修复灵穴", { kind: "site", site: "repaired" });
        const rent = service("rent", "租上等静室", { kind: "site", site: "rented" });
        const canRepair = s.sense >= 8 && s.herbs >= repair.herbs;
        fee += borrow ? patch : canRepair ? repair.stones : rent.stones;
        fees.push(borrow ? "补阵钱" : canRepair ? "修穴钱" : "静室租金");
      }
      if (fee > s.stones) commissionWork(p, { fee, purpose: fees.join("与") });
      if (ready) {
        if (s.social.bonded && q.bond === "promised")
          add(
            "vow",
            "同婉宁结契",
            "携旧图赴听松，在灯下落印，再各自闭关",
            () => {
              q.bond = "covenant";
              go(
                "ceremony",
                "你们在旧图背面落了印。两道灵息穿过纸背，恰好落在无名渡上。",
                "reunion",
              );
            },
            "",
            1,
          );
        if (!g.guard) {
          const guard = goldenQuote(s, { kind: "guard" });
          const pillPrice = 20;
          const total = pillPrice + guard.stones;
          if (guard.ward && !s.workshop.ward)
            add(
              "buyWard",
              "购护脉丹",
              pillPrice + " 石购丹，另付 " + guard.stones + " 石请人 · 共 " + total + " 石、" + guard.months + " 月" +
                (s.stones < total ? " · 尚差 " + (total - s.stones) + " 石" : ""),
              () => {
                pay(pillPrice);
                s.workshop.ward++;
                go("core", "护脉丹已入囊。还须请人布阵，才有护持。", "apothecary-bell");
              },
              cost(pillPrice),
            );
          else service("guard", g.guardCredit ? "凭旧诺请人护持 · 免丹免石" : "请人护持", { kind: "guard" });
        }
        if (!g.temper)
          service("temper", "温养 · " + daoForms[main].name, {
            kind: "temper",
            form: main,
          });
        rite(
          "start",
          "引丹气行功",
          "叩关才耗丹 · 把握 " +
            odds.chance +
            "% · 根基 " +
            Math.floor(s.foundation / 2) +
            " · 主修 " +
            s.growth.training[main] * 4 +
            " · 灵地 " +
            (g.site === "repaired" ? 8 : 12) +
            " · 护持 " +
            (g.guard ? 15 : 0) +
            " · 体悟 " +
            Math.min(10, g.attempts * 5),
          ascensionError(s),
        );
      }
      break;
    }
    case "ascend": {
      const a = s.ascension!;
      show(
        a.step === 3 ? "丹成一线" : phaseName(1, a.step)!,
        "灵流紊乱 " +
          a.strain +
          " 重。" +
          (a.step === 3
            ? "你屏住气。门窗紧闭，案头的烛焰却向你倾来。此刻叩关，把握 " + goldenChance(s) + "%。"
            : corePulse(s)?.detail ?? "你听见丹田里的水声。跟初次飞过无名渡时，一模一样。"),
        "chamber",
      );
      if (a.step === 3)
        rite(
          "commit",
          "叩关凝丹",
          "耗丹一枚 · 六月 · 败则伤二重 · 无紊乱成丹可悟无漏金身" + (a.strain ? " · 可收功留丹重整" : ""),
          ascensionCommitError(s),
        );
      else
        for (const choice of ascensionOptions(s))
          rite(choice.id, choice.label, choice.detail, choice.error);
      rite("withdraw", "收功", "一月 · 留丹，已耗灵草不退");
      break;
    }
    case "ceremony":
      show(
        "听松 · 两心同契",
        "婉宁试着唤了一声。“夫君。”你才应声，她便低头去捻剑穗。“等你出关，再陪我看一回那轮月，好么？”",
        "covenant-courtyard",
        "苏婉宁",
      );
      add("return", "婉宁，我在渡口等你", "各自归山，闭关求丹", () =>
        go("core", "你把活结系回剑穗。静室外的松涛声渐渐远了。", "reunion"),
      );
      break;
    case "crown":
      show(
        "丹成 · 出关",
        s.journey.branch !== "none"
          ? "剑还在鞘里，崖外的云已在你脚边凝成一级石阶。云下传来一声钟响。石阶上，众弟子躬身行礼。“恭迎真人出关。”"
          : "四方已有剑光来贺。你伸手去按剑柄。剑还在鞘里，崖外的云已铺成一条路。",
        "tingsong-peaks",
      );
      add("fly", "踏云去无名渡", "不御剑，重过旧江", () =>
        go("river", "你踏云落在渡口。江底那轮月又亮了。", "water-drop"),
      );
      break;
    case "river": {
      const form = s.daoLineage?.form;
      const art = form
        ? {
            blade: "以剑意分潮",
            spring: "以生息唤醒水底灵根",
            breath: "以混元灵力分开双月",
          }[form]
        : "以丹元镇潮";
      const sky = form
        ? {
            blade: "一线剑光沿江而去，水墙在两边立了起来。",
            spring: "枯了百年的根须爬满石壁，一树白花开在水下。",
            breath: "你分念轻拨，水下的月亮缓缓错开，露出云上的旧路。",
          }[form]
        : "一口丹息落在江心，倒悬的水天渐渐平复。";
      show(
        f.answered ? "江底第二轮月" : "无名渡 · 云壁在望",
        f.answered
          ? "药船上有个孩子仰着头，连篙都忘了收。" +
              (s.social.bonded
                ? "剑穗上那道活结还在。"
                : f.cut
                  ? "旧图上只剩她一人的名字。"
                  : "云壁后的海潮声清晰起来。")
          : "当年曾压低你剑尖三寸的江水，此刻正向头顶倾泻。",
        f.answered ? "wuming-riverbank" : "heaven-river",
      );
      if (!f.answered && f.trueCore) {
        const mirror = !!f.pan || !!s.foundationJourney.moon?.wonAt;
        add(
          "drawMoon",
          "无漏金身 · 掬月入丹",
          mirror ? "循旧月取回两缕丹息 · 神识 +2" : "摄取江底月华 · 神识 +1",
          () => {
            f.answered = true;
            s.sense += mirror ? 2 : 1;
            go(
              "river",
              breakRemnant(s, opponents.moon, "筑基时那道衔月虺影") +
                sky +
                (mirror
                  ? "水下那轮月还藏着一道虺影。你翻转掌心，双月一同落入丹中。"
                  : "一轮月从江心升起，在丹纹间转了一圈。"),
              "minor-break",
            );
          },
        );
      }
      if (!f.answered)
        add("rise", art, "试金丹神通", () => {
          f.answered = true;
          go("river", breakRemnant(s, opponents.moon, "筑基时那道衔月虺影") + sky, form === "blade" ? "sword-passing" : "minor-break");
        });
      else {
        add("end", "望向云壁", "云上有一道传剑正折返", () => {
          go("end", "江面余波未平，一缕青线缠住了你的手。", "reunion");
          if (s.social.gender === "male") s.high = freshHigh(s);
        });
      }
      break;
    }
  }
}
