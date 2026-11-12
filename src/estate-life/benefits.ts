import type { EstateLife } from "./state";
/** One shared benefit for quotes, settlement and the learned-method presentation. */
export const packingMaterialSaving = (life: Pick<EstateLife, "packing">) =>
  life.packing ? 2 : 0;
