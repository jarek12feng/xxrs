import { roadGuide, guideActor } from "./expedition/road-guide";
import { pavilionKeeperLine } from "./road-ledger";
import { hasEquippedRelic } from "./equipment";
import type { State } from "./world";
import type { PassSolution } from "./road";

export const passSolutions = {
  medicine: {
    name: "医道 · 草木作桥",
    prepare: "diagnoseRoots",
    finish: "healPass",
    observe: "辨认枯萎的镇风草",
    commit: "救活镇风草，留下药站",
    requirement: "医道或学过辨草录；心得 2。完成消耗灵草 6、灵石 4。",
    consequence:
      "保住旧阵和刻痕，青嶂愿在山口照料伤者。药队只能沿窄径步行，货车仍须绕行。你将学会温养这片根脉。",
    finding:
      "镇风草并未死去，只是根脉被淤泥堵住。温养草根便能借旧阵稳风；药队可以步行通过，却不能把这条活根小径拓成车道。",
  },
  sword: {
    name: "剑道 · 一剑开山",
    prepare: "markCut",
    finish: "cutPass",
    observe: "标出断崖与旧刻痕的位置",
    commit: "斩开风口，留下商道",
    requirement: "剑意 4，或装配听松灵剑；根基 12。完成消耗灵石 8。",
    consequence:
      "宽路可通货车，药队将组织商队运药；旧阵和部分刻痕无法复原。青嶂仍守路，却不再邀你喝茶。药车能运更多伤者下山，石上的旧名字却难以保全。",
    finding:
      "剑尖划过断崖，正压在一行旧刻上。青嶂用袖口拂去石粉：“这几个抬药上山的，名册上都没了。只这儿还刻着。”药队领路人蹲下量了量路宽：“再宽两尺，药车就能上来。回去还能捎两个伤号。”",
  },
  array: {
    name: "识阵 · 与山立约",
    prepare: "traceArray",
    finish: "restorePass",
    observe: "对照石阶刻痕与药队时刻",
    commit: "修复旧阵，约定通行时刻",
    requirement: "调查药队账册与石阶刻痕；神识 8、心得 2。完成消耗灵石 6。",
    consequence:
      "保住旧刻痕与阵法，青嶂和药队共同按时开关；商队需等候窗口，不能随到随走。你与守关者都要守住这份通行约定。",
    finding:
      "刻痕是旧阵的换气标记，账册记录的歇脚时刻正好补齐缺失的节拍。你可以修回它，但必须留下按时开关的约定，不能让后来者误以为随时都能走。",
  },
} as const;
export type PassAction = (typeof passSolutions)[PassSolution][
  "prepare" | "finish"];
const solutionFor = (action: string) =>
  (Object.keys(passSolutions) as PassSolution[]).find(
    (k) =>
      passSolutions[k].prepare === action || passSolutions[k].finish === action,
  );
