import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getApiUrl } from "../services/api";

type GSTIN = {
  id: string;
  gstin: string;
  display_name: string;
};

type Profile = {
  id: string;
  business_name: string;
  address_line_1: string;
  pan_number: string;
  email: string;
  contact_first_name: string;
  contact_last_name: string;
  mobile_country_code: string;
  mobile_number: string;
  gstins: GSTIN[];
};

const initialProfile: Profile = {
  id: "",
  business_name: "",
  address_line_1: "",
  pan_number: "",
  email: "",
  contact_first_name: "",
  contact_last_name: "",
  mobile_country_code: "",
  mobile_number: "",
  gstins: [],
};

export function BusinessProfile() {
  const location = useLocation();
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Profile Edit State
  const [isProfileEditing, setIsProfileEditing] = useState(false);
  const [profileFormData, setProfileFormData] = useState<Profile>(initialProfile);
  const [profileSaving, setProfileSaving] = useState(false);

  // GSTIN State
  const [addingGstin, setAddingGstin] = useState(false);
  const [editingGstinId, setEditingGstinId] = useState<string | null>(null);
  const [gstinFormData, setGstinFormData] = useState({ gstin: "", display_name: "" });
  const [gstinSaving, setGstinSaving] = useState(false);

  // Delete State
  const [deletingGstin, setDeletingGstin] = useState<GSTIN | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchProfile = async () => {
    try {
      const res = await fetch(getApiUrl("/api/profile-gstin/profile"));
      if (!res.ok) throw new Error("Failed to load profile");
      const data = await res.json();
      setProfile({
        ...initialProfile,
        ...data,
      });
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Failed to load profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // PROFILE ACTIONS
  const handleUpdateProfileClick = () => {
    setProfileFormData(profile);
    setIsProfileEditing(true);
  };

  const handleProfileCancel = () => {
    setIsProfileEditing(false);
  };

  const handleProfileSave = async () => {
    setProfileSaving(true);
    setErrorMessage(null);
    try {
      const res = await fetch(getApiUrl("/api/profile-gstin/profile"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileFormData),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Failed to update profile");
      }
      const updated = await res.json();
      setProfile({ ...profile, ...updated });
      setIsProfileEditing(false);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Failed to save profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleProfileChange = (field: keyof Profile, value: string) => {
    setProfileFormData({ ...profileFormData, [field]: value });
  };

  // GSTIN ACTIONS
  const handleAddGstinClick = () => {
    setGstinFormData({ gstin: "", display_name: "" });
    setAddingGstin(true);
    setEditingGstinId(null);
  };

  const handleAddGstinCancel = () => {
    setAddingGstin(false);
  };

  const handleEditGstinClick = (g: GSTIN) => {
    setAddingGstin(false);
    setEditingGstinId(g.id);
    setGstinFormData({ gstin: g.gstin || "", display_name: g.display_name || "" });
  };

  const handleEditGstinCancel = () => {
    setEditingGstinId(null);
  };

  const handleGstinSave = async () => {
    if (!gstinFormData.gstin.trim()) {
      alert("GSTIN is required.");
      return;
    }
    if (!gstinFormData.display_name.trim()) {
      alert("Display Name is required.");
      return;
    }

    setGstinSaving(true);
    try {
      if (addingGstin) {
        const res = await fetch(getApiUrl("/api/profile-gstin/gstins"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(gstinFormData),
        });
        if (!res.ok) {
           const errData = await res.json().catch(() => ({}));
           throw new Error(errData.detail || "Failed to add GSTIN.");
        }
      } else if (editingGstinId) {
        const res = await fetch(getApiUrl(`/api/profile-gstin/gstins/${editingGstinId}`), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(gstinFormData),
        });
        if (!res.ok) {
           const errData = await res.json().catch(() => ({}));
           throw new Error(errData.detail || "Failed to update GSTIN.");
        }
      }

      await fetchProfile();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Unable to save GSTIN. Please try again.");
    } finally {
      setAddingGstin(false);
      setEditingGstinId(null);
      setGstinSaving(false);
    }
  };

  const confirmDeleteGstin = async () => {
    if (!deletingGstin) return;
    setIsDeleting(true);
    try {
      const res = await fetch(getApiUrl(`/api/profile-gstin/gstins/${deletingGstin.id}`), {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete GSTIN.");
      setDeletingGstin(null);
      await fetchProfile();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to delete GSTIN.");
    } finally {
      setIsDeleting(false);
    }
  };



  if (loading) {
    return (
      <div className="w-full bg-[#f8f9fa] min-h-screen text-[#333333] font-sans antialiased p-8 flex justify-center">
        <p className="text-gray-500">Loading profile data...</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white min-h-screen text-[#333333] font-sans antialiased">
      <div className="px-8 py-6">

        {errorMessage && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
            {errorMessage}
          </div>
        )}

        {/* Profile Section */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-semibold text-gray-800">Profile</h2>
            {!isProfileEditing && (
              <button
                type="button"
                onClick={handleUpdateProfileClick}
                className="bg-[#5bc0de] hover:bg-[#31b0d5] text-white px-4 py-1.5 text-sm rounded"
              >
                Update Profile Details
              </button>
            )}
          </div>

          <div className="bg-[#f9f9f9] border border-gray-200 p-6 rounded-sm shadow-sm">
            {!isProfileEditing ? (
              <div className="grid grid-cols-2 gap-y-6 gap-x-12">
                <div>
                  <div className="text-sm font-bold text-gray-800 mb-1">Business Name</div>
                  <div className="text-sm text-gray-700">{profile.business_name || "-"}</div>
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-800 mb-1">Address</div>
                  <div className="text-sm text-gray-700 whitespace-pre-line">
                    {profile.address_line_1 || "-"}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-800 mb-1">Personal Account Number (PAN)</div>
                  <div className="text-sm text-gray-700">{profile.pan_number || "-"}</div>
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-800 mb-1">Account Email Address</div>
                  <div className="text-sm text-gray-700">{profile.email || "-"}</div>
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-800 mb-1">Primary Contact Person</div>
                  <div className="text-sm text-gray-700">
                    {profile.contact_first_name} {profile.contact_last_name}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-800 mb-1">Primary Contact Person's Mobile Number</div>
                  <div className="text-sm text-gray-700">
                    {profile.mobile_country_code ? `+${profile.mobile_country_code}` : ""}{" "}
                    {profile.mobile_number}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-1">Business Name</label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 px-3 py-1.5 text-sm"
                      value={profileFormData.business_name}
                      onChange={(e) => handleProfileChange("business_name", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-1">Address</label>
                    <textarea
                      rows={3}
                      className="w-full border border-gray-300 px-3 py-1.5 text-sm"
                      value={profileFormData.address_line_1}
                      onChange={(e) => handleProfileChange("address_line_1", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-1">Personal Account Number (PAN)</label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 px-3 py-1.5 text-sm"
                      value={profileFormData.pan_number}
                      onChange={(e) => handleProfileChange("pan_number", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-1">Account Email Address</label>
                    <input
                      type="email"
                      className="w-full border border-gray-300 px-3 py-1.5 text-sm"
                      value={profileFormData.email}
                      onChange={(e) => handleProfileChange("email", e.target.value)}
                    />
                  </div>
                  
                  {/* Primary Contact Person Inputs side by side */}
                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-1">Primary Contact Person</label>
                    <div className="flex space-x-4">
                      <input
                        type="text"
                        placeholder="First Name"
                        className="w-full border border-gray-300 px-3 py-1.5 text-sm"
                        value={profileFormData.contact_first_name}
                        onChange={(e) => handleProfileChange("contact_first_name", e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="Last Name"
                        className="w-full border border-gray-300 px-3 py-1.5 text-sm"
                        value={profileFormData.contact_last_name}
                        onChange={(e) => handleProfileChange("contact_last_name", e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-800 mb-1">Primary Contact Person's Mobile Number</label>
                    <div className="flex space-x-4">
                      <input
                        type="text"
                        placeholder="Country Code"
                        className="w-20 border border-gray-300 px-3 py-1.5 text-sm"
                        value={profileFormData.mobile_country_code}
                        onChange={(e) => handleProfileChange("mobile_country_code", e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="Number"
                        className="w-full border border-gray-300 px-3 py-1.5 text-sm"
                        value={profileFormData.mobile_number}
                        onChange={(e) => handleProfileChange("mobile_number", e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={handleProfileSave}
                    disabled={profileSaving}
                    className="bg-[#5cb85c] hover:bg-[#4cae4c] text-white px-5 py-1.5 text-sm rounded disabled:opacity-50"
                  >
                    {profileSaving ? "Saving..." : "Save"}
                  </button>
                  <button
                    type="button"
                    onClick={handleProfileCancel}
                    disabled={profileSaving}
                    className="bg-white border border-gray-300 text-gray-700 px-5 py-1.5 text-sm rounded hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* GSTIN Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-semibold text-gray-800">List of GSTIN's</h2>
            <button
              type="button"
              onClick={handleAddGstinClick}
              disabled={addingGstin || editingGstinId !== null}
              className="bg-[#5cb85c] hover:bg-[#4cae4c] text-white px-4 py-1.5 text-sm rounded disabled:opacity-50"
            >
              Add New GSTIN
            </button>
          </div>

          <div className="border border-gray-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#f9f9f9] border-b border-gray-200">
                  <th className="py-2 px-4 border-r border-gray-200 font-bold text-gray-800 w-1/3">GSTIN</th>
                  <th className="py-2 px-4 border-r border-gray-200 font-bold text-gray-800 w-1/3">Display Name</th>
                  <th className="py-2 px-4 font-bold text-gray-800">Actions</th>
                </tr>
              </thead>
              <tbody>
                {addingGstin && (
                  <tr className="border-b border-gray-200">
                    <td className="py-2 px-4 border-r border-gray-200">
                      <input
                        type="text"
                        placeholder="Enter GSTIN"
                        className="w-full border border-gray-300 px-3 py-1.5 text-sm"
                        value={gstinFormData.gstin}
                        onChange={(e) => setGstinFormData({ ...gstinFormData, gstin: e.target.value })}
                      />
                    </td>
                    <td className="py-2 px-4 border-r border-gray-200">
                      <input
                        type="text"
                        placeholder="Enter Display Name"
                        className="w-full border border-gray-300 px-3 py-1.5 text-sm"
                        value={gstinFormData.display_name}
                        onChange={(e) => setGstinFormData({ ...gstinFormData, display_name: e.target.value })}
                      />
                    </td>
                    <td className="py-2 px-4">
                      <div className="flex space-x-2">
                        <button
                          type="button"
                          onClick={handleGstinSave}
                          disabled={gstinSaving}
                          className="bg-[#5cb85c] hover:bg-[#4cae4c] text-white px-3 py-1 text-xs rounded shadow-sm"
                        >
                          {gstinSaving ? "..." : "Save"}
                        </button>
                        <button
                          type="button"
                          onClick={handleAddGstinCancel}
                          disabled={gstinSaving}
                          className="bg-white border border-gray-300 text-gray-700 px-3 py-1 text-xs rounded hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
                
                {profile.gstins.map((g) => {
                  const isEditing = editingGstinId === g.id;
                  return (
                    <tr key={g.id} className="border-b border-gray-200">
                      {isEditing ? (
                        <>
                          <td className="py-2 px-4 border-r border-gray-200">
                            <input
                              type="text"
                              className="w-full border border-gray-300 px-3 py-1.5 text-sm"
                              value={gstinFormData.gstin}
                              onChange={(e) => setGstinFormData({ ...gstinFormData, gstin: e.target.value })}
                            />
                          </td>
                          <td className="py-2 px-4 border-r border-gray-200">
                            <input
                              type="text"
                              className="w-full border border-gray-300 px-3 py-1.5 text-sm"
                              value={gstinFormData.display_name}
                              onChange={(e) => setGstinFormData({ ...gstinFormData, display_name: e.target.value })}
                            />
                          </td>
                          <td className="py-2 px-4">
                            <div className="flex space-x-2">
                              <button
                                type="button"
                                onClick={handleGstinSave}
                                disabled={gstinSaving}
                                className="bg-[#5cb85c] hover:bg-[#4cae4c] text-white px-3 py-1 text-xs rounded shadow-sm"
                              >
                                {gstinSaving ? "..." : "Save"}
                              </button>
                              <button
                                type="button"
                                onClick={handleEditGstinCancel}
                                disabled={gstinSaving}
                                className="bg-white border border-gray-300 text-gray-700 px-3 py-1 text-xs rounded hover:bg-gray-50"
                              >
                                Cancel
                              </button>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="py-2 px-4 border-r border-gray-200 text-gray-700">{g.gstin}</td>
                          <td className="py-2 px-4 border-r border-gray-200 text-gray-700">{g.display_name}</td>
                          <td className="py-2 px-4">
                            <div className="flex space-x-2">
                              <button
                                type="button"
                                onClick={() => handleEditGstinClick(g)}
                                className="bg-[#5bc0de] hover:bg-[#31b0d5] text-white px-3 py-1 text-xs rounded shadow-sm"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingGstin(g)}
                                className="bg-[#f0ad4e] hover:bg-[#ec971f] text-white px-3 py-1 text-xs rounded shadow-sm"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
                {profile.gstins.length === 0 && !addingGstin && (
                  <tr>
                    <td colSpan={3} className="py-4 px-4 text-center text-gray-500">
                      No GSTINs found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deletingGstin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white shadow-lg w-full max-w-sm overflow-hidden border border-gray-300">
            <div className="p-8 text-center space-y-8">
              <p className="text-gray-800 text-base font-semibold">
                Are you sure want to delete this GSTIN?
              </p>
              <div className="flex items-center justify-center space-x-3">
                <button
                  type="button"
                  onClick={confirmDeleteGstin}
                  disabled={isDeleting}
                  className="bg-[#f0ad4e] hover:bg-[#ec971f] text-white px-5 py-2 text-sm font-medium rounded-sm disabled:opacity-50"
                >
                  {isDeleting ? "Confirming..." : "Confirm"}
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingGstin(null)}
                  disabled={isDeleting}
                  className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 px-5 py-2 text-sm font-medium rounded-sm"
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
