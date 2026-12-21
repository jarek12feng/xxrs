import { ferryCraft, rescueWay } from "./opening-combat/early-craft";
import { startRescue, rescueTurn, validRescue, type RescueBattle } from "./opening-combat/rules";
import type { CombatArt, Move } from "./combat";
import { hasCultivationKit } from './initiation/rules';
import { canRelayCord, rescueGrowth } from "./opening-combat/preparation";
import { origins, forestPass } from "./origin";
import { validAdventureV10 } from "./legacy-adventure-v10";
import type { State } from "./world";
import { freshRoad, type Road } from "./road";
import { freshMist, type Mist } from "./mist";
export type Step =
  "invitation" | "ferry" | "apothecary" | "forest" | "shrine" | "home" | "done";
export interface Adventure {
  rescue?: RescueBattle | null;
  rescueChoice: "none" | "roots" | "supplies" | "legacy";
  mist: Mist;
  road: Road;
  step: Step;
  clue: boolean;
  method: "none" | "medicine" | "guide" | "ward";
  ready: boolean;
  attempts: number;
  result: string;
}
export const freshAdventure = (old = false): Adventure => ({
  rescueChoice: "none",
  mist: freshMist(),
  road: freshRoad(),
  step: old ? "invitation" : "ferry",
  clue: false,
  method: "none",
  ready: false,
  attempts: 0,
  result: "",
});
export type AdventureAction =
  | "confront" | "guard" | "strike" | "discern"
  | "enter"
  | "inspect" | "packAtFerry" | "rescueByClue"
  | "ask"
  | "depart"
  | "medicine"
  | "guide"
  | "ward"
  | "prepare"
  | "rush"
  | "traceBell"
  | "trail"
  | "findPass"
  | "shortcut"
  | "signal"
  | "tighten"
  | "challenge"
  | "retreat"
  | "return"
  | "takeHerbs"
  | "finish";
export const adventureScenes = {
  invitation: {
    name: "一封求助信",
    image: "/characters/luchi-ferry.png",
    mood: "rain",
    goal: "山下药工失踪。是否接下这次寻人委托？",
    body: "信上说，药工进山后迟迟未归，有人从上游捞回了他的药篓。渡口仍有人等着，盼你过去看一眼。",
  },
  ferry: {
    name: "听松渡口",
    image: "/characters/luchi-ferry.png",
    mood: "rain",
    goal: "调查失踪药工最后留下的痕迹。",
    body: "青玄界，听松山下。山里响了三声铃。陆迟沿石阶赶到渡口，问船家可曾见着他爹。船家摇了摇头，抬起竹篙，往岸上一指。一只药篓搁在石阶旁，篓口的湿布还在滴水。",
  },
  apothecary: {
    name: "山门药庐",
    image: "/scenes/apothecary.jpg",
    mood: "warm",
    goal: "选择一种穿过山瘴的方法，并完成准备。",
    body: "温蘅把布凑到灯边，青痕往回缩了一寸。“是旧阵的灵尘。有人活着碰过阵门。”她按住陆迟的剑鞘：“慢着。你催得越急，反噬越重。拿药气缓一缓，或是找人牵绳分流。若能稳住护体的气息，一个人也过得去。”",
  },
  forest: {
    name: "雾林旧道",
    image: "/scenes/mist-path.jpg",
    mood: "mist",
    goal: "辨认药工的路线，找到山祠。",
    body: "坡上的湿泥还没把鞋印里的水吸干。石阶拐过去，看不见尽头，枝间却露着一点红。两边都能听见铃响。",
  },
  shrine: {
    name: "废弃山祠",
    image: "/characters/luchi-relic.png",
    mood: "mist",
    goal: "救出药工；若准备不足，带着情报撤回药庐。",
    body: "断裂的阵门里，药工胸前的红绳一明一灭。守祠妖修横在门口，肩上却也被阵光灼伤。它每退一步，阵里的铃便急一分。陆迟压低声音：“它是在拦我们，还是在替里面的人挡着？”阵纹又亮了，不能再等。",
  },
  home: {
    name: "归途上的药篓",
    image: "/scenes/moon-terrace.png",
    mood: "moon",
    goal: "药工已经安全。决定这篓成株留给谁，再一起回家。",
    body: "药工扶着篓沿站起来，望着山下伤者歇脚的渡口：“渡口还有人等着这药救急呢，今夜就得用。可要是全采了，明年上哪儿找去呀？”妖修拨开草叶，露出几株嫩苗：“别碰那几株小的！要救人就采长成的。你要是肯留着结籽，我就教你护根。”",
  },
  done: {
    name: "听松山居",
    image: "/mountains.svg",
    mood: "warm",
    goal: "下一站：筑基，获得深入雾岭的能力。",
    body: "你把航图摊在桌上，手指顺着山路移到云层之外。那里的灵流，炼气之身还承受不住。你记得背出药工时发抖的手，也想亲眼看看越过那片云是什么模样。",
  },
} as const;
export const ferryReply =
  "陆迟用拇指摩挲着旧印的缺角：“我爹说，等我听见三声铃，他就到坡上了。”陆迟侧耳听了听：“可那天最后一声就贴着船篷响。我掀开帘子，等到天亮也没见着他。”陆迟望向山道：“方才铃一响，我还当是他回来了。”";
