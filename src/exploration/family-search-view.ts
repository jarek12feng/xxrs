import { luPresent } from "../timeline/cultivators";
import { firstRosterEnds } from "../timeline/first-roster";
import { keeperLetterScene, peakLead } from "./closure";
import { opponents, type Encounter, type Place, type State } from "../world";

export function familySearchView(s: State, place: Place) {
  const step = s.journey.maps[place];
  if (place === "valley") {
    const rescued = s.journey.approach === "rescue";
    return {
      image: "/art/foundation-journey/signal-refuge.webp",
      landmark: step === 0 ? "谷口营棚" : "崖下旧营",
      voice: step === 1 ? "崖下的采药人" : step === 2 && rescued ? "采药人临别的话" : "",
      line: step === 0 ? "空棚里灶火还温着。一只刻了三道杠的药篓倒在门边，湿脚印一路通向山崖。"
        : step === 1 ? "这边！石头底下……我的脚拔不出来了。"
        : rescued ? "三道杠里头，长的那道朝海。雾岭的岔路石上也有，我会给你们留个路标。"
        : "同伴已经把人接走。湿笔记还能认出半个「岭」字，拿它和药篓上的三道刻痕比一比。",
      action: step === 0 ? "循脚印找旧营" : rescued ? "记下采药人指的刻痕" : "对照药篓刻痕与笔记",
    };
  }
  const encounter = s.journey.encounters[place];
  const obstacle = step === 1 ? encounter : null;
  const approach = obstacle?.kind === "guardian"
    ? "瘴气贴着草根打转。守路人蹲在阵边，用手拨开一处压住新芽的碎石。"
    : place === "peak" ? "石壁下露出半张潮湿的图。一人站在栈道最窄处，剑鞘横在身前。"
      : "雾里传来船铃。栈板一响，有人用剑鞘抵住了船头，没准船继续往前。";
  if (place === "peak") return {
    image: "/scenes/mist-path.jpg", landmark: step === 0 ? "雾岭栈道" : "雾岭石壁",
    approach: obstacle ? approach : undefined,
    voice: obstacle ? opponents[obstacle.kind].name.split(" · ")[0] : "",
    line: obstacle ? obstacleReply(s, place, obstacle)
      : step === 0 ? ridgeFootprint(s) : peakLead(s.journey.approach),
    action: step === 0 ? "循刻痕上栈道" : "抄下通往孤灯的航线",
  };
  const letter = step === 2 ? keeperLetterScene(s) : undefined;
  return {
    image: step < 2 ? "/art/outer-sea/ferry.webp" : step === 2 ? "/art/scene2d/family-beacon-room-v1.webp" : "/art/scene2d/family-reply-room-v1.webp",
    landmark: step < 2 ? "雾海渡头" : step === 2 ? "灯塔内室" : "故乡灯下",
    approach: obstacle ? approach : undefined,
    voice: obstacle ? opponents[obstacle.kind].name.split(" · ")[0] : step === 2 ? (s.month >= firstRosterEnds ? "当值守灯人" : "守灯人") : "",
    line: obstacle ? obstacleReply(s, place, obstacle)
      : step === 0 ? (luPresent(s) && s.story.choice === "gift" ? "陆迟先解了缆绳，给你在船头留了个位子。" : "渡头只剩一条船。你把航图收到里襟，望了望海上的雾。")
      : letter?.line ?? "",
    context: letter?.context,
    action: step === 0 ? "登船寻灯" : luPresent(s) && encounter?.aid === "luchi" ? "陪陆迟送信回家" : "把亲笔信送回陆家",
  };
}

function ridgeFootprint(s: State) {
  if (s.journey.approach === "rescue") return "雾把栈道拦腰截断。岔路石上最长的刻痕朝海，正如采药人所说。";
  if (s.journey.approach === "trace") return "雾把栈道拦腰截断。山石上，缺了尖的一道刻痕与营地笔记里的相同。";
  return "雾把栈道拦腰截断。照着石上的三道刻痕，仍能辨认哪一段扶索通往岭头。";
}

function obstacleReply(s: State, place: 'peak' | 'sea', encounter: Encounter) {
  if (encounter.kind === "guardian") {
    if (s.adventure.mist.garden) return "认得这片新叶么？你护过的那丛引灯草又抽了一茬。先把脚挪开，别踩着它。";
    if (encounter.outcome === "loss") return "上回你踩断的根，我才用湿泥接上。且把脚留在石头上，有话就在那儿说。";
    return "药圃挨过一次糟蹋。你们带的是药，还是来取药的刀？";
  }
  if (encounter.outcome === "loss") return "你上回退得倒快。图还揣着么？把手从剑柄上拿开，再递过来。";
  return place === "peak" ? "把图搁石头上，慢慢往后退。再敢往前挪一步，我就收阵！"
    : "想靠岸？先把怀里那张图掏出来。";
}