export function isPassAction(action: string): action is PassAction {
  return solutionFor(action) !== undefined;
}
// Called only after the shared road scene, event and life-status guards.
export function passActionError(s: State, action: PassAction): string {
  const r = s.adventure.road,
    key = solutionFor(action)!,
    plan = passSolutions[key];
  if (r.passed) return "这条归路已经留下，不能重写本世的选择";
  if (r.obstacle === "none") return "先观察山风，听青嶂说清危险";
  if (action === plan.prepare) {
    if (r.prepared === key) return "已看清这一解法，可准备后作出决定";
    if (
      key === "array" &&
      !(r.discoveries.includes("ledger") && r.discoveries.includes("marks"))
    )
      return (
        "先调查" +
        [
          !r.discoveries.includes("ledger") ? "坊市药队账册" : "",
          !r.discoveries.includes("marks") ? "山口石阶刻痕" : "",
        ]
          .filter(Boolean)
          .join("和")
      );
    return "";
  }
  if (r.prepared !== key) return "先观察这条解法；此时还不会扣费或改变归路";
  if (s.realm !== 1) return "需先筑基，才能承受山口灵流";
  if (s.injury >= 3) return "伤势过重，先养伤至 2 以下";
  if (key === "medicine") {
    if (!s.journey.known.some(t => t === "spring" || t === "herb"))
      return "需要学会长春诀或辨草录";
    if (s.study < 2) return "需要心得 2，先研读药理";
    if (s.herbs < 6) return `需要灵草 6 温养镇风草，还缺 ${6 - s.herbs} 株；坊市药铺收人分拣潮药`;
  }
  if (key === "sword") {
    if (s.mastery < 4 && !hasEquippedRelic(s, 1, "sword"))
      return "需要剑意 4，或炼制并装配听松灵剑";
    if (s.foundation < 12) return "需要根基 12 稳住断崖";
  }
  if (key === "array") {
    if (!(r.discoveries.includes("ledger") && r.discoveries.includes("marks")))
      return (
        "需要" +
        [
          !r.discoveries.includes("ledger") ? "坊市药队账册" : "",
          !r.discoveries.includes("marks") ? "山口石阶刻痕" : "",
        ]
          .filter(Boolean)
          .join("和")
      );
    if (s.sense < 8 || s.study < 2) return "需要神识 8、心得 2 辨清阵纹";
  }
  const cost = { medicine: 4, sword: 8, array: 6 }[key];
  return s.stones < cost ? `需要灵石 ${cost}，还差 ${cost - s.stones} 枚；坊市兴和堂付钱请人校药单` : "";
}
// Mutates only the private clone owned by runRoad. No time or RNG is consumed.
export function applyPassAction(s: State, action: PassAction) {
  const r = s.adventure.road,
    key = solutionFor(action)!,
    plan = passSolutions[key];
  if (action === plan.prepare) {
    r.prepared = key;
    r.result = plan.finding + " 尚未动手，也可另寻办法。";
    return;
  }
  s.stones -= { medicine: 4, sword: 8, array: 6 }[key];
  if (key === "medicine") s.herbs -= 6;
  r.solution = key;
  r.passed = true;
  r.stage = "beyond";
  r.result =
    {
      medicine:
        "你将六株灵草的药气渡入根脉，镇风草重新攀住石阶。青嶂俯身扶起第一位过关的药工，答应把空亭改作药站。窄径留住了草木与旧刻痕，货车仍需绕行。",
      sword:
        `你一剑截开风脉，碎石与旧刻痕一同落入云海。第一辆药车驶过新路，${roadGuide(s)}向你挥手；青嶂默默收起茶碗，转身为商队检查崖边。他仍守这条路，却不再请你坐下。`,
      array:
        `你把错位的灵脉重新接回，青嶂敲杖三声，风壁在约定的节拍里打开。${roadGuide(s)}在图上写下等候时刻。旧名字留在原处，但想赶路的人必须等一等。你记下了归阵手法。`,
    }[key] + " 这条归路的变化已记入本世，不能更换解法。";
}
export function passEcho(
  s: State,
): { body: string; quote: string; name: string; image: string | null } | null {
  const r = s.adventure.road;
  if (!r.passed || r.stage === "camp" || r.solution === "none" || r.solution === "legacy")
    return null;
  const market = r.stage === "market",
    pavilion = r.stage === "lookout";
  const body = {
    medicine: market
      ? "药摊新添了送往青嶂关的药箱。药工说，青嶂已经把空亭改成药站；货车仍绕山走，挑担的人却有了歇脚处。"
      : pavilion
        ? "油灯旁压着一张药站位置图。挑担的人把扁担放在门外，想问清下山时哪边可以落脚。"
        : "活过来的镇风草连成一条窄径。青嶂在旧亭里替药工换药，石阶上的旧名字仍清晰可见。远处货车沿山下长路绕行。",
    sword: market
      ? `地图摊旁停着第一辆满载药材的货车。${roadGuide(s)}组织起直达青嶂关的商队，另用一页纸记下无法复原的刻痕。`
      : pavilion
        ? "栈道尽头有刚卸过货的车辙。守簿人找出一张照旧刻痕画的残图，想问还有哪些标记可用。"
        : "货车驶过斩开的风口。旧阵已经沉入云海，青嶂为后来人补好护栏，见你回来只点了点头，没有摆出茶碗。",
    array: market
      ? `${roadGuide(s)}在航图旁挂出通行时刻。药队按时集合，也有赶路人不耐烦地等候；旧阵的约定已经成了山下人的日常。`
      : pavilion
        ? "亭里的旅人核对下次开关的时刻。有人借等候喝完一碗茶，有人焦急踱步，石阶上的旧名字依然完整。"
        : "青嶂敲杖三声，药队随阵门开合依次过关。你留下的时刻刻在新石牌上，与旧名字并排；错过的人在亭中等候。",
  }[r.solution];
  const quote = {
    medicine: market
      ? "你留下的药站开始接人了。车走得慢些，挑担的人却少受些伤。"
      : "我替挑担的人换药，才知道从前绕山那条路有多磨脚。你也歇歇，来喝碗茶。",
    sword: market
      ? "这一车能多送不少药。可山上的名字，我只能记下还认得的那些。"
      : "车过得去了。下去的时候扶着新栏，那几个转角还是陡。茶……今日没烧。",
    array: market
      ? "时刻都写在图角了。卯时那队赶不上，只能在亭里多歇一阵。"
      : "三声杖响，阵门就开。等这队人过去，来把那壶茶喝完。",
  }[r.solution];
  return {
    body,
    quote: pavilion ? pavilionKeeperLine(r) : quote,
    name: market ? roadGuide(s) : pavilion ? "守簿人" : "青嶂",
    image: pavilion
      ? null
      : market
        ? guideActor(s) ?? "/characters/yuqing.jpg"
        : "/characters/qingzhang.jpg",
  };
}