export function validAdventure(a: Adventure) {
  return (
    validAdventureV10(a) && validRescue(a.rescue) && (!a.rescue || (a.step === "shrine" && a.ready && a.attempts > 0)) &&
    ["none", "roots", "supplies", "legacy"].includes(a.rescueChoice) &&
    (a.step === "done" ? a.rescueChoice !== "none" : a.rescueChoice === "none")
  );
}
export const rescueChoices = {
  roots: {
    title: "留下成株，守住药圃",
    hint: "留种，向守祠妖修学护根。无额外灵草，山下伤者需等下一队送药。",
    echo: "守祠妖修把护根的绳结教给了你。药工说，山下伤者还要等另一队送药，但这片药圃来年仍会长。",
  },
  supplies: {
    title: "带回成株，先救眼前的人",
    hint: "灵草 4 株收入袋中，可炼丹或交付伤药。药圃歇一季，此行无缘学护根。",
    deferredHint: "先救山下伤者。温蘅代存四株灵草，领行装时交还。药圃歇一季，此行无缘学护根。",
    echo: "温蘅收下带回的成株，先替渡口伤者敷药，再分出四株供你远行。药工答应来年回山补种，这一季药圃先空着。",
  },
} as const;
export function rescueEcho(a: Adventure): string {
  return a.rescueChoice === "roots" || a.rescueChoice === "supplies"
    ? rescueChoices[a.rescueChoice].echo
    : "";
}
export function adventureGoal(a: Adventure): string {
  if (a.step === "ferry" && a.clue)
    return "带着会随铃声发亮的青痕，去药庐请温蘅辨认。";
  if (a.step === "apothecary" && a.ready)
    return "方法已练熟。雾林就在门外，药工进山时带过一捆红绳。";
  if (a.step === "shrine" && !a.ready)
    return canRelayCord(a) ? "陆迟还在外阶。先和他对一遍暗号，或回药庐另作准备。" : "已找到伤者，先回药庐练好方法，再来救人。";
  return adventureScenes[a.step].goal;
}
export function adventureOptions(
  a: Adventure,
  game?: State,
): { action: AdventureAction; label: string }[] {
  if(a.rescue)return [{action:"guard",label:"稳住断门"},{action:"discern",label:"辨清阵流"},{action:"strike",label:"截断残纹"},{action:"retreat",label:"牵绳退回药庐"}];
  switch (a.step) {
    case "invitation":
      return [{ action: "enter", label: "接下寻人委托，去渡口看看" }];
    case "ferry":
      return [
        { action: "inspect", label: "检查药篓与布片 · 寻找线索" },
        { action: "ask", label: "询问陆迟 · 听他讲经过" },
        ...(game?.social.gender === "male" && !game.realm && a.clue && !a.ready && a.method === "none"
          ? [{action: "packAtFerry" as const, label: ferryCraft[game.path].offer}] : []),
        ...(a.clue
          ? [{ action: "depart" as const, label: "带着线索前往药庐" }]
          : []),
      ];
    case "apothecary":
      return [
        { action: "medicine", label: "请温蘅教我配避瘴药" },
        { action: "guide", label: "请陆迟同行，商量分工" },
        { action: "ward", label: "练习护体，自己开路" },
        ...(a.method !== "none"
          ? [
              {
                action: "prepare" as const,
                label: a.ready
                  ? "准备已妥"
                  : {
                      medicine: "文火温养，先试一缕药气",
                      guide: "试试撤退的暗号，看陆迟能否会意",
                      ward: "把这一口气慢慢吐完，再提下一口",
                    }[a.method],
              },
              {
                action: "rush" as const,
                label: {
                  medicine: "猛火炼化，一次加足药材",
                  guide: "隔着炉火唤他，试试声音能传多远",
                  ward: "提气护住双耳，一口气盖过三响",
                }[a.method],
              },
            ]
          : []),
        {
          action: "depart",
          label: a.ready ? "准备好了，进入雾林" : "先入林调查 · 可以撤回",
        },
      ];
    case "forest":
      return [
        { action: "trail", label: "循红绳寻找药工" },
        { action: "findPass", label: "凭旧艺寻到山祠" },
        { action: "shortcut", label: "沿着脚印往坡上走" },
        ...(!a.ready && a.method === "none"
          ? [{ action: "traceBell" as const, label: "依石上三痕调息护体" }] : []),
      ];
    case "shrine": {
      const way = game && rescueWay(game);
      return [
        ...(way ? [{action: "rescueByClue" as const, label: way.label}] : []),
        ...(canRelayCord(a) ? [
          { action: "tighten" as const, label: "一把拉紧归绳，等他回力" },
          { action: "signal" as const, label: "轻扯两下归绳，随即松手" },
        ] : []),
        ...(a.ready ? [{action:"confront" as const,label:"亲自抵阵，给药工开路"}] : []),
        {
          action: "challenge",
          label: a.ready
            ? {
                medicine: "以药草安抚妖修，救出伤者",
                guide: "与陆迟分工，一人稳阵一人救援",
                ward: "稳住护体气息，穿过阵门救人",
              }[a.method as "medicine" | "guide" | "ward"]
            : "尝试闯入 · 尚未做好准备",
        },
        { action: "retreat", label: "带着情报回药庐准备" },
      ];
    }
    case "home":
      return [
        { action: "return", label: rescueChoices.roots.title },
        { action: "takeHerbs", label: rescueChoices.supplies.title },
      ];
    case "done":
      return [{ action: "finish", label: "展开修行与山河 · 追寻航图上的远方" }];
  }
}
export function runAdventure(
  input: State,
  action: AdventureAction,
  id: string,
  art?: CombatArt,
): State {
  if(input.seen.includes(id) || (art && !["guard","strike","discern"].includes(action)))return input;
  if (
    input.status !== "alive" ||
    input.pending ||
    input.social.scene ||
    input.social.arena.duel ||
    !adventureOptions(input.adventure, input).some((o) => o.action === action)
  )
    return input;
  const s = structuredClone(input),
    a = s.adventure;
  a.result = "";
  if (["guard","strike","discern"].includes(action)) {
    if(!rescueTurn(s,action as Move,art))return input;
    s.log.unshift({month:s.month,kind:'major',text:a.result});s.log=s.log.slice(0,180);
    s.seen=[...input.seen,id].slice(-512);return s;
  }
  switch (action) {
    case "confront":
      a.attempts++;
      startRescue(s);
      a.result="你踏进断门。守祠妖修把肩膀又往门下送了一寸，药工攥着红绳，正等你清出一条退路。";
      break;
    case "enter":
      a.step = "ferry";
      break;
    case "inspect":
      a.clue = true;
      a.result =
        "你揭开湿布，布上的青瘴粉便亮了一下。" + origins[s.path].clue +
        "篓底压着药工用来认归路的红绳。你摸到篓口的结，绳尾塞在里面，打结的人得从外头伸手进去。";
      break;
    case "packAtFerry": {
      const craft = ferryCraft[s.path];
      a.method = craft.method;
      a.ready = true;
      a.result = craft.result;
      break;
    }
    case "rescueByClue": {
      const way = rescueWay(s);
      if (!way) return input;
      a.method = way.method;
      a.ready = true;
      a.step = "home";
      a.attempts++;
      a.result = way.result + "守祠妖修解下腕上的篓绳。绳尾朝里，正是渡口那个结。";
      break;
    }
    case "ask":
      a.result = ferryReply;
      break;
    case "depart":
      a.step = a.step === "ferry" ? "apothecary" : "forest";
      break;
    case "medicine":
    case "guide":
    case "ward":
      a.method = action;
      a.ready = false;
      a.result = {
        medicine: "温蘅把三味药拢到你手边：“你来辨药。我看着炉火，慢慢来。”",
        guide: "陆迟松开掌心，把绳头递给你：“扯两下就是退。手上留点松劲，试试。”",
        ward: "你在檐铃下站定，试着把一缕灵气送到肩背。铃声一催，肩头也跟着紧了。",
      }[action];
      break;
    case "prepare":
      if (a.ready) return input;
      a.ready = true;
      a.result = {
        medicine:
          "文火下，药气由刺鼻变得清凉。温蘅把封口的细绳递给你：“扎紧。遇到守卫，先让它闻一闻。”",
        guide:
          "你轻扯两下，掌心随即多出一截松绳。陆迟向你迈近一步：“嗯，两下。我来守阵门，你去扶人吧。”",
        ward: "第三声铃落下，你才换气，一缕暖意沿肩背合拢。温蘅朝你点头：“记着肩上这点分量。进了阵，还要背个人出来。”",
      }[a.method as "medicine" | "guide" | "ward"];
      break;
    case "rush":
      a.ready = false;
      a.result = {
        guide: "炉膛里柴火一爆，盖住了后半声。陆迟侧过耳朵：“你方才叫我走，还是叫我收？进了雾，连嘴形也看不见。试试手里的绳。”",
        medicine: "药末贴锅，腾起一股焦苦气。温蘅把药锅移离火口：“闻见焦味了吧？火太旺啦。再试一回，留这么点炭就够了。”",
        ward: "耳边静了，指下的脉却跳得更急。温蘅看了看你的肩：“肩还提着呢。把那口气吐完，再听一遍。”",
      }[a.method as "medicine" | "guide" | "ward"];
      break;
    case "traceBell":
      a.method = "ward";
      a.ready = true;
      a.result = "指尖沿石纹划到尽头，第三声铃才落。你缓缓吐尽胸中浊气，雾珠在袖外凝成了一圈。";
      break;
    case "findPass": {
      const pass = forestPass(s.path, a.ready);
      if (!a.ready) a.method = pass.method;
      a.ready = true;
      a.step = "shrine";
      a.result = pass.outcome + "守祠妖修正拿肩头扛着阵门，门里传出一声咳嗽。";
      break;
    }
    case "trail":
      a.step = "shrine";
      a.result =
        "你循着一个个绳结走出山雾。最后一结系在祠门的旧护路印上，缺口恰能对上陆迟手里的半印。门里有人喊哑了嗓子。守祠妖修肩上带伤，仍死死顶着下落的阵门。";
      break;
    case "shortcut":
      a.step = "shrine";
      a.result = "你沿脚印上坡，几次踩回同一个缺角的左鞋印，横在跟前的松针也还在原处。直到山祠的石门一声闷响，你才摸到祠前的石阶。" +
        (a.ready ? {
          medicine: "药包湿透了，隔着布一捏，药末已黏成团。",
          guide: "陆迟攥着绳头：“坡上那阵乱铃里，绳只紧了一下。我等了半天，也没等到第二下。”",
          ward: "你伸手探向门槛，肩背那口气已散在乱铃里。",
          none: "衣襟沾满了湿冷的瘴气。",
        }[a.method] : "门里有人咳了一声，来路上还能望见药炉的灯。");
      a.ready = false;
      break;
    case "tighten":
      a.result = "绳子绷得笔直，阵门每震一下，掌心也跟着跳一下。陆迟摇头：“是你在扯，还是门在晃？留点松劲，我再听一回。”";
      break;
    case "signal":
      a.ready = true;
      a.result = "你轻扯两下。绳头一松，陆迟已绕到石钉外侧：“这回听清了！快去扶人，我撑着门呢！”";
      break;
    case "challenge":
      a.attempts++;
      if (!a.ready) {
        a.result =
          "你跟着最亮的一道阵纹伸手，门槛底下那道暗纹却先蹿了起来。守祠妖修一肩顶住石门，把你挡回了外阶。";
      } else {
        a.step = "home";
        a.result = {
          medicine:
            "药气顺着阵纹散开，铃声缓了。守祠妖修撤肩让路。你扶药工过门，湿衣擦过你的胳膊。那妖修从腕上解下一截篓绳，朝山下水道一指。绳头向里挽着，正是渡口药篓上的打法。",
          guide:
            "陆迟牵绳分开阵流。你托起药工，轻扯两下，那头便松了一截。守祠妖修顶住最后一道阵光，等陆迟把人接出去。门外，陆迟接过它递来的篓绳，用拇指将绳尾翻过来：“和渡口那个结一样。那只篓子，是你放的？”",
          ward: "阵门又响了三声。你等余音落尽才换气，肩背扛住断门。药工伏上来时，你膝头一沉，仍把他背过了门槛。守祠妖修挡住最后一股阵光，随后将一截篓绳递到你掌中。你摸到了那个朝里收的结。",
        }[a.method as "medicine" | "guide" | "ward"];
      }
      break;
    case "retreat":
      a.rescue=null;
      a.step = "apothecary";
      a.result =
        "走回药庐，炉火还红着。温蘅听你说祠门后有人呼救，先松开了攥着药匙的手。你已经认得回去的路。";
      break;
    case "return":
    case "takeHerbs": {
      a.rescueChoice = action === "return" ? "roots" : "supplies";
      if (a.rescueChoice === "supplies" && hasCultivationKit(s)) s.herbs += 4;
      a.step = "done";
      if(hasCultivationKit(s)) s.stones += 12;
      const growth = a.method === "none" ? undefined : rescueGrowth(s, a.method);
      if (growth) s[growth.stat] += growth.gain;
      a.result =
        rescueEcho(a) +
        (a.rescueChoice === "supplies" ? hasCultivationKit(s) ? "获得灵草 4。" : "四株灵草先由温蘅代存，取得入道行装时交还。" : "已学会护根手法。") +
        (hasCultivationKit(s) ? "获得灵石 12。" : "药队记下营救酬劳，回药坪议定求学与行装时交付。") +
        (growth?.receipt ?? "") +
        "药工留下旧航图。青嶂关下，一道墨线越过关前的药道，在古阵的记号旁断开。他把图翻过来，背面盖着与山祠相同的护路半印。“有人早年教妖修守这座阵，我只听过一个名字：陈渡。”陆迟把半印按在图上，没有追问。雾岭灵流非炼气之身能承受；要查这位修士的去向，得先筑基。";
      break;
    }
    case "finish":
      return input;
  }
  s.seen = [...s.seen, id].slice(-512);
  s.log.unshift({
    month: s.month,
    text: `寻人·${adventureScenes[a.step].name}：${a.result || adventureScenes[a.step].goal}`,
    kind: "story",
  });
  s.log = s.log.slice(0, 180);
  return s;
}
