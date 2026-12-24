import { cartMark, escort, returns } from "./cart-legacy";
import type { State } from "../world";
import { confirmUnityPreparation } from "./growth";
import { canReachGate, surveyComplete } from "./gate-state";
import type { JourneyPlace, NascentJourney } from "./state";

export const gateSites = {
  visitGate:["ferry"], halfOpen:["gate"], haulGateBoat:["gate"], brakeGate:["gate"], shieldGateBank:["gate"],
  saveDial:["gate"],saveHull:["gate"],bringBackFloat:["gate"],
  hookRidgeSkiff:["gate"],throwRidgeCrest:["gate"],liftRidgePilot:["gate"],readSkiffDial:["gate"],
  readGateNear:["ferry"], readGateFar:["trialBank"], readGateArchive:["gate"],
  salvageBoatGauge:["trialBank"], rubGateCopy:["steles"], recoverLampLog:["ferry"], soundSideVein:["valley","orchard"],
  traceSideVein:["gate"], blameDarkBank:["gate"], blameOpenGate:["gate"], prepareUnity:["home"],
} satisfies Record<string, JourneyPlace[]>;
export type GateMove = keyof typeof gateSites;
export const isGateMove = (kind: string): kind is GateMove => Object.hasOwn(gateSites,kind);

export function gateScene(j: NascentJourney) {
  const nearDark = j.voyage.bank === "ridge";
  const nearName = "古渡", farName = nearDark ? "青嶂背水湾" : "药乡旧堤";
  const site = nearDark ? "valley" as const : "orchard" as const;
  const veinName = nearDark ? "断潮山药谷的根泉" : "旧梨园的根井";
  const near = nearDark ? "古渡三架岸灯从临江一架起先后失色，三格水线仍在原处。" : "古渡水尺仍是两格，三架灯从头至尾都亮着。";
  const far = nearDark ? "青嶂尺仍湿一格，峡口灯照常应答，连灯芯也没有摇动。" : "药乡零格尺露在泥上，守堤三灯逐盏发青，油还浮在灯盏里。";
  const vein = nearDark ? "药谷根泉本在石缝之下。如今白砂被从底下顶起，新泥在第六道根节留了圈印。" : "梨园井绳原垂在第三节干根下。根井从下向上涌泥，涨印爬过了第六道活根。";
  return { near, far, vein, nearDark, site, farName, nearName, veinName };
}

const copies:Record<GateMove,[string,string]> = {
  visitGate:["循旧航图赴天门","从古渡踏虚至旧界闸外门。起航与接舟的两份水签还在。"],
  halfOpen:["把旧闸抬至半齿","将两岸水签嵌入轴槽，本体举闸，神念沿上次的航路眺望两岸。闸动后要亲手收拾最先到来的逆潮。"],
  haulGateBoat:["先撤探舟","牵船离开磨盘水，保住舟和船工。放掉手里的刻尺，近岸的测针会碎。"],
  brakeGate:["先将门轴刹住","以身顶住闸牙，留下完整的停闸刻度。骤合的石叶会遮住旧档末行，探舟搁上浅滩。"],
  shieldGateBank:["先定域护住岸民","张开小域护住岸工与灯架。失去神念照应的远岸浮标将被卷走。"],
  saveDial:["弃艇接盘",""],
  saveHull:["卸盘回舟",""],
  bringBackFloat:["请学徒循回汊找浮标","空艇吃水浅，能沿石牙背后的红叶钻进窄汊。"],
  hookRidgeSkiff:["让锚爪顺桩背下沉","等小舟掠过桩侧，把双股锚索抛给掌尺人；缆头一旦吃住，须放手将锚索留给这条舟。"],
  throwRidgeCrest:["向白浪迎头投锚","抢在小舟撞到桩头以前，把锚掷向浪脊，迎流绷紧系绳。"],
  liftRidgePilot:["提学徒离舟","让他扔下铜流盘，伸手抓住你。小艇一轻，便会翻进桩外的碎石滩。"],
  readSkiffDial:["校读救回的铜流盘","盘边的乌泥与盘心的红砂仍分着两层。可用它重建折针那一刻的顺序。"],
  readGateNear:["查看古渡水尺与灯芯","站在起航岸，将闸动那一刻的湿印、灯油与试航时亲签的水位并排比照。"],
  readGateFar:["踏查接舟岸的潮桩","沿原先接回空舟的岸线走到潮桩，取一处没有被浪头涂去的水位。"],
  readGateArchive:["翻开封闸旧档","古档将江面水位和地脉承压分列两栏。旧测者的落笔处压着一道根痕。"],
  salvageBoatGauge:["从撤回的舟底取补尺","古渡的测针已折。船底还有放舟时画的朱线和闸动时沾上的河泥，幸存的船工能指出哪一条在先。"],
  rubGateCopy:["去外碑拓旧档末行","闸内档页的下半截被石叶封住。碑林边桩留着守闸人异地刻下的副本。"],
  recoverLampLog:["对照两岸递来的更签","远岸浮标被卷走。古渡灯房仍保存彼岸在闸响时发来的换更签，灯工还认得它的先后。"],
  soundSideVein:["将测针沉到活根下面","上面是江水的涨落，活根下面却另有一股推力。用针比较它与旧刻的高度。"],
  traceSideVein:["循支流活根重合两岸水签","以两岸原水位、灯火、活脉的反向压痕和旧档重演开门时的流向。"],
  blameDarkBank:["把失压记在灯灭的一岸","检验闸门是否直接吸干了失灯一岸的江水。"],
  blameOpenGate:["沿门缝向天外追压","检验消失的灵压是否全从门缝逸出了人界。"],
  prepareUnity:["归一准备 · 合脉收功","照着试过的样图运气，稳住第一缕真息，便可接着修炼。"],
};

