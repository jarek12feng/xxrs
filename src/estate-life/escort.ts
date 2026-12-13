import type { EstateLife } from "./state";

export function firstEscortClue(life: EstateLife) {
  const w = life.work;
  if (life.completed.escort || w?.kind !== "escort") return;
  return [
    "药工递来三张空签。岑霁按住你的笔。“里头的药点清了，再写名字。”",
    "头一篓竟有两张收签。短坡上有记账的脚夫，沿渠可问摆渡人。",
    "河西那张签缺了半枚朱印。岑霁把它夹进账簿。“去请河西领药的人来，咱们当面合印。”",
    "案上摊着两张收签。两半朱印拼在了一起。",
  ][w.progress];
}

export function firstEscortDelivery(batch: number, route: "ridge" | "canal") {
  if (batch === 1) return (route === "ridge" ? "坡顶歇脚时，" : "渡口换船时，") +
    "你从篓底抽出一张早已按过指印的收签。药铺掌柜又签了一张。两张都是头一篓。";
  if (batch === 2) return route === "ridge"
    ? "脚夫翻开账簿，河西药庐那一行被墨抹了。掌柜伸手来夺，你先拓下了纸背的字。"
    : "船家指着河西的破栈桥。“那边药庐的孩子，月月来接药。掌柜却叫我往后别靠岸。”";
  return "你把掌柜和药童一同请回庄里。药童掏出半张旧签，朱印恰好合上。他扯住掌柜的衣袖。“河西也出过药钱。您再称一回。”";
}
