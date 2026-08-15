import Decimal from "decimal.js";

export function applyRoundOff(amount: number, enabled: boolean): { rounded: number; roundOff: number } {
  const A = new Decimal(amount || 0);
  if (!enabled) return { rounded: Number(A.toFixed(2)), roundOff: 0 };
  const rounded = A.toNearest(1); // round to nearest integer rupee
  const diff = rounded.minus(A);
  return { rounded: Number(rounded.toFixed(2)), roundOff: Number(diff.toFixed(2)) };
}

export default { applyRoundOff };
