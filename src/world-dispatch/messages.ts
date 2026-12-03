import type { Venue } from "../auction/catalog";

export const worldChannels = {
  market: "坊市商讯",
  sect: "宗门动向",
  ruins: "秘境异象",
  personal: "同道往来",
} as const;

export type WorldChannel = keyof typeof worldChannels;

export const worldSubscriptions = {
  "su-wanning": ["ruins"],
  "gu-cangyao": ["sect", "ruins", "personal"],
  "ye-wenling": ["market", "sect", "ruins", "personal"],
  "ye-zhao": ["market", "personal"],
  "he-chong": ["market", "personal"],
  "yu-qing": ["market"],
  player: ["personal"],
} as const satisfies Record<string, readonly WorldChannel[]>;

export type WorldRecipient = keyof typeof worldSubscriptions;

type DatedFact = { id: string; occurredAt: number };

export type WorldMessage = Readonly<DatedFact & (
  | { kind: "auction-announced"; channel: "market"; venue: Venue; edition: number; opens: number; closes: number }
  | { kind: "conclave-announced"; channel: "sect"; edition: number; opens: number; closes: number }
  | { kind: "tide-announced"; channel: "ruins"; edition: number; opens: number; closes: number }
  | { kind: "companion-milestone"; channel: "personal"; newsId: number; goldenAt: number | null }
  | { kind: "su-survey-finished"; channel: "personal"; edition: number; outcome: "together" | "alone" }
)>;

export interface RoutedMessage {
  readonly fact: WorldMessage;
  readonly knownAt: number;
}

export interface WorldDispatch {
  messages: (RoutedMessage & { recipients: WorldRecipient[] })[];
}
