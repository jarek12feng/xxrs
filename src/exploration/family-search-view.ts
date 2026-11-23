import { keeperEntrustsLetter } from "./closure";
import { dialogueLead } from "../reading";
import { opponents, type Place, type State } from "../world";

export function familySearchView(s: State, place: Place) {
  const step = s.journey.maps[place];
  if (place === "valley") {
    const rescued = s.journey.approach === "rescue";
    return {
      image: "/art/foundation-journey/signal-refuge.webp",
      landmark: step === 0 ? "谷口营棚" : "崖下旧营",
      voice: step === 1 ? "崖下的采药人" : step === 2 && rescued ? "采药人临别的话" : "",
      line: step === 0 ? "一截湿绑腿落在去山崖的小路上。空棚里还留着灶火的余温。"
        : step === 1 ? "这边！石头底下……我的脚拔不出来了。"
        : rescued ? "我认得这三道刻痕。沿雾岭找，我会给你们留个路标。"
        : "同伴已经把人接走。湿笔记最后一页，留着一串指向雾岭的刻痕。",
      action: step === 0 ? "循药篓找旧营" : "对照笔记上的三道刻痕",
    };
  }
  const encounter = s.journey.encounters[place];
  const guardian = encounter?.kind === "guardian";
  const obstacle = step === 1 && encounter;
  if (place === "peak") return {
    image: "/scenes/mist-path.jpg", landmark: step === 0 ? "雾岭栈道" : "雾岭石壁",
    voice: obstacle ? opponents[encounter.kind].name.split(" · ")[0] : "",
    line: obstacle ? (guardian ? guardianGreeting(s) : "那张图留在石头上。你再往前走一步，我就收阵。")
      : step === 0 ? "雾把栈道拦腰截断。山石上，缺了尖的一道刻痕与营地笔记里的相同。"
      : s.journey.approach === "rescue" ? "采药人留下的路标绕过风口，末尾画着一盏朝海的灯。"
      : "露水顺着石壁上的凿痕淌下去：去雾海，找守灯人。",
    action: step === 0 ? "循刻痕上栈道" : "抄下通往孤灯的航线",
  };
  return {
    image: step < 2 ? "/art/outer-sea/ferry.webp" : step === 2 ? "/art/scene2d/family-beacon-room-v1.webp" : "/art/scene2d/family-reply-room-v1.webp",
    landmark: step < 2 ? "雾海渡头" : step === 2 ? "灯塔内室" : "故乡灯下",
    voice: obstacle ? opponents[encounter.kind].name.split(" · ")[0] : step === 2 ? "守灯人" : "",
    line: obstacle ? (guardian ? guardianGreeting(s) : "船靠岸之前，把怀里的图交给我。")
      : step === 0 ? (s.story.choice === "gift" ? "陆迟先解了缆绳，给你在船头留了个位子。" : "渡头只剩一条船。你把航图收到里襟，望了望海上的雾。")
      : dialogueLead(keeperEntrustsLetter(s)),
    action: step === 0 ? "登船寻灯" : encounter?.aid === "luchi" ? "陪陆迟送信回家" : "把亲笔信送回陆家",
  };
}

function guardianGreeting(s: State) {
  return s.adventure.mist.garden ? "认得我吗？你救下的引灯草，今年又发了一茬。"
    : "药圃挨过一次糟蹋。你们带的是药，还是来取药的刀？";
}
