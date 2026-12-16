import { formatStones } from './stones';
export const realmFactors = [1, 10, 100, 1000] as const;
export const realmFactor = (realm: number) => realmFactors[Math.min(3, Math.max(0, Math.floor(realm)))]!;
export const realmPrice = (price: number, tier: number) => price * realmFactor(tier);
export const materialNames = ['灵草', '灵蕴草', '凝露灵草', '紫蕴灵草'] as const;
export type MaterialTier = 1 | 2 | 3;
export const purchaseLimit = 100;
export const validPurchaseCount = (count: number) =>
  Number.isSafeInteger(count) && count >= 1 && count <= purchaseLimit;
export interface MaterialContext { realm: number; stones: number; materials?: { foundation: number; golden: number; nascent: number } }
const keys = { 1: 'foundation', 2: 'golden', 3: 'nascent' } as const;
export const freshMaterials = () => ({ foundation: 0, golden: 0, nascent: 0 });
export const materialPrice = (tier: MaterialTier) => realmPrice(2, tier);
export const materialStock = (s: MaterialContext, tier: MaterialTier) => s.materials?.[keys[tier]] ?? 0;
export const materialText = (tier: MaterialTier, count: number) => `${materialNames[tier]} ${count}`;
export function materialError(s: MaterialContext, tier: MaterialTier, count: number) {
  return materialStock(s, tier) < count ? `需要${materialText(tier, count)}；可采药或在炉房购入（每株${formatStones(materialPrice(tier))}灵石）` : '';
}
export function spendMaterials(s: MaterialContext, tier: MaterialTier, count: number) {
  if (count === 0) return;
  if (materialError(s, tier, count)) throw new RangeError('灵材不足');
  s.materials = { ...freshMaterials(), ...s.materials, [keys[tier]]: materialStock(s, tier) - count };
}
export function harvestMaterials(s: MaterialContext, count: number) {
  if (s.realm < 1) return;
  const tier = Math.min(3, s.realm) as MaterialTier;
  s.materials = { ...freshMaterials(), ...s.materials, [keys[tier]]: Math.min(1e9, materialStock(s, tier) + count) };
}
export function buyMaterialError(s: MaterialContext, tier: MaterialTier, count: number) {
  if (![1,2,3].includes(tier) || !validPurchaseCount(count)) return '未知灵材或采购数量';
  if (s.realm < tier) return '尚未开放此境灵材渠道';
  if (materialStock(s, tier) + count > 1e9) return '灵材超过可保存上限';
  const cost = materialPrice(tier) * count;
  return s.stones < cost ? `需要灵石 ${formatStones(cost)}` : '';
}
export function buyMaterials(s: MaterialContext, tier: MaterialTier, count: number) {
  if (buyMaterialError(s, tier, count)) return false;
  s.stones -= materialPrice(tier) * count;
  s.materials = { ...freshMaterials(), ...s.materials, [keys[tier]]: materialStock(s, tier) + count };
  return true;
}
export function validMaterials(value: unknown) {
  if (value === undefined) return true; // Legacy saves start with no high-grade stock.
  if (!value || typeof value !== 'object') return false;
  return Object.values(keys).every(k => Number.isSafeInteger((value as Record<string,unknown>)[k]) && Number((value as Record<string,unknown>)[k]) >= 0 && Number((value as Record<string,unknown>)[k]) <= 1e9);
}
