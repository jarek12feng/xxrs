import { ageAtMonth } from "../proof-chronicle/home-years";
import type { State } from "../world";

// Date the promise at departure, so reading a token decades later cannot rename the rescued person.
export function roadKeeper(s: State) {
  const road = s.qiJourney.originRoad;
  const departed = road?.decided ?? s.month;
  const estate = s.path === "wood";
  const name = estate ? "阿禾" : "石九";
  const successor = ageAtMonth(s, departed) >= 55;
  const rescued = successor ? name + "的徒弟" : name;
  const age = ageAtMonth(s, s.month);
  const inherited = s.month - departed >= 50 * 12 || (!successor && age >= 82);
  const roster = age >= 120;
  const retired = age >= 55 && !successor && !inherited;
  const keeper = roster || (successor && inherited) ? (estate ? "月牙篓传人" : "断峡掌哨人")
    : inherited ? rescued + "的徒弟" : rescued;
  return { name, rescued, keeper, inherited, roster, retired, successor };
}
