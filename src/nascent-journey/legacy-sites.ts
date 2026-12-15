import type { JourneyPlace } from "./state";

// Keep site registration independent of the world and scene initialization order.
export const suSites = {
  inspectSuStation: ["ferry"],
  suPostInner: ["ferry"],
  suPostOuter: ["ferry"],
  suSavePilot: ["ferry"],
  suCopyBearing: ["ferry"],
  launchSuPilot: ["ferry"],
  escortSuPilot: ["ferry"],
  crewSuPilot: ["ferry"],
  suRefloat: ["ferry", "trialBank"],
  meetSuPilot: ["trialBank"],
  suHighLamp: ["trialBank"],
  suTeachOne: ["trialBank"],
  suTeachTwo: ["trialBank"],
  suRetryWatch: ["trialBank"],
} satisfies Record<string, JourneyPlace[]>;
export const afterSites = {
  suReadReturn: ["gate", "ferry"],
  suCatchLow: ["gate", "ferry"],
  suCatchHigh: ["gate", "ferry"],
  suRelight: ["gate", "ferry"],
} satisfies Record<string, JourneyPlace[]>;
export const legacySites = {
  ...afterSites,
  ...suSites,
  agreeSuTogether: ["home"],
  agreeSuLater: ["home"],
  agreeSuMap: ["home"],
  leaveChronicle: ["home", "gate"],
  teachDisciple: ["gate"],
  teachEstate: ["gate"],
  teachArchive: ["gate"],
  seeTeaching: ["gate"],
  landBeyond: ["gate"],
  sendBlade: ["gate"],
  sendRoot: ["gate"],
  sendStar: ["gate"],
  receiveSkyReply: ["gate"],
} satisfies Record<string, JourneyPlace[]>;
