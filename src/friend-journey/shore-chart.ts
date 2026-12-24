import type { FriendJourney } from "./index";
import { shoreWork } from "./agenda-calendar";
import { suAgendaShoreText, type SuAgenda } from "./agenda";

function oldSurvey(j: FriendJourney) {
  if (j.carried === "lamp") return "「上回照虚灯下拓全的莲纹，我也带来了。这两瓣刚好压在近壁上。」";
  if (j.carried === "seal") return "「上回镇渊印下那道暗槽，还记得么？最深处就在这儿。」";
  if (j.visitedAt !== null)
    return j.suppliedAt !== null
      ? "「还记得侧堤上我指给你看的窄口么？这回我把它单画了一张，船上再颠也看得清。」"
      : "「那回在侧堤，你见过我那两页湿纸。这次我拿桐油布裹了两层，里头那页还是干的。」";
  if (j.suppliedAt !== null)
    return "「上回你捎来的两株灵草，我在船上就用完了。这回临出门，我往袖里也藏了两株。」";
  return "「上回我从石桩后头折返，胳膊擦破了。这回学乖了，先把袖口扎紧。」";
}

const landing = {
  alone: {
    mark: "近壁三记 · 深槽留白", action: "替她压好湿页",
    caption: "她用尺背压平纸边。三笔墨线止在近壁，深槽那头一字未添。",
  },
  careful: {
    mark: "近壁水线 · 循绳回身", action: "接过蚌壳，按住纸角",
    caption: "两片蚌壳隔着纸边对在一起，正夹住那一道回身的水线。",
  },
  retreated: {
    mark: "回水及阶 · 止步处", action: "指给她看收脚的石阶",
    caption: "她在石阶边添了一圈朱砂。上一道水痕，恰好压在圈外。",
  },
  deep: {
    mark: "进退水线 · 深图另收", action: "接过留给船工的副图",
    caption: "她抽出给船家的那张。水线还在，记着玄铁落点的那张已折进图夹。",
  },
};

const shoreDays = {
  copy: {
    scene: "苏婉宁把船工誊好的水线与底图叠在一处，迎光举起来。「这里再让半步，背着药筐也好转身。」",
    action: "帮她对一对两张图",
    caption: "你把两页对齐。她的笔尖顺着近壁描过，停在退路上。",
    reply: "「我空着手走，抬脚就过去了。得借个筐来试试。」",
  },
  basket: {
    scene: "苏婉宁向船家借了个旧药筐，背着它在堤上走了一趟。「瞧，转身时筐沿要扫出去这么远。」",
    action: "扶住药筐，比一比宽窄",
    caption: "筐沿擦着你的袖口过去。她解下腰绳，照着筐身打了个结。",
    reply: "「背筐的先过，空手的等一等。这句话我得添在图边上。」",
  },
  pack: {
    scene: "苏婉宁把潮尺捆回图夹，朝栈桥那边抬了抬下巴。「抄本留给船家了。等这条船缆解开，我也走了。」",
    action: "临行前，再看一眼底图",
    caption: "你替她卷起底图，她把另一头的结打紧。",
    reply: "「你也别在风口站着了。到了歇脚的地方，捎句话给我。」",
  },
};

/** Reading a shore copy never advances the independent survey or certifies a deep passage. */
export function shoreChart(agenda: SuAgenda, journey: FriendJourney, month: number) {
  const r = agenda.result;
  if (!r) return;
  const phase = shoreWork(r.occurredAt, month);
  if (!phase) return;
  const survey = r.outcome === "alone" ? "alone" : r.survey;
  if (phase === "landing")
    return { ...landing[survey], survey, fresh: true, scene: suAgendaShoreText(agenda), reply: oldSurvey(journey) };
  return { ...shoreDays[phase], survey, fresh: false, mark: landing[survey].mark };
}
