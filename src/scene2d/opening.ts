import { rescueWay, rescueWitness } from "../opening-combat/early-craft";
import { dialogueLead, readingLead } from "../reading";
import { canRelayCord, methodName, rescueBoost, rescueGrowth, rescueLimit } from "../opening-combat/preparation";
import type { State } from "../world";
import { origins } from "../origin";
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
  hiddenTrace?: boolean;
  art?: string;
  foot?: {x:number;y:number};
  kind: "person" | "object" | "exit";
  speaker?: string;
  portrait?: string;
}
// A read-only stage projection. Coordinates and observations never enter saves.
export function openingScene(a: Adventure, path?: State["path"], game?: State) {
  const witness = a.step === "home" && game ? rescueWitness(game) : undefined;
  const special = a.step === "shrine" && game && rescueWay(game);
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
          31,
          76,
          a.clue
            ? "红绳还压在篓底。篓口那个结的绳尾，从外头看不见。"
            : "湿布贴在篓口，水正从竹篾缝里淌下来。",
          ["inspect"],
        ),
        object(
          "luchi",
          "陆迟",
          38,
          57,
          a.clue ? "劳驾，我叫陆迟。刚才那道青光……是从这块布上透出来的？你认得么？" :
            "这铃声……我爹进山那天也响过。劳你帮我瞧瞧，篓口那块布上可有记号？",
          ["ask"],
          "/art/characters/luchi.webp",
        ),
        object(
          "exit",
          "上山石阶",
          85,
          38,
          a.clue
            ? "陆迟在药篓旁等你回话。"
            : "石阶没入雾里。渡边那只药篓还在滴水。",
          a.step === "invitation" ? ["enter"] : ["depart"],
        ),
      );
      lead = a.clue
        ? "陆迟在药篓旁，正等你回话。"
        : "船家从水里捞起一只药篓。看看篓口那块湿布。";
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
              ? "封口扎紧些，别叫药气散了。遇上守卫，先让它闻一闻。"
              : "别凑到炉口去。来，闻闻这三味药，认得几样？火我看着呢。"
            : "先洗手，别揉眼睛。这青瘴粉里还混着旧阵的灵尘。还记得那回怎么辨出灵草的么？来，跟我配一包避瘴药。",
          [
            "medicine",
            ...(a.method === "medicine" && !a.ready ? ["prepare" as const] : []),
          ],
        ),
        object(
          "luchi",
          "陆迟 · 归绳",
          67,
          79,
          a.method === "guide"
            ? a.ready ? "两下就退。你只管往回走，我在阵门口接你。" : "隔着雾，喊破喉咙也未必听得见。你轻轻扯两下，试试？"
            : "我爹进雾林，总把绳头留一截给岸上的人。今儿你拿这头，我跟你去。",
          [
            "guide",
            ...(a.method === "guide" && !a.ready ? ["prepare" as const] : []),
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
            ...(a.method === "ward" && !a.ready ? ["prepare" as const] : []),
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
      lead = a.method === "none"
        ? "温蘅接过湿布，翻到背面。“这针脚我认得。替药庐采药的那位师傅，进了雾林还没回来。”"
        : methodName[a.method] + (a.ready ? "已备妥。药工进了雾林还没回来，出门去寻他。" : "尚未备妥。");
      break;
    case "forest":
      objects.push(
        object(
          "rope",
          "枝上的红绳",
          49.5,
          26,
          "松枝被细绳勒出一道白痕。结扣往里收，和渡口药篓上那个一样。再往上，石阶转弯处还露着一线红。",
          ["trail"],
        ),
        object(
          "prints",
          "泥中的脚印",
          49.9,
          52.5,
          "湿泥里有新鲜的布鞋印。两枚左脚印的后跟都缺一角，缺口前都横着一根松针。坡上忽然响了三声铃。",
          ["findPass", "shortcut"],
        ),
      );
      lead = "雾里传来铃声。枝头有红绳，泥里有两枚脚印。" +
        (path === "wood" ? "一缕叶香从低处飘来。" : path ? "脚底也传来一声轻响。" : "");
      break;
    case "shrine":
    case "home":
      image = "/scenes/shrine-relit.jpg";
      objects.push(
        object(
          "gate",
          a.step === "home" ? "阵门 · 已稳住" : "崩裂的阵门",
          59.4,
          39,
          a.step === "home"
            ? "急促的铃声已经停下，阵门不再下坠。"
            : canRelayCord(a) ? "阵门一震，掌心的绳子也跳了一下。陆迟在外阶朝你举起绳头。"
            : !a.ready && !special ? "石门一沉，掌心就被震开。沿外阶退回药庐，重整行装。"
            : "阵光沿裂口扑下。门外的守祠者用肩顶住石门，药工被困在门内。",
          a.step === "shrine" ? ["rescueByClue", ...(a.ready ? ["confront" as const, "challenge" as const] : [])] : [],
        ),
        object(
          "herbs",
          "祠边药圃",
          64,
          76,
          a.step === "home"
            ? "药工紧了紧篓带，望向石阶旁的成株。山下等着这味药，坡上能留种的也只有这一丛。"
            : "幼株贴着石阶生长，守祠者始终护着它们。",
          a.step === "home" ? ["return", "takeHerbs"] : [],
          "/art/items/herbs.webp",
        ),
        object(
          "exit",
          a.step === "home" ? "归路上的陆迟" : a.method === "guide" ? "陆迟 · 外阶归绳" : "回药庐的路",
          20,
          66,
          a.step === "home"
            ? (witness?.friend ?? "他能走了。") + "咱们把药带下山，还是留着结籽？"
            : canRelayCord(a) ? "每响一声，门就扯一下绳头。咱们说好的暗号，你还记得么？"
            : a.method === "guide" ? "我攥着绳呢。你去瞧瞧阵门，别离得太近。"
            : "石钉上的红绳朝里收着结，另一端沿石阶没入雾里。",
          a.step === "shrine" ? ["tighten", "signal", "retreat"] : [],
          "/art/characters/luchi.webp",
        ),
      );
      lead =
        a.step === "home"
          ? "药工已脱险。临下山前，去祠边药圃定下这丛药的去留。"
          : a.ready || special
            ? "药工被困在门里。走近裂口，查看阵门。"
            : canRelayCord(a) ? "陆迟在外阶等你重对暗号，也可随他回药庐。"
            : "循外阶红绳回药庐" + ({
                ward: "，听铃调息。", guide: "，再和陆迟对一遍暗号。",
                medicine: "，找温蘅重新温药。", none: "，备好行装。",
              })[a.method];
      break;
    case "done":
      break;
  }
  if(a.step === "home") objects.push({id:"worker",name:"脱险的药工",x:34,y:80,detail:"药工已经离开阵门，在归路旁等候。",speech:dialogueLead(adventureScenes.home.body, "药工"),actions:[],kind:"person",speaker:"药工"});
  // Keep optional clues on the ground, outside the labelled route.
  const traces = {
    ferry: object("wake", "雨中的逆纹", 70, 71,
      "雨点向外荡开，唯独这一圈往里收。水底露出一截红绳，绳尾反塞在结里。上岸的那只药篓也系着这样的结。", []),
    apothecary: object("ash", "灰里的三道痕", 32, 60,
      "炉灰上两道短痕，一道长痕。纸角只剩半行小字：「山中石上亦有此纹，息尽，铃方歇。」", []),
    forest: object("moss", "苔下的石纹", 36, 57,
      a.ready ? "三道凹痕里都积了水。铃声一落，泥里的脚印又往原处印了一遍，枝头的红绳却向山里飘。"
        : a.method === "none" ? "拂去浮苔，两道短痕，一道长痕。指尖沿着长痕挪动，山里的第三声铃迟迟未落。"
        : "水珠沿石纹淌了一圈，又回到同一枚左脚印里。药庐的灯还亮着。", ["traceBell"]),
    shrine: object("mortar", "石缝里的灯灰", 39, 49,
      "石灰蹭在袖口，底下露出一笔歪斜的「若」。把光从旁边斜斜打来，下面还有好几行字。", []),
  };
  const trace = a.step === "home" ? traces.shrine : a.step in traces ? traces[a.step as keyof typeof traces] : null;
  if (trace) objects.push({ ...trace, hiddenTrace: true });
  const legal = adventureOptions(a, game);
  return {
    key: a.step === "home" ? "shrine" : a.step,
    objective: ({
      invitation: "听松渡口", ferry: "追查铃声", apothecary: "入林前的准备",
      forest: "辨认山路", shrine: a.ready || special ? "救出药工" : "重整行装", home: "药圃的去留", done: "在听松求学",
    })[a.step],
    title: a.step === "home" ? "山祠药圃" : adventureScenes[a.step].name,
    image,
    lead,
    shrineResult: a.step === "shrine" && !a.ready ? a.result : "",
    briefResult: readingLead(a.result, 48, 1).lead,
    calm: a.step === "home" || (a.step !== "shrine" && a.ready),
    objects: objects.map((o) => ({
      ...o,
      ...((a.step === "home" || (a.step === "shrine" && a.method === "guide")) && o.id === "exit"
        ? {
            kind: "person" as const,
            detail: "",
            speech: o.detail,
            speaker: "陆迟",
            foot: { x: o.x, y: o.y },
            portrait: "/art/characters/luchi.webp",
          }
        : {}),
      options: legal
        .filter((x) => o.actions.includes(x.action))
        .filter((x) => !(a.step === "ferry" && a.clue && x.action === "inspect"))
        .filter((x) => !(x.action === "challenge" && a.ready && game && rescueWay(game)?.method === a.method))
        .filter((x) => !(a.step === "apothecary" && x.action === a.method))
        .map((option) => ({
          ...option,
          shortLabel: option.action === "rescueByClue" ? option.label : option.action === "findPass" && path ? origins[path].trail : shortAction(a, option.action),
        })),
    })),
  };
}

