import { aidPuzzle, insight } from "../puzzles/intervention";
import { account, transfer, short } from "../economy/holdings";
import type { Front } from "../nascent-journey/war/record";
import { halls, isHall } from "./lineage";
import { board, deal, seals, allKeys, type PuzzleKey } from "./puzzles";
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
        ? "sunken-palace"
        : "star-steles"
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
  const retry = risk
    ? "押神念 · 失手伤一重"
    : "押" + (upper ? "一枚上品" : "十二中品") + " · 解对退还";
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
    add("study", "静观阵纹", retry, () => {
      (v.drafts ??= []).push({
        key: k,
        seed: deal(k, (v.puzzleOffset ??= p.roll())),
        moves: [],
        hint: false,
        failures: 0,
      });
      b.last = "可反复试排，落印后才见分晓。";
    });
  } else {
    const view = board(d);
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
    aidPuzzle(s,seals[k],d,add);
    if (view.verdict !== undefined) {
      add(
        "verify",
        "落印验阵",
        retry,
        () => {
          if (risk) account(s).pledge = false;
          if (view.verdict) {
            d.moves = [];
            d.failures++;
            if (risk) s.injury = Math.min(6, s.injury + 1);
            else transfer(s, -fee, upper ? -1 : 0);
            b.cue = "failure";
            b.last =
              view.verdict +
              (risk ? " 分念震散，可收念养伤。" : " 押石碎了，再推一次。");
            return;
          }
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
            b.last = "阵纹相接，身后的石壁记下了这一重。";
            return;
          }
          if (isSkySite(k)) {
            if (k !== "hangingStone") {
              b.last = "封印打开。风从界外涌了进来。";
              return;
            }
            p.mark("sky-" + k);
            delete v.trip;
            b.last = secretAt(k).discovery + "　" + uses[k];
          } else if (Object.hasOwn(old, k)) {
            p.mark("lesson-" + k);
            delete v.trip;
            b.last = old[k as Lesson].proved + "　" + uses[k as Lesson];
          } else
            b.last +=
              k === "forgeEcho"
                ? "器中青雷将出，能不能留在器身上，还得接住它。"
                : k === "stranger"
                  ? "影子退了半步。门后，另有一缕神念跟了过来。"
                  : "封印已解，深处还有动静。";
        },
        risk ? "" : need,
        1,
      );
    }
    if (d.moves.length)
      add("undo", "退一手", "不耗年月", () => {
        d.moves.pop();
      });
    const teacher = insight(s,seals[k]);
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
    if (!risk && (need || upper) && view.verdict !== undefined) {
      const familiar =
        k === "trialBank" && (p.has("fordRule") || p.has("lesson-ruler"));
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
        familiar ? 3 : 6,
      );
    }
  }
  add(
    "back",
    k === "forgeEcho" ? "收念熄火" : "暂且收念",
    k === "forgeEcho" ? "炉火熄灭，放弃炼纹" : "不换题，行程与已耗材料不返",
    () => {
      if (risk) account(s).pledge = false;
      if (raid) delete v.raid;
      if (k === "forgeEcho") p.mark("cooled");
      delete v.trip;
      b.last = "收念归窍。";
    },
  );
  return true;
}
