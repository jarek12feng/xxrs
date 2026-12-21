export const resourceRoutes = ['estate', 'snow', 'frontier'] as const;
export type ResourceRoute = typeof resourceRoutes[number];
export interface FoundationGrowth {
  routes: Record<ResourceRoute, { prepared: boolean; choice: '' | 'careful' | 'swift'; processed: boolean; revisited: boolean }>;
  refined: boolean;
  steady: 'none' | 'mentor' | 'medicine' | 'practice';
  steadyStudy: 'none' | 'medicine' | 'practice';
  rankGift: boolean;
}
export const freshFoundationGrowth = (): FoundationGrowth => ({
  routes: { estate: {prepared:false,choice:'',processed:false,revisited:false}, snow:{prepared:false,choice:'',processed:false,revisited:false}, frontier:{prepared:false,choice:'',processed:false,revisited:false} },
  refined:false,steady:'none',steadyStudy:'none',rankGift:false,
});
export interface FoundationProgress {
  cultivation: number;
  won?: readonly string[];
  growth?: FoundationGrowth;
  rescue: number;
}
import { foundationCap } from "../progression/caps";
export { foundationCap, hasSteady } from "../progression/caps";
export function foundationBlock(s: {foundationJourney?: FoundationProgress; secretPact?: import("../secret-pact/state").SecretPact}) {
  const cap=foundationCap(s);
  if (cap === 399 && !s.foundationJourney?.growth?.refined) {
    const taken = s.foundationJourney?.won?.some(id => ["salamander","deer","frontier"].includes(id));
    const material = taken ? "处理已得主材，凝练灵元。" : "药庄、雪线、古道择一路取材，再处理主材凝练灵元。";
    return s.secretPact?.trial === "complete" ? "照玄逆流已过。" + material : material + "随后赴照玄完成逆流历练。";
  }
  return cap===199 ? '在无名渡取得沉井传承，探回声阵取得分念诀并研修，再通过试运新法检验灵元运转。可沿用自己的主修，无须换装。' : cap===399 ? '灵元已凝练；前往照玄完成共同行险、分宝与离府实战，检验后期所需的逆流运转。' : cap===599 ? '学会稳脉，修行至 500 后贯通周天，通过长风归流。' : '筑基本境圆满；可筹备凝丹主药、丹药与灵地。';
}
