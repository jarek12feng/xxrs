import { canGraft } from "./orchard";
import { weaveResult } from "./relic-weave";
import { rubbed } from "../insights/lessons";
import { saveTrack, detour, raceNotice } from "./expeditions";
import { intervene, trace } from "../puzzles/insight";
import { customScale } from "../puzzles/scales";
import { aidPuzzle, insight } from "../puzzles/intervention";
import { account, transfer, short } from "../economy/holdings";
import type { Front } from "../nascent-journey/war/record";
import { halls, isHall } from "./lineage";
import {
  board,
  lastAttempt,
  deal,
  seals,
  allKeys,
  type PuzzleKey,
} from "./puzzles";
import type { Page } from "./page";
import { isSkySite, secretAt } from "../nascent-journey/sky-road";
import { uses, old, type Lesson } from "./itinerary";

const tales: Partial<Record<PuzzleKey, string>> = {
  voices:
    "纪闻霜刚要接灯，水底已有五个声音在替她应答。灯影下一截蛇尾卷了起来。",
  bridge:
    "真念一碰，河上便熄了两盏灯。只剩最后一盏。五念不齐，灯上的小字便读不全。",
  balance:
    "阙行舟捻起一枚星石。石下的鳞片动了一下。他慢慢放了回去。“找出那枚不一样的，别把底下的东西惊醒。”",
  maze: "异石沉浮，映出十步星图。石上那道倾痕，恰好指着四宿的来路。",
  solitaire:
    "足下星图忽然缩成一方棋盘。方才出阵的归窍还亮着，鳞蛟在棋盘下翻了个身。",
  forgeEcho: "匣中升起四团丹火。火势合到二十四分，才能容下这一道青雷。",
  stranger:
    "墨迹映出叩门那一刻的五道残象。碑上七行刻痕，有一行出自借你面容的那道残念。",
  starRuins: "双盘的锁链连着三轮星轨。先让它们归零，才有一息接住星盘。",
  undercurrent:
    "旧拓本上，三层水纹各行其道。把它们合在一条线上，才能看清下次退潮的日子。",
  palace: "潮隙下沉着三只玉瓶。各得其数时，寒阵才会露出阵眼。",
  inkstone: "青山沉在墨底。四点丹火在砚角游走，旧刻写着二十四候。",
  shuttle: "旧砚定住断门。门里三轮倒转，缝间隐约可见一枚银梭。",
};
export function trial(
  p: Page,
  raid?: { key: Front; art: string; intro: string },
) {
  const { s, v, b, add, show } = p,
    t = v.trip ?? { place: "", step: 0 },
    hall = isHall(t.place) ? t.place : undefined,
    k = raid
      ? raid.key
      : hall
        ? halls[hall].find((id) => !p.has("unsealed-" + id))
        : (t.place as PuzzleKey);
  if (!k) return false;
  if (!allKeys.includes(k) || p.has("unsealed-" + k)) return false;
  // Keep the entrance and the physical clues. Only the last seal carries a price.
  const ready = isSkySite(k)
    ? t.step === secretAt(k).path.length
    : k === "forgeEcho"
      ? t.step === 2
      : k === "stranger"
        ? t.step === 1
        : Object.hasOwn(old, k)
          ? t.step === 3
          : t.step === 0;
  if (!ready) return false;
  const d = v.drafts?.find((x) => x.key === k);
  const art = raid
    ? raid.art
    : hall
      ? hall === "twinRiver"
        ? k === "voices"
          ? "sea-doors"
          : "sunken-palace"
        : k === "balance"
          ? "ridge-bank"
          : k === "maze"
            ? "star-steles"
            : "half-gate"
      : isSkySite(k)
        ? secretAt(k).art.split("/")[1]!
        : Object.hasOwn(old, k)
          ? old[k as Lesson].image.split("/").at(-1)!.replace(".webp", "")
          : (
              {
                forgeEcho: "chamber",
                stranger: "blank-stele",
                starRuins: "hanging-sea",
                palace: "sunken-palace",
                undercurrent: "under-current",
                inkstone: "ink-pool",
                shuttle: "shuttle",
              } as Record<string, string>
            )[k]!;
  const upper = s.realm === 3;
  const risk = s.estate?.pledge === true;
  const fee = upper ? 0 : 1200;
  const need = short(s, fee, upper ? 1 : 0);
  // Each seal has its own draft. A failed imprint spends its protection,
  // even after leaving and returning. Honour already pledged older saves.
  const protectedSeal = !raid && !risk && !d?.failures && rubbed(s, t.place);
  const retry = protectedSeal
    ? "拓纹护印 · 首次免押，失手只耗一月"
    : risk
      ? "押神念 · 失手伤一重"
      : "押" + (upper ? "一枚上品" : "十二中品") + " · 解对退还";
  const familiar = k === "trialBank" && (p.has("fordRule") || p.has("lesson-ruler"));
  const pledgeMonths = familiar ? 3 : 6;
  const alternative = !risk && !protectedSeal && (need || upper);
  const terms = retry + " · 落印 1 月" + (alternative
    ? (need ? "（" + need + "）" : "") + " · 神念代押" +
      (s.injury >= 3 ? "须先疗伤，" : "") + "连落印共 " + (pledgeMonths + 1) + " 月，失手伤一重"
    : "");
  if (!d) {
    const intro =
      raid?.intro ??
      tales[k] ??
      (isSkySite(k)
        ? secretAt(k).name + "尽头，旧主人留下一重封印。阵心亮着最后一道纹。"
        : old[k as Lesson].landmark + "下，藏着一道前人留下的试法印。");
    show(
      hall || raid
        ? seals[k].title
        : "阵心 · " +
            {
              numbers: "四火合一",
              order: "辨伪",
              rings: "三星相扣",
              jars: "三瓶分潮",
            }[seals[k].kind as "numbers" | "order" | "rings" | "jars"],
      intro,
      art,
      "",
      "split-echo",
    );
    const study = add(
      "study",
      hall ? "入" + seals[k].title.split(" · ").at(-1) + "阵" : "静观阵纹",
      [terms, !raid && raceNotice(s, t.place, 0)].filter(Boolean).join(" · "),
      () => {
        (v.drafts ??= []).push({
          key: k,
          seed: deal(k, (v.puzzleOffset ??= p.roll())),
          moves: [],
          hint: !raid && rubbed(s, t.place),
          failures: 0,
        });
        b.last = protectedSeal
          ? "拓片贴上阵眼，亮起一层护纹。此印初试不必押石。"
          : terms + "。";
      },
    );
    if (!raid) {
      study.point = [60, 57];
      detour(p, t.place);
    }
  } else {
    const view = board(d);
    trace(s, seals[k], d, view);
    if (k === "balance") customScale(d, view, add);
    if (d.review) {
      const prev = board(lastAttempt(d));
      view.record =
        "上回 · " +
        (prev.lines.length && prev.flames
          ? prev.lines.join("，")
          : prev.tokens.join("、")) +
        "　" +
        prev.verdict;
    }
    show(view.title, view.rule, art, "", "hollow-stone");
    p.frame.puzzle = {
      ...view,
      help: d.hint ? view.hint : "",
      failures: d.failures,
    };
    for (const a of view.actions)
      add("set" + a.id, a.name, a.hint, () => {
        d.moves.push(a.id);
        b.cue =
          seals[k].kind === "jars"
            ? "water-drop"
            : seals[k].kind === "bridge"
              ? "cloth-lift"
              : "stone-echo";
        b.last = "";
      });
    aidPuzzle(s, seals[k], d, add);
    intervene(s, seals[k], d, view, add);
    const reveal = () => {
      v.drafts = v.drafts!.filter((x) => x !== d);
      if (!v.drafts.length) delete v.drafts;
      p.mark("unsealed-" + k);
      b.cue = "minor-break";
      b.last = "阵纹相接。";
      if (raid) {
        b.last = "守印裂开一道口子。对岸也听见了。";
        return;
      }
      if (hall) {
        b.last = {
          voices: "纪闻霜把灯推到水面。“刚才开口的那两个，别让他们同船。”",
          bridge:
            "河上只剩一线灯光。纪闻霜捻住灯芯，一圈细鳞顺她指尖缠了上来。",
          balance:
            "秤梁一颤，异石落进掌心。阙行舟收回脚。“掂好了，重走顺星，轻走逆星。”",
          maze: "第十步落下，四宿沉进石盘。才踩过的归窍，还留着一道金边。",
          solitaire:
            "最后一子嵌进归窍，石盘从中裂开。阙行舟拔剑指向脚下。“退后！”",
        }[k as "voices" | "bridge" | "balance" | "maze" | "solitaire"];
        return;
      }
      if (isSkySite(k)) {
        if (k !== "hangingStone") {
          b.last = {
            starSea: "五星沉入海底。你按住最后一颗，水里却多出一只手。",
            skyWall: "三轮合拢，峰影从中分开。两边同时响起拔剑声。",
            thunderWell: "三瓶雷液一齐沸腾，井壁上现出一条焦黑的雷脊。",
            headwater: "三瓶齐鸣，一滴滚烫的水落进掌心。河上有人唤你。",
            lastStep: "晚钟落尽。门槛上多了一双青布鞋。",
          }[k];
          return;
        }
        p.mark("sky-" + k);
        delete v.trip;
        b.last = secretAt(k).discovery + (rubbed(s,k) ? " 四篆定界。苔篆可护定神珠，承住天门罡风。" : " 四篆定界。若器身经不住罡风，还可去双峰取界骨。") + uses[k];
      } else if (Object.hasOwn(old, k)) {
        p.mark("lesson-" + k);
        delete v.trip;
        b.last =
          old[k as Lesson].proved +
          "　" +
          uses[k as Lesson] +
          (k === "pear" && canGraft(s) ? " 旧枝已有新芽，可回园接枝。" : "");
      } else
        b.last +=
          k === "forgeEcho"
            ? "器中青雷将出，能不能留在器身上，还得接住它。"
            : k === "stranger"
              ? "石壁上映出半卷经文，另一只手已经捏住了纸角。"
              : ((
                  {
                    starRuins: "日月星辰各归其位，锁链一松，两面星盘同时下坠。",
                    undercurrent: "三道潮纹合成一线，石壁下现出一道潮口。",
                    palace:
                      "瓶底霜痕接成一页残卷。伸手去取时，冰下忽有针光一闪。",
                    inkstone: "四角丹火沉入砚底。墨池已干，须以器髓唤醒砚灵。",
                    shuttle: "山河二轮托住虚轮，断门开了一线。银梭还缺器髓。",
                  } as Partial<Record<PuzzleKey, string>>
                )[k] ?? "封印已解。");
    };
    const openSeal = () => {
      reveal();
      if (!raid) b.last += weaveResult(s, t.place);
    };
    if (d.review && !d.moves.length)
      add("reviewSeal", "复原上次试排", "保留上次得失，可逐手退回", () => {
        d.moves = d.review!.moves.slice();
        b.last = "指尖沿旧痕退回了落印前。灵石与耗去的年月没有回来。";
      });
    if (
      d.failures &&
      !risk &&
      !d.moves.length &&
      !hall &&
      !Object.hasOwn(old, k)
    ) {
      const price = upper ? 2 : 0,
        n = upper ? 0 : 2400;
      add(
        "forceSeal",
        "以阵石震裂封印",
        (upper ? "耗两上品" : "耗二十四中品") +
          "，伤一重 · 只破此印，不代为迎敌",
        () => {
          transfer(s, -n, -price);
          s.injury++;
          openSeal();
          b.cue = "vault-bronze";
          b.last = "灵石在掌中震碎，血沿着阵缝流了下去。" + b.last;
        },
        s.injury >= 3 ? "先养伤" : short(s, n, price),
        1,
      );
    }
    if (view.verdict !== undefined) {
      add(
        "verify",
        "落印验阵",
        retry,
        () => {
          if (risk) account(s).pledge = false;
          if (view.verdict) {
            d.review = { moves: d.moves };
            if (d.bloom) d.review.bloom = true;
            d.moves = [];
            d.failures++;
            if (risk) s.injury = Math.min(6, s.injury + 1);
            else if (!protectedSeal) transfer(s, -fee, upper ? -1 : 0);
            b.cue = "failure";
            b.last =
              view.verdict +
              (protectedSeal
                ? " 拓纹挡住反震，只耗一月。再试须另押。"
                : risk
                  ? " 分念震散，可收念养伤。"
                  : " 押石碎了，再推一次。");
            return;
          }
          openSeal();
        },
        risk || protectedSeal ? "" : need,
        1,
      );
    }
    if (d.moves.length)
      add("undo", "退一手", "不耗年月", () => {
        d.moves.pop();
      });
    const teacher = insight(s, seals[k]);
    if (!d.hint)
      add(
        "hint",
        teacher ? teacher + " · 照见阵理" : "入定参详",
        teacher ? "借灵光参详，不耗年月" : "只看一条思路",
        () => {
          d.hint = true;
          b.cue = "discern";
        },
        "",
        teacher ? 0 : 2,
      );
    if (alternative && view.verdict !== undefined) {
      add(
        "fund",
        familiar ? "循旧尺，以神念代押" : "以神念代押",
        "失手伤一重 · 不取灵石",
        () => {
          account(s).pledge = true;
          b.last = familiar
            ? "逆流托住指尖，阵眼随你脉搏一亮一灭。"
            : "你留下一缕神念，连上阵眼。";
        },
        s.injury >= 3 ? "先收念疗伤" : "",
        pledgeMonths,
      );
    }
  }
  add(
    "back",
    k === "forgeEcho" ? "收念熄火" : "暂且收念",
    k === "forgeEcho" ? "炉火熄灭，放弃炼纹" : "不换题，行程与已耗材料不返",
    () => {
      if (!raid) saveTrack(p);
      if (risk) account(s).pledge = false;
      if (raid) delete v.raid;
      if (k === "forgeEcho") p.mark("cooled");
      delete v.trip;
      b.last = "收念归窍。";
    },
  );
  return true;
}
