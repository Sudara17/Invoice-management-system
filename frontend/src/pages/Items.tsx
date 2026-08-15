import React, { useEffect, useState } from "react";
import { PageHeader } from "../components/ui/PageHeader";
import { getApiUrl } from "../services/api";

type Item = {
  id: string;
  item_name: string;
  hsn_sac?: string;
  gst_percentage?: number;
  discount_percentage?: number;
  notes?: string;
};

type ItemFormData = {
  item_name: string;
  hsn_sac: string;
  gst_percentage: string;
  discount_percentage: string;
  notes: string;
};

const initialFormData: ItemFormData = {
  item_name: "",
  hsn_sac: "",
  gst_percentage: "",
  discount_percentage: "",
  notes: "",
};

export function Items() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [formData, setFormData] = useState<ItemFormData>(initialFormData);
  const [saving, setSaving] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Delete Modal States
  const [deletingItem, setDeletingItem] = useState<Item | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const fetchItems = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch(getApiUrl("/api/items"));
      if (!res.ok) {
        throw new Error("Failed to load item records.");
      }
      const data = await res.json();
      setItems(data);
    } catch (err: any) {
      console.error("Error fetching items:", err);
      setErrorMessage("Unable to fetch items. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setFormData(initialFormData);
    setModalError(null);
    setIsAddModalOpen(true);
  };

  const openEditModal = (item: Item) => {
    setEditingItem(item);
    setModalError(null);
    setFormData({
      item_name: item.item_name || "",
      hsn_sac: item.hsn_sac || "",
      gst_percentage: item.gst_percentage !== undefined && item.gst_percentage !== null ? item.gst_percentage.toString() : "",
      discount_percentage: item.discount_percentage !== undefined && item.discount_percentage !== null ? item.discount_percentage.toString() : "",
      notes: item.notes || "",
    });
    setIsAddModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setIsAddModalOpen(false);
    setEditingItem(null);
    setFormData(initialFormData);
    setModalError(null);
  };

  const handleInputChange = (field: keyof ItemFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.item_name || !formData.item_name.trim()) {
      setModalError("Item Description is required.");
      return;
    }

    let gst_percentage = null;
    if (formData.gst_percentage.trim() !== "") {
      const parsed = parseFloat(formData.gst_percentage);
      if (isNaN(parsed) || parsed < 0 || parsed > 100) {
        setModalError("Tax Rate (%) must be a valid number between 0 and 100.");
        return;
      }
      gst_percentage = parsed;
    }

    let discount_percentage = null;
    if (formData.discount_percentage.trim() !== "") {
      const parsed = parseFloat(formData.discount_percentage);
      if (isNaN(parsed) || parsed < 0 || parsed > 100) {
        setModalError("Discount (%) must be a valid number between 0 and 100.");
        return;
      }
      discount_percentage = parsed;
    }

    setSaving(true);
    setModalError(null);

    const payload = {
      item_name: formData.item_name.trim(),
      hsn_sac: formData.hsn_sac.trim() || null,
      gst_percentage: gst_percentage,
      discount_percentage: discount_percentage,
      notes: formData.notes.trim() || null,
    };

    try {
      let url = "/api/items";
      let method = "POST";

      if (editingItem) {
        url = `/api/items/${editingItem.id}`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Unable to save item. Please try again.");
      }

      closeModal();
      await fetchItems();
    } catch (err: any) {
      console.error("Save error:", err);
      setModalError(err.message || "Unable to save item. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      const res = await fetch(getApiUrl(`/api/items/${deletingItem.id}`), {
        method: "DELETE",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to delete item.");
      }

      setDeletingItem(null);
      await fetchItems();
    } catch (err: any) {
      console.error("Delete error:", err);
      alert(err.message || "Failed to delete item.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="w-full bg-[#f8f9fa] min-h-screen text-[#333333] font-sans antialiased pb-12">
      <div className="w-full bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">Items</h1>
        <button
          onClick={openAddModal}
          className="bg-[#28a745] hover:bg-[#218838] text-white px-4 py-2 text-sm font-medium rounded transition duration-150 shadow-sm"
        >
          Add New Item
        </button>
      </div>

      <div className="max-w-full px-6 pt-4">
        {errorMessage && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
            {errorMessage}
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-700 font-semibold">
                <th className="py-3 px-4 border-r border-gray-200">Item Description</th>
                <th className="py-3 px-4 border-r border-gray-200">HSN/SAC Code</th>
                <th className="py-3 px-4 border-r border-gray-200">Tax Rate (%)</th>
                <th className="py-3 px-4 border-r border-gray-200">Discount (%)</th>
                <th className="py-3 px-4 border-r border-gray-200">Item Notes</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500">
                    Loading items...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500">
                    No items found. Click "Add New Item" to create one.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50/50 transition">
                    <td className="py-3 px-4 border-r border-gray-200 font-medium text-gray-800 whitespace-pre-line">
                      {item.item_name}
                    </td>
                    <td className="py-3 px-4 border-r border-gray-200 text-gray-700">
                      {item.hsn_sac || "-"}
                    </td>
                    <td className="py-3 px-4 border-r border-gray-200 text-gray-700">
                      {item.gst_percentage !== null && item.gst_percentage !== undefined ? item.gst_percentage : "-"}
                    </td>
                    <td className="py-3 px-4 border-r border-gray-200 text-gray-700">
                      {item.discount_percentage !== null && item.discount_percentage !== undefined ? item.discount_percentage : "-"}
                    </td>
                    <td className="py-3 px-4 border-r border-gray-200 text-gray-700 whitespace-pre-line">
                      {item.notes || "-"}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => openEditModal(item)}
                          className="bg-[#17a2b8] hover:bg-[#138496] text-white text-xs px-3 py-1 rounded font-medium shadow-xs"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeletingItem(item)}
                          className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 text-xs px-3 py-1 rounded font-medium shadow-xs"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-md shadow-2xl w-full max-w-lg overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-white">
              <h2 className="text-lg font-semibold text-gray-800">
                {editingItem ? "Update Item" : "Add Item"}
              </h2>
              <button
                onClick={closeModal}
                disabled={saving}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold p-1 outline-none"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {modalError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-xs">
                  {modalError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Item Description</label>
                <textarea
                  rows={3}
                  value={formData.item_name}
                  onChange={(e) => handleInputChange("item_name", e.target.value)}
                  className="w-full border-b border-gray-300 py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none resize-y bg-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">HSN / SAC Code</label>
                <input
                  type="text"
                  value={formData.hsn_sac}
                  onChange={(e) => handleInputChange("hsn_sac", e.target.value)}
                  className="w-full border-b border-gray-300 py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none bg-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Tax Rate (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.gst_percentage}
                  onChange={(e) => handleInputChange("gst_percentage", e.target.value)}
                  className="w-full border-b border-gray-300 py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none bg-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Discount (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.discount_percentage}
                  onChange={(e) => handleInputChange("discount_percentage", e.target.value)}
                  className="w-full border-b border-gray-300 py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none bg-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Item Notes</label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => handleInputChange("notes", e.target.value)}
                  className="w-full border-b border-gray-300 py-1.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none resize-y bg-transparent"
                />
              </div>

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

      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-md shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 text-center space-y-6">
              <p className="text-gray-800 text-base font-medium">
                Are you sure want to delete this item?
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
                  onClick={() => setDeletingItem(null)}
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
