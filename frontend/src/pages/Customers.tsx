import React, { useEffect, useState } from "react";
import { getApiUrl } from "../services/api";

type CustomerItem = {
  id: string;
  customer_name: string;
  gstin?: string;
  pan_number?: string;
  contact_first_name?: string;
  contact_last_name?: string;
  contact_person?: string;
  email?: string;
  mobile_country_code?: string;
  mobile_number?: string;
  phone?: string;
  billing_address?: string;
  billing_address_1?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  country?: string;
  same_as_billing?: boolean;
  shipping_address?: string;
  shipping_address_1?: string;
  shipping_city?: string;
  shipping_state?: string;
  shipping_zip?: string;
  shipping_country?: string;
  notes?: string;
};

type CustomerFormData = {
  customer_name: string;
  gstin: string;
  pan_number: string;
  contact_first_name: string;
  contact_last_name: string;
  email: string;
  mobile_country_code: string;
  mobile_number: string;
  billing_address: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  same_as_billing: boolean;
  shipping_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_zip: string;
  shipping_country: string;
};

const initialFormData: CustomerFormData = {
  customer_name: "",
  gstin: "",
  pan_number: "",
  contact_first_name: "",
  contact_last_name: "",
  email: "",
  mobile_country_code: "",
  mobile_number: "",
  billing_address: "",
  city: "",
  state: "",
  zip_code: "",
  country: "",
  same_as_billing: true,
  shipping_address: "",
  shipping_city: "",
  shipping_state: "",
  shipping_zip: "",
  shipping_country: "",
};

