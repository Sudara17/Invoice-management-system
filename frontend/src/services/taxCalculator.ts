import Decimal from "decimal.js";

export type TaxSplit = {
  cgst: number;
  sgst: number;
  igst: number;
};

export function splitTax(taxable: number, gstPercent: number, sameState: boolean): TaxSplit {
  const T = new Decimal(taxable || 0);
  const pct = new Decimal(gstPercent || 0).div(100);
  if (sameState) {
    const half = T.mul(pct).div(2);
    return { cgst: Number(half.toFixed(2)), sgst: Number(half.toFixed(2)), igst: 0 };
  }
  const igst = T.mul(pct);
  return { cgst: 0, sgst: 0, igst: Number(igst.toFixed(2)) };
}

export default { splitTax };
