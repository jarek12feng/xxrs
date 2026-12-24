import type { State } from "../world";
import type { NascentJourney } from "./state";
import { materialsDue, veinSaving } from "./works-state";
import { worksTerms, type WorksPlan } from "./works-state";
import { firstLampEnd, lockWindow, surveyNeeded, worksFailureObservation, worksSites, type WorksMove } from "./works-rules";

const money = (n: number) => n.toLocaleString("zh-CN");
const plans = { planLamp:"lamp", planLocks:"locks", planBeacon:"beacon" } as const;
const purpose: Record<WorksPlan,string> = {
  lamp:"在梨园把故乡、药畦的断点分段接续，观察哪一岸先失水。",
  locks:"在古渡和接舟侧堤试两艘空船，量出闸工能沿用的行船间隔。",
  beacon:"在云外炉台和旧闸间送回信物，撤去主标后检验自己可用的归刻。",
};

export function worksGoal(j: NascentJourney) {
  const w = j.works;
  if (!j.gate.solved) return "";
  if (w.complete) return j.growth.cultivation === 1799
    ? "样图已试过。回古渡静室，在蒲团上合脉收功。"
    : "初阵已成。回静室神游界外，婴元至1799，便可合脉归一。";
  if (w.plan === "none") return "古渡试航石埠压着三张样图。舟师交叠双手，向你一揖。「前辈，您若有朝一日过了天门，这阵还能撑多久？」";
  const t = worksTerms(w.plan);
  if (!w.paid && j.skyRoad?.includes("skyWall")) return `以界骨定《${t.name}》阵基，无须灵石。试阵需 ${t.months} 个月。`;
  if (!w.paid) return `照《${t.name}》试做一回，首期尚需阵材折合 ${money(materialsDue(t.cost, w, j.skyRoad?.includes("skyWall")))} 下品，动工需 ${t.months} 个月。`;
  if (w.installed < t.months) return `《${t.name}》的料已备齐。古渡还要做 ${t.months-w.installed} 个月。`;
  if (w.failed) return worksFailureObservation(j) + "在原处花一个月调准即可。装好的器件不用拆，旧刻度还在，也不用再付料钱。";
  if (w.plan === "lamp") {
    if (!w.phase) return "梨园的一对支脉灯对着故乡与药畦，小试先看主阀落下时哪头先暗。";
    if (w.phase === 1) return firstLampEnd(j) === "near" ? "梨园近灯先熄，远灯还拖着一尾余光。" : "药畦远灯已暗，近旁的灯芯还有一点红。";
    return firstLampEnd(j) === "near" ? "近灯已经稳住。远处药畦那盏灯仍在发抖。" : "药畦远灯已经稳住，梨根边还没有水。";
  }
  if (w.plan === "locks") return w.phase ? (lockWindow(j) === 3 ? "下闸刻漏上，第一舟进喉为零，尾涡的青泥线一直压到第二格末，第三格才露干桩。下一个潮头已在桩外抬起。" : "下闸刻漏上，首舟尾涡第一格末已退，第二格露出干桩。第三格的泥痕横压过桩脚，那里已退成浅滩。") : "古渡小闸中并排系着两艘压石空舟，白漆尾尺在第一艘船上。";
  return ["云外炉台上有一枚回信银叶，可以亲自把一道神念送出去。","主灯照着去路。旁架的暗星已错开半寸，云上还没有独立的归标。","副标上已有星刻。主灯仍亮，银叶上两束光还分不开。","主灯熄了，原位尚有残影，旁架的暗刻在隔云应答。"][w.phase] ?? "";
}

export function worksActions(s: State): {kind:WorksMove; label:string; detail:string}[] {
  const j = s.nascentJourney, w = j.works;
  if (!j.gate.solved || w.complete) return [];
  const actions: {kind:WorksMove; label:string; detail:string}[] = [];
  function add(kind: WorksMove,label:string,detail:string) {
    const places: readonly string[] = worksSites[kind];
    if (places.includes(j.location)) actions.push({kind,label,detail});
  }
  if (!w.paid) {
    for (const kind of Object.keys(plans) as (keyof typeof plans)[]) {
      const plan = plans[kind], t = worksTerms(plan);
      if (w.plan !== plan) add(kind, `拟《${t.name}》`, `${purpose[plan]} ${j.skyRoad?.includes("skyWall")?"界骨可定阵":"回静室取界骨或备齐"+money(materialsDue(t.cost,w))+"下品阵材"}，试阵 ${t.months} 个月。归一后可往逆流天河取源水代替余料。定阵前可换图。`);
    }
    if (w.plan !== "none") {
      const t = worksTerms(w.plan), months = surveyNeeded(s);
      if (months) add("surveyWorks", `引地脉代阵材`, `每月引一脉，省下价值 ${money(veinSaving)} 下品的阵材。仅抵首期，补足所缺或遇事即停。`);
      add("fundWorks", `定《${t.name}》一期阵基`, j.skyRoad?.includes("skyWall") ? "埋下界骨，首期无须灵石。定阵后不可换图。" : `首期需 ${money(materialsDue(t.cost,w))} 下品。也可回静室神游天外断层，取界骨代阵材。定阵后不可换图。`);
    }
    return actions;
  }
  if (w.plan === "none") return actions;
  const t = worksTerms(w.plan);
  if (w.installed < t.months) {
    add("buildWorks","布下第一重阵眼",`已装配 ${w.installed} / ${t.months} 月。遇事离开可从已完工处接续。`);
    return actions;
  }
  if (w.failed) {
    if (j.location === t.site) add("repairWorks","重新校准器件","花一个月调准此处。船签和装好的器件都留着，不用再付料钱。");
    return actions;
  }
  if (w.plan === "lamp") {
    if (!w.phase) add("closeLampValve","暂封一缕支脉","只截此处的一股细流，看两盏灯哪头先失压。");
    else {
      add("graftNear","接梨园近根","从故乡根床近端续入一缕支流。");
      add("graftFar","接药畦远根","把这一股压差引到远处药畦。");
    }
  } else if (w.plan === "locks") {
    if (!w.phase) add("launchGaugeBoat","分念随量潮舟入闸","上游闸工守着第二只，等待下游灯号；你能循原试航路赴接舟岸量尾涡。");
    else {
      add("releaseEarly","隔两格刻漏举灯","首舟入闸时开漏。隔两格从下游给灯，由上游闸工解开第二只舟。");
      add("releaseAfterBell","隔三格刻漏举灯","守住下闸刻漏，多等一格再让上游放第二只舟。");
    }
  } else if (!w.phase) add("sendToken","送银叶问路","将可辨认的回信银叶随神念送出炉台，观察主标旁的星位。");
  else if (w.phase <= 2) {
    if (w.phase === 1) add("setSpareMark","在暗星另刻副标","旁架轻晃，照着与你起程时相差半寸的一颗星。");
    add("removeMainMark","撤去原坐标","原位还亮着，只有撤下主灯才能验出这一程是否有别的归路。");
  } else {
    add("recallByMain","循亮处收回银叶","主标已经撤去，原位仍留着一道明亮的旧影。");
    add("recallBySpare","循副标错刻收念","副架的光比炉沿旧影晚了半息。");
  }
  return actions;
}
