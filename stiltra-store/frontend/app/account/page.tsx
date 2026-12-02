"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getCurrentUser, logoutUser, AuthUser } from "@/lib/auth";

export default function AccountPage() {
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      try {
        const currentUser = await getCurrentUser();

        if (!active) return;

        if (!currentUser) {
          router.replace("/account/login");
          return;
        }

        setUser(currentUser);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAccount();

    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogout() {
    try {
      await logoutUser();
      router.replace("/account/login");
      router.refresh();
    } catch {
      alert("Unable to log out. Please try again.");
    }
  }

  if (loading || !user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        Loading your account...
      </div>
    );
  }

  return (
    <main className="min-h-[70vh] bg-[#F8F7F4] px-6 py-16">
      <div className="max-w-4xl mx-auto">
        <p className="text-xs tracking-[0.2em] text-[#8B7355] mb-4">
          MY STILTRA
        </p>

        <h1 className="text-4xl mb-3">
          Welcome, {user.name}
        </h1>

        <p className="text-[#6B6B6B] mb-10">
          Manage your STILTRA customer account.
        </p>

        <section className="bg-white border border-[#E8E5DF] p-8">
          <h2 className="text-xl mb-6">
            Account Information
          </h2>

          <div className="space-y-4 text-sm">
            <p>
              <strong>Name:</strong> {user.name}
            </p>

            <p>
              <strong>Email:</strong> {user.email}
            </p>
          </div>
        </section>

        <button
          onClick={handleLogout}
          className="mt-8 bg-[#111111] text-white px-8 py-4 text-sm"
        >
          LOG OUT
        </button>
      </div>
    </main>
  );
}