export function Customers() {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerItem | null>(null);
  const [formData, setFormData] = useState<CustomerFormData>(initialFormData);
  const [saving, setSaving] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Delete Modal States
  const [deletingCustomer, setDeletingCustomer] = useState<CustomerItem | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  // Fetch Customers
  const fetchCustomers = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch(getApiUrl("/api/customers"));
      if (!res.ok) {
        throw new Error("Failed to load customer records.");
      }
      const data = await res.json();
      setCustomers(data);
    } catch (err: any) {
      console.error("Error fetching customers:", err);
      setErrorMessage("Unable to fetch customers. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const openAddModal = () => {
    setEditingCustomer(null);
    setFormData(initialFormData);
    setModalError(null);
    setIsAddModalOpen(true);
  };

  const openEditModal = (cust: CustomerItem) => {
    setEditingCustomer(cust);
    setModalError(null);

    const sameAs = cust.same_as_billing !== undefined ? Boolean(cust.same_as_billing) : true;

    setFormData({
      customer_name: cust.customer_name || "",
      gstin: cust.gstin || "",
      pan_number: cust.pan_number || "",
      contact_first_name: cust.contact_first_name || (cust.contact_person ? cust.contact_person.split(" ")[0] || "" : ""),
      contact_last_name: cust.contact_last_name || (cust.contact_person ? cust.contact_person.split(" ").slice(1).join(" ") || "" : ""),
      email: cust.email || "",
      mobile_country_code: cust.mobile_country_code || "",
      mobile_number: cust.mobile_number || cust.phone || "",
      billing_address: cust.billing_address || cust.billing_address_1 || "",
      city: cust.city || "",
      state: cust.state || "",
      zip_code: cust.zip_code || "",
      country: cust.country || "",
      same_as_billing: sameAs,
      shipping_address: cust.shipping_address || cust.shipping_address_1 || "",
      shipping_city: cust.shipping_city || cust.city || "",
      shipping_state: cust.shipping_state || cust.state || "",
      shipping_zip: cust.shipping_zip || cust.zip_code || "",
      shipping_country: cust.shipping_country || cust.country || "",
    });
    setIsAddModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setIsAddModalOpen(false);
    setEditingCustomer(null);
    setFormData(initialFormData);
    setModalError(null);
  };

  const handleInputChange = (field: keyof CustomerFormData, value: any) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "same_as_billing" && value === true) {
        updated.shipping_address = prev.billing_address;
        updated.shipping_city = prev.city;
        updated.shipping_state = prev.state;
        updated.shipping_zip = prev.zip_code;
        updated.shipping_country = prev.country;
      }
      return updated;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customer_name || !formData.customer_name.trim()) {
      setModalError("Customer Name is required.");
      return;
    }

    setSaving(true);
    setModalError(null);

    const payload = {
      customer_name: formData.customer_name.trim(),
      gstin: formData.gstin.trim() || null,
      pan_number: formData.pan_number.trim() || null,
      contact_first_name: formData.contact_first_name.trim() || null,
      contact_last_name: formData.contact_last_name.trim() || null,
      email: formData.email.trim() || null,
      mobile_country_code: formData.mobile_country_code.trim() || null,
      mobile_number: formData.mobile_number.trim() || null,
      billing_address: formData.billing_address || null,
      city: formData.city.trim() || null,
      state: formData.state.trim() || null,
      zip_code: formData.zip_code.trim() || null,
      country: formData.country.trim() || null,
      same_as_billing: formData.same_as_billing,
      shipping_address: formData.same_as_billing ? formData.billing_address : formData.shipping_address,
      shipping_city: formData.same_as_billing ? formData.city.trim() : formData.shipping_city.trim() || null,
      shipping_state: formData.same_as_billing ? formData.state.trim() : formData.shipping_state.trim() || null,
      shipping_zip: formData.same_as_billing ? formData.zip_code.trim() : formData.shipping_zip.trim() || null,
      shipping_country: formData.same_as_billing ? formData.country.trim() : formData.shipping_country.trim() || null,
    };

    try {
      let url = "/api/customers";
      let method = "POST";

      if (editingCustomer) {
        url = `/api/customers/${editingCustomer.id}`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Unable to save customer. Please try again.");
      }

      closeModal();
      await fetchCustomers();
    } catch (err: any) {
      console.error("Save error:", err);
      setModalError(err.message || "Unable to save customer. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCustomer) return;
    setDeleting(true);
    try {
      const res = await fetch(getApiUrl(`/api/customers/${deletingCustomer.id}`), {
        method: "DELETE",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to delete customer.");
      }

      setDeletingCustomer(null);
      await fetchCustomers();
    } catch (err: any) {
      console.error("Delete error:", err);
      alert(err.message || "Failed to delete customer.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="w-full bg-[#f8f9fa] min-h-screen text-[#333333] font-sans antialiased pb-12">
      {/* Top Bar Header & Action */}
      <div className="w-full bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
        <button
          onClick={openAddModal}
          className="bg-[#28a745] hover:bg-[#218838] text-white px-4 py-2 text-sm font-medium rounded transition duration-150 shadow-sm"
        >
          Add New Customer
        </button>
      </div>

      {/* Main Container */}
      <div className="max-w-full px-6 pt-4">
        {errorMessage && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
            {errorMessage}
          </div>
        )}

        {/* Customer Table */}
        <div className="bg-white border border-gray-200 rounded shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-700 font-semibold">
                <th className="py-3 px-4 border-r border-gray-200">Customer Name</th>
                <th className="py-3 px-4 border-r border-gray-200">GSTIN</th>
                <th className="py-3 px-4 border-r border-gray-200">PAN</th>
                <th className="py-3 px-4 border-r border-gray-200">Billing Address</th>
                <th className="py-3 px-4 border-r border-gray-200">Shipping Address</th>
                <th className="py-3 px-4 border-r border-gray-200">Email ID</th>
                <th className="py-3 px-4 border-r border-gray-200">Mobile Number</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-gray-500">
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-gray-500">
                    No customers found. Click "Add New Customer" to create one.
                  </td>
                </tr>
              ) : (
                customers.map((c) => {
                  const billingStr = [
                    c.billing_address || c.billing_address_1,
                    [c.city, c.state, c.country].filter(Boolean).join(", "),
                    c.zip_code,
                  ]
                    .filter(Boolean)
                    .join("\n");

                  const isSame = c.same_as_billing !== false;
                  const shippingStr = isSame
                    ? "Same as Billing Address"
                    : [
                        c.shipping_address || c.shipping_address_1,
                        [c.shipping_city, c.shipping_state, c.shipping_country].filter(Boolean).join(", "),
                        c.shipping_zip,
                      ]
                        .filter(Boolean)
                        .join("\n");

                  const mobileStr = [c.mobile_country_code, c.mobile_number || c.phone].filter(Boolean).join(" ");

                  return (
                    <tr key={c.id} className="border-b border-gray-200 hover:bg-gray-50/50 transition">
                      <td className="py-3 px-4 border-r border-gray-200 font-medium text-gray-800">
                        {c.customer_name}
                      </td>
                      <td className="py-3 px-4 border-r border-gray-200 text-gray-700">
                        {c.gstin || "-"}
                      </td>
                      <td className="py-3 px-4 border-r border-gray-200 text-gray-700">
                        {c.pan_number || "-"}
                      </td>
                      <td className="py-3 px-4 border-r border-gray-200 whitespace-pre-line text-gray-700">
                        {billingStr || "-"}
                      </td>
                      <td className="py-3 px-4 border-r border-gray-200 whitespace-pre-line text-gray-700">
                        {shippingStr || "-"}
                      </td>
                      <td className="py-3 px-4 border-r border-gray-200 text-gray-700">
                        {c.email || "-"}
                      </td>
                      <td className="py-3 px-4 border-r border-gray-200 text-gray-700">
                        {mobileStr || "-"}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => openEditModal(c)}
                            className="bg-[#17a2b8] hover:bg-[#138496] text-white text-xs px-3 py-1 rounded font-medium shadow-xs"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setDeletingCustomer(c)}
                            className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 text-xs px-3 py-1 rounded font-medium shadow-xs"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / UPDATE CUSTOMER MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-md shadow-2xl w-full max-w-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-white">
              <h2 className="text-lg font-semibold text-gray-800">
                {editingCustomer ? "Update Customer Detail" : "Add Customer Detail"}
              </h2>
              <button
                onClick={closeModal}
                disabled={saving}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold p-1 outline-none"
              >
                ✕
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {modalError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-xs">
                  {modalError}
                </div>
              )}

              {/* Customer Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Customer Name</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search Customer..."
                    value={formData.customer_name}
                    onChange={(e) => handleInputChange("customer_name", e.target.value)}
                    className="w-full border-b border-gray-300 py-1.5 text-sm text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none"
                  />
                  {formData.customer_name && (
                    <button
                      type="button"
                      onClick={() => handleInputChange("customer_name", "")}
                      className="absolute right-0 top-1.5 text-blue-500 hover:text-blue-700 text-xs px-1 font-bold"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* GSTIN & PAN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">GSTIN</label>
                  <input
                    type="text"
                    value={formData.gstin}
                    onChange={(e) => handleInputChange("gstin", e.target.value)}
                    className="w-full border-b border-gray-300 py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">PAN</label>
                  <input
                    type="text"
                    value={formData.pan_number}
                    onChange={(e) => handleInputChange("pan_number", e.target.value)}
                    className="w-full border-b border-gray-300 py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Contact Person */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Contact Person</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="First Name"
                    value={formData.contact_first_name}
                    onChange={(e) => handleInputChange("contact_first_name", e.target.value)}
                    className="w-full border-b border-gray-300 py-1.5 text-sm text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Last Name"
                    value={formData.contact_last_name}
                    onChange={(e) => handleInputChange("contact_last_name", e.target.value)}
                    className="w-full border-b border-gray-300 py-1.5 text-sm text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Email & Mobile Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className="w-full border-b border-gray-300 py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Mobile Number</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Country Code"
                      value={formData.mobile_country_code}
                      onChange={(e) => handleInputChange("mobile_country_code", e.target.value)}
                      className="w-1/3 border-b border-gray-300 py-1.5 text-sm text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Number"
                      value={formData.mobile_number}
                      onChange={(e) => handleInputChange("mobile_number", e.target.value)}
                      className="w-2/3 border-b border-gray-300 py-1.5 text-sm text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Billing Address Card */}
              <div className="border border-gray-200 bg-gray-50/40 p-4 rounded-sm space-y-4">
                <label className="block text-xs font-semibold text-gray-700">Billing Address</label>
                <textarea
                  rows={2}
                  value={formData.billing_address}
                  onChange={(e) => handleInputChange("billing_address", e.target.value)}
                  className="w-full border-b border-gray-300 bg-transparent py-1 text-sm text-gray-800 focus:border-blue-500 focus:outline-none resize-y"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">City</label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search City..."
                        value={formData.city}
                        onChange={(e) => handleInputChange("city", e.target.value)}
                        className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none"
                      />
                      {formData.city && (
                        <button
                          type="button"
                          onClick={() => handleInputChange("city", "")}
                          className="absolute right-0 top-1.5 text-blue-500 hover:text-blue-700 text-xs px-1 font-bold"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">State</label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => handleInputChange("state", e.target.value)}
                      className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Zip</label>
                    <input
                      type="text"
                      value={formData.zip_code}
                      onChange={(e) => handleInputChange("zip_code", e.target.value)}
                      className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Country</label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search Country..."
                        value={formData.country}
                        onChange={(e) => handleInputChange("country", e.target.value)}
                        className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none"
                      />
                      {formData.country && (
                        <button
                          type="button"
                          onClick={() => handleInputChange("country", "")}
                          className="absolute right-0 top-1.5 text-blue-500 hover:text-blue-700 text-xs px-1 font-bold"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="border border-gray-200 bg-gray-50/40 p-4 rounded-sm space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-gray-700">Shipping Address</label>
                  <label className="flex items-center space-x-2 text-xs font-medium text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.same_as_billing}
                      onChange={(e) => handleInputChange("same_as_billing", e.target.checked)}
                      className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <span>Same as Billing Address</span>
                  </label>
                </div>

                {!formData.same_as_billing && (
                  <div className="space-y-4 pt-2 border-t border-gray-200">
                    <textarea
                      rows={2}
                      placeholder="Shipping Address..."
                      value={formData.shipping_address}
                      onChange={(e) => handleInputChange("shipping_address", e.target.value)}
                      className="w-full border-b border-gray-300 bg-transparent py-1 text-sm text-gray-800 focus:border-blue-500 focus:outline-none resize-y"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Shipping City</label>
                        <input
                          type="text"
                          value={formData.shipping_city}
                          onChange={(e) => handleInputChange("shipping_city", e.target.value)}
                          className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Shipping State</label>
                        <input
                          type="text"
                          value={formData.shipping_state}
                          onChange={(e) => handleInputChange("shipping_state", e.target.value)}
                          className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Shipping Zip</label>
                        <input
                          type="text"
                          value={formData.shipping_zip}
                          onChange={(e) => handleInputChange("shipping_zip", e.target.value)}
                          className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Shipping Country</label>
                        <input
                          type="text"
                          value={formData.shipping_country}
                          onChange={(e) => handleInputChange("shipping_country", e.target.value)}
                          className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Action Buttons */}
              <div className="pt-4 border-t border-gray-200 flex justify-end space-x-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#28a745] hover:bg-[#218838] text-white px-5 py-2 text-sm font-medium rounded transition shadow-sm disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 px-5 py-2 text-sm font-medium rounded transition shadow-sm"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-md shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 text-center space-y-6">
              <p className="text-gray-800 text-base font-medium">
                Are you sure want to delete this Customer?
              </p>
              <div className="flex items-center justify-center space-x-3">
                <button
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                  className="bg-[#f0ad4e] hover:bg-[#ec971f] text-white px-5 py-2 text-sm font-medium rounded shadow-sm disabled:opacity-50"
                >
                  {deleting ? "Deleting..." : "Confirm"}
                </button>
                <button
                  onClick={() => setDeletingCustomer(null)}
                  disabled={deleting}
                  className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 px-5 py-2 text-sm font-medium rounded shadow-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
