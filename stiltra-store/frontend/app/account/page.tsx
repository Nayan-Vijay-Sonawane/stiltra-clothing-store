
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  CustomerProfile,
  CustomerAddress,
  getProfile,
} from "@/lib/account";

import { logoutUser } from "@/lib/auth";

import ProfileSection from "@/components/account/ProfileSection";
import AddressSection from "@/components/account/AddressSection";
import PasswordSection from "@/components/account/PasswordSection";

export default function AccountPage() {
  const router = useRouter();

  const [profile, setProfile] =
    useState<CustomerProfile | null>(null);

  const [activeSection, setActiveSection] =
    useState("profile");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const result = await getProfile();

        if (active) {
          setProfile(result.user);
        }
      } catch {
        if (active) {
          router.replace("/account/login");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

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

  if (loading) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center">
        Loading your account...
      </main>
    );
  }

  if (!profile) return null;

  const navigation = [
    { id: "profile", label: "Personal Information" },
    { id: "addresses", label: "Saved Addresses" },
    { id: "password", label: "Change Password" },
  ];

  return (
    <main className="min-h-screen bg-[#F8F7F4] py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 md:px-10">

        <div className="mb-10">
          <p className="text-xs tracking-[0.2em] text-[#8B7355]">
            STILTRA / MY ACCOUNT
          </p>

          <h1 className="text-4xl md:text-5xl mt-4">
            My Account
          </h1>

          <p className="text-sm text-[#6B6B6B] mt-3">
            Welcome back, {profile.name}.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[250px_1fr] gap-8">

          <aside className="bg-white border border-[#E8E5DF] p-5 h-fit">
            <div className="mb-6 pb-5 border-b border-[#E8E5DF]">
              <p className="font-medium">{profile.name}</p>
              <p className="text-xs text-[#6B6B6B] mt-2">
                {profile.email}
              </p>
            </div>

            <nav className="space-y-2">
              {navigation.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`block w-full text-left px-4 py-3 text-sm transition ${
                    activeSection === item.id
                      ? "bg-[#F8F7F4] text-[#8B7355]"
                      : "text-[#6B6B6B] hover:bg-[#F8F7F4]"
                  }`}
                >
                  {item.label}
                </button>
              ))}

              <Link
                href="/account/orders"
                className="block px-4 py-3 text-sm text-[#6B6B6B] hover:bg-[#F8F7F4]"
              >
                My Orders
              </Link>

              <button
                onClick={handleLogout}
                className="block w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-[#F8F7F4]"
              >
                Log Out
              </button>
            </nav>
          </aside>

          <div className="min-w-0">
            {activeSection === "profile" && (
              <ProfileSection
                profile={profile}
                onUpdated={setProfile}
              />
            )}

            {activeSection === "addresses" && (
              <AddressSection
                addresses={profile.addresses}
                onUpdated={(addresses: CustomerAddress[]) =>
                  setProfile((old) =>
                    old ? { ...old, addresses } : old
                  )
                }
              />
            )}

            {activeSection === "password" && (
              <PasswordSection />
            )}
          </div>

        </div>
      </div>
    </main>
  );
}
