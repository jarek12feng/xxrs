import type { State } from "../world";
import { authority } from "../sect-return/records";
import { identity, officeName } from "./rules";

// Seniority among younger disciples is distinct from the offices one accepts.
export function standing(s: State) {
  const sect = s.journey.branch !== "none";
  const school = s.journey.branch === "dan" ? "丹堂" : "剑院";
  const side = s.nascentJourney.war?.side;
  const service = authority(s);
  const elder = side === "house";
  const title =
    s.realm === 3 ? "元婴真君" : s.realm === 2 ? "金丹真人" : identity(s);
  const address =
    service.head && s.realm === 2
      ? service.title.slice(2)
      : service.seat && s.realm === 2
        ? sect
          ? "长老"
          : "客卿"
        : elder
          ? "师祖"
          : !sect
            ? s.realm === 3
              ? "真君"
              : s.realm === 2
                ? "真人"
                : "道友"
            : s.realm === 3
              ? "老祖"
              : s.realm === 2
                ? "师祖"
                : s.realm === 1
                  ? "师叔"
                  : s.journey.rank
                    ? "师兄"
                    : "师弟";
  const office = elder
    ? "青岳宗太上长老"
    : side === "league"
      ? "七宗盟约"
      : side === "wander"
        ? "客卿"
        : side === "force"
          ? "独行"
          : s.realm < 2
            ? officeName(s)
            : service.seat
              ? service.title
              : sect ? "未领山门职事" : "";
  const status = [
    sect ? "青岳宗" + school : s.realm >= 2 ? "散修" : "",
    title,
    office,
    side && service.seat && !elder ? service.title : "",
    s.nascentSoul.office === "accepted" ? "古渡镇界使" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  return { address, office, title, status };
}
