import type { State } from "../world";
/** Show the current obstacle, not every later step or the combat answer. */
export function resourceRouteGoal(s: State): string {
  const q = s.foundationJourney;
  if (
    q.cultivation < 200 ||
    q.ferry < 4 ||
    q.growth.refined
  )
    return "";
  if (q.location === "estate" && q.won.includes("salamander"))
    return "养元药心已入手。找岑霁，在药庄调匀药性，凝练灵元。";
  if (q.location !== "snow") return "";
  const snow = q.growth.routes.snow;
  if (q.won.includes("deer"))
    return "寒髓晶已到手，但寒性仍与经脉相冲。化去寒性，这份主材就能用来凝练灵元。";
  if (!snow.prepared)
    return "雪线寒流能淬炼中期灵元，采髓点却被鹿群守住。先衡量自己的护寒手段，再决定是否进山。";
  if (!snow.choice)
    return "护寒已备妥。缓坡稳，风口快；这次选的落脚处，会影响你与霜角鹿的交锋。";
  return "争取采髓点。鹿群随你的行动变势，留意霜角与蹄印，试着把沉井所学用在眼前的风雪里。";
}
