import { roadKeeper } from "../origin-road/keepers";
import { originDeadline } from "../origin-road/window";
import type { State } from "../world";
import type { ResourceRoute } from "./growth-state";

export type RoadMethod = "divideBed" | "cutBed" | "doubleLine" | "singleLine" | "hireCart" | "restoreWay";

interface Offer {
  method: RoadMethod;
  label: string;
  choice: "careful" | "swift";
  months: number;
  basePrice: number;
  result: string;
}

interface Encounter {
  route: "estate" | "frontier";
  mark: string;
  observation: string;
  speaker: string;
  speech: string;
  offers: Offer[];
}

export function originEncounter(s: State): Encounter | undefined {
  const q = s.foundationJourney, road = s.qiJourney.originRoad;
  const estate = s.path === "wood";
  const route = estate ? "estate" : "frontier";
  const progress = q.growth.routes[route];
  if (!road || s.realm !== 1 || q.location !== route || q.ferry < 4 || q.duel ||
      s.secretPact.site !== "away" || progress.prepared || progress.choice) return;
  if (!road.outcome) {
    const late = s.month > originDeadline(road);
    return {
      route,
      mark: estate ? "压在渠下的旧篓" : "淤沙里的断缆",
      observation: (estate
        ? "半个月牙露在淤泥外。篓口那条青布已褪成了灰白。"
        : "断缆上的刻痕还在。你拎起缆头，沙里滚出一枚哑了的铜哨。") +
        (late ? "旧约已过。" : "旧约的日子还没过，你已先行筑基。"),
      speaker: estate ? "守渠药工" : "值渡舟子",
      speech: estate
        ? "阿禾？从我接这班起，就没人在这儿应过这个名。要护住根床，得从上头一道一道清下来。"
        : "簿上石九那一栏是空的。两边的旧桩都埋了，你若肯等，咱们趁落潮往外挖。",
      offers: [{
        method: "restoreWay", label: estate ? "跟药工逐段清渠" : "跟舟子趁落潮掘桩",
        choice: "careful", months: 3, basePrice: 0,
        result: estate ? "第三道淤泥起尽，水绕过根床。旧篓洗干净了，药工把它倒扣在渠边。"
          : "挖到第三次落潮，旧桩终于出水。两岸拉起回缆，舟子把那枚铜哨挂在了桩头。",
      }],
    };
  }
  if (road.decided === undefined || road.decided > s.month) return;
  if (road.outcome === "cash") return {
    route,
    mark: "货栈留底的路引",
    observation: estate ? "当年交给行商的路引拓在车板上。药谷那头盖着货印，遮了半个月牙。"
      : "货栈把当年收来的路引刻上了舷板。刻痕到断缆处就折向内湾。",
    speaker: "押运行商",
    speech: estate ? "旧票兑过银钱了。你要赶这一趟，车上还有个空位。走近道，下面那垄就得让给车轮。"
      : "这份路引我们收过。过缝的货船还剩一个位，送进不送出。回程得另寻门路。",
    offers: [{
      method: "hireCart", label: estate ? "付车钱走近道" : "付船资随货过隙",
      choice: "swift", months: 0, basePrice: 8,
      result: estate ? "药车碾平了最外一垄。掌柜在当季的单子上划去一行。"
        : "船过裂隙，舷板上的货印一暗。身后的水路合了起来。",
    }],
  };
  const { keeper, inherited, retired, roster } = roadKeeper(s);
  if (estate && road.outcome === "root") return {
    route, mark: "刻着半个月牙的药篓",
    observation: roster ? "药工从旧谱里取出一块竹片。名下添了几代人的朱印，半个月牙早磨没了棱。"
      : retired ? "一位白发婆婆坐在渠边，教徒弟认半个月牙。她忽然撇下竹片，朝你腰间的药囊指了指。"
      : inherited ? "新篓上缝了一块旧竹片，半个月牙磨得发白。年轻药工解开额边的青布。"
      : "来人额间系着青布。那只刻着半个月牙的药篓里，几绺新根穿过了篾缝。",
    speaker: keeper,
    speech: (roster ? "谱上记着，药谷涨水那年，您救了背篓的人。"
      : retired ? "这针脚我认得。药谷那回你一手托篓，一手还拽着我。如今换我徒弟托这头了。"
      : inherited ? "师父说，当年在药谷，您把人和这窝根一起拉了上来。"
      : "药谷那回，您一手托住篓底，一手还拽着我。") +
      "肯等一茬新须，就分水养根。赶路的话，贴着老根下刀。",
    offers: [
      { method: "divideBed", label: "托起篓底，分水养根", choice: "careful", months: 1, basePrice: 0,
        result: "你将两条细渠引到篓下。等白须扎稳，药工抽掉了垫在根床下的竹篾。整垄苗都立住了。" },
      { method: "cutBed", label: "沿篓边切下熟根", choice: "swift", months: 0, basePrice: 0,
        result: "篓边的根须应声而断。药工收起余苗，给空出来的半垄盖上湿苔。" },
    ],
  };
  if (!estate && road.outcome === "chase") return {
    route, mark: "铜哨下的断缆",
    observation: roster ? "新渡头上，铜哨传过几代，旧断缆上的刻痕一式不差地抄在了船簿里。"
      : retired ? "白眉老翁坐在岸上剥缆皮，把铜哨递给掌舵的年轻人。见你来，他拿指节叩了两短一长。"
      : inherited ? "年轻舟子把铜哨从腰间解下。褪色的断缆上，旧刻痕旁又添了一道新痕。"
      : "舟子抬手，腰间的铜哨撞上船舷。那截带刻痕的断缆还绕在他臂上。",
    speaker: keeper,
    speech: (roster ? "船簿上，您截住断缆贼的那页还在。"
      : retired ? "您追上那贼时，我连哨都吹不响。如今这帮小子，个个吹得比我响。"
      : inherited ? "师父说，您截住断缆贼那天，水都灌进哨里了。"
      : "您追上那贼时，我呛了一肚子水，吹不响这哨。") +
      "听好，两短一长。头一声就松手，您能借浪过去。等对岸也回一声，咱们把两头都系牢。",
    offers: [
      { method: "singleLine", label: "第一声松缆，借浪入隙", choice: "swift", months: 0, basePrice: 0,
        result: "哨声刚起，你松开缆头。水浪把你送进裂隙，回流随即卷走了脚下的缆索。" },
      { method: "doubleLine", label: "等对岸回哨，布下双缆", choice: "careful", months: 1, basePrice: 0,
        result: "潮水落到旧刻痕下，远处终于响起回哨。你扣紧两枚铜楔。双缆绷直，来回都能借力。" },
    ],
  };
}

export function originOffer(s: State, route: ResourceRoute, method: string) {
  const encounter = originEncounter(s);
  return encounter?.route === route ? encounter.offers.find(offer => offer.method === method) : undefined;
}
