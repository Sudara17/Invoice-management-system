import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Toast } from "../components/ui/Toast";
import { FileUpload } from "../components/ui/FileUpload";
import { ColorPicker } from "../components/ui/ColorPicker";
import { getApiUrl, getAssetUrl } from "../services/api";

const CINSchema = z.object({
  gstin_id: z.string().min(1, "GSTIN must be selected"),
  cin_number: z.string().min(1, "CIN Number is required"),
});

const BankDetailsSchema = z.object({
  gstin_id: z.string().min(1, "GSTIN must be selected"),
  account_number: z.string().min(1, "Account Number is required"),
  ifsc_code: z.string().min(1, "IFSC Code is required"),
  bank_name: z.string().min(1, "Bank Name is required"),
  branch_name: z.string().min(1, "Branch Name is required"),
  show_in_sales_invoice: z.boolean(),
  show_in_proforma_invoice: z.boolean(),
});

const BrandingSchema = z.object({
  gstin_id: z.string().min(1, "GSTIN must be selected"),
  strip_color: z.string().optional(),
  logo_path: z.string().optional(),
});

export function InvoiceSettings() {
  const [gstins, setGstins] = useState<any[]>([]);
  const [toast, setToast] = useState<{ message: string; variant?: string } | null>(null);

  // CIN Form
  const cinForm = useForm<z.infer<typeof CINSchema>>({
    resolver: zodResolver(CINSchema),
    defaultValues: {
      gstin_id: "",
      cin_number: "",
    },
  });

  // Bank Details Form
  const bankForm = useForm<z.infer<typeof BankDetailsSchema>>({
    resolver: zodResolver(BankDetailsSchema),
    defaultValues: {
      gstin_id: "",
      account_number: "",
      ifsc_code: "",
      bank_name: "",
      branch_name: "",
      show_in_sales_invoice: false,
      show_in_proforma_invoice: false,
    },
  });

  // Branding Form
  const brandingForm = useForm<z.infer<typeof BrandingSchema>>({
    resolver: zodResolver(BrandingSchema),
    defaultValues: {
      gstin_id: "",
      strip_color: "#0f172a",
      logo_path: "",
    },
  });
  const [logoUploading, setLogoUploading] = useState(false);

  useEffect(() => {
    fetch(getApiUrl("/api/gstins"))
      .then((r) => r.json())
      .then(setGstins)
      .catch(() => setGstins([]));
  }, []);

  function showToast(message: string, variant: string = "default") {
    setToast({ message, variant });
    setTimeout(() => setToast(null), 3000);
  }

  // CIN Submission
  const onCINSubmit = async (values: z.infer<typeof CINSchema>) => {
    try {
      const res = await fetch(getApiUrl(`/api/invoice-settings/cin/${values.gstin_id}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cin_number: values.cin_number }),
      });
      if (!res.ok) throw new Error("Failed to save CIN");
      showToast("CIN Number saved successfully", "success");
    } catch (err: any) {
      showToast(err.message, "destructive");
    }
  };

  const onCINError = (errors: any) => {
    const firstError = Object.values(errors)[0] as any;
    if (firstError?.message) showToast(firstError.message, "destructive");
  };

  // Bank Details Submission
  const onBankSubmit = async (values: z.infer<typeof BankDetailsSchema>) => {
    try {
      const res = await fetch(getApiUrl(`/api/invoice-settings/bank-details/${values.gstin_id}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          account_number: values.account_number,
          ifsc_code: values.ifsc_code,
          bank_name: values.bank_name,
          branch_name: values.branch_name,
          show_in_sales_invoice: values.show_in_sales_invoice,
          show_in_proforma_invoice: values.show_in_proforma_invoice,
        }),
      });
      if (!res.ok) throw new Error("Failed to save Bank Details");
      showToast("Bank Details saved successfully", "success");
    } catch (err: any) {
      showToast(err.message, "destructive");
    }
  };

  const onBankError = (errors: any) => {
    const firstError = Object.values(errors)[0] as any;
    if (firstError?.message) showToast(firstError.message, "destructive");
  };

  // Branding Submission
  const onBrandingSubmit = async (values: z.infer<typeof BrandingSchema>) => {
    try {
      const res = await fetch(getApiUrl(`/api/invoice-settings/branding/${values.gstin_id}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ strip_color: values.strip_color, logo_path: values.logo_path }),
      });
      if (!res.ok) throw new Error("Failed to save Branding");
      showToast("Branding saved successfully", "success");
    } catch (err: any) {
      showToast(err.message, "destructive");
    }
  };

  const onBrandingError = (errors: any) => {
    const firstError = Object.values(errors)[0] as any;
    if (firstError?.message) showToast(firstError.message, "destructive");
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    const gstinId = brandingForm.getValues("gstin_id");
    if (!file || !gstinId) {
      if (!gstinId) showToast("Please select a GSTIN first", "destructive");
      return;
    }
    setLogoUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(getApiUrl(`/api/invoice-settings/logo/${gstinId}`), {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || res.statusText);
      }
      const data = await res.json();
      brandingForm.setValue("logo_path", data.logo_path);
      showToast("Logo uploaded successfully", "success");
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Failed to upload logo", "destructive");
    } finally {
      setLogoUploading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader title="Invoice Settings" subtitle="Configure CIN and Bank Details for each GSTIN" />

      <Card className="p-4 sm:p-6 bg-white border border-border shadow-sm rounded-lg">
        <h2 className="text-sm font-semibold mb-4">Add CIN Number</h2>
        <form onSubmit={cinForm.handleSubmit(onCINSubmit, onCINError)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">GSTIN</label>
              <Controller
                control={cinForm.control}
                name="gstin_id"
                render={({ field }) => (
                  <select
                    {...field}
                    className="w-full text-sm border-b border-border bg-transparent py-2 outline-none focus:border-green-600 transition-colors"
                    onChange={(e) => {
                      field.onChange(e);
                      const val = e.target.value;
                      if (val) {
                        fetch(getApiUrl(`/api/invoice-settings/cin/${val}`))
                          .then((r) => r.json())
                          .then((data) => {
                            if (data && data.cin_number) cinForm.setValue("cin_number", data.cin_number);
                            else cinForm.setValue("cin_number", "");
                          })
                          .catch(() => cinForm.setValue("cin_number", ""));
                      } else {
                        cinForm.setValue("cin_number", "");
                      }
                    }}
                  >
                    <option value="">--Select--</option>
                    {gstins.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.display_name ? `${g.display_name} (${g.gstin})` : g.gstin}
                      </option>
                    ))}
                  </select>
                )}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">CIN Number</label>
              <Controller
                control={cinForm.control}
                name="cin_number"
                render={({ field }) => (
                  <input
                    {...field}
                    placeholder="Enter CIN Number"
                    className="w-full text-sm border-b border-border bg-transparent py-2 outline-none focus:border-green-600 transition-colors"
                  />
                )}
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" className="bg-green-600 hover:bg-green-700 text-white min-w-[100px]">Save</Button>
          </div>
        </form>
      </Card>

      <Card className="p-4 sm:p-6 bg-white border border-border shadow-sm rounded-lg mt-6">
        <h2 className="text-sm font-semibold mb-4">Bank Details</h2>
        <form onSubmit={bankForm.handleSubmit(onBankSubmit, onBankError)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">GSTIN</label>
              <Controller
                control={bankForm.control}
                name="gstin_id"
                render={({ field }) => (
                  <select
                    {...field}
                    className="w-full text-sm border-b border-border bg-transparent py-2 outline-none focus:border-green-600 transition-colors"
                    onChange={(e) => {
                      field.onChange(e);
                      const val = e.target.value;
                      if (val) {
                        fetch(getApiUrl(`/api/invoice-settings/bank-details/${val}`))
                          .then((r) => r.json())
                          .then((data) => {
                            if (data && data.account_number) {
                              bankForm.setValue("account_number", data.account_number || "");
                              bankForm.setValue("ifsc_code", data.ifsc_code || "");
                              bankForm.setValue("bank_name", data.bank_name || "");
                              bankForm.setValue("branch_name", data.branch_name || "");
                              bankForm.setValue("show_in_sales_invoice", data.show_in_sales_invoice || false);
                              bankForm.setValue("show_in_proforma_invoice", data.show_in_proforma_invoice || false);
                            } else {
                              bankForm.setValue("account_number", "");
                              bankForm.setValue("ifsc_code", "");
                              bankForm.setValue("bank_name", "");
                              bankForm.setValue("branch_name", "");
                              bankForm.setValue("show_in_sales_invoice", false);
                              bankForm.setValue("show_in_proforma_invoice", false);
                            }
                          })
                          .catch(() => {
                            bankForm.setValue("account_number", "");
                            bankForm.setValue("ifsc_code", "");
                            bankForm.setValue("bank_name", "");
                            bankForm.setValue("branch_name", "");
                            bankForm.setValue("show_in_sales_invoice", false);
                            bankForm.setValue("show_in_proforma_invoice", false);
                          });
                      } else {
                        bankForm.setValue("account_number", "");
                        bankForm.setValue("ifsc_code", "");
                        bankForm.setValue("bank_name", "");
                        bankForm.setValue("branch_name", "");
                        bankForm.setValue("show_in_sales_invoice", false);
                        bankForm.setValue("show_in_proforma_invoice", false);
                      }
                    }}
                  >
                    <option value="">--Select--</option>
                    {gstins.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.display_name ? `${g.display_name} (${g.gstin})` : g.gstin}
                      </option>
                    ))}
                  </select>
                )}
              />
            </div>
            <div className="hidden">
               {/* Spacer to match reference UI where GSTIN is on its own row */}
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Account Number</label>
              <Controller
                control={bankForm.control}
                name="account_number"
                render={({ field }) => (
                  <input
                    {...field}
                    placeholder="Enter Account Number"
                    className="w-full text-sm border-b border-border bg-transparent py-2 outline-none focus:border-green-600 transition-colors"
                  />
                )}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">IFSC Code</label>
              <Controller
                control={bankForm.control}
                name="ifsc_code"
                render={({ field }) => (
                  <input
                    {...field}
                    placeholder="Enter IFSC Code"
                    className="w-full text-sm border-b border-border bg-transparent py-2 outline-none focus:border-green-600 transition-colors"
                  />
                )}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Bank Name</label>
              <Controller
                control={bankForm.control}
                name="bank_name"
                render={({ field }) => (
                  <input
                    {...field}
                    placeholder="Enter Bank Name"
                    className="w-full text-sm border-b border-border bg-transparent py-2 outline-none focus:border-green-600 transition-colors"
                  />
                )}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Branch Name</label>
              <Controller
                control={bankForm.control}
                name="branch_name"
                render={({ field }) => (
                  <input
                    {...field}
                    placeholder="Enter Branch Name"
                    className="w-full text-sm border-b border-border bg-transparent py-2 outline-none focus:border-green-600 transition-colors"
                  />
                )}
              />
            </div>
          </div>

          <div className="pt-4">
            <h3 className="text-sm font-semibold mb-3">Show Bank Details In</h3>
            <div className="flex gap-6 items-center">
              <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                <Controller
                  control={bankForm.control}
                  name="show_in_sales_invoice"
                  render={({ field }) => (
                    <input type="checkbox" checked={field.value} onChange={field.onChange} className="w-4 h-4 rounded text-green-600 focus:ring-green-500" />
                  )}
                />
                Sales Invoice
              </label>
              <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                <Controller
                  control={bankForm.control}
                  name="show_in_proforma_invoice"
                  render={({ field }) => (
                    <input type="checkbox" checked={field.value} onChange={field.onChange} className="w-4 h-4 rounded text-green-600 focus:ring-green-500" />
                  )}
                />
                Proforma Invoice
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" className="bg-green-600 hover:bg-green-700 text-white min-w-[100px]">Save</Button>
          </div>
        </form>
      </Card>

      <Card className="p-4 sm:p-6 bg-white border border-border shadow-sm rounded-lg mt-6">
        <h2 className="text-sm font-semibold mb-4">Invoice Branding</h2>
        <form onSubmit={brandingForm.handleSubmit(onBrandingSubmit, onBrandingError)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">GSTIN</label>
              <Controller
                control={brandingForm.control}
                name="gstin_id"
                render={({ field }) => (
                  <select
                    {...field}
                    className="w-full text-sm border-b border-border bg-transparent py-2 outline-none focus:border-green-600 transition-colors"
                    onChange={(e) => {
                      field.onChange(e);
                      const val = e.target.value;
                      if (val) {
                        fetch(getApiUrl(`/api/invoice-settings/branding/${val}`))
                          .then((r) => r.json())
                          .then((data) => {
                            if (data) {
                              brandingForm.setValue("strip_color", data.strip_color || "#0f172a");
                              brandingForm.setValue("logo_path", data.logo_path || "");
                            }
                          })
                          .catch(() => {
                            brandingForm.setValue("strip_color", "#0f172a");
                            brandingForm.setValue("logo_path", "");
                          });
                      } else {
                        brandingForm.setValue("strip_color", "#0f172a");
                        brandingForm.setValue("logo_path", "");
                      }
                    }}
                  >
                    <option value="">--Select--</option>
                    {gstins.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.display_name ? `${g.display_name} (${g.gstin})` : g.gstin}
                      </option>
                    ))}
                  </select>
                )}
              />
            </div>
            <div className="flex flex-col justify-end">
                <Controller
                  control={brandingForm.control}
                  name="logo_path"
                  render={({ field }) => (
                    <div className="flex flex-col gap-2">
                        {field.value && <img src={getAssetUrl(field.value)} alt="Logo Preview" className="h-16 object-contain self-start" />}
                        <FileUpload label={logoUploading ? "Uploading..." : "Upload Logo"} onChange={handleLogoUpload} />
                    </div>
                  )}
                />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Strip Color</label>
              <Controller
                control={brandingForm.control}
                name="strip_color"
                render={({ field }) => (
                  <ColorPicker value={field.value || "#0f172a"} onChange={field.onChange} />
                )}
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" className="bg-green-600 hover:bg-green-700 text-white min-w-[100px]">Save</Button>
          </div>
        </form>
      </Card>

      {toast && (
        <Toast message={toast.message} variant={toast.variant === "destructive" ? "destructive" : toast.variant === "success" ? "success" : "default"} />
      )}
    </div>
  );
}
