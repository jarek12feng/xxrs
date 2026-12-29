import type { State } from "../world";

// A debt already settled in the ravine must not be collected twice.
export function oldPromises(s: State) {
  const f = s.qiJourney.volume!.flags;
  const debt = f.betray && !f.peiPaid;
  return {
    debt,
    knife:
      !debt &&
      f.forgiven &&
      !f.duanDead &&
      !f.due &&
      !f.duanPaid &&
      !s.second!.flags.duanClosed,
    ford:
      !debt && f.rescued && (!f.cut || f.luPaid) && (!f.lied || f.reconciled),
    cart: !debt && f.saved,
  };
}