export function gateActionCopy(s: State, kind:GateMove):[string,string] {
  const j = s.nascentJourney;
  if (kind === "saveDial" || kind === "saveHull") {
    const mark = cartMark(s)!;
    const dial = kind === "saveDial";
    const finish = dial ? returns.discern : returns.guard;
    const rescue = dial
      ? "你托人，他拆盘。艇碎。" + (j.gate.response === "boat" && !j.gate.backup ? "铜盘可补折针。" : "")
      : "你分水，他卸盘。盘沉。" + (j.gate.response === "bank" && !j.gate.backup ? "轻舟能追浮标。" : "");
    const prior = j.people?.memories?.includes("ruler") ? "改接" : "可接";
    return [mark.sign + " · " + copies[kind][0],
      rescue + "劫云「" + escort[mark.opening].name + "」下合" + prior + "「" + finish.name + "」，" + finish.hint + "。"];
  }
  const field = gateScene(j);
  if (kind === "soundSideVein") return ["测"+field.veinName, copies[kind][1]];
  return copies[kind];
}

export function gateError(s: State, kind:GateMove):string {
  const j = s.nascentJourney;
  const g = j.gate;
  if (!canReachGate(j)) return "须亲自接回试航空舟，并在静室习得后期定域，才能承住半齿闸门。";
  if (kind === "visitGate") return "";
  if (kind === "prepareUnity") return j.growth.cultivation >= 1800 ? "你已照着样图行过气，稳住了第一缕真息。" :
    !g.solved || !j.works.complete ? "先查清当年为何封闸，再去古渡挑一张样图，亲手试一回。" :
    j.growth.cultivation !== 1799 ? "婴元须积至1799再在静室收功。" : "";
  if (kind === "saveDial" || kind === "saveHull")
    return g.ridgeSkiff !== "drifting" || !cartMark(s) ? "须在急流中认出郁青药车留下的旧手势。" : "";
  if (kind === "bringBackFloat")
    return g.ridgeSkiff !== "hull" || g.response !== "bank" || g.backup ? "须有卸过铜盘的轻舟，且远岸仍缺失标的记录。" : "";
  if (kind === "hookRidgeSkiff" || kind === "throwRidgeCrest" || kind === "liftRidgePilot") {
    if (g.ridgeSkiff !== "drifting") return "第二艘测流艇眼下没有待接的急索。";
    if (kind !== "liftRidgePilot" && j.voyage.ridgeAnchor !== "kept") return "豁齿铁锚已经留在青嶂接舟的石喉。";
    return "";
  }
  if (kind === "readSkiffDial") return (g.ridgeSkiff!=="moored" && g.ridgeSkiff!=="dial") || g.response!=="boat" ? "须是折断起航岸测针后，又将铜流盘救回。" :
    g.backup ? "缺失的时序已经补回航册。" : "";
  if (g.ridgeSkiff==="drifting") return "门脚还有一艘失控的测流艇，掌尺学徒正在等绳。";
  if (kind === "readGateArchive") return g.archive ? "记着水位和地脉变化的旧档已收入航册。" : "";
  if (kind === "halfOpen") return g.opened ? "旧闸已经抬过一次。两岸的水痕还在，不能再开。" : "";
  if (kind === "haulGateBoat" || kind === "brakeGate" || kind === "shieldGateBank")
    return !g.opened ? "闸仍合着。" : g.response !== "none" ? "浪头已过，当时只有一次抢先出手的机会。" : "";
  if (g.response === "none") return "先在旧界闸亲自半开天门，守住眼前急变，再来测它的余痕。";
  switch (kind) {
    case "readGateNear": return g.nearRead ? "古渡岸样已收。" : "";
    case "readGateFar": return g.farRead ? "接舟岸样已收。" : "";
    case "soundSideVein": return j.location !== gateScene(j).site ? "支汊流往另一处，眼前的根床未受这次回压。" :
      g.veinRead ? "活根下的压痕已经留样。" : "";
    case "salvageBoatGauge": case "rubGateCopy": case "recoverLampLog":
      if (g.backup) return "已有第二份实物补全了缺掉的记录。";
      return ((kind === "salvageBoatGauge" && g.response === "boat") ||
        (kind === "rubGateCopy" && g.response === "brake") ||
        (kind === "recoverLampLog" && g.response === "bank")) ? "" : "这份材料补不了当时缺失的那一项。";
    default:
      if (g.solved) return "两岸与旧档已经合证。";
      if (!g.nearRead || !g.farRead) return "放舟时量的水位已不准了。到古渡和这回接舟的岸边，各量一次。";
      if (!g.veinRead) return "岸水没有补上这段落差，还须沿支汊查验"+gateScene(j).veinName+"。";
      if (!g.archive) return "还需查验闸内封存的原始记录。";
      if (g.backup) return "";
      return (g.ridgeSkiff==="moored" || g.ridgeSkiff==="dial") && g.response==="boat" ? "还缺折针的第二份实物。闸下测流艇的铜盘刚从逆潮里回来，接舟岸的探舟底也留有泥印。" : "应急时遗失的那份记录，尚缺异地的第二来源。";
  }
}

