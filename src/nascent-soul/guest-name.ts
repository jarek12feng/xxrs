export const dutyEnvoy = "青岳宗当值执事";

// 旧档的礼庭名册和结契见证人按原称呼保存。只在读取时认作同一位执事。
export function guestName(name: string): string {
  return name === "听松宗当值执事" ? dutyEnvoy : name;
}
