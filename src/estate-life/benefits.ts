import type { EstateLife } from "./state";
/** Layer-sealed packing saves this many auxiliary herbs when snow crystal is processed by hand. */
export const PACKING_HERB_SAVING = 2;
/** One shared benefit for quotes, settlement and the learned-method presentation. */
export const packingMaterialSaving = (life: Pick<EstateLife, "packing">) =>
  life.packing ? PACKING_HERB_SAVING : 0;
