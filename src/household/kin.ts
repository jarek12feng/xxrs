import { book } from "../economy/market";
import type { Page } from "../high-realms/page";
import { active } from "../economy/peers/house";
import { built } from "../abode/state";
import { hasSeed, done, hasAct } from "./record";
import { wenEnd } from "./lifetime";
import type { State } from "../world";
export function requests(p: Page) {
  const { s, v, b } = p,
    a = s.abode,
    j = s.journey,
    c = v.lives?.student;
  const linked = j.branch !== "none",
    sword = j.branch === "jian",
    add = book(p, "洞府");
  if (!a?.built.length) return;
  const sealed = linked && p.has("masterSeal");
  if (linked && !hasAct(s, "clan")) {
    const able = a.fruit || a.charge;
    const need = a.fruit
      ? "一株园药"
      : a.charge
        ? a.mode === "star"
          ? "一道星位"
          : "一道剑意"
        : "一株园药或一道已蓄的星位、剑意";
    const give = (dispatch = false) => {
      if (a.fruit && !dispatch) a.fruit--;
      else a.charge = 0;
      done(s, "clan");
    };
    const aid = (dispatch = false) => {
      const medicine = a.fruit && !dispatch;
      give(dispatch);
      j.contribution += 4;
      j.duties++;
      b.last =
        (sealed ? "长老印一落，三峰各起一道剑光。" : "山门捎来一封回信。") +
        "“" +
        (s.realm === 3 ? "老祖" : "真人") +
        (medicine
          ? "，服下园药，师兄又能御剑了。这最后一处阵眼，我同他守！”"
          : a.mode === "star"
            ? "，照您给的星位移了阵旗，山雾里也看得见归路了！”"
            : "，剑意一到，缺的那道剑光就接上了。您看，三峰连成了一线！”");
    };
    add(
      "house-merit",
      a.fruit
        ? "送药给守阵的伤员"
        : sealed
          ? "持印调度三峰守阵"
          : "应山门之请，补全护阵",
      need + " · 记功四点，不换种苗",
      () => aid(),
      able ? "" : "尚缺可交付的收成",
    );
    if (sealed && a.fruit && a.charge)
      add(
        "house-command",
        a.mode === "star" ? "持印调阵，指点星位" : "持印调阵，分剑镇峰",
        (a.mode === "star" ? "一道星位" : "一道剑意") +
          " · 留药，记功四点，不换种苗",
        () => aid(true),
      );
    add(
      "house-swap",
      "与师门交换" + (sword ? "剑心草" : "紫纹灵参") + "种苗",
      need + " · 放弃此番功劳",
      () => {
        give();
        done(s, "schoolSeed");
        b.last = sword
          ? "纸包上沾着一粒未化的雪。剑院托你把这脉草留在山外。"
          : "红绳套着一截参须。药童学着旧方上的字，写下一个“活”。";
      },
      !able
        ? "尚缺可交付的收成"
        : hasSeed(s, sword ? "sedge" : "root")
          ? "此种已经在手"
          : "",
    );
  }
  if (
    linked &&
    built(s, "forge") &&
    !hasAct(s, "borrow") &&
    !(s.estate?.history?.furnace! > s.month)
  ) {
    add(
      "house-forge",
      "开地火炉给同门试器",
      "共炼六月 · 贡献二，耗灵草二",
      () => {
        done(s, "borrow");
        j.duties++;
        j.contribution += 2;
        s.herbs -= 2;
        b.last = "炉灰落尽，弟子手里的第一柄飞剑离地三寸，晃晃悠悠向你一揖。";
      },
      s.herbs < 2 ? "还差炉草" : "",
      6,
    );
  }
  if (linked && j.contribution >= 4 && !hasAct(s, "warded") && v.focus < 4) {
    add(
      "house-shield",
      sealed ? "传印召门人合演阵势" : "请同门补一处阵脚",
      "四贡献 · 下场斗法多一重推演",
      () => {
        done(s, "warded");
        j.contribution -= 4;
        v.focus++;
        b.last = sealed
          ? "印上浮出三面小旗。你移开一面，三峰门人随即变阵。敌手能钻的空隙只剩一处。"
          : hasAct(s, "clan")
            ? "一面熟悉的阵旗落到府门前。“上回您帮我们守山，这回轮到我们了。”"
            : "你将旧旗插回原处。山门那头，一缕剑光应声照了过来。";
      },
    );
  }
  if (
    c &&
    !c.passed &&
    c.stage === "seeking" &&
    c.mission !== "away" &&
    c.mission !== "refused" &&
    !p.has("scar") &&
    c.due + 6 < c.end &&
    !hasAct(s, "trust") &&
    built(s, "ward") &&
    v.focus < 4
  ) {
    add(
      "house-watch",
      "把外阵交给砚舟",
      "他推迟半年修行 · 下场斗法推演加一",
      () => {
        done(s, "trust");
        c.due += 6;
        v.focus++;
        b.last =
          "“师父，这回换我替您守着身后。”沈砚舟把两面阵旗对调，风声立刻小了。";
      },
    );
  }
  if (
    !hasAct(s, "care") &&
    p.has("wen") &&
    active(s, "wen") &&
    a.fruit &&
    s.month + 1 < wenEnd(s)
  ) {
    add(
      "house-herbs",
      "请温蘅辨一株园药",
      "耗一株园药 · 得六草，伤势尽消",
      () => {
        a.fruit--;
        done(s, "care");
        s.herbs += 6;
        s.injury = 0;
        b.last =
          (j.branch === "dan"
            ? "“师父，手别抖。”温蘅一挑眉。“我说过的话，如今倒用在我身上了？”"
            : "温蘅把药叶的背面翻给你看。“这道纹路，最容易认错。”") +
          "六小包灵草落入掌心。";
      },
      "",
      1,
    );
  }
  if (
    p.has("wen") &&
    hasAct(s, "wenRoot") &&
    !active(s, "wen") &&
    !hasAct(s, "offering")
  )
    add("house-incense", "把旧参匣送回药庐", "看她最后一班弟子留下的字", () => {
      done(s, "offering");
      b.last =
        "八年里添了七个名字。最末的孩子递来一袋种子。“先生说，您认得这个。”";
      s.herbs += 2;
    });
}
export function inheritanceEcho(s: State) {
  const c = s.high?.lives?.student;
  if (hasAct(s, "legacy"))
    return c?.legacy
      ? "第三代弟子捧来你的手卷。末页的墨还没干，旁边添了两行新解。"
      : "新弟子在传功阁外试起手卷里的第一式。";
  if (hasAct(s, "wenRoot")) return "药庐的名册多写了八年。";
  if (hasAct(s, "clan")) return "护阵里亮着你从洞府送回的那一道光。";
  return "";
}
