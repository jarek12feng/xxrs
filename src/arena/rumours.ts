import { flagStep } from "./escort-flag";
import { withinPeerYears } from "./peer-dates";
import type { State } from "../world";

// Capture the result at delivery. Looking back at an old rumour must never
// reveal a later bout, even after all three opponents have left the board.
export function ringsideRumour(s: State) {
  if (!withinPeerYears(s)) {
    const last = ["巩砚", "裴逐风", "邱星罗"][s.social.arena.wins - 1];
    return {
      title: s.social.arena.wins === 3 ? "试剑石前，新添魁首" : "旧榜又添一笔",
      body: `「看清了么？${s.name}破了${last}那道留影。」「石上留的旧招，还真有人接得住！」`,
    };
  }
  const step = flagStep(s);
  if (s.social.arena.wins === 1) {
    if (step === "brace") return {
      title: "头旗换了手",
      body: `「${s.name}领了头车。巩砚呢？」「绕去车尾了。刚才还在跟裴逐风比画，看谁能把他的脚逼出车辙。」`,
    };
    if (step === "wheel") return {
      title: "辙旁那半步",
      body: `「巩砚扛旗回来，头一个赢他的就是${s.name}。裴逐风把台上的脚印描了下来，正拿剑量那半步呢。」`,
    };
    return { title: "巩砚脚边的两道线", body: `「${s.name}走了，巩砚还蹲在台上。方才画的那两道线，他又往里挪了一寸。」` };
  }
  if (s.social.arena.wins === 2) return {
    title: "裴逐风又上了台",
    body: `「裴逐风才输给${s.name}，又拉着巩砚练上了。邱教习撒了把石粉，叫他俩低头瞧。」「瞧什么？」「两道影子，怎么只留下一行脚印？」`,
  };
  return {
    title: "新魁首的名字",
    body: `「邱教习亲手把${s.name}写在榜首了。」「巩砚在底下喊，来年还比不比？」「问谁？」「裴逐风应得最快，那两人已经往台上去了。」`,
  };
}
