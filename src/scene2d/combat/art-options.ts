import type { CombatArt, Move } from '../../combat';
import type { CombatOption } from './CombatBar.vue';

interface ExchangePreview { damage:number; incoming:number; healing:number; herbs:number; potential?:number }
export function exchangeForecast(p: ExchangePreview) {
  const damage = p.potential !== undefined && p.potential > p.damage
    ? `招式伤害 ${p.potential} · 实扣气势 ${p.damage}` : `伤害 ${p.damage}`;
  return `${damage} · 承伤 ${p.incoming} · 回气 ${p.healing} · 耗草 ${p.herbs}`;
}

/** Read-only options; chapter commands still validate sources and costs. */
export function artOptions(
  arts: {id:CombatArt;name:string;hint:string;error:string;opportunity?:string}[],
  preview: (id:CombatArt) => ExchangePreview | null,
): CombatOption[] {
  return arts.map(a => {
    const p=preview(a.id);
    return {id:a.id,category:'art',label:a.name,opportunity:a.opportunity,disabled:!!a.error || !p,
      detail:a.error || a.hint, forecast:p ?? undefined,
      preview:p ? exchangeForecast(p) : a.error};
  });
}
export function selectedArt(arts: {id:CombatArt;move:Move;error:string}[], id:string) {
  return arts.find(a=>a.id===id && !a.error);
}
