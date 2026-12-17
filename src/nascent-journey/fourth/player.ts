import type { State } from "../../world";
import { bond, stillHere, type FourthMove } from "./record";
import { broken } from "./consequence";

export function fourthReply(s: State, move: FourthMove) {
  const f = s.nascentJourney.fourth;
  const tie = f?.tie ?? bond(s);
  const su = tie !== "absent" && stillHere(s);
  switch (move) {
    case "openLetter":
      if (tie === "former")
        return "这么多年了，你还留着。你要是愿意念……我想听。";
      if (tie === "past") return "当年我走得匆忙。那封信上，你原想跟我说什么？";
      return "婉宁，让我听听吧。那夜你在台下等了多久，我到今天都没敢问。";
    case "signTogether":
      return s.secretPact.aggressor === "player"
        ? "贺崇，照玄府那回是我失信。这回我先签。先救人，真解咱们一同拓。"
        : "贺道友，谁离船近谁先救人。拿到真解，咱们一道拓给渡工。你看如何？";
    case "raceAlone":
      return "贺崇，把帖收起来吧。我想跟你痛痛快快争一回。";
    case "blessPair":
      return "这杯喜酒我欠了太久。祝二位长长久久。来，我先干了。";
    case "confideLove":
      return "婉宁，我以为再过几年就好了。可每回走到这个渡口，我还是会想你。";
    case "holdBoat":
      return !su
        ? "贺崇，你去取潮心！我先把船托起来！"
        : tie === "beloved"
          ? "婉宁，我在船底下托着呢！别急，先让孩子们坐稳！"
          : "苏道友，稳住舵！我来托住船底！";
    case "saveBoth":
      return "都坐稳了！我腾得出手，船和潮心都接得住！";
    case "takeHeart":
      return f?.invitation === "oath"
        ? "贺崇，我得拿到潮心。你去救他们！"
        : "贺崇，船就交给你了！我去追潮心！";
    case "startContest":
      return "贺崇，船靠稳了。来吧，让我再领教一回你的剑。";
    case "giveWay":
      return "贺道友，你先取吧。我收手了。";
    case "copyTogether":
      return "孩子们，把纸铺平。贺道友，劳你按住那头，咱们先给他们拓一份。";
    case "takeOriginal":
      return f?.invitation === "oath" && !broken(f)
        ? "贺崇，今日算我食言。我得带走原简，不能给你留拓本。"
        : "我带走原简。贺崇，你不必再等我了。";
    case "separate":
      return "不必替我拓了。贺道友，就此别过吧。";
  }
}
