import { estateWard } from "../foundation-journey/estate-ward";
import { letterLesson } from "./letter-practice";
import { estateLift, liftedRootsResult } from "./estate-lift";
import { originOffer } from "./origin-encounter";
import { realmPrice, harvestMaterials, materialStock } from "../economy/realm";
import { activeCombatScale } from "../combat";
import { combatText } from "../combat/index";
import { backflowMonths, backflowResult, canReadBackflow, frontierChoices } from "./frontier-anchor";
import { routeCompanionPresent } from "./presence";
import { pactTrialComplete } from "../secret-pact/state";
import { snowHerbSaving, originFieldcraft } from "./fieldcraft";
import { packingMaterialSaving } from "../estate-life/benefits";
import { formatResourceAmount, formatStones, quoteSettlement, resourceNames, settleResources, type Resource, type ResourceAmounts } from "../economy";
import { hasEquippedRelic, inspectEquipment } from "../equipment";
import type { State } from '../world';
import type { JourneyAction, BattleId } from './state';
import { resourceRoutes, type ResourceRoute, hasSteady } from './growth-state';
export const rankMedicineStock = 8;
export const routeInfo = {
  estate: {name:'药庄养元',material:'养元药心',foe:'salamander',intro:'岑霁正在核对药性：成熟药心仍在药床深处，护圃阵旁盘踞着药泽玄鳞螈。',careful:'保全根床 · 灵草 3；后续药量保留',swift:'取成熟药心 · 不额外耗材；当季订单减量'},
  snow: {name:'雪线淬元',material:'寒髓晶',foe:'deer',intro:'霜角鹿守着采髓点。备好护寒物资，辨清蹄声与霜纹，逼退它后取晶。',careful:'绕行缓坡 · 多一月；交锋承伤 −2',swift:'抢过风口 · 节省一月；交锋承伤 +2'},
  frontier: {name:'古道归元',material:'归元阵髓',foe:'frontier',intro:'你将阵具平放在石槽边。回流抬起一角，又被你按了回去。外缘的踏罡彪循声转过头，身后的阵髓露出了半截。',careful:'修复回流支点 · 灵石 80；本路线外缘每次入场免补给',swift:'开单向裂隙 · 不额外耗材；外缘每次入场照常补给'},
} as const;
export type GrowthAction = Extract<JourneyAction, {kind:'routePrepare'|'routeChoose'|'routeProcess'|'routeRevisit'|'steadyStudy'|'rankGift'}>;
/** Auxiliary herbs to hand-process one main material; snow packing may reduce it. */
export const SELF_PROCESS_HERBS = 6;
export function isGrowthAction(a: JourneyAction): a is GrowthAction {
  return ['routePrepare','routeChoose','routeProcess','routeRevisit','steadyStudy','rankGift'].includes(a.kind);
}
export function routeForBattle(id: BattleId): ResourceRoute | undefined {
  return resourceRoutes.find(r => routeInfo[r].foe===id);
}
export function routeOrderStones(route: ResourceRoute, choice: "" | "careful" | "swift") {
  return realmPrice(route === "estate" && choice === "careful" ? 22 : 12, 1);
}
function growthReward(s: State, a: GrowthAction): ResourceAmounts {
  if (a.kind === "rankGift") return a.reward === "medicine" ? { ward: 2 } : { stones: 160, herbs: 4 };
  if (a.kind === "routeRevisit") return { stones: routeOrderStones(a.route, s.foundationJourney.growth.routes[a.route].choice) };
  return {};
}
export function growthQuote(s: State, a: GrowthAction) {
  const q=s.foundationJourney,g=q.growth;
  let stones=0,herbs=0,ward=0,contribution=0,months=1,error='';
  if (a.kind==='rankGift') {
    months=0;
    if (!['medicine','supplies'].includes(a.reward) || q.board.wins.length<3 || g.rankGift) error='入围前八后可择一领取一次补给';
    if (a.reward==='medicine' && materialStock(s,1)>1e9-rankMedicineStock) error ||= '灵蕴草超过可保存上限';
  } else if (a.kind==='steadyStudy') {
    if (!['medicine','practice'].includes(a.method) || q.cultivation<400 || !g.refined || hasSteady(q) || g.steadyStudy!=='none') error='灵元凝练、筑基后期后选择一种稳脉方法';
    else if (q.location !== (a.method==='medicine'?'estate':'frontier')) error='药庄可行功疗程，古道可独立调息';
    if(a.method==='medicine'){stones=18;herbs=2;}else {stones=4;months=3;}
  } else {
    const r=a.route;
    if(!resourceRoutes.includes(r)) return {stones,herbs,ward,contribution,months,error:'未知机缘路线',settlement:{cost:{},reward:{} as ResourceAmounts}};
    const p=g.routes[r];
    if(q.location!==r || q.ferry<4 || q.cultivation<200) error='完成离渡并修至筑基中期，到对应地点准备';
    if(a.kind==='routePrepare') {
      const road = originOffer(s, r, a.method);
      const lesson = a.method === "letter" ? letterLesson(s) : undefined;
      if(p.prepared || (!lesson && !road && !['supplies','service','relic','training','backflow','origin'].includes(a.method))) error='已完成准备，或准备方式无效';
      if(!lesson && r==='frontier' && Math.max(inspectEquipment(s, "sword").rank,inspectEquipment(s, "vial").rank)<2 && (!s.journey.main || s.growth.training[s.journey.main]<2)) error='古道需二阶灵器或通达主修，先到功法灵器准备';
      if (lesson) {
        if (lesson.route !== r) error ||= "洞府来信所学与此地不合";
        months = lesson.months;
      } else if(road) {
        months = road.months;
        stones = road.basePrice;
      }
      else if(a.method==='origin') {
        const craft = originFieldcraft(s);
        months = craft.months;
        if(craft.route !== r || !craft.count) error ||= '须' + craft.requirement + '，再到对应地点施展。';
      }
      else if(a.method==='backflow') {
        months=backflowMonths;
        if(r!=='frontier' || !canReadBackflow(s)) error ||= '须在古道岸边，凭雾林所学的逆水步辨流落足';
      }
      else if(a.method==='supplies'){herbs=r==='estate'?3:r==='snow'?2-snowHerbSaving(s):2;ward=1;stones=2;}
      else if(a.method==='service') stones=r==='estate'?32:30;
      else if(a.method==='relic' || a.method==='training') {
        stones=2;
        if(r!=='snow') error='只有雪线可用灵器或通达功法替代护寒药';
        else if(a.method==='relic' && (!hasEquippedRelic(s, 2))) error='先装配二阶灵器，以器光隔开寒流';
        else if(a.method==='training' && (!s.journey.main || s.growth.training[s.journey.main]<2)) error='先装配通达主修，再调息适应寒流';
        if(a.method==='training')months=6;
      }
    }
    if(a.kind==='routeChoose') {
      if(!p.prepared || p.choice || !['careful','swift'].includes(a.choice)) error='先完成整备；现场取舍只定一次';
      months=r==='snow' && a.choice==='careful'?1:0;
      if(Object.hasOwn(a,'lift')) {
        const lesson = estateLift(s);
        if(r!=='estate' || a.choice!=='careful' || !lesson || lesson.beat!==a.lift)
          error ||= '根床还没托稳，先看清水势。';
        months=1;
      } else if(a.choice==='careful'){if(r==='estate')herbs=3;if(r==='frontier')stones=8;}
    }
    if(a.kind==='routeProcess') {
      if(!p.choice || !q.won.includes(routeInfo[r].foe) || p.processed || !['self','service','sect'].includes(a.method)) error='先赢得路线主材；每份只可处理一次';
      if(a.method==='self'){herbs=SELF_PROCESS_HERBS-(r==='snow'?packingMaterialSaving(s.estateLife):0);stones=4;months=2;}
      if(a.method==='service')stones=28;
      if (a.method === 'sect') {
        contribution = s.recognition.innerMonth !== null ? 6 : 8;
        if (s.journey.branch === 'none') error ||= '加入师门后可借用丹房；也可自行处理或付费';
        else if (s.journey.contribution < contribution)
          error ||= `现有贡献 ${s.journey.contribution}，还差 ${contribution - s.journey.contribution}。可接师门差事攒足贡献，或换一种处理办法。`;
      }
    }
    if(a.kind==='routeRevisit') {
      if(!p.processed || p.revisited) error='取材炼化后可回访一次';
      herbs=r==='estate'?2:0;
    }
  }
  stones = realmPrice(stones, 1);
  const settlement = { cost: { stones, herbs, ward, contribution }, reward: growthReward(s, a) };
  if (!error) {
    const quote = quoteSettlement(s, settlement.cost, settlement.reward);
    const missing = quote.lines.filter(line => line.cost > line.before)
      .map(line => formatResourceAmount(line.resource, line.cost - line.before));
    error = missing.length ? `还缺${missing.join("、")}。可在洞府劳作、采药，或到工坊筹备。` : quote.error;
  }
  return {stones,herbs,ward,contribution,months,error,settlement};
}
export function applyGrowth(s: State,a: GrowthAction) {
  const q=s.foundationJourney,g=q.growth,cost=growthQuote(s,a);
  if (cost.error || settleResources(s, cost.settlement.cost, cost.settlement.reward).error) return false;
  if(a.kind==='rankGift') {
    g.rankGift=true;
    if(a.reward==='medicine'){harvestMaterials(s,rankMedicineStock);q.last='记名执事把灵蕴草 '+rankMedicineStock+' 株和两瓶护脉丹装进药囊，再在前八补给签上盖了领讫印。';}
    else {q.last='记名执事数过灵石 160，又把灵草 4 扎成一束交给你，在前八补给签上盖了领讫印。';}
  } else if(a.kind==='steadyStudy') {
    g.steadyStudy=a.method;
    q.last=a.method==='medicine'?'岑霁让你按药性缓急运气：“先稳住，再辨逆流。”疗程已备，亲自完成调息考验才能学会稳脉。':'你照着古道阵纹练了三月，将乱流引向空处。行功之法已记下，还需独自调息一试。';
  } else {
    const p=g.routes[a.route],info=routeInfo[a.route];
    if(a.kind==='routePrepare'){
      const road = originOffer(s, a.route, a.method);
      const lesson = a.method === "letter" ? letterLesson(s) : undefined;
      p.prepared = true;
      if (lesson) {
        p.choice = lesson.choice;
        q.last = lesson.result;
      } else if (road) {
        p.choice = road.choice;
        q.last = road.result + (a.route === "estate"
          ? `回访订单为灵石 ${routeOrderStones(a.route, road.choice)}。`
          : road.choice === "careful" ? "双向支点已稳，往后进入外缘免补给。" : "单向裂隙已开，每次进入外缘仍需补给。");
      } else q.last = a.method === "origin" ? originFieldcraft(s).result + info.intro : a.method === "backflow"
        ? backflowResult(routeCompanionPresent(s))
        : `${info.name}整备完成。${a.route==='snow' && a.method==='supplies' && snowHerbSaving(s)?'你沿用药谷护药时学会的分配手法，护寒辅草由2减为1，护脉丹仍需一瓶。':''}${a.method==='relic'?'你以二阶灵器的器光探出避寒落点，省下了护寒药。':a.method==='training'?'你用六个月将通达功法调到寒流的节律，省下了护寒药。':''}${info.intro}`;
    }
    if (a.kind === "routeChoose") {
      q.last = a.lift ? liftedRootsResult(s) : a.route === "frontier"
        ? frontierChoices[a.choice]
        : `你选择${combatText(info[a.choice], activeCombatScale(s))}。此番安排已定，败退后仍可循此路再来。`;
      p.choice = a.choice;
    }
    if(a.kind==='routeProcess'){
      const alreadyRefined = g.refined;
      p.processed = true;
      g.refined = true;
      if (s.social.gender === "male" && q.heroine.route === "none") q.heroine.route = a.route;
      if (a.route === "estate" && alreadyRefined) {
        q.last = "养元药心的烈性已化开。岑霁替你诊过脉，在药册上记下用量。再取两株灵草作阵引，就能稳住根床下的灵涡。";
      } else if (alreadyRefined) {
        q.last = a.route === 'snow'
          ? '寒髓晶的寒性已经化开。先前凝练的灵元依然稳定。药队将这次采髓的绳路记下，盼你再来时领他们过山。'
          : '你把阵髓处理前拓下的断纹折好，夹进行路簿。先前凝练的灵元依然稳定，回头还可找陶泊交接勘路报酬。';
      } else {
        const impression = {
          estate: "药心的热意沿经脉散开。岑霁诊过脉才松手。",
          snow: "寒髓晶融入灵元，指尖的寒意渐渐退尽。",
          frontier: "归元阵髓融入灵元，腕间的灵息随回流转了一圈，又稳稳落回掌心。",
        }[a.route];
        const packing = a.route === "snow" && a.method === "self" && s.estateLife.packing
          ? `你用药庄学来的分层封药隔开寒性，辅草由${SELF_PROCESS_HERBS}减为${SELF_PROCESS_HERBS-packingMaterialSaving(s.estateLife)}。` : "";
        const next = pactTrialComplete(s.secretPact)
          ? "照玄逆流已过，修至 400 即可入后期。"
          : "再走通照玄旧府的逆流，便可修至 400 入后期。";
        q.last = combatText(packing + impression + "灵元凝练已成。" + next + "古道外缘与接应交锋，前两合承伤 −3。", activeCombatScale(s));
      }
    }
    if (a.kind === 'routeProcess' && a.route === 'estate' && a.method === 'sect')
      q.last = '你凭门籍借了丹房，守着药炉慢慢收汁，再将这盏药液带回庄里。' + q.last;
    if(a.kind==='routeRevisit'){
      p.revisited=true;
      const reward=cost.settlement.reward.stones!;
      q.last=a.route==='estate'?`你以两株灵草定住阵脚，灵涡沿掌纹退回地底。悟得「${estateWard(s).name}」· ${estateWard(s).effect}。${p.choice==='careful'?'根床保住了，药工接下下一季的订单。':'当季可采药量减少，药工先留下救急的份额。'}护阵谢礼灵石 +${reward}。`:a.route==='snow'?`你将采髓点的退路留给山下药队，护送报酬灵石 +${reward}。鹿群仍在雪线上，没有人追杀它们。`:`你将阵髓断面的拓印压平。${p.choice==='careful'?'渡工在两个支点旁各画一笔，去路与回路连上了。':'渡工圈起单向裂隙，在回程的一头划了道横杠。'}陶泊收下工单，付你勘路报酬灵石 +${reward}。`;
    }
  }
  if(routeCompanionPresent(s) && (a.kind==='routeChoose' || (a.kind==='routePrepare' && a.method!=='backflow')))
    q.last += {estate:'苏婉宁循着药床复核灵泉的暗支，把住户的井口暂留在未公开的草图上。',snow:'苏婉宁先布下归阵，再与你核对风眼：“你收一收神识，看看这三道光还在不在。”',frontier:a.kind==='routeChoose' && 'choice' in a
      ? a.choice==='careful' ? '苏婉宁折回支点，照着来路再走一趟：“回去这头也接得住，我把两头都标上。”' : '苏婉宁在裂隙旁补上止步记号：“这条不能画成来回都通。”'
      : '苏婉宁将归绳留在岩壁稳处，等你试过阵流，再记退路。'}[a.route];
  const paid = Object.entries(cost.settlement.cost).filter(([, amount]) => amount > 0);
  const parts = paid.map(([resource, amount]) => `${resourceNames[resource as Resource]} −${resource === "stones" ? formatStones(amount) : amount}`);
  if (cost.months) parts.push(`${cost.months} 月`);
  if (parts.length) q.last += `（本次${parts.join("、")}）`;
  return true;
}
