import type { State } from "../world";
import { former, type TieAction } from "./record";

export function tieReply(s: State, action: TieAction) {
  const loss = s.ties?.loss;
  switch (action) {
    case "wait":
      return "婉宁，我想和你结契。只是眼下还定不下归期。等我回来，咱们再挑个好日子，好么？";
    case "apart":
      return "我舍不得你。可我也知道，你还想去量海，我还想往山里走。咱们不结契了，往后还见面，好不好？";
    case "release":
      return "婉宁，对不住。我没法应你这一辈子。往后……别等我了。";
    case "sendMap":
      return "苏道友，原图还你。右下角有你亲笔落的款，别叫人裁去了。";
    case "sendBoat":
      return "苏道友，药装好了。我再借你一条船，岸上等着的人也能早些走。";
    case "challenge":
      return s.secretPact.aggressor === "player"
        ? "贺崇，当年我先动的手，我认。今日你把桩推过了界，也得当着两宗说清楚。"
        : "贺崇，你我都在这儿，何必叫旁人传话？请两宗执事过来，当面验桩吧。";
    case "defend":
      return "贺崇，收手！雷已经过界了，你再往前一步，我就要起阵了！";
    case "mercy":
      return "我这就撤了阳符。贺崇，下台去吧，别叫她再等了。";
    case "betray":
      return "贺崇，交了印就想走？你我之间的账还没算完。";
    case "deliver":
      return loss?.cause === "betray"
        ? "苏道友，贺崇交了印，我还是引了雷。他死在我手里。"
        : former(s)
          ? "婉宁……贺崇没能下台。我把他的腰牌带回来了。"
          : "苏道友，贺崇没能活着下台。这是他的腰牌。";
    case "record":
      return "请你亲自过目吧。从落印到最后一道雷，时辰都记在上头。";
    case "testify":
      return "阮芷当时也在台上。你若愿意见她，我去请她来。";
    case "escort":
      return "药箱给我吧。我只送到船上，放下就走。";
    case "returnSeal":
      return "我把印还给你。往后若要我到堂上作证，叫人传话便是。";
  }
}
