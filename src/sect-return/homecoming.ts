import { homeYears } from "../proof-chronicle/home-years";
import { jiTitle } from "../recognition/mentors";
import { lifeAt, lives, luLife } from "../timeline/cultivators";
import type { State } from "../world";

export function mountainLetters(s: State) {
  const ji = lifeAt(lives.ji, s.month);
  const lu = lifeAt(luLife(s), s.month);
  const home = homeYears(s);
  return {
    shop:
      home.stage === "ferry" || home.stage === "family"
        ? "药铺檐下，几根新竹竿压着旧幌子。"
        : "药铺换了掌柜。小伙计掀开旧匾，背后还贴着一张褪色的船票。",
    home: home.now,
    ji: ji.gone
      ? "季衡（" +
        jiTitle(s) +
        "） · " +
        ji.label +
        "。雪峰送下一幅拓片。那行回身的脚印，走到半途忽然浅了。"
      : "季衡 · " + ji.label + "。" + ji.record,
    lu:
      s.story.luchi === "distant"
        ? "你翻过渡口寄来的信。没有陆迟的落款。"
        : "陆迟 · " +
          lu.label +
          "。" +
          (lu.gone
            ? s.story.luchi === "foundation"
              ? "故人留下的裁信刀钝了，刀鞘里还夹着半张茶单。"
              : "渡口捎来一张旧拓，石墩上的剑痕密得数不清。"
            : lu.record),
  };
}
