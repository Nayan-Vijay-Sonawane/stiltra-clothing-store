
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { changePassword } from "@/lib/account";
import { logoutUser } from "@/lib/auth";

export default function PasswordSection() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setMessage("");

    if (newPassword !== confirmPassword) {
      setMessage("New passwords do not match.");
      return;
    }

    if (newPassword.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await changePassword({
        currentPassword,
        newPassword,
      });

      await logoutUser();

      router.replace("/login");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to change password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-white border border-[#E8E5DF] p-6 md:p-8">
      <h2 className="text-2xl mb-2">Change Password</h2>

      <p className="text-sm text-[#6B6B6B] mb-7">
        Keep your account secure with a strong password.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {[
          {
            label: "Current Password",
            value: currentPassword,
            set: setCurrentPassword,
          },
          {
            label: "New Password",
            value: newPassword,
            set: setNewPassword,
          },
          {
            label: "Confirm New Password",
            value: confirmPassword,
            set: setConfirmPassword,
          },
        ].map((field) => (
          <div key={field.label}>
            <label className="block text-sm mb-2">
              {field.label}
            </label>

            <input
              type="password"
              required
              minLength={8}
              maxLength={72}
              value={field.value}
              onChange={(e) => field.set(e.target.value)}
              className="w-full border border-[#E8E5DF] p-4 outline-none focus:border-[#8B7355]"
            />
          </div>
        ))}

        {message && (
          <p role="alert" className="text-sm text-red-600">
            {message}
          </p>
        )}

        <button
          disabled={loading}
          className="bg-[#111111] text-white px-8 py-4 text-sm disabled:opacity-50"
        >
          {loading ? "UPDATING..." : "UPDATE PASSWORD"}
        </button>
      </form>
    </section>
  );
}
