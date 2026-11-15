import type { CombatArt, Move } from '../../combat';
import type { CombatOption } from './CombatBar.vue';

/** Read-only options; chapter commands still validate sources and costs. */
export function artOptions(
  arts: {id:CombatArt;name:string;hint:string;error:string}[],
  preview: (id:CombatArt) => {damage:number;incoming:number;healing:number;herbs:number} | null,
): CombatOption[] {
  return arts.map(a => {
    const p=preview(a.id);
    return {id:a.id,category:'art',label:a.name,disabled:!!a.error || !p,
      detail:a.error || a.hint,
      preview:p ? `伤害 ${p.damage} · 承伤 ${p.incoming} · 回气 ${p.healing} · 耗草 ${p.herbs}` : a.error};
  });
}
export function selectedArt(arts: {id:CombatArt;move:Move;error:string}[], id:string) {
  return arts.find(a=>a.id===id && !a.error);
}
