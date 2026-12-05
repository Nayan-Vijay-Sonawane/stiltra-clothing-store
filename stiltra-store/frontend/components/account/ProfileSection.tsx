
"use client";

import { useState } from "react";
import type { CustomerProfile } from "@/lib/account";
import { updateProfile } from "@/lib/account";

interface Props {
  profile: CustomerProfile;
  onUpdated: (profile: CustomerProfile) => void;
}

export default function ProfileSection({
  profile,
  onUpdated,
}: Props) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const result = await updateProfile({ name, phone });

      onUpdated(result.user);
      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to update profile."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-white border border-[#E8E5DF] p-6 md:p-8">
      <h2 className="text-2xl mb-2">Personal Information</h2>

      <p className="text-sm text-[#6B6B6B] mb-7">
        Manage your personal details.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm mb-2">Full Name</label>
          <input
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-[#E8E5DF] p-4 outline-none focus:border-[#8B7355]"
          />
        </div>

        <div>
          <label className="block text-sm mb-2">Email</label>
          <input
            type="email"
            value={profile.email}
            disabled
            className="w-full border border-[#E8E5DF] bg-[#F8F7F4] p-4 text-[#6B6B6B]"
          />
          <p className="text-xs text-[#6B6B6B] mt-2">
            Email changes are not supported yet.
          </p>
        </div>

        <div>
          <label className="block text-sm mb-2">Mobile Number</label>
          <input
            type="tel"
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter 10-digit mobile number"
            className="w-full border border-[#E8E5DF] p-4 outline-none focus:border-[#8B7355]"
          />
        </div>

        {message && (
          <p role="status" className="text-sm text-[#8B7355]">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="bg-[#111111] text-white px-8 py-4 text-sm disabled:opacity-50"
        >
          {loading ? "SAVING..." : "SAVE CHANGES"}
        </button>
      </form>
    </section>
  );
}