export function gateMoves(s:State):GateMove[] {
  const j = s.nascentJourney;
  if (!canReachGate(j)) return [];
  return (Object.keys(gateSites) as GateMove[]).filter(kind =>
    (gateSites[kind] as JourneyPlace[]).includes(j.location) && !gateError(s,kind) &&
    (!j.gate.opened || j.gate.response !== "none" || ["haulGateBoat","brakeGate","shieldGateBank"].includes(kind)));
}

export function ridgeSkiffTell(j:NascentJourney, sign?:string) {
  if (sign) return "学徒举起刻着歪药篓的尺。「前辈，照尺上的样子来！」你认出郁青当年在青嶂记下的「" + sign + "」。桩头白沫直撞石牙，桩背红叶倒卷。" +
    (j.voyage.ridgeAnchor === "kept" ? "豁齿锚还在腰间。" : "铁锚已留在青嶂。");
  return "外汊又横出一艘细窄的测流艇。掌尺学徒压着铜流盘，桩头一团白沫直撞石牙，桩背却有红叶倒贴回艇尾。" +
    (j.voyage.ridgeAnchor==="kept" ? `那道红叶拐回的弯，像在青嶂${j.voyage.ridgeSurvey?.turn==="middle"?"中":"南"}桩后亲自引车过水的回弯。腰间豁齿铁锚还挂着双股索。` : "腰间的双股索只剩割口，铁锚还咬在青嶂石喉。");
}
export function ridgeSkiffRecord(j:NascentJourney) {
  const g = j.gate;
  if (g.ridgeSkiff === "dial") return j.location === "trialBank" || j.growth.cultivation >= 1800
    ? "岸簿里夹着铜盘的拓样。窄艇折在闸下，此后每一只新盘都换了活扣。"
    : "学徒把抢回的铜流盘搁在石阶上，往水里指了指。水面只剩半截横梁。" + (g.response === "boat" && !g.backup ? "盘盖还没揭，可校读折针时序。" : "");
  if (g.ridgeSkiff === "hull") return j.location === "trialBank" || j.growth.cultivation >= 1800
    ? "那年卸盘的窄艇后来专走浅汊。每逢换班，新人都要把空艇划过那排石牙。"
    : "学徒用篙勾住石阶。舟梁上只剩一只空盘座。" + (g.response === "bank" && !g.backup ? "「前辈，浮标卡在浅汊里！我这船进得去。」" : "");
  if (j.location==="trialBank") {
    const seal="接舟岸的平安簿上，夹着旧闸捎来的掌尺人手印。";
    if (j.gate.ridgeSkiff==="moored") return seal+"水签背面拓着铜流盘的辐纹，旁注记着窄艇仍用那枚豁齿锚系在闸下。";
    if (j.gate.ridgeSkiff==="dragged") return seal+"失物栏里并排记着窄艇、铜流盘和那枚落进白水的豁齿铁锚。";
    if (j.gate.ridgeSkiff==="cutLoose") return seal+"翻碎的窄艇和铜流盘留在旧闸碎石滩。"+(j.voyage.ridgeAnchor==="kept" ? "副簿记着那枚豁齿锚还在岸库。" : "青嶂石喉边，旧锚索割开的两股麻尾还露在水外。");
  }
  if (j.growth.cultivation >= 1800) {
    if (j.gate.ridgeSkiff==="moored") return "换班簿里收着掌尺学徒当年的手印。后来人仍在那只铜流盘边添水签，图角画着保住窄艇的闸下锚位。";
    if (j.gate.ridgeSkiff==="dragged") return "当年的学徒在归岸簿上亲按了手印。那一夜的窄艇、豁齿锚与铜流盘，三件都列在失物栏。";
    if (j.gate.ridgeSkiff==="cutLoose") return "掌尺人平安归岸的手印还在。窄艇与铜流盘列入碎滩失物簿，" + (j.voyage.ridgeAnchor==="kept" ? "豁齿锚另记在岸库。" : "唯一的铁锚先已下在青嶂石喉。");
  }
  switch (j.gate.ridgeSkiff) {
    case "moored":return "掌尺学徒蹲在救回的窄艇上，铜流盘还钉在横梁。艇边那根双股索一直系到闸脚，豁齿铁锚拿去给它压流了。";
    case "dragged":return "掌尺学徒在岸上晾着湿衣，侧艇只漂回半截横梁。铜流盘同豁齿铁锚一道沉进了白水石牙。";
    case "cutLoose":return "掌尺学徒已上岸，翻碎的窄艇和铜流盘留在了乱石下。" + (j.voyage.ridgeAnchor==="kept" ? "你没动那枚豁齿铁锚；双股索还盘在岸架上。" : "青嶂当初系舟的石喉还绷着半根索，豁齿铁锚仍在那里。");
    default:return "";
  }
}
export function resolveGate(s:State, kind:GateMove):string {
  const j = s.nascentJourney;
  const g = j.gate, field = gateScene(j);
  const nextFromFar = () => g.nearRead && !g.veinRead && g.backup
    ? `江面没有移低。循灯回古渡石埠，再沿支流去查${field.veinName}。` : "";
  let nextSurge="";
  if (j.voyage.ridgeAnchor && (kind==="haulGateBoat" || kind==="brakeGate" || kind==="shieldGateBank")) {
    g.ridgeSkiff="drifting";
    nextSurge=ridgeSkiffTell(j);
  }
  switch (kind) {
    case "halfOpen":
      g.opened = true;
      return "本体将闸齿举过半线。"+field.near+field.far+"脚底忽然向上一顶。探舟甩横，铁闸猛落，岸工还没来得及下灯架。";
    case "haulGateBoat": g.response="boat"; return "你松开刻尺，把探舟和两名舟工拉出涡眼。针在门石上折成两截。船工从舟腹抹下一线朱泥：“到了接舟岸，翻过来看便知道水从哪里来。”"+nextSurge;
    case "brakeGate": g.response="brake"; return "你用肩抵死门轴，闸盘在半齿处刻下一道清晰的止痕。探舟搁浅，旧账末行被石叶压住。值闸人抬手拦住来翻书的人：“别往叶底伸手！这一页在外碑也刻过。”"+nextSurge;
    case "shieldGateBank": g.response="bank"; return "小域笼住灯架和惊退的岸工，最后一人顺梯着地。远岸的标旗打了个旋就沉没。最后下梯的岸工扶住灯架：“标旗没了。快送句话到灯房，把两岸的更签都留下！”"+nextSurge;
    case "saveDial":
    case "saveHull":
      g.ridgeSkiff = kind === "saveDial" ? "dial" : "hull";
      return cartMark(s)!.action + (kind === "saveDial"
        ? "你以神念托住学徒。盘扣一松，窄艇便在脚下撞碎了。"
        : "你分开两道逆潮。他一脚蹬掉盘座上的铜盘，船底擦着石牙一跃而过。") + ridgeSkiffRecord(j);
    case "bringBackFloat":
      g.skiffProof = "float";
      g.backup = true;
      return "窄艇横着钻进石缝。学徒勾回半根浮标，标尾缠着两色灯穗。你拨开湿线，照着绳结补上远岸应灯的次序。";
    case "hookRidgeSkiff":
      g.ridgeSkiff="moored";
      return "锚爪随桩影下沉，背水把船尾送回索边；学徒抓绳绕紧横梁，带着铜流盘靠向内岸。"+ridgeSkiffRecord(j);
    case "throwRidgeCrest":
      g.ridgeSkiff="dragged";
      return "迎流的锚爪刮过白石，连索带走了横梁。你将学徒从浪下托起，钉住铜盘的那半条艇已被冲碎。豁齿铁锚也没拉回来。";
    case "liftRidgePilot":
      g.ridgeSkiff="cutLoose";
      return "学徒松开测盘，把手递给你。神念将他拽上岸，身后的桩牙随即划穿小艇。"+ridgeSkiffRecord(j);
    case "readSkiffDial":
      if (g.ridgeSkiff === "dial") g.skiffProof = "dial";
      g.backup=true;
      return "学徒揭开盘盖。先到的乌泥沿舟首向尾，后涌的红砂从底孔顶上盘心。你将两层泥痕依次拓下，补齐近岸折针缺掉的时序。两岸的水位仍须实地量。";
    case "readGateNear": g.nearRead=true; if (g.skiffProof === "dial") return field.near + "你把学徒拆下的铜盘贴上原钉，红砂恰好越过最后一道湿线。"; if(j.oldSites?.needle) return field.near+"你将完整测针的泥线同原钉相对，逆潮起落的时序都在。"; return field.near + (g.response === "boat" ? (g.backup ? "石埠原钉留下的湿线，与舟上的泥痕和起航水签合在一起，正好补全折针的刻度。" : "刻尺碎了，只能先录石埠上不会走移的原钉水痕。") : "你取下旧钉旁的湿痕，与放舟时的近岸水签并收。");
    case "readGateFar": {
      g.farRead = true;
      const reading = g.response === "bank"
        ? g.skiffProof === "float" ? "学徒捞回的半根浮标上，灯穗的湿线正对着桩上的刻度。" : g.backup ? "浮标已失，石桩上的水位与灯房两张更签对得上。" : "浮标已失，石桩仍留下实地水位；彼岸回应的先后还得查更签。"
        : "你蘸下桩边的新泥，与当日接舟所记的刻度完全相合。";
      const next = g.response === "boat" && !g.backup
        ? "还可在接舟缆桩查舟底的朱线与泥痕，补齐折针的刻度。"
        : nextFromFar();
      return field.far + ridgeSkiffRecord(j) + reading + next;
    }
    case "readGateArchive": g.archive=true; return "封闸簿上，江尺与根针分作两栏。末次通行，舟过而江面未降。" + (g.response === "brake" && !g.backup ? "骤合的门叶压死那一页的下半截，根针一栏只读得到第三节。档页夹缝里有副刻所在的外碑编号。" : "根针却从第三节蹿到第六节。旁注留了半句：“再开一次，下一季的根……”");
    case "salvageBoatGauge": g.backup=true; return "两名舟工把你先前救下的船卯拆开。朱线是从古渡出发时划的，折针留下的青泥却来自根床深处。近岸测针损失的时序补齐了。" + nextFromFar();
    case "rubGateCopy": g.backup=true; return "外碑侧面有一行被磨浅的刻记：“两岸水尺俱平，根节先裂。”你取了拓片，与门轴停在半齿的痕迹对上，补回旧档末行。";
    case "recoverLampLog": g.backup=true; return "灯工取出两岸同刻传来的一对更签。浮标签虽沉，签上三短一长的灯号，还原了接舟岸回应和地脉顶起的先后。";
    case "soundSideVein": g.veinRead=true; return field.vein+"测针先被根底的灵流向上顶，岸水随后才拍下来。你把第六根节的泥封在旧签旁。";
    case "blameDarkBank": return "若江水被门吸走，灯灭一岸的旧湿线应当落下。你重合新旧两枚岸样，水线丝毫未挪；根下的压痕却比旧刻高。";
    case "blameOpenGate": return "你让一念沿门缝向外探，闸影外没有接住这股力的回声。门石内侧的刻线反倒一路向下，没入仍在生长的木根。";
    case "traceSideVein": g.solved=surveyComplete(g); return "两道江尺都守在试航旧数，"+field.veinName+"却把测针从第三节顶到第六节。灯灭是地脉被抽调时的表象，门承不住的灵压沿支流压进活根。当年封门，是为保下依脉而生的人与田。";
    case "prepareUnity": confirmUnityPreparation(j.growth, g.solved && j.works.complete); return "你在静室展开样图，指尖循着那条支脉慢慢移去。这一回，手指离了纸，真息还稳稳停在原处。婴元升至1800。待两岸都经得住灵压，方可归一。";
    default: throw new Error("行程须由到达结算完成。");
  }
}