// Display wording only: the original label remains available for the full action description.
function shortAction(a: Adventure, action: AdventureAction): string {
  if (action === "rescueByClue") return "依线索救人";
  if (action === "packAtFerry") return "在渡口准备";
  if (action === "prepare") {
    if (a.ready) return "准备已妥";
    return {
      medicine: "文火温药",
      guide: "轻扯两下",
      ward: "等余音落尽",
      none: "做好准备",
    }[a.method];
  }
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
    traceBell: "循石纹调息护体",
    trail: "循红绳走",
    findPass: "凭旧艺寻路",
    shortcut: "沿脚印上坡",
    tighten: "一把拉紧",
    signal: "轻扯两下",
    rush: "仓促尝试",
    retreat: "撤回药庐",
    return: "留下成株",
    takeHerbs: "带回成株",
    finish: "展开修行",
  }[action];
}

export function rescuePreviewText(s: State, action: AdventureAction): string {
  const { method } = s.adventure;
  if (action === "rescueByClue") {
    const way = rescueWay(s);
    if (!way) return "";
    const swap = s.adventure.ready && method !== "none" && method !== way.method
      ? "替换" + methodName[method] + "，" : "";
    return way.name + " · " + swap + "归来" + rescueGrowth(s, way.method).text + "，" + way.benefit + "。";
  }
  if (action === "findPass") {
    const origin = origins[s.path];
    return origin.name + " · " + (s.adventure.ready && method !== "none"
      ? "保留" + methodName[method] + "，直抵祠门。"
      : "途中备好" + methodName[origin.method] + "，救人归来" + rescueGrowth(s, origin.method).text + "。");
  }
  if (action === "ward" || action === "guide" || action === "medicine") {
    const change = method === "none" ? "三法择一" : "替换" + methodName[method] + "，需重新准备";
    return change + "。救人归来，" + rescueGrowth(s, action).text + "。";
  }
  if (action === "challenge" && method !== "none" && s.adventure.ready)
    return "无需交锋，归来" + rescueGrowth(s, method).text + "。";
  if (action === "challenge") return "尚未备妥，可先退回药庐。";
  if (action !== "confront") return "";
  const edge = method === "guide" ? "陆迟牵绳，攻击 +" + rescueBoost + "。"
    : method === "ward" ? "护体 +" + rescueBoost + "。" : "";
  const clue = rescueWay(s);
  const benefit = clue && clue.method === method ? "，" + clue.benefit : "";
  return edge + (!s.qiJourney.traces?.includes("mortar") ? "辨清阵流后截断最后一道残纹，可从守祠者身上学到伏肩劲。" : "") + rescueLimit + " 合内破阵，可重试" +
    (method === "none" ? "" : "，归来" + rescueGrowth(s, method).text + benefit) + "。";
}
