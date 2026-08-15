import React, { useEffect, useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../ui/PageHeader";
import { Button } from "../ui/Button";
import { Toast } from "../ui/Toast";
import useInvoiceCalculator from "../../hooks/useInvoiceCalculator";
import { formatCurrency } from "../../services/currencyFormatter";
import { ColorPicker } from "../ui/ColorPicker";
import { FileUpload } from "../ui/FileUpload";
import html2pdf from "html2pdf.js";
import { InvoiceDocument } from "./InvoiceDocument";
import { getApiUrl } from "../../services/api";

const ItemRowSchema = z.object({
  item_id: z.string().nullable().optional(),
  description: z.string().min(1, "Item description is required"),
  hsn_sac: z.string().optional(),
  unit: z.string().nullable().optional(),
  quantity: z.coerce.number().min(0.001, "Quantity must be greater than 0").nullable().optional(),
  rate: z.coerce.number().min(0, "Rate cannot be negative").nullable().optional(),
  discount_percentage: z.coerce.number().nullable().optional(),
  gst_percentage: z.coerce.number().nullable().optional(),
});

const InvoiceFormSchema = z.object({
  business_profile_id: z.string(),
  gstin_id: z.string().min(1, "GSTIN is required"),
  invoice_number: z.string(),
  invoice_date: z.string(),
  due_date: z.string().optional(),
  reference_number: z.string().optional(),
  cin_number: z.string().optional(),
  customer_id: z.string().min(1, "Customer is required"),
  billing_address_1: z.string().optional(),
  billing_address_2: z.string().optional(),
  billing_city: z.string().optional(),
  billing_state: z.string().optional(),
  billing_country: z.string().optional(),
  billing_pincode: z.string().optional(),
  shipping_address_1: z.string().optional(),
  shipping_address_2: z.string().optional(),
  shipping_city: z.string().optional(),
  shipping_state: z.string().optional(),
  shipping_country: z.string().optional(),
  shipping_pincode: z.string().optional(),
  items: z.array(ItemRowSchema).min(1),
  notes: z.string().optional(),
  terms: z.string().optional(),
  position_title: z.string().optional(),
  candidate_name: z.string().optional(),
  bank_account_number: z.string().optional(),
  bank_ifsc_code: z.string().optional(),
  bank_name: z.string().optional(),
  bank_branch_name: z.string().optional(),
  bank_account_holder: z.string().optional(),
  status: z.string().optional(),
  strip_color: z.string().optional(),
  same_as_billing: z.boolean().optional().default(true),
});

export function InvoiceForm({ mode = "create", initialData, onSaveSuccess }: { mode?: "create" | "edit", initialData?: any, onSaveSuccess?: () => void }) {
  const navigate = useNavigate();
  const [gstins, setGstins] = useState<any[]>([]);
  const [businessProfile, setBusinessProfile] = useState<any | null>(null);
  const [bankDetails, setBankDetails] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [customerDetails, setCustomerDetails] = useState<any | null>(null);
  const [shippingSame, setShippingSame] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; variant?: string } | null>(null);
  const [itemSuggestions, setItemSuggestions] = useState<Record<number, any[]>>({});
  const [logoUploading, setLogoUploading] = useState(false);

  const form = useForm<z.infer<typeof InvoiceFormSchema>>({
    resolver: zodResolver(InvoiceFormSchema),
    defaultValues: {
      business_profile_id: "",
      gstin_id: "",
      invoice_number: "",
      invoice_date: new Date().toISOString().slice(0, 10),
      due_date: "",
      reference_number: "",
      cin_number: "",
      customer_id: "",
      billing_address_1: "",
      billing_address_2: "",
      billing_city: "",
      billing_state: "",
      billing_country: "",
      billing_pincode: "",
      shipping_address_1: "",
      shipping_address_2: "",
      shipping_city: "",
      shipping_state: "",
      shipping_country: "",
      shipping_pincode: "",
      items: [{ item_id: "", description: "", hsn_sac: "", unit: "", quantity: 1, rate: 0, discount_percentage: 0, gst_percentage: 0 }],
      notes: "",
      terms: "",
      position_title: "",
      candidate_name: "",
      bank_account_number: "",
      bank_ifsc_code: "",
      bank_name: "",
      bank_branch_name: "",
      bank_account_holder: "",
      status: "draft",
      strip_color: "#0f172a",
      same_as_billing: false,
    },
  });

  const { control, handleSubmit, setValue, watch, reset, formState } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const watchedItems = watch("items");
  const businessState = businessProfile?.state ?? null;
  const customerState = customerDetails?.state ?? null;
  const calc = useInvoiceCalculator(
    (watchedItems || []).map((it: any) => ({
      quantity: Number(it?.quantity) || 0,
      rate: Number(it?.rate) || 0,
      gst_percentage: it?.gst_percentage !== undefined && it?.gst_percentage !== null ? Number(it.gst_percentage) : 0,
      discount: it?.discount_percentage !== undefined && it?.discount_percentage !== null && it?.discount_percentage !== ""
        ? { type: "percent", value: Number(it.discount_percentage) }
        : null,
      description: it?.description,
      hsn_sac: it?.hsn_sac,
    })),
    businessState,
    customerState,
    Boolean(settings?.round_off_enabled)
  );

  useEffect(() => {
    fetch(getApiUrl("/api/gstins")).then((r) => r.json()).then(setGstins).catch(() => setGstins([]));
    fetch(getApiUrl("/api/invoice-settings")).then((r) => r.json()).then((s) => { setSettings(s); if (mode === "create" && s?.default_notes) setValue("notes", s.default_notes); }).catch(() => {});
    
    if (mode === "create") {
      fetch(getApiUrl("/api/business-profile/default")).then((r) => r.json()).then((bp) => {
        if (bp?.id) { 
          setValue("business_profile_id", bp.id); 
          setBusinessProfile(bp); 
          if (bp.bank_details && bp.bank_details.length > 0) {
            setBankDetails(bp.bank_details); 
            // Do not auto-populate default fake bank values for a new invoice to comply with part 8.
            setValue("bank_account_number", "");
            setValue("bank_ifsc_code", "");
            setValue("bank_name", "");
            setValue("bank_branch_name", "");
            setValue("bank_account_holder", "");
          }
          if (bp.cin_number) setValue("cin_number", bp.cin_number); 
        } 
      }).catch(() => {});
      fetch(getApiUrl("/api/invoices/next-number")).then((r) => r.json()).then((data) => { if (data?.invoice_number) setValue("invoice_number", data.invoice_number); }).catch(() => {});
    }
  }, [setValue, mode]);

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setBusinessProfile(initialData.business_profile);
      setCustomerDetails(initialData.customer);
      setSettings((s: any) => ({ ...s, round_off_enabled: initialData.round_off !== null && initialData.round_off !== undefined }));
      
      reset({
        business_profile_id: initialData.business_profile?.id || "",
        gstin_id: "", 
        invoice_number: initialData.invoice_number || "",
        invoice_date: initialData.invoice_date ? String(initialData.invoice_date).slice(0, 10) : "",
        due_date: initialData.due_date ? String(initialData.due_date).slice(0, 10) : "",
        reference_number: initialData.reference_number || "",
        cin_number: initialData.cin_number || "",
        customer_id: initialData.customer?.id || "",
        billing_address_1: initialData.billing_address_1 ?? initialData.customer?.billing_address_1 ?? "",
        billing_address_2: initialData.billing_address_2 ?? initialData.customer?.billing_address_2 ?? "",
        billing_city: initialData.billing_city ?? initialData.customer?.city ?? "",
        billing_state: initialData.billing_state ?? initialData.customer?.state ?? "",
        billing_country: initialData.billing_country ?? initialData.customer?.country ?? "",
        billing_pincode: initialData.billing_zip_code ?? initialData.customer?.zip_code ?? "",
        shipping_address_1: initialData.shipping_address_1 ?? initialData.customer?.shipping_address_1 ?? "",
        shipping_address_2: initialData.shipping_address_2 ?? initialData.customer?.shipping_address_2 ?? "",
        shipping_city: initialData.shipping_city ?? initialData.customer?.shipping_city ?? "",
        shipping_state: initialData.shipping_state ?? initialData.customer?.shipping_state ?? "",
        shipping_country: initialData.shipping_country ?? initialData.customer?.shipping_country ?? "",
        shipping_pincode: initialData.shipping_zip_code ?? initialData.customer?.shipping_zip_code ?? "",
        same_as_billing: initialData.same_as_billing ?? false,
        items: initialData.items?.length > 0 ? initialData.items.map((it: any) => ({
          item_id: it.item_id || "",
          description: it.description || "",
          hsn_sac: it.hsn_sac || "",
          unit: it.unit || "",
          quantity: it.quantity ?? 1,
          rate: it.rate ?? 0,
          discount_percentage: it.discount_percentage ?? 0,
          gst_percentage: it.gst_percentage ?? 0,
        })) : [{ item_id: "", description: "", hsn_sac: "", unit: "", quantity: 1, rate: 0, discount_percentage: 0, gst_percentage: 0 }],
        notes: initialData.notes || "",
        terms: initialData.terms || "",
        position_title: initialData.position_title || "",
        candidate_name: initialData.candidate_name || "",
        bank_account_number: initialData.bank_account_number || "",
        bank_ifsc_code: initialData.bank_ifsc_code || "",
        bank_name: initialData.bank_name || "",
        bank_branch_name: initialData.bank_branch_name || "",
        bank_account_holder: initialData.bank_account_holder || "",
        status: initialData.status || "draft",
        strip_color: initialData.branding?.strip_color || "#0f172a",
      });
      setShippingSame(initialData.same_as_billing ?? true);
    }
  }, [mode, initialData, reset]);

  const submitTarget = React.useRef<"draft"|"finalized"|"paid"|"cancelled">("finalized");

  async function onSubmit(values: any) {
    if (saving || formState.isSubmitting) return;
    if (!values.business_profile_id && mode === "create") {
      showToast("Business profile is required. Please check GSTIN selection.", "destructive");
      return;
    }
    if (!values.customer_id && mode === "create") {
      showToast("Customer is required.", "destructive");
      return;
    }
    setSaving(true);
    try {
      let targetStatus = submitTarget.current;
      if (mode === "edit") {
        targetStatus = values.status || initialData.status;
      }
      
      const payload: any = { ...values, status: targetStatus, round_off_enabled: Boolean(settings?.round_off_enabled) };
      if (!payload.due_date || payload.due_date.trim() === "") { payload.due_date = null; }
      
      if (payload.items) {
        payload.items = payload.items.map((it: any) => ({
          ...it,
          item_id: it.item_id && String(it.item_id).trim() !== "" ? it.item_id : null,
          unit: it.unit && String(it.unit).trim() !== "" ? it.unit : null,
        }));
      }

      if (mode === "create") {
        payload.customer_update = {
          billing_address_1: values.billing_address_1,
          billing_address_2: values.billing_address_2,
          shipping_address_1: values.shipping_address_1,
          shipping_address_2: values.shipping_address_2,
          city: values.billing_city,
          state: values.billing_state,
          country: values.billing_country,
          zip_code: values.billing_pincode,
          gstin: customerDetails?.gstin
        };
        // Update bank info dynamically on create as per user request to save keystrokes for future
        if (values.bank_account_number || values.bank_ifsc_code || values.bank_name || values.bank_branch_name || values.bank_account_holder) {
          payload.bank_details_update = {
            account_number: values.bank_account_number || "",
            ifsc_code: values.bank_ifsc_code || "",
            bank_name: values.bank_name || "",
            branch_name: values.bank_branch_name || "",
            account_holder: values.bank_account_holder || ""
          };
        }
      }
      
      // Ensure specific address formatting is sent over for DB snapshot
      payload.billing_zip_code = values.billing_pincode;
      payload.shipping_zip_code = values.shipping_pincode;

      const url = mode === "create" ? getApiUrl("/api/invoices") : getApiUrl(`/api/invoices/${initialData.id}`);
      const method = mode === "create" ? "POST" : "PUT";
      
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) {
        const text = await res.text();
        setToast({ message: `Save failed: ${text || res.statusText}`, variant: "destructive" });
        setSaving(false);
        return;
      }
      
      if (mode === "edit" && values.strip_color) {
        // save branding
        await fetch(getApiUrl(`/api/invoices/${initialData.id}/branding`), {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ strip_color: values.strip_color })
        });
      }

      showToast(`Invoice saved successfully`, "success");
      if (mode === "create") {
        navigate("/invoices");
      } else {
        if (onSaveSuccess) onSaveSuccess();
      }
    } catch (err) {
      console.error(err);
      setToast({ message: "Failed to save invoice", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  function showToast(message: string, variant: string = "default") {
    setToast({ message, variant });
    setTimeout(() => setToast(null), 3000);
  }

  const previewInvoice = {
    ...initialData,
    invoice_number: watch("invoice_number"),
    invoice_date: watch("invoice_date"),
    due_date: watch("due_date"),
    reference_number: watch("reference_number"),
    cin_number: watch("cin_number"),
    status: watch("status"),
    position_title: watch("position_title"),
    candidate_name: watch("candidate_name"),
    notes: watch("notes"),
    terms: watch("terms"),
    customer: customerDetails || initialData?.customer,
    business_profile: businessProfile || initialData?.business_profile,
    company_address_1: mode === "edit" ? initialData?.company_address_1 : businessProfile?.address_line_1,
    company_address_2: mode === "edit" ? initialData?.company_address_2 : businessProfile?.address_line_2,
    company_city: mode === "edit" ? initialData?.company_city : businessProfile?.city,
    company_state: mode === "edit" ? initialData?.company_state : businessProfile?.state,
    company_country: mode === "edit" ? initialData?.company_country : businessProfile?.country,
    company_zip_code: mode === "edit" ? initialData?.company_zip_code : businessProfile?.zip_code,
    billing_address_1: watch("billing_address_1"),
    billing_address_2: watch("billing_address_2"),
    billing_city: watch("billing_city"),
    billing_state: watch("billing_state"),
    billing_zip_code: watch("billing_pincode"),
    billing_country: watch("billing_country"),
    shipping_address_1: watch("shipping_address_1"),
    shipping_address_2: watch("shipping_address_2"),
    shipping_city: watch("shipping_city"),
    shipping_state: watch("shipping_state"),
    shipping_zip_code: watch("shipping_pincode"),
    shipping_country: watch("shipping_country"),
    same_as_billing: watch("same_as_billing"),
    items: calc.items.map((item, idx) => ({
      ...item,
      description: watchedItems?.[idx]?.description,
      hsn_sac: watchedItems?.[idx]?.hsn_sac,
      unit: watchedItems?.[idx]?.unit,
      quantity: watchedItems?.[idx]?.quantity,
      rate: watchedItems?.[idx]?.rate,
      discount_percentage: watchedItems?.[idx]?.discount_percentage,
      gst_percentage: watchedItems?.[idx]?.gst_percentage,
    })),
    subtotal: calc.totals.subtotal,
    discount_amount: calc.totals.discount_total,
    taxable_amount: calc.totals.taxable_amount,
    cgst_amount: calc.totals.cgst_total,
    sgst_amount: calc.totals.sgst_total,
    igst_amount: calc.totals.igst_total,
    total_tax: calc.totals.total_tax,
    round_off: calc.totals.round_off,
    grand_total: calc.totals.grand_total,
    branding: {
      ...initialData?.branding,
      strip_color: watch("strip_color"),
    },
    bank_account_number: watch("bank_account_number"),
    bank_ifsc_code: watch("bank_ifsc_code"),
    bank_name: watch("bank_name"),
    bank_branch_name: watch("bank_branch_name"),
    bank_account_holder: watch("bank_account_holder"),
    bank_details: {
      account_number: watch("bank_account_number"),
      ifsc_code: watch("bank_ifsc_code"),
      bank_name: watch("bank_name"),
      branch_name: watch("bank_branch_name"),
      account_holder: watch("bank_account_holder"),
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    const element = document.querySelector(".invoice-document");
    if (!element) {
      showToast("Invoice document not found for PDF generation.", "destructive");
      return;
    }
    showToast("Generating PDF...", "default");
    const opt: any = {
      margin: 0,
      filename: `invoice-${watch("invoice_number") || "download"}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
    };
    (html2pdf() as any).set(opt).from(element).save().then(() => {
      showToast("PDF downloaded successfully.", "success");
    }).catch((err: any) => {
      console.error(err);
      showToast("Failed to generate PDF.", "destructive");
    });
  };

  const handleDownloadWord = () => {
    const element = document.querySelector(".invoice-document");
    if (!element) {
      showToast("Invoice document not found for Word generation.", "destructive");
      return;
    }
    showToast("Generating Word Document...", "default");
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Invoice</title></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + element.outerHTML + footer;
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `invoice-${watch("invoice_number") || "download"}.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
    showToast("Word document downloaded.", "success");
  };

  const onFormError = (errors: any) => {
    console.log("Validation errors:", errors);
    const firstErrorKey = Object.keys(errors)[0];
    if (firstErrorKey) {
      setToast({ message: `Validation failed: Check the ${firstErrorKey.replace("_", " ")} field.`, variant: "destructive" });
      setTimeout(() => setToast(null), 4000);
    }
  };

  async function handleLogoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !initialData?.id) return;
    setLogoUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(getApiUrl(`/api/invoices/${initialData.id}/logo`), { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      showToast("Logo uploaded", "success");
      if (onSaveSuccess) onSaveSuccess();
    } catch (err) {
      console.error(err);
      showToast("Failed to upload logo", "destructive");
    } finally {
      setLogoUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <form onSubmit={handleSubmit(onSubmit, onFormError)} className="space-y-6 bg-white p-4 sm:p-6 shadow-sm rounded-lg border border-border">
          
          {/* TOP HEADER SECTION */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 border-b pb-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">GSTIN</label>
                {mode === "create" ? (
                  <Controller control={control} name="gstin_id" render={({ field }) => (
                    <select {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" onChange={(e) => {
                      field.onChange(e);
                      const v = e.target.value;
                      if (v) {
                        fetch(getApiUrl(`/api/gstins/${v}`)).then(r=>r.json()).then((data)=>{
                          if (data?.business_profile) {
                            setBusinessProfile(data.business_profile);
                            if (data.business_profile.cin_number) setValue("cin_number", data.business_profile.cin_number);
                          }
                        }).catch(()=>{});
                      }
                    }}>
                      <option value="">--Select--</option>
                      {gstins.map(g => (
                        <option key={g.id} value={g.id}>{g.display_name ? `${g.display_name}` : g.gstin}</option>
                      ))}
                    </select>
                  )} />
                ) : (
                  <div className="w-full text-sm py-1">{initialData?.customer?.gstin || initialData?.business_profile?.gstin || "N/A"}</div>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">CIN Number</label>
                <Controller control={control} name="cin_number" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-b pb-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Invoice Serial Number</label>
                <Controller control={control} name="invoice_number" render={({ field }) => <input {...field} readOnly className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Invoice Date</label>
                <Controller control={control} name="invoice_date" render={({ field }) => <input type="date" {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Reference</label>
                <Controller control={control} name="reference_number" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Due Date</label>
                <Controller control={control} name="due_date" render={({ field }) => <input type="date" {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
              </div>
            </div>
          </div>

          {/* CUSTOMER SECTION */}
          <div className="grid md:grid-cols-2 gap-8 border-b pb-4 pt-2">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Customer Name</label>
                {mode === "create" ? (
                  <Controller control={control} name="customer_id" render={({ field }) => (
                    <div className="relative">
                      <input placeholder="Search Customer.." className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" onChange={(e) => { field.onChange(e); fetch(getApiUrl(`/api/customers/search?query=${encodeURIComponent(e.target.value)}`)).then(r=>r.json()).then(setCustomers); }} />
                      {customers && customers.length > 0 && (
                        <div className="absolute z-50 mt-1 w-full rounded-md border border-border bg-white shadow-md max-h-60 overflow-y-auto">
                          {customers.map(c => (
                            <div key={c.id} className="px-3 py-2 hover:bg-slate-50 cursor-pointer text-sm" onClick={() => {
                              setCustomerDetails(c);
                              setValue("billing_address_1", c.billing_address || c.billing_address_1 || "");
                              setValue("billing_address_2", c.billing_address_2 || "");
                              setValue("billing_city", c.city || c.billing_city || "");
                              setValue("billing_state", c.state || c.billing_state || "");
                              setValue("billing_country", c.country || c.billing_country || "");
                              setValue("billing_pincode", c.zip_code || c.billing_pincode || "");
                              setValue("shipping_address_1", c.shipping_address || c.shipping_address_1 || "");
                              setValue("shipping_address_2", c.shipping_address_2 || "");
                              setValue("shipping_city", c.shipping_city || "");
                              setValue("shipping_state", c.shipping_state || "");
                              setValue("shipping_country", c.shipping_country || "");
                              setValue("shipping_pincode", c.shipping_zip || c.shipping_zip_code || "");
                              setValue("customer_id", c.id);
                              setCustomers([]);
                            }}>{c.customer_name} {c.gstin ? `(${c.gstin})` : ''}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  )} />
                ) : (
                  <div className="w-full text-sm py-1 border-b border-border">{initialData?.customer?.customer_name || "N/A"}</div>
                )}
              </div>
              <div className="bg-slate-50 border border-slate-100 p-2">
                <label className="block text-xs font-semibold text-foreground mb-1">Billing Address</label>
                <Controller control={control} name="billing_address_1" render={({ field }) => <input {...field} onChange={(e) => { field.onChange(e); if(shippingSame) setValue("shipping_address_1", e.target.value); }} className="w-full text-sm bg-transparent border-none outline-none" placeholder="Address line 1" />} />
                <Controller control={control} name="billing_address_2" render={({ field }) => <input {...field} onChange={(e) => { field.onChange(e); if(shippingSame) setValue("shipping_address_2", e.target.value); }} className="w-full text-sm bg-transparent border-none outline-none mt-1" placeholder="Address line 2" />} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">City</label>
                  <Controller control={control} name="billing_city" render={({ field }) => <input {...field} onChange={(e) => { field.onChange(e); if(shippingSame) setValue("shipping_city", e.target.value); }} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">State</label>
                  <Controller control={control} name="billing_state" render={({ field }) => <input {...field} onChange={(e) => { field.onChange(e); if(shippingSame) setValue("shipping_state", e.target.value); }} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Zip</label>
                  <Controller control={control} name="billing_pincode" render={({ field }) => <input {...field} onChange={(e) => { field.onChange(e); if(shippingSame) setValue("shipping_pincode", e.target.value); }} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Country</label>
                  <Controller control={control} name="billing_country" render={({ field }) => <input {...field} onChange={(e) => { field.onChange(e); if(shippingSame) setValue("shipping_country", e.target.value); }} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">Customer GSTIN</label>
                <div className="w-full text-sm border-b border-border bg-transparent py-1 text-muted-foreground min-h-[28px]">{mode === "create" ? customerDetails?.gstin : initialData?.customer?.gstin}</div>
              </div>
              <div className="bg-slate-50 border border-slate-100 p-2">
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold text-foreground">Shipping Address</label>
                  <label className="flex items-center gap-1 text-xs text-muted-foreground cursor-pointer">
                    <Controller control={control} name="same_as_billing" render={({ field: { value, onChange, ...rest } }) => (
                      <input type="checkbox" {...rest} checked={shippingSame} onChange={(e) => {
                        const isChecked = e.target.checked;
                        setShippingSame(isChecked);
                        onChange(isChecked);
                        if (isChecked) {
                          setValue("shipping_address_1", watch("billing_address_1"));
                          setValue("shipping_address_2", watch("billing_address_2"));
                          setValue("shipping_city", watch("billing_city"));
                          setValue("shipping_state", watch("billing_state"));
                          setValue("shipping_pincode", watch("billing_pincode"));
                          setValue("shipping_country", watch("billing_country"));
                        } else {
                          setValue("shipping_address_1", "");
                          setValue("shipping_address_2", "");
                          setValue("shipping_city", "");
                          setValue("shipping_state", "");
                          setValue("shipping_pincode", "");
                          setValue("shipping_country", "");
                        }
                      }} className="w-3 h-3" />
                    )} />
                    Same as Billing Address
                  </label>
                </div>
                <Controller control={control} name="shipping_address_1" render={({ field }) => <input {...field} className="w-full text-sm bg-transparent border-none outline-none" placeholder="Address line 1" />} />
                <Controller control={control} name="shipping_address_2" render={({ field }) => <input {...field} className="w-full text-sm bg-transparent border-none outline-none mt-1" placeholder="Address line 2" />} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">City</label>
                  <Controller control={control} name="shipping_city" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">State</label>
                  <Controller control={control} name="shipping_state" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Zip</label>
                  <Controller control={control} name="shipping_pincode" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Country</label>
                  <Controller control={control} name="shipping_country" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
              </div>
            </div>
          </div>

          {/* ITEMS SECTION */}
          <div className="border-b pb-4 overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-slate-50 border-y border-border">
                  <th className="py-2 px-2 font-semibold">#</th>
                  <th className="py-2 px-2 font-semibold w-48">Item Description</th>
                  <th className="py-2 px-2 font-semibold">HSN/SAC</th>
                  <th className="py-2 px-2 font-semibold w-16">Qty</th>
                  <th className="py-2 px-2 font-semibold">Rate</th>
                  <th className="py-2 px-2 font-semibold w-24">Discount %</th>
                  <th className="py-2 px-2 font-semibold">Taxable</th>
                  <th className="py-2 px-2 font-semibold w-16">Tax %</th>
                  <th className="py-2 px-2 font-semibold">CGST</th>
                  <th className="py-2 px-2 font-semibold">SGST</th>
                  <th className="py-2 px-2 font-semibold">IGST</th>
                  <th className="py-2 px-2 font-semibold">Total</th>
                  <th className="py-2 px-2 font-semibold text-center w-8"></th>
                </tr>
              </thead>
              <tbody>
                {fields.map((f, idx) => {
                  const itemCalc = calc?.items?.[idx] || { taxable_value: 0, cgst: 0, sgst: 0, igst: 0, line_total: 0 };
                  return (
                    <tr key={f.id} className="border-b border-border hover:bg-slate-50">
                      <td className="py-1 px-2 text-muted-foreground">{idx + 1}</td>
                      <td className="py-1 px-2 relative">
                        <Controller control={control} name={`items.${idx}.description` as any} render={({ field }) => (
                          <div className="relative">
                            <input placeholder="Search..." {...field} className="w-full bg-transparent border-none outline-none py-1 text-xs" onChange={(e)=>{ field.onChange(e); const q = e.target.value; if (q && q.length>=2) { fetch(getApiUrl(`/api/items/search?query=${encodeURIComponent(q)}`)).then(r=>r.json()).then((res)=> setItemSuggestions(prev => ({ ...prev, [idx]: res }))); } }} />
                            {itemSuggestions[idx] && itemSuggestions[idx].length>0 && (
                              <div className="absolute z-50 mt-1 w-full rounded-sm border border-border bg-white shadow-md">
                                {itemSuggestions[idx].map((it:any)=>(
                                  <div key={it.id} className="px-2 py-1 hover:bg-muted cursor-pointer text-xs" onClick={()=>{
                                    setValue(`items.${idx}.item_id`, it.id);
                                    setValue(`items.${idx}.unit`, it.unit || "");
                                    setValue(`items.${idx}.description`, it.item_name);
                                    setValue(`items.${idx}.hsn_sac`, it.hsn_sac || "");
                                    setValue(`items.${idx}.rate`, it.unit_price ?? 0);
                                    setValue(`items.${idx}.gst_percentage`, it.gst_percentage ?? 0);
                                    setValue(`items.${idx}.quantity`, 1);
                                    setValue(`items.${idx}.discount_percentage`, it.discount_percentage ?? 0);
                                    setItemSuggestions(prev=> ({ ...prev, [idx]: [] }));
                                  }}>{it.item_name} {it.hsn_sac ? `· ${it.hsn_sac}` : ''}</div>
                                ))}
                              </div>
                            )}
                          </div>
                        )} />
                      </td>
                      <td className="py-1 px-2"><Controller control={control} name={`items.${idx}.hsn_sac` as any} render={({ field }) => <input {...field} className="w-full bg-transparent border-none outline-none py-1 text-xs" />} /></td>
                      <td className="py-1 px-2"><Controller control={control} name={`items.${idx}.quantity` as any} render={({ field }) => <input type="number" {...field} className="w-full bg-transparent border-none outline-none py-1 text-xs" />} /></td>
                      <td className="py-1 px-2"><Controller control={control} name={`items.${idx}.rate` as any} render={({ field }) => <input type="number" {...field} className="w-full bg-transparent border-none outline-none py-1 text-xs" />} /></td>
                      <td className="py-1 px-2"><Controller control={control} name={`items.${idx}.discount_percentage` as any} render={({ field }) => <input type="number" {...field} className="w-full bg-transparent border-none outline-none py-1 text-xs" />} /></td>
                      <td className="py-1 px-2 text-muted-foreground">{formatCurrency(itemCalc.taxable_value)}</td>
                      <td className="py-1 px-2"><Controller control={control} name={`items.${idx}.gst_percentage` as any} render={({ field }) => <input type="number" {...field} className="w-10 bg-transparent border-none outline-none py-1 text-xs text-right" />} /></td>
                      <td className="py-1 px-2 text-muted-foreground">{formatCurrency(itemCalc.cgst)}</td>
                      <td className="py-1 px-2 text-muted-foreground">{formatCurrency(itemCalc.sgst)}</td>
                      <td className="py-1 px-2 text-muted-foreground">{formatCurrency(itemCalc.igst)}</td>
                      <td className="py-1 px-2 text-muted-foreground font-medium">{formatCurrency(itemCalc.line_total)}</td>
                      <td className="py-1 px-2 text-center"><button type="button" onClick={() => remove(idx)} className="text-red-500 hover:text-red-700 font-bold px-2">&times;</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="mt-2 bg-[#fdfaf2] p-2 flex items-center justify-between">
              <button type="button" className="text-blue-600 hover:underline text-xs" onClick={() => append({ item_id: "", description: "", hsn_sac: "", unit: "", quantity: 1, rate: 0, discount_percentage: 0, gst_percentage: 0 })}>+ Add Another Line</button>
            </div>
          </div>

          {/* TOTALS SECTION */}
          <div className="flex justify-end border-b pb-4">
            <div className="w-64 space-y-2 text-xs">
              <div className="flex justify-between"><span>CGST</span><span>{formatCurrency(calc.totals.cgst_total)}</span></div>
              <div className="flex justify-between"><span>SGST</span><span>{formatCurrency(calc.totals.sgst_total)}</span></div>
              <div className="flex justify-between"><span>IGST</span><span>{formatCurrency(calc.totals.igst_total)}</span></div>
              <div className="flex justify-between items-center py-2">
                <label className="flex items-center gap-1 cursor-pointer">
                  <input type="checkbox" checked={Boolean(settings?.round_off_enabled)} onChange={(e)=>{ setSettings((s:any) => ({ ...(s||{}), round_off_enabled: e.target.checked })); }} className="w-3 h-3" />
                  Roundoff
                </label>
                <span>{formatCurrency(calc.totals.round_off)}</span>
              </div>
              <div className="flex justify-between items-center font-bold text-sm pt-2">
                <span>GRAND TOTAL</span>
                <span className="bg-gray-500 text-white px-2 py-1 rounded">{formatCurrency(calc.totals.grand_total)}</span>
              </div>
            </div>
          </div>

          {/* CUSTOM FIELDS & BANK DETAILS */}
          <div className="grid md:grid-cols-2 gap-8 border-b pb-4">
            <div>
              <h3 className="text-sm font-semibold mb-2">Custom Fields</h3>
              <div className="space-y-2">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Position / Designation</label>
                  <Controller control={control} name="position_title" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Candidate</label>
                  <Controller control={control} name="candidate_name" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold mb-2">Bank Details</h3>
              <div className="grid grid-cols-2 gap-2">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-foreground mb-1">Account Name</label>
                  <Controller control={control} name="bank_account_holder" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Account Number</label>
                  <Controller control={control} name="bank_account_number" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">IFSC Code</label>
                  <Controller control={control} name="bank_ifsc_code" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Bank Name</label>
                  <Controller control={control} name="bank_name" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Branch</label>
                  <Controller control={control} name="bank_branch_name" render={({ field }) => <input {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none" />} />
                </div>
              </div>
            </div>
          </div>

          {/* NOTES & TERMS */}
          <div className="grid md:grid-cols-2 gap-8 border-b pb-4">
            <div>
              <h3 className="text-sm font-semibold mb-2">Customer Notes</h3>
              <Controller control={control} name="notes" render={({ field }) => <textarea {...field} rows={2} className="w-full text-sm bg-slate-50 border border-slate-100 p-2 outline-none" />} />
            </div>
            <div>
              <h3 className="text-sm font-semibold mb-2">Terms and Conditions</h3>
              <Controller control={control} name="terms" render={({ field }) => <textarea {...field} rows={2} className="w-full text-sm bg-slate-50 border border-slate-100 p-2 outline-none" />} />
            </div>
          </div>

          {/* STATUS & BRANDING (EDIT MODE) */}
          {mode === "edit" && (
            <div className="border-b pb-4">
              <h3 className="text-sm font-semibold mb-4">Invoice Branding & Status</h3>
              <div className="grid md:grid-cols-2 gap-8 mb-6">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Status</label>
                  <Controller control={control} name="status" render={({ field }) => (
                    <select {...field} className="w-full text-sm border-b border-border bg-transparent py-1 outline-none">
                      <option value="draft">Draft</option>
                      <option value="finalized">Finalized</option>
                      <option value="paid">Paid</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  )} />
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1">Strip Color</label>
                    <Controller control={control} name="strip_color" render={({ field }) => <ColorPicker {...field} />} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-foreground mb-1">Upload Logo</label>
                    <FileUpload label={logoUploading ? "Uploading..." : "Upload Logo"} onChange={handleLogoUpload} />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-2">Invoice Actions</label>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => {
                    const el = document.getElementById("invoice-preview-modal");
                    if (el) el.style.display = "flex";
                  }}>Preview</Button>
                  <Button type="button" variant="outline" onClick={handleDownloadPdf}>Download as PDF</Button>
                  <Button type="button" variant="outline" onClick={handleDownloadWord}>Download as Word</Button>
                  <Button type="button" variant="outline" onClick={handlePrint}>Print</Button>
                </div>
              </div>
            </div>
          )}

          {/* ACTIONS */}
          <div className="pt-4 flex justify-center">
            <div className="flex gap-2">
              {mode === "create" && (
                <Button type="button" variant="ghost" disabled={saving || formState.isSubmitting} onClick={() => { submitTarget.current = "draft"; handleSubmit(onSubmit)(); }}>Save as Draft</Button>
              )}
              <Button type="submit" disabled={saving || formState.isSubmitting} className="bg-green-600 hover:bg-green-700 text-white">{(saving || formState.isSubmitting) ? "Saving..." : "Save Invoice"}</Button>
              <Button type="button" variant="outline" onClick={() => navigate("/invoices")}>Go Back</Button>
            </div>
          </div>
        </form>
      </div>

      <div id="invoice-preview-modal" className="fixed inset-0 z-50 hidden bg-slate-950/80 overflow-y-auto py-10 px-4 items-start justify-center">
        <div className="relative w-full max-w-[95%] xl:max-w-6xl mx-auto bg-white shadow-2xl rounded-sm">
          <button 
            type="button" 
            className="absolute -top-10 right-0 text-white font-bold px-4 py-2 hover:bg-white/10 rounded"
            onClick={() => {
              const el = document.getElementById("invoice-preview-modal");
              if (el) el.style.display = "none";
            }}>
            Close Preview (X)
          </button>
          {previewInvoice ? <InvoiceDocument invoice={previewInvoice} /> : <div className="p-8 text-sm text-muted-foreground">Preview is not available.</div>}
        </div>
      </div>
      <div className="print-only hidden">
         {previewInvoice ? <InvoiceDocument invoice={previewInvoice} /> : null}
      </div>

      {toast && <Toast message={toast.message} variant={toast.variant === 'destructive' ? 'destructive' : toast.variant === 'success' ? 'success' : 'default'} />}
    </div>
  );
}
