import type { State } from "../../world";
import { prior } from "./record";

// Later generations inherit a lesson, not its teacher's lifespan.
export function oldPractice(s: State) {
  const step = prior(s, "margin");
  const book = prior(s, "test");
  if (!step && !book) return;
  const form =
    step?.pick === 1
      ? "小弟子忽地扑倒，掌心撑地，木剑从袖底倒挑上来。"
      : step
        ? "小弟子只走三步，短木剑恰好拦在师弟身前。"
        : "小弟子把七张废谱拼成一张，照着最短的半步出剑。";
  const note = !book
    ? "木剑上还刻着拓谱弟子的名字。"
    : book.pick
      ? "旁人摔了一跤，教习笑着把废稿翻到下一页。"
      : "练剑前，人人先朝卷首的「邵平」二字一揖。";
  return {
    rehearsal:
      step?.pick === 1
        ? "柱脚一排浅浅的掌印。剑院那招倒挑，竟有人拿来卸雷。"
        : step
          ? "引雷柱外多了三道短剑刻痕。最短的一道，正好走完邵平的第三步。"
          : "柱下摊着邵平的废稿。旧剑痕旁，用朱笔添了半步。",
    scene: form + note,
    label: step?.pick === 1 ? "接住那一剑倒挑" : "请他用木剑拦你一回",
    result:
      step?.pick === 1
        ? "你照旧去托他的手。他却翻腕点上你的袖口。“祖师的谱到这儿就完了。后半招是我添的！”"
        : "木剑停在袖边。你退了半步，身后的孩子也跟着退了半步。“前辈，您会头一式，怎么忘了这一式？”",
  };
}

export function saltField(s: State) {
  const seed = prior(s, "seed");
  const field = prior(s, "return");
  if (!seed && !field) return "";
  const root =
    seed?.pick === 0
      ? "盐壳下，一根白须牵出了满坡的花。"
      : seed
        ? "两笔聚露阵一直画到山脚，夜露顺阵流入盐地。"
        : "盐地上的花开到山门前。";
  return (
    root +
    (field?.pick === 0
      ? "药篓上都烙着一个「穗」字。"
      : field
        ? "第一畦歪歪斜斜，界碑背面又添了一排新手的名字。"
        : "田埂上钉着林穗的旧药签。")
  );
}

export function gateLesson(s: State) {
  const hand = prior(s, "pass");
  if (!hand) return "";
  if (hand.pick === 1)
    return "山门大阵亮了。最细的一脉先接上山泉。" + saltField(s);
  const step = prior(s, "margin");
  return (
    "护山阵从剑院起势。" +
    (step?.pick === 1
      ? "领阵的孩子一跤摔下石阶，倒挑的木剑恰好把阵光送上了云头。"
      : step
        ? "最矮的弟子连踏三步，阵光绕过后排孩子的肩头。"
        : "弟子收剑时，身后恰好空出一条让人过山的路。")
  );
}
