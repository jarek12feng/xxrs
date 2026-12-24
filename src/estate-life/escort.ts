import type { EstateLife } from "./state";

export function firstEscortClue(life: EstateLife) {
  const w = life.work;
  if (life.completed.escort || w?.kind !== "escort") return;
  return [
    "岑霁点了点逆流。“一味药只认一处药庐。你照照这道印。”",
    "同一味药竟落了两处印。再照一层，看哪一枚被人抹过。",
    "河西那张签缺了半枚朱印。岑霁把它夹进账簿。“最后一道，得用河西的药气来合。”",
    "案上摊着两张收签。两半朱印拼在了一起。",
  ][w.progress];
}

export function firstEscortDelivery(batch: number, route: "ridge" | "canal") {
  if (batch === 1) return (route === "ridge" ? "真元透过纸背，" : "泉心浮起两重倒影，") +
    "一张收签落款河西，一张落款东市。两张签下的药气竟丝丝相扣。";
  if (batch === 2) return route === "ridge"
    ? "真火燎去障眼的墨迹，河西药庐的半枚朱印慢慢显了出来。"
    : "水脉尽头，一缕药气撞上截流符。符下压着河西药庐的半枚朱印。";
  return "你引药气穿过河西的禁制。掌柜追着那缕红光来到庄里。药童掏出半张旧签，朱印恰好合上。他扯住掌柜的衣袖。“河西也出过药钱。您再称一回。”";
}
