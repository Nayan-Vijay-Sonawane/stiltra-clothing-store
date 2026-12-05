
"use client";

import { useState } from "react";

import {
  CustomerAddress,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "@/lib/account";

interface Props {
  addresses: CustomerAddress[];
  onUpdated: (addresses: CustomerAddress[]) => void;
}

const emptyAddress = {
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: false,
};

export default function AddressSection({
  addresses,
  onUpdated,
}: Props) {
  const [form, setForm] = useState(emptyAddress);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function startEdit(address: CustomerAddress) {
    setForm({
      fullName: address.fullName,
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 || "",
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      isDefault: address.isDefault,
    });

    setEditingId(address._id);
    setShowForm(true);
    setError("");
  }

  function resetForm() {
    setForm(emptyAddress);
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  async function refreshAddresses() {
    const { getProfile } = await import("@/lib/account");
    const result = await getProfile();
    onUpdated(result.user.addresses);
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (editingId) {
        await updateAddress(editingId, form);
      } else {
        await addAddress(form);
      }

      await refreshAddresses();
      resetForm();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save address."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this saved address?")) return;

    try {
      await deleteAddress(id);
      await refreshAddresses();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Delete failed."
      );
    }
  }

  async function handleDefault(id: string) {
    try {
      await setDefaultAddress(id);
      await refreshAddresses();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Update failed."
      );
    }
  }

  const fields = [
    { key: "fullName", label: "Full Name" },
    { key: "phone", label: "Mobile Number" },
    { key: "addressLine1", label: "Address Line 1" },
    { key: "addressLine2", label: "Address Line 2 (Optional)" },
    { key: "city", label: "City" },
    { key: "state", label: "State" },
    { key: "pincode", label: "PIN Code" },
  ] as const;

  return (
    <section className="bg-white border border-[#E8E5DF] p-6 md:p-8">
      <div className="flex justify-between items-center gap-4 mb-7">
        <div>
          <h2 className="text-2xl">Saved Addresses</h2>
          <p className="text-sm text-[#6B6B6B] mt-2">
            Manage your delivery addresses.
          </p>
        </div>

        {!showForm && (
          <button
            onClick={() => {
              setForm({
                ...emptyAddress,
                isDefault: addresses.length === 0,
              });
              setEditingId(null);
              setShowForm(true);
            }}
            className="bg-[#111111] text-white px-5 py-3 text-xs"
          >
            ADD ADDRESS
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 mb-5">
          {error}
        </p>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-4 mb-8">
          <h3 className="text-lg">
            {editingId ? "Edit Address" : "New Address"}
          </h3>

          {fields.map((field) => (
            <div key={field.key}>
              <label className="block text-sm mb-2">
                {field.label}
              </label>

              <input
                required={field.key !== "addressLine2"}
                type={field.key === "phone" || field.key === "pincode" ? "tel" : "text"}
                inputMode={field.key === "phone" || field.key === "pincode" ? "numeric" : undefined}
                pattern={
                  field.key === "phone"
                    ? "[6-9][0-9]{9}"
                    : field.key === "pincode"
                      ? "[0-9]{6}"
                      : undefined
                }
                maxLength={
                  field.key === "phone" ? 10 :
                  field.key === "pincode" ? 6 : undefined
                }
                value={form[field.key]}
                onChange={(e) =>
                  setForm((old) => ({
                    ...old,
                    [field.key]: e.target.value,
                  }))
                }
                className="w-full border border-[#E8E5DF] p-4 outline-none focus:border-[#8B7355]"
              />
            </div>
          ))}

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) =>
                setForm((old) => ({
                  ...old,
                  isDefault: e.target.checked,
                }))
              }
            />
            Set as default address
          </label>

          <div className="flex gap-3">
            <button
              disabled={loading}
              className="bg-[#111111] text-white px-6 py-3 text-sm"
            >
              {loading ? "SAVING..." : "SAVE ADDRESS"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="border border-[#E8E5DF] px-6 py-3 text-sm"
            >
              CANCEL
            </button>
          </div>
        </form>
      )}

      <div className="space-y-5">
        {addresses.map((address) => (
          <article
            key={address._id}
            className="border border-[#E8E5DF] p-5"
          >
            <div className="flex justify-between gap-3">
              <h3 className="font-medium">
                {address.fullName}
              </h3>

              {address.isDefault && (
                <span className="text-xs text-[#8B7355]">
                  DEFAULT
                </span>
              )}
            </div>

            <p className="text-sm text-[#6B6B6B] mt-3">
              {address.addressLine1}
              {address.addressLine2 && `, ${address.addressLine2}`}
              <br />
              {address.city}, {address.state} - {address.pincode}
              <br />
              Mobile: {address.phone}
            </p>

            <div className="flex flex-wrap gap-4 mt-5 text-xs">
              <button
                onClick={() => startEdit(address)}
                className="underline"
              >
                EDIT
              </button>

              <button
                onClick={() => handleDelete(address._id)}
                className="underline text-red-600"
              >
                DELETE
              </button>

              {!address.isDefault && (
                <button
                  onClick={() => handleDefault(address._id)}
                  className="underline"
                >
                  SET AS DEFAULT
                </button>
              )}
            </div>
          </article>
        ))}

        {addresses.length === 0 && !showForm && (
          <p className="text-sm text-[#6B6B6B] py-6">
            You haven't saved any addresses yet.
          </p>
        )}
      </div>
    </section>
  );
}
