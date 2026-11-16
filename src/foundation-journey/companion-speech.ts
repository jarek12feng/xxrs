import { reunionCompanionPresent } from "./presence";
import type { State } from "../world";
import { awaitingFerryConversation } from "./heroine";

export function companionSpeech(s: State): string {
  const q = s.foundationJourney;
  if (awaitingFerryConversation(s)) return "你想从这座沉井里找到什么？";
  if (q.epilogue) return "人回来了就好。行囊先搁下，今夜不赶路。";
  if (q.whereabouts === "rescued")
    return "先歇一歇。等气息稳下来，我们再把后面的路说清楚。";
  if (reunionCompanionPresent(s)) return "回来了？坐下说。我带回几处新量的里程，也想听听你这一路。";
  if (q.reunion)
    return q.heroine.expedition
      ? "备用路标已核过。若遇险，我会照约留下记号，你也别冒进。"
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
    return "井里的法学会了，也得在路上试过才知深浅。你护好经脉，我再核一核落脚处。";
  return "路图还要再核一遍。你的打算，也说给我听听。";
}
