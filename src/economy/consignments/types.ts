// A consignment uses an existing source's requirements and delivery time.
// The fair handles bidding, payment and the once-per-realm record.
export interface Consignment {
  id: string;
  name: string;
  kind: "法器" | "功法" | "灵药" | "灵材";
  use: string;
  fit: string;
  price: number;
  months?: number;
  blocked?: string;
  grant: () => string;
}
