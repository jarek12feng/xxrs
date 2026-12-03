import { dialogueLead, readingLead } from "../reading";
import {
  adventureOptions,
  adventureScenes,
  type Adventure,
  type AdventureAction,
} from "../adventure";
export interface SceneObject {
  id: string;
  name: string;
  x: number;
  y: number;
  detail: string;
  speech?: string;
  actions: AdventureAction[];
  art?: string;
  foot?: {x:number;y:number};
  kind: "person" | "object" | "exit";
  speaker?: string;
  portrait?: string;
}
// A read-only stage projection. Coordinates and observations never enter saves.
export function openingScene(a: Adventure) {
  const object = (
    id: string,
    name: string,
    x: number,
    y: number,
    detail: string,
    actions: AdventureAction[],
    art?: string,
  ): SceneObject => ({
    id,
    name,
    x: id === "medicine" ? 22 : x,
    y: id === "luchi" ? 55 : y,
    detail: id === "luchi" || id === "medicine" ? "" : detail,
    ...(id === "luchi" || id === "medicine" ? {speech:detail} : {}),
    actions,
    art,
    ...(id === "medicine" ? {foot:{x:22,y:72}} : id === "luchi" ? {foot:{x,y:72}} : {}),
    kind:
      id === "luchi" || id === "medicine"
        ? "person"
        : id === "exit"
          ? "exit"
          : "object",
    ...(id === "luchi"
      ? { speaker: "陆迟", portrait: "/art/characters/luchi.webp" }
      : {}),
    ...(id === "medicine"
      ? { speaker: "温蘅", portrait: "/art/characters/wenheng.webp" }
      : {}),
  });
  const objects: SceneObject[] = [];
  let image: string = adventureScenes[a.step].image;
  let lead: string = adventureScenes[a.step].goal;
  switch (a.step) {
    case "invitation":
    case "ferry":
      image = "/art/initiation/herb-ferry-arrival.webp";
      objects.push(
        object("origin", "家中药囊", 43, 78, "", []),
        object(
          "basket",
          a.clue ? "药篓 · 已查明" : "漂回的药篓",
          25,
          67,
          a.clue
            ? "红绳还压在篓底。篓口那个结的绳尾，从外头看不见。"
            : "湿布贴在篓口，水正从竹篾缝里淌下来。",
          ["inspect"],
        ),
        object(
          "luchi",
          "陆迟",
          60,
          57,
          "这铃……我父亲失踪前，也提过。",
          ["ask"],
          "/art/characters/luchi.webp",
        ),
        object(
          "exit",
          "上山石阶",
          85,
          38,
          a.clue
            ? "带着青瘴粉，去药庐问温蘅。"
            : "石阶没入雾里。渡边那只药篓还在滴水。",
          a.step === "invitation" ? ["enter"] : ["depart"],
        ),
      );
      lead = a.clue
        ? "青瘴粉留在篓中。沿石阶上山，去药庐问温蘅。"
        : "山里响了三声铃。漂回的药篓碰着石阶，陆迟按住了篓沿。";
      break;
    case "apothecary":
      image = "/art/scene2d/apothecary-floor-v1.png";
      objects.push(
        object(
          "medicine",
          "温蘅 · 药炉",
          20,
          55,
          a.method === "medicine"
            ? a.ready
              ? "封好药包。遇到守卫，先让它闻到这股气息。"
              : "你来辨认这三味药，我替你看着火候。"
            : "这不是血，是旧阵落下的灵尘。手别碰眼睛，过来，我教你配一包避瘴药。",
          [
            "medicine",
            ...(a.method === "medicine"
              ? (["prepare", "rush"] as AdventureAction[])
              : []),
          ],
        ),
        object(
          "luchi",
          "陆迟 · 归绳",
          67,
          79,
          a.method === "guide"
            ? a.ready ? "还记得吧？绳子一紧、一紧，就往回走。我守着阵门等你。" : "雾里喊不应。你轻轻扯两下，看看我这头知不知道。"
            : "我爹进雾林，绳头总留一截给岸上的人。今天你拿这头，我跟你去。",
          [
            "guide",
            ...(a.method === "guide"
              ? (["prepare", "rush"] as AdventureAction[])
              : []),
          ],
          "/art/characters/luchi.webp",
        ),
        object(
          "ward",
          "铜铃 · 调息",
          43,
          35,
          a.method !== "ward"
            ? "风穿过圆窗，檐铃碰了三响。头两声挨得紧，第三声迟迟才落。"
            : a.ready
              ? "铜铃又响了三声。你听得分明，胸中那口气仍缓缓走完了一周。"
              : "第二声刚落，你已急着换气。指腹下的脉搏比最后一声铃快了一拍。",
          [
            "ward",
            ...(a.method === "ward"
              ? (["prepare", "rush"] as AdventureAction[])
              : []),
          ],
        ),
        object(
          "exit",
          "雾林入口",
          87,
          52,
          a.ready
            ? "门外的雾里传来铃声。行装已妥，可以动身。"
            : "门外雾气渐浓。尚未备妥，也可先入林探路，遇险再退回来。",
          ["depart"],
        ),
      );
      lead = a.ready
        ? "行装已备妥。门外就是雾林。"
        : "温蘅指向药炉，陆迟放下归绳。选一种办法准备入山。";
      break;
    case "forest":
      objects.push(
        object(
          "rope",
          "枝上的红绳",
          48,
          28,
          "松枝被细绳勒出一道白痕。结扣往里收，和渡口药篓上那个一样。再往上，石阶转弯处还露着一线红。",
          ["trail"],
        ),
        object(
          "prints",
          "泥中的脚印",
          52.5,
          46,
          "湿泥里有新鲜的布鞋印。两枚左脚印的后跟都缺一角，缺口前都横着一根松针。坡上忽然响了三声铃。",
          ["shortcut"],
        ),
      );
      lead = "雾漫过石阶，远处有铃响。路上刚有人经过。";
      break;
    case "shrine":
    case "home":
      image = "/scenes/shrine-relit.jpg";
      objects.push(
        object(
          "gate",
          a.step === "home" ? "阵门 · 已稳住" : "崩裂的阵门",
          51,
          38,
          a.step === "home"
            ? "急促的铃声已经停下，阵门不再下坠。"
            : "阵光沿裂口扑下。门外的守祠者用肩顶住石门，药工被困在门内。",
          a.step === "shrine" ? (a.ready ? ["confront", "challenge"] : ["challenge"]) : [],
        ),
        object(
          "herbs",
          "祠边药圃",
          77,
          66,
          a.step === "home"
            ? "药工把篓子放在成株旁，伸手护住脚边的嫩芽。山下等着这味药，坡上能留种的也只有这一丛。"
            : "幼株贴着石阶生长，守祠者始终护着它们。",
          a.step === "home" ? ["return", "takeHerbs"] : [],
          "/art/items/herbs.webp",
        ),
        object(
          "exit",
          a.step === "home" ? "归路上的陆迟" : "回药庐的路",
          20,
          66,
          a.step === "home"
            ? "药工已经脱险。等你决定好这些成株的去留，我们就下山。"
            : "红绳仍连着来路，准备不足时可以撤回。",
          a.step === "shrine" ? ["retreat"] : [],
          "/art/characters/luchi.webp",
        ),
      );
      lead =
        a.step === "home"
          ? "药工已脱险，阵门稳住了。临走前，决定药圃成株的去留。"
          : a.ready
            ? "药工就在门里。走近阵门，看看如何用上刚学的办法。"
            : "眼下尚未备妥，无法稳住阵门。可以沿归路回药庐，重新备药、约定分工或调息后再来。";
      break;
    case "done":
      break;
  }
  if(a.step === "home") objects.push({id:"worker",name:"脱险的药工",x:34,y:80,detail:"药工已经离开阵门，在归路旁等候。",speech:dialogueLead(adventureScenes.home.body, "药工"),actions:[],kind:"person",speaker:"药工"});
  const legal = adventureOptions(a);
  return {
    key: a.step === "home" ? "shrine" : a.step,
    title: a.step === "home" ? "山祠药圃" : adventureScenes[a.step].name,
    image,
    lead,
    briefResult: readingLead(a.result, 48, 1).lead,
    calm: a.step === "home" || (a.step !== "shrine" && a.ready),
    objects: objects.map((o) => ({
      ...o,
      ...(a.step === "home" && o.id === "exit"
        ? {
            kind: "person" as const,
            detail: "",
            speech: o.detail,
            speaker: "陆迟",
            portrait: "/art/characters/luchi.webp",
          }
        : {}),
      options: legal
        .filter((x) => o.actions.includes(x.action))
        .filter((x) => !(a.step === "ferry" && a.clue && x.action === "inspect"))
        .filter((x) => !(a.step === "apothecary" && (x.action === a.method || (a.ready && ["prepare", "rush"].includes(x.action)))))
        .map((option) => ({
          ...option,
          shortLabel: shortAction(a, option.action),
        })),
    })),
  };
}

