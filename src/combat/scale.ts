interface ScaleState { realm: number }
import { startBattle } from './turn';
import type { BattleState } from './types';
/** Real HP and damage units. Old, already active battles retain unit 1. */
export const combatUnit = (realm: number) => [1, 10, 100, 1000][Math.min(3, Math.max(0, realm))]!;
const paths = [
 ['adventure','rescue'], ['expedition','duel'], ['qiJourney','duel'], ['qiJourney','narrative','duel'],
 ['foundationJourney','duel'], ['sectContest','duel'], ['goldenCore','duel'], ['outerSea','duel'],
 ['conclave','duel'], ['lizhao','duel'], ['itemGrowth','golden','duel'], ['nascentSoul','thunder','battle'],
] as const;
type Node = Record<string, unknown>;
function at(root: unknown, path: readonly string[]): unknown {
 return path.reduce<unknown>((value,key) => value && typeof value === 'object' ? (value as Node)[key] : undefined, root);
}
export function activeCombatScale(s: ScaleState): number {
 for (const path of paths) {
  const d = at(s,path) as BattleState | null;
  if (d && ['seal','pearl'].includes((d as BattleState & {kind?:string}).kind ?? '')) continue;
  if (d && typeof d.hp === 'number' && typeof d.enemy === 'number') return d.combatScale ?? 1;
 }
 return combatUnit(s.realm);
}
export function startRealmBattle(s: ScaleState, playerHp: number, enemyHp: number, enemyRealm = s.realm): BattleState {
 const scale = combatUnit(s.realm), enemyScale = combatUnit(enemyRealm);
 return {...startBattle(playerHp, enemyHp * enemyScale), combatScale: scale, enemyScale, maxHp: playerHp, maxEnemy: enemyHp * enemyScale};
}
export function battleLimits(d: BattleState, player: number, enemy: number) {
 return { player: d.maxHp ?? player, enemy: d.maxEnemy ?? enemy };
}
export const rawEnemy = (d: BattleState) => d.enemy / (d.enemyScale ?? 1);
/** Validate scale metadata before projecting HP to legacy chapter bounds. No full state clone. */
export function validCombatScales(s: ScaleState, version: number) {
 for (const path of paths) {
  const d = at(s,path) as BattleState | null;
  if (!d) continue;
  if (d.combatScale === undefined) {
   if (d.enemyScale !== undefined || d.maxEnemy !== undefined || (d.maxHp !== undefined && path[0] !== "nascentSoul")) return false;
   continue;
  }
  if (version < 66 || ![1,10,100,1000].includes(d.combatScale) || ![1,10,100,1000].includes(d.enemyScale ?? 0)) return false;
  if (![d.hp,d.enemy,d.maxHp,d.maxEnemy].every(v => Number.isSafeInteger(v) && Number(v) >= 0 && Number(v) <= 1e9)) return false;
  if (d.hp > d.maxHp! || d.enemy > d.maxEnemy! || !d.maxHp || !d.maxEnemy) return false;
 }
 return true;
}
export function combatValidationState<T extends ScaleState>(s: T): T {
 let root = s as unknown as Node;
 for (const path of paths) {
  const d = at(root,path) as BattleState | null;
  if (!d?.combatScale) continue;
  const replace = (node: Node, depth: number): Node => {
   const key = path[depth]!;
   if (depth === path.length-1) {
    const {combatScale, enemyScale, maxHp, maxEnemy: _maxEnemy, ...rest} = d;
    return {...node, [key]: {...rest, hp:Math.ceil(d.hp/combatScale!), enemy:Math.ceil(d.enemy/(enemyScale ?? 1)), ...(path[0] === "nascentSoul" ? { maxHp: Math.ceil(maxHp!/combatScale!) } : {})}};
   }
   return {...node,[key]:replace(node[key] as Node,depth+1)};
  };
  root=replace(root,0);
 }
 return root as unknown as T;
}
