import { reunionCompanionPresent } from "./presence";
import type { State } from "../world";
import { ferryCompanionPresent, ferryPurposeReplies } from "./heroine";

export function companionSpeech(s: State): string {
  const q = s.foundationJourney;
  if (ferryCompanionPresent(s)) return q.heroine.purpose === "none"
    ? "水底还有一级。你若下去，我给你看绳。井里有什么值得你走这一趟？"
    : ferryPurposeReplies[q.heroine.purpose];
  if (q.epilogue) return "人回来了就好。行囊先搁下，今夜不赶路。";
  if (q.whereabouts === "rescued")
    return "先歇一歇。等气息稳下来，我们再把后面的路说清楚。";
  if (reunionCompanionPresent(s)) return "回来了？坐下说。我带回几处新量的里程，也想听听你这一路。";
  if (q.reunion)
    return q.heroine.expedition
      ? "那套路标，我已认熟了。若遇险，我会照约留下记号，你也别冒进。"
      : q.cultivation >= 400
        ? "出关了？闻岑约我再探古道，我正理行装。过来认认这套路标，往后接应时用得上。"
        : "你走的那段路如何？我的旧图有几处量错了，正好摊开比一比。";
  if (q.heroine.map !== "none")
    return q.contact === "none"
      ? "图已交妥。这回各自出门，留封信在何处才不至错过？"
      : q.contact === "letters"
        ? "就托药队递信。路上若有耽搁，留几句话便好，不必赶着回来。"
        : "就把信留在旅亭。谁先到，谁替另一人压好信角。";
  if (q.growth.refined)
    return "井口与果树一画上去，便能寻到人家。先问过他们，再落这一笔。";
  if (q.inheritance !== "none")
    return "井里的法，你已学到了。别急着逞强，先护好经脉；我去看看回程的落脚处。";
  return "这张旧图有几处对不上，我还得看看。你呢，接下来想往哪里走？";
}