// Display wording only: the original label remains available for the full action description.
function shortAction(a: Adventure, action: AdventureAction): string {
  if (action === "prepare") {
    if (a.ready) return "准备已妥";
    return {
      medicine: "文火温药",
      guide: "轻扯两下",
      ward: "等余音落尽",
      none: "做好准备",
    }[a.method];
  }
  if (action === "rush")
    return {
      medicine: "猛火加药",
      guide: "试着喊他一声",
      ward: "运气压住铃声",
      none: "直接尝试",
    }[a.method];
  if (action === "depart")
    return a.step === "ferry" ? "前往药庐" : a.ready ? "进入雾林" : "入林探路";
  if (action === "challenge")
    return a.ready
      ? {
          medicine: "散药缓阵",
          guide: "合力救人",
          ward: "护体救人",
          none: "尝试闯入",
        }[a.method]
      : "尝试闯入";
  return {
    confront: "亲自抵阵救援", guard:"稳住断门",strike:"截断残纹",discern:"辨清阵流",
    enter: "前往渡口",
    inspect: "检查药篓",
    ask: "问起铃声",
    medicine: "跟温蘅学配药",
    guide: "邀陆迟同行",
    ward: "练习护体",
    trail: "循红绳走",
    shortcut: "走脚印近路",
    retreat: "撤回药庐",
    return: "留下成株",
    takeHerbs: "带回成株",
    finish: "展开修行",
  }[action];
}
