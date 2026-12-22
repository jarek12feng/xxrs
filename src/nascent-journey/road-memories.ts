import { lastAnswer } from "../qi-journey/first-answer";
import type { State } from "../world";
import type { RealmEffect } from "../presentation/realm-effects";
import { shrineBed } from "../world-revisits/seasons";

interface Memory { reply?:string; title: string; text: string; image: string; sound: RealmEffect }

// Fragments are independent. A migrated save may only know the later chapters.
export function roadMemories(s: State) {
  const pages: Memory[] = [];
  const j = s.nascentJourney;
  if (j.ending.outcome === "none") return pages;
  const answer = s.social.gender === "male" && lastAnswer(s.qiJourney.narrative.motive, j.ending.outcome);
  if (answer) pages.push({
    title:"临上船那句话", text:answer.memory, reply:answer.now,
    image:"/art/initiation/herb-ferry-arrival.webp", sound:"ferry-reprise",
  });
  const bed = shrineBed(s);
  if (bed) pages.push({
    title: bed.choice === "roots" ? "山祠的护根结" : "下山的四株药",
    text: bed.text, image: "/scenes/shrine-relit.jpg", sound: "linen-knot",
  });
  const o = s.outerSea;
  if (o.cleared === 2 && o.pact !== "none") pages.push({
    title: o.pact === "share" ? "两宗的潮图" : "独留的支路图",
    text: o.pact === "share"
      ? "当年取回的观潮记录上，顾沧遥用朱笔圈过一段旧堤。水退下去，堤上补过的石头露了出来。"
      : "叶问苓收走了内府原卷。你把图翻到背面，沿着那条没交出去的支路，指尖一直划到了水边。",
    image: "/art/outer-sea/ruins.webp", sound: "tide-still",
  });
  const gate = (title:string, text:string, sound:RealmEffect) =>
    pages.push({ title, text, sound, image:"/art/nascent-journey/half-gate.webp" });
  switch (j.gate.witness) {
    case "shearCog": gate("半枚铜齿","旧档最后一行，连墨点都在。剑锋斩下的半枚铜齿卡住了门轴，那一日，探舟搁在了浅滩。","bronze-crack"); break;
    case "rootCradle": gate("抽芽的担架","远岸浮标没入水下。石阶的灯火里，担架上钻出两片嫩叶，药师把一粒青种按进你掌心。","vein-flow"); break;
    case "twinSounding": gate("船帮上两声回响","你把一息落在测针上，一息绕过船篷。舟离涡眼，针还完好。掌篙人隔着一江水，敲了两下船帮。","bamboo-answer"); break;
    default:
      if (j.oldSites?.bank === "both" && j.oldSites.ward) gate("灯下的副索","一声「低半掌」，绳索绷直，灯钩从担架上头掠过。舟工借着光把人抬上船。","boat-home");
      else if (j.oldSites?.bank === "dark") gate("滩上的断灯","你抢到担架时，水扭断了灯架。黑暗里，舟工隔着急流互报篙声。","lamp-snap");
  }
  return pages;
}
