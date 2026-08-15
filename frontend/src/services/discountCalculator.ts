import Decimal from "decimal.js";

export type Discount = { type: "percent" | "amount"; value: number };

export function computeDiscountAmount(gross: number, discount?: Discount | null): number {
  const G = new Decimal(gross || 0);
  if (!discount) return 0;
  if (discount.type === "percent") {
    return Number(G.mul(discount.value || 0).div(100).toFixed(2));
  }
  return Number(new Decimal(discount.value || 0).toFixed(2));
}

export default { computeDiscountAmount };
