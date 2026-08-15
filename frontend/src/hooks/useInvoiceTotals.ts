import { useMemo } from "react";
import { calculateInvoice, InvoiceItemInput, InvoiceTotals } from "../services/invoiceCalculator";

export function useInvoiceTotals(items: InvoiceItemInput[], businessState?: string | null, customerState?: string | null, roundOffEnabled = false): InvoiceTotals {
  return useMemo(() => calculateInvoice(items, businessState ?? null, customerState ?? null, roundOffEnabled).totals, [items, businessState, customerState, roundOffEnabled]);
}

export default useInvoiceTotals;
