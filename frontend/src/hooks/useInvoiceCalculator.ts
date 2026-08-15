import { useMemo } from "react";
import { calculateInvoice, InvoiceItemInput, InvoiceItemCalc, InvoiceTotals } from "../services/invoiceCalculator";

export function useInvoiceCalculator(items: InvoiceItemInput[], businessState?: string | null, customerState?: string | null, roundOffEnabled = false) {
  return useMemo(() => {
    const res = calculateInvoice(items, businessState ?? null, customerState ?? null, roundOffEnabled);
    return res;
  }, [items, businessState, customerState, roundOffEnabled]);
}

export default useInvoiceCalculator;
