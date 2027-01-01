"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { getCurrentUser } from "@/lib/auth";

type AccessStatus =
    | "loading"
    | "allowed"
    | "unauthenticated"
    | "denied"
    | "error";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {

    const [status, setStatus] =
        useState<AccessStatus>("loading");

    useEffect(() => {
        let active = true;

        getCurrentUser()
            .then((user) => {

                if (!active) return;

                if (!user) {
                    setStatus("unauthenticated");
                    return;
                }

                if (user.role !== "admin") {
                    setStatus("denied");
                    return;
                }

                setStatus("allowed");

            })
            .catch(() => {
                if (active) {
                    setStatus("error");
                }
            });

        return () => {
            active = false;
        };
    }, []);


    if (status === "loading") {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-sm text-gray-500">
                    Verifying administrator access...
                </p>
            </div>
        );
    }


    if (status !== "allowed") {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">

                <p className="text-xs uppercase tracking-widest text-[#8B7355]">
                    STILTRA Administration
                </p>

                <h1 className="mt-4 text-4xl">
                    {
                        status === "denied"
                            ? "Access denied"
                            : status === "error"
                                ? "Unable to verify access"
                                : "Sign in required"
                    }
                </h1>

                <p className="mt-3 text-sm text-gray-500">
                    An administrator account is required
                    to access this area.
                </p>

                {status === "unauthenticated" && (
                    <Link
                        href="/account/login?redirect=/admin"
                        className="mt-8 bg-[#111111] px-8 py-3 text-sm !text-white"
                    >
                        Sign In
                    </Link>
                )}

                <Link
                    href="/"
                    className="mt-5 text-sm underline underline-offset-4"
                >
                    Return to Store
                </Link>

            </main>
        );
    }


    return (
        <div className="min-h-screen bg-[#F8F7F4]">

            {/* Admin Header */}

            <header className="border-b border-[#E8E5DF] bg-white">

                <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-5 lg:px-12">

                    <Link href="/admin">
                        <span className="text-xl font-semibold tracking-widest">
                            STILTRA
                        </span>

                        <span className="ml-3 text-xs text-gray-500">
                            ADMIN
                        </span>
                    </Link>

                    <nav className="flex flex-wrap items-center gap-6 text-sm">

                    <Link href="/admin">
                        Dashboard
                    </Link>

                    <Link href="/admin/products">
                        Products
                    </Link>

                    <Link href="/account">
                        My Account
                    </Link>

                    <Link
                        href="/"
                        className="underline underline-offset-4"
                    >
                        View Store
                    </Link>

                </nav>

                </div>

            </header>

            {/* Admin Content */}

            <main className="mx-auto max-w-[1440px] px-6 py-10 lg:px-12">

                {children}

            </main>

        </div>
    );
}