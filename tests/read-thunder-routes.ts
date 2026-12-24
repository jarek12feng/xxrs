import { readFoundationLines } from "../tools/foundation-route-update";
import { readFormalTrial } from "../tools/nascent-thunder-policy";
import type { Intent } from "../src/core";
import spring from "../docs/verification/two-paths-1222/spring277.json";
import breath from "../docs/verification/two-paths-1222/breath541.json";

export const readSpring = readFormalTrial(
  readFoundationLines(spring as Intent[]),
  "dsgdsdsgdgdsgds",
);
export const readBreath = readFormalTrial(
  readFoundationLines(breath as Intent[]),
  "dsgddgsgds",
);
