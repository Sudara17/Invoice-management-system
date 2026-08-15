import Decimal from "decimal.js";
import { computeDiscountAmount } from "./discountCalculator";
import { splitTax } from "./taxCalculator";
import { applyRoundOff } from "./roundOffCalculator";

export type InvoiceItemInput = {
  description?: string;
  hsn_sac?: string;
  quantity?: number;
  rate?: number;
  discount?: { type: "percent" | "amount"; value: number } | null;
  gst_percentage?: number;
};

export type InvoiceItemCalc = InvoiceItemInput & {
  gross_amount: number;
  discount_amount: number;
  taxable_value: number;
  cgst: number;
  sgst: number;
  igst: number;
  line_total: number;
};

export type InvoiceTotals = {
  subtotal: number;
  discount_total: number;
  taxable_amount: number;
  cgst_total: number;
  sgst_total: number;
  igst_total: number;
  total_tax: number;
  round_off: number;
  grand_total: number;
};

export function calculateInvoice(items: InvoiceItemInput[], businessState: string | null, customerState: string | null, roundOffEnabled = false): { items: InvoiceItemCalc[]; totals: InvoiceTotals } {
  const calcItems: InvoiceItemCalc[] = [];

  let subtotal = new Decimal(0);
  let discountTotal = new Decimal(0);
  let taxableTotal = new Decimal(0);
  let cgstTotal = new Decimal(0);
  let sgstTotal = new Decimal(0);
  let igstTotal = new Decimal(0);

  const sameState = businessState && customerState ? businessState === customerState : true;

  for (const it of items) {
    const qty = new Decimal(it.quantity ?? 0);
    const rate = new Decimal(it.rate ?? 0);
    const gross = qty.mul(rate);
    const discountAmount = new Decimal(computeDiscountAmount(Number(gross), it.discount ?? null));
    const taxable = gross.minus(discountAmount);
    const gstPct = new Decimal(it.gst_percentage ?? 0);
    const taxSplit = splitTax(Number(taxable), Number(gstPct), sameState);

    const cgst = new Decimal(taxSplit.cgst || 0);
    const sgst = new Decimal(taxSplit.sgst || 0);
    const igst = new Decimal(taxSplit.igst || 0);

    const lineTotal = taxable.plus(cgst).plus(sgst).plus(igst);

    subtotal = subtotal.plus(gross);
    discountTotal = discountTotal.plus(discountAmount);
    taxableTotal = taxableTotal.plus(taxable);
    cgstTotal = cgstTotal.plus(cgst);
    sgstTotal = sgstTotal.plus(sgst);
    igstTotal = igstTotal.plus(igst);

    calcItems.push({
      ...it,
      gross_amount: Number(gross.toFixed(2)),
      discount_amount: Number(discountAmount.toFixed(2)),
      taxable_value: Number(taxable.toFixed(2)),
      cgst: Number(cgst.toFixed(2)),
      sgst: Number(sgst.toFixed(2)),
      igst: Number(igst.toFixed(2)),
      line_total: Number(lineTotal.toFixed(2)),
    });
  }

  const totalTax = cgstTotal.plus(sgstTotal).plus(igstTotal);
  let grand = taxableTotal.plus(totalTax);

  const { rounded, roundOff } = applyRoundOff(Number(grand.toFixed(2)), roundOffEnabled);

  return {
    items: calcItems,
    totals: {
      subtotal: Number(subtotal.toFixed(2)),
      discount_total: Number(discountTotal.toFixed(2)),
      taxable_amount: Number(taxableTotal.toFixed(2)),
      cgst_total: Number(cgstTotal.toFixed(2)),
      sgst_total: Number(sgstTotal.toFixed(2)),
      igst_total: Number(igstTotal.toFixed(2)),
      total_tax: Number(totalTax.toFixed(2)),
      round_off: Number(roundOff.toFixed(2)),
      grand_total: Number(rounded.toFixed(2)),
    },
  };
}

export default { calculateInvoice };
