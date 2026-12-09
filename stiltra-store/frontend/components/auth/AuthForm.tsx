"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useWishlist } from "@/features/wishlist/wishlist-context";

import { loginUser, registerUser } from "@/lib/auth";

interface AuthFormProps {
  mode: "login" | "register";
}

export default function AuthForm({
  mode,
}: AuthFormProps) {
  const router = useRouter();
  const { refreshWishlist } = useWishlist();

  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        await registerUser({
          name,
          email,
          password,
        });
      } else {
        await loginUser({
          email,
          password,
        });
      }

      await refreshWishlist();

      router.replace("/account");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[75vh] flex items-center justify-center px-5 py-16 bg-[#F8F7F4]">
      <div className="w-full max-w-md">
        <p className="text-xs tracking-[0.25em] text-[#8B7355] mb-4">
          STILTRA — CUSTOMER ACCOUNT
        </p>

        <h1 className="text-4xl mb-3">
          {isRegister ? "Create account" : "Welcome back"}
        </h1>

        <p className="text-sm text-[#6B6B6B] mb-9">
          {isRegister
            ? "Create your account and discover your everyday style."
            : "Sign in to continue your STILTRA experience."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {isRegister && (
            <div>
              <label className="block text-sm mb-2">
                Full Name
              </label>

              <input
                required
                minLength={2}
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-[#E8E5DF] bg-white p-4 outline-none focus:border-[#8B7355]"
                placeholder="Enter your name"
              />
            </div>
          )}

          <div>
            <label className="block text-sm mb-2">
              Email Address
            </label>

            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#E8E5DF] bg-white p-4 outline-none focus:border-[#8B7355]"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">
              Password
            </label>

            <input
              required
              type={showPassword ? "text" : "password"}
              minLength={8}
              maxLength={72}
              autoComplete={
                isRegister
                  ? "new-password"
                  : "current-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#E8E5DF] bg-white p-4 outline-none focus:border-[#8B7355]"
              placeholder="Enter your password"
            />
          </div>

          {isRegister && (
            <div>
              <label className="block text-sm mb-2">
                Confirm Password
              </label>

              <input
                required
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                className="w-full border border-[#E8E5DF] bg-white p-4 outline-none focus:border-[#8B7355]"
                placeholder="Confirm your password"
              />
            </div>
          )}

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) =>
                setShowPassword(e.target.checked)
              }
            />
            Show password
          </label>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#111111] text-white py-4 text-sm tracking-wider hover:bg-[#333333] disabled:opacity-50"
          >
            {loading
              ? "PLEASE WAIT..."
              : isRegister
                ? "CREATE ACCOUNT"
                : "SIGN IN"}
          </button>
        </form>

        <p className="text-sm text-center mt-8 text-[#6B6B6B]">
          {isRegister
            ? "Already have an account? "
            : "New to STILTRA? "}

          <Link
            href={isRegister ? "/account/login" : "/account/register"}
            className="text-black underline underline-offset-4"
          >
            {isRegister ? "Sign in" : "Create account"}
          </Link>
        </p>
      </div>
    </main>
  );
}