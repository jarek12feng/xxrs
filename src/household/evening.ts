import type { State } from "../world";
import { short, transfer } from "../economy/holdings";
import type { Page } from "../high-realms/page";
import { active } from "../economy/peers/house";
import { book } from "../economy/market";
import { done, hasAct, homestead } from "./record";

export function atTable(s: State) {
  const c = s.high?.lives?.student;
  return (
    !!c &&
    !c.passed &&
    c.stage !== "retreat" &&
    c.mission !== "away" &&
    c.mission !== "refused" &&
    !s.high!.marks.includes("scar")
  );
}
export function evening(p: Page) {
  const { s, v, b } = p,
    a = s.abode,
    c = v.lives?.student;
  if (!a?.built.length) return;
  const add = book(p, "洞府");
  const pupil = atTable(s);
  const partner =
    v.bond !== "none" && active(s, v.bond) && (v.bond === "su" ? p.su : p.qin);
  if ((pupil || partner) && !hasAct(s, "family") && !hasAct(s, "lore")) {
    const su = v.bond === "su",
      voice = partner
        ? su
          ? "婉宁把手里的量脉尺搁到窗下。“夫君，今夜不看潮了。”"
          : "照晚一指弹开炉盖。“小声些，听雪刚睡。”"
        : "";
    const guest = partner
      ? (su ? "婉宁" : "照晚") + (pupil ? "、砚舟" : "")
      : "砚舟";
    add(
      "house-tea",
      "与" + guest + "煮一壶药茶",
      "园药一株 · 伤势尽消，得四草 · 今夜择一",
      () => {
        a.fruit--;
        s.injury = 0;
        s.herbs += 4;
        done(s, "family");
        b.cue = "reunion";
        b.last =
          voice +
          (pupil
            ? "砚舟把最苦的那盏挪到自己跟前。“师父，您别瞧我。苦的我也喝得下。”"
            : "你把药叶捞出来。茶已经凉了，谁也没去添火。");
      },
      !a.fruit ? "先引泉收一株园药" : "",
    );
    add(
      "house-chart",
      "与" + guest + "合画护府阵",
      "留阵图，推演加一 · 今夜择一",
      () => {
        done(s, "lore");
        v.focus++;
        b.cue = "discern";
        b.last =
          (partner
            ? su
              ? "婉宁用茶水沿着阵线画了条暗河。“这里得让水过去。”"
              : "照晚拿炉钥把阵眼挪开一寸。“这一角，留给听雪。”"
            : "") +
          (pupil
            ? "砚舟把最后一面阵旗插进月影。“师父，落款能不能也写上我？”你把笔递给他。"
            : "你添上最后一笔。她握住笔杆，和你一同落了款。");
      },
      v.focus >= 4 ? "推演已足" : "",
    );
  }
  if (
    pupil &&
    partner &&
    c &&
    !hasAct(s, "trio") &&
    (hasAct(s, "family") || hasAct(s, "lore"))
  ) {
    add(
      "house-copy",
      "三人同席，给砚舟一份拓本",
      "六中品交给砚舟置办阵材 · 留下三人合署的图",
      () => {
        transfer(s, -600);
        c.cash += 600;
        done(s, "trio");
        b.cue = "reunion";
        b.last =
          (v.bond === "su"
            ? "婉宁压住纸角。“砚舟，这道弯，你比师父看得准。”"
            : "照晚把炉钥搁在纸上。“砚舟，敢不敢把你师父这笔改了？”") +
          "砚舟抬眼看你。你蘸了墨，把笔倒过来，笔杆朝他。";
      },
      short(s, 600, 0),
    );
  }
  if (
    a.entrusted === "none" ||
    hasAct(s, "lampGift") ||
    hasAct(s, "craftGift") ||
    hasAct(s, "dewGift")
  )
    return;
  add(
    "house-lamp",
    "府印留嘱 · 为求道者点灯",
    "择一传下 · 开山门迎新弟子",
    () => {
      done(s, "lampGift");
      b.last = "你把灯芯挑亮。“当年我上山时，天也这么黑。”";
    },
  );
  if (a.built.includes("forge"))
    add("house-craft", "府印留嘱 · 开炉授艺", "择一传下 · 留下炉谱", () => {
      done(s, "craftGift");
      b.last = "你在炉谱首页画了个歪斜的火纹。那是你头一次失手的地方。";
    });
  if (a.built.includes("garden"))
    add("house-dew", "府印留嘱 · 药园留根", "择一传下 · 取药留种", () => {
      done(s, "dewGift");
      b.last = homestead(s)?.picked.length
        ? "你把采过的珍药一一绘在木牌背面，正面只写了四个字。“取药留根。”"
        : "你在空畦前钉下一块木牌。“取药留根。”";
    });
}
