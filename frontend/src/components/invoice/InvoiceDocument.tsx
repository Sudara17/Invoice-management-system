import { format } from "date-fns";
import { formatCurrency } from "../../services/currencyFormatter";

import { getAssetUrl } from "../../services/api";

interface InvoiceDocumentProps {
  invoice: any;
}

export function InvoiceDocument({ invoice }: InvoiceDocumentProps) {
  const rawLogo = invoice?.branding?.logo_path || invoice?.gstin?.logo_path || invoice?.business_profile?.logo_path;
  const logo = getAssetUrl(rawLogo);
  const stripColor = invoice?.branding?.strip_color || "#0f172a";
  const company = invoice?.business_profile;
  const customer = invoice?.customer;
  
  const cName = invoice?.id ? invoice.company_name : (invoice?.company_name || company?.business_name || "");
  const cGstin = invoice?.id ? invoice.company_gstin : (invoice?.company_gstin || company?.gstin);
  const cCin = invoice?.id ? invoice.company_cin_number : (invoice?.company_cin_number || company?.cin_number);
  const cPan = invoice?.id ? invoice.company_pan_number : (invoice?.company_pan_number || company?.pan_number);
  
  const custName = invoice?.customer_name || customer?.customer_name || "";
  const custGstin = invoice?.customer_gstin || customer?.gstin;

  // Render helpers
  const renderAddress = (a1: string, a2: string, city: string, state: string, zip: string, country: string) => {
    return (
      <>
        {a1 && <div>{a1}</div>}
        {a2 && <div>{a2}</div>}
        {(city || state || zip) && <div>{[city, state, zip].filter(Boolean).join(", ")}</div>}
        {country && <div>{country}</div>}
      </>
    );
  };

  const hasTerms = !!invoice?.terms?.trim();

  return (
    <div className="invoice-document print-container overflow-hidden bg-white text-foreground flex flex-col w-full text-[12px] leading-tight font-sans">
      
      {/* PAGE 1 CONTENT WRAPPER */}
      <div className={`flex flex-col w-full aspect-[210/297] print:aspect-auto print:min-h-[297mm]`}>
        {/* TOP STRIP + LOGO (Reduced height) */}
        <div className="w-full flex justify-end px-8 py-4" style={{ backgroundColor: stripColor, WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact', minHeight: '80px' }}>
          {logo ? (
            <img src={logo} alt="Company Logo" className="max-h-16 w-auto object-contain" style={{ maxWidth: "200px" }} />
          ) : null}
        </div>
        
        <div className="px-8 py-6 flex-1 flex flex-col">
          {/* COMPANY / BUSINESS + INVOICE DETAILS */}
          <div className="flex justify-between items-start mb-6">
            <div className="max-w-[50%]">
              <div className="font-bold text-[16px] text-foreground mb-1">{cName}</div>
              <div className="text-muted-foreground space-y-0.5">
                {renderAddress(
                  invoice?.id ? invoice.company_address_1 : (invoice?.company_address_1 ?? company?.address_line_1), 
                  invoice?.id ? invoice.company_address_2 : (invoice?.company_address_2 ?? company?.address_line_2), 
                  invoice?.id ? invoice.company_city : (invoice?.company_city ?? company?.city), 
                  invoice?.id ? invoice.company_state : (invoice?.company_state ?? company?.state), 
                  invoice?.id ? invoice.company_zip_code : (invoice?.company_zip_code ?? company?.zip_code), 
                  invoice?.id ? invoice.company_country : (invoice?.company_country ?? company?.country)
                )}
                {cGstin && <div className="mt-1">GSTIN: {cGstin}</div>}
                {cCin && <div>CIN: {cCin}</div>}
                {cPan && <div>PAN: {cPan}</div>}
              </div>
            </div>
            
            <div className="max-w-[40%] text-right space-y-1">
              <div className="text-[20px] font-bold text-foreground mb-2 uppercase tracking-wide">TAX INVOICE</div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground font-semibold">Invoice No:</span>
                <span className="font-medium">{invoice?.invoice_number || "-"}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground font-semibold">Invoice Date:</span>
                <span className="font-medium">{invoice?.invoice_date ? format(new Date(invoice.invoice_date), "dd MMM yyyy") : "-"}</span>
              </div>
              {invoice?.due_date && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground font-semibold">Due Date:</span>
                  <span className="font-medium">{format(new Date(invoice.due_date), "dd MMM yyyy")}</span>
                </div>
              )}
              {invoice?.reference_number && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground font-semibold">Reference:</span>
                  <span className="font-medium">{invoice.reference_number}</span>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-slate-200 mb-4" />

          {/* BILLING AND SHIPPING SECTION */}
          <div className="grid grid-cols-2 gap-8 mb-6">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Billed To</div>
              <div className="font-semibold text-[13px] mb-1">{custName}</div>
              <div className="text-muted-foreground space-y-0.5">
                {renderAddress(
                  invoice?.billing_address_1 ?? customer?.billing_address_1, 
                  invoice?.billing_address_2 ?? customer?.billing_address_2, 
                  invoice?.billing_city ?? customer?.city, 
                  invoice?.billing_state ?? customer?.state, 
                  invoice?.billing_zip_code ?? customer?.zip_code, 
                  invoice?.billing_country ?? customer?.country
                )}
                {custGstin && <div className="mt-1">GSTIN: {custGstin}</div>}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Shipped To</div>
              <div className="font-semibold text-[13px] mb-1">{custName}</div>
              <div className="text-muted-foreground space-y-0.5">
                {renderAddress(
                  invoice?.shipping_address_1 ?? customer?.shipping_address_1, 
                  invoice?.shipping_address_2 ?? customer?.shipping_address_2, 
                  invoice?.shipping_city ?? customer?.shipping_city ?? customer?.city, 
                  invoice?.shipping_state ?? customer?.shipping_state ?? customer?.state, 
                  invoice?.shipping_zip_code ?? customer?.shipping_zip_code ?? customer?.zip_code, 
                  invoice?.shipping_country ?? customer?.shipping_country ?? customer?.country
                )}
              </div>
            </div>
          </div>

          {/* CUSTOM FIELDS */}
          {(invoice?.position_title || invoice?.candidate_name) && (
            <div className="flex gap-12 bg-slate-50 p-3 rounded-sm mb-6 border border-slate-100">
              {invoice?.position_title && (
                <div>
                  <span className="text-muted-foreground font-semibold mr-2">Position / Designation:</span>
                  <span className="font-medium">{invoice.position_title}</span>
                </div>
              )}
              {invoice?.candidate_name && (
                <div>
                  <span className="text-muted-foreground font-semibold mr-2">Candidate:</span>
                  <span className="font-medium">{invoice.candidate_name}</span>
                </div>
              )}
            </div>
          )}

          {/* INVOICE ITEMS TABLE */}
          <div className="mb-6">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-y border-slate-200 text-[11px] uppercase tracking-wider text-slate-600">
                  <th className="py-2 px-2 font-bold w-8 text-center">#</th>
                  <th className="py-2 px-2 font-bold">Item & Description</th>
                  <th className="py-2 px-2 font-bold w-20">HSN/SAC</th>
                  <th className="py-2 px-2 font-bold w-16 text-right">Qty</th>
                  <th className="py-2 px-2 font-bold w-20 text-right">Rate</th>
                  <th className="py-2 px-2 font-bold w-16 text-right">Disc%</th>
                  <th className="py-2 px-2 font-bold w-20 text-right">Taxable</th>
                  <th className="py-2 px-2 font-bold w-16 text-right">Tax%</th>
                  <th className="py-2 px-2 font-bold w-16 text-right">CGST</th>
                  <th className="py-2 px-2 font-bold w-16 text-right">SGST</th>
                  <th className="py-2 px-2 font-bold w-16 text-right">IGST</th>
                  <th className="py-2 px-2 font-bold w-24 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice?.items?.map((item: any, idx: number) => (
                  <tr key={idx} className="border-b border-slate-100 align-top">
                    <td className="py-2 px-2 text-center text-muted-foreground">{idx + 1}</td>
                    <td className="py-2 px-2 font-medium">{item.description || "-"}</td>
                    <td className="py-2 px-2 text-muted-foreground">{item.hsn_sac || "-"}</td>
                    <td className="py-2 px-2 text-right">{item.quantity ?? "-"}{item.unit ? ` ${item.unit}` : ""}</td>
                    <td className="py-2 px-2 text-right">{formatCurrency(item.rate)}</td>
                    <td className="py-2 px-2 text-right">{item.discount_percentage != null ? `${item.discount_percentage}%` : "-"}</td>
                    <td className="py-2 px-2 text-right">{formatCurrency(item.taxable_amount ?? item.taxable_value)}</td>
                    <td className="py-2 px-2 text-right">{item.gst_percentage != null && item.gst_percentage > 0 ? `${item.gst_percentage}%` : "-"}</td>
                    <td className="py-2 px-2 text-right text-muted-foreground">{item.cgst > 0 ? formatCurrency(item.cgst) : "-"}</td>
                    <td className="py-2 px-2 text-right text-muted-foreground">{item.sgst > 0 ? formatCurrency(item.sgst) : "-"}</td>
                    <td className="py-2 px-2 text-right text-muted-foreground">{item.igst > 0 ? formatCurrency(item.igst) : "-"}</td>
                    <td className="py-2 px-2 text-right font-semibold">{formatCurrency(item.line_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* TAX SUMMARY + GRAND TOTAL */}
          <div className="flex justify-end mb-8">
            <div className="w-72">
              <div className="space-y-1.5 text-right">
                <div className="flex justify-between">
                  <span className="text-muted-foreground font-semibold">Subtotal</span>
                  <span>{formatCurrency(invoice?.subtotal)}</span>
                </div>
                {invoice?.discount_amount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground font-semibold">Discount</span>
                    <span>-{formatCurrency(invoice?.discount_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground font-semibold">Taxable Amount</span>
                  <span>{formatCurrency(invoice?.taxable_amount)}</span>
                </div>
                {invoice?.cgst_amount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground font-semibold">CGST</span>
                    <span>{formatCurrency(invoice?.cgst_amount)}</span>
                  </div>
                )}
                {invoice?.sgst_amount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground font-semibold">SGST</span>
                    <span>{formatCurrency(invoice?.sgst_amount)}</span>
                  </div>
                )}
                {invoice?.igst_amount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground font-semibold">IGST</span>
                    <span>{formatCurrency(invoice?.igst_amount)}</span>
                  </div>
                )}
                {invoice?.round_off !== 0 && invoice?.round_off != null && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground font-semibold">Round Off</span>
                    <span>{formatCurrency(invoice?.round_off)}</span>
                  </div>
                )}
              </div>
              <div className="border-t-2 border-slate-800 mt-2 mb-2" />
              <div className="flex justify-between items-center bg-slate-50 p-2 rounded">
                <span className="font-bold text-[14px]">GRAND TOTAL</span>
                <span className="font-bold text-[16px]">{formatCurrency(invoice?.grand_total)}</span>
              </div>
            </div>
          </div>

          {/* BANK DETAILS & CUSTOMER NOTES */}
          <div className="mt-auto grid grid-cols-2 gap-8">
            {(invoice?.bank_account_number || company?.bank_details?.length > 0) && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Bank Details</div>
                {invoice?.bank_account_number ? (
                  <div className="space-y-1 p-3 bg-slate-50 border border-slate-100 rounded-sm">
                    {invoice?.bank_account_holder && <div className="flex gap-2"><span className="text-muted-foreground w-24">Account Name:</span> <span className="font-medium">{invoice.bank_account_holder}</span></div>}
                    <div className="flex gap-2"><span className="text-muted-foreground w-24">Account No:</span> <span className="font-medium">{invoice.bank_account_number}</span></div>
                    {invoice?.bank_ifsc_code && <div className="flex gap-2"><span className="text-muted-foreground w-24">IFSC Code:</span> <span className="font-medium">{invoice.bank_ifsc_code}</span></div>}
                    {invoice?.bank_name && <div className="flex gap-2"><span className="text-muted-foreground w-24">Bank Name:</span> <span className="font-medium">{invoice.bank_name}</span></div>}
                    {invoice?.bank_branch_name && <div className="flex gap-2"><span className="text-muted-foreground w-24">Branch:</span> <span className="font-medium">{invoice.bank_branch_name}</span></div>}
                  </div>
                ) : (
                  <>
                    {company.bank_details.map((bank: any, idx: number) => (
                      <div key={idx} className="space-y-1 p-3 bg-slate-50 border border-slate-100 rounded-sm mb-2">
                        {bank.account_holder && <div className="flex gap-2"><span className="text-muted-foreground w-24">Account Name:</span> <span className="font-medium">{bank.account_holder}</span></div>}
                        <div className="flex gap-2"><span className="text-muted-foreground w-24">Account No:</span> <span className="font-medium">{bank.account_number}</span></div>
                        <div className="flex gap-2"><span className="text-muted-foreground w-24">IFSC Code:</span> <span className="font-medium">{bank.ifsc_code}</span></div>
                        <div className="flex gap-2"><span className="text-muted-foreground w-24">Bank Name:</span> <span className="font-medium">{bank.bank_name}</span></div>
                        {bank.branch_name && <div className="flex gap-2"><span className="text-muted-foreground w-24">Branch:</span> <span className="font-medium">{bank.branch_name}</span></div>}
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
            
            {invoice?.notes && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Customer Notes</div>
                <div className="whitespace-pre-line text-muted-foreground">{invoice.notes}</div>
              </div>
            )}
          </div>

          {/* If there are NO terms, Signatory stays on Page 1 */}
          {!hasTerms && (
            <div className="mt-12 flex justify-end">
              <div className="text-center w-64">
                <div className="h-16 border-b border-slate-300 mb-2"></div>
                <div className="font-semibold text-foreground">Authorized Signatory</div>
                <div className="text-muted-foreground text-[11px]">For {cName}</div>
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM STRIP (ONLY if there are no terms, otherwise it goes on Page 2) */}
        {!hasTerms && (
          <div className="w-full mt-auto h-4" style={{ backgroundColor: stripColor, WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }} />
        )}
      </div>

      {/* PAGE 2 */}
      {hasTerms && (
        <div className="break-before-page print:break-before-page flex flex-col w-full aspect-[210/297] print:aspect-auto print:min-h-[297mm]">
          <div className="px-8 py-10 flex-1 flex flex-col">
            <div className="mb-8">
              <div className="text-[12px] font-bold uppercase tracking-wider text-slate-800 mb-4 border-b border-slate-200 pb-2">Terms and Conditions</div>
              <div className="whitespace-pre-line text-muted-foreground leading-relaxed">{invoice.terms}</div>
            </div>

            <div className="mt-auto flex justify-end">
              <div className="text-center w-64">
                <div className="h-16 border-b border-slate-300 mb-2"></div>
                <div className="font-semibold text-foreground">Authorized Signatory</div>
                <div className="text-muted-foreground text-[11px]">For {cName}</div>
              </div>
            </div>
          </div>
          
          {/* PAGE 2 BOTTOM STRIP */}
          <div className="w-full mt-auto h-4" style={{ backgroundColor: stripColor, WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }} />
        </div>
      )}
    </div>
  );
}
