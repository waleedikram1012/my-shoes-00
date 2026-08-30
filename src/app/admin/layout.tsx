"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ShieldAlert, ArrowLeft, LogOut, Lock } from "lucide-react";
import Link from "next/link";

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  // Allow unrestricted access to the dedicated admin login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white space-y-4">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-mono tracking-widest text-gray-400 uppercase">
          VERIFYING SECURITY CREDENTIALS...
        </p>
      </div>
    );
  }

  // If completely unauthenticated, redirect to admin login
  if (!user) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white p-6 space-y-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
          <Lock size={32} />
        </div>
        <div className="space-y-2">
          <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
            ADMINISTRATIVE AUTHENTICATION REQUIRED
          </h1>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            This management zone is secured. Please authenticate through the official administrative gateway.
          </p>
        </div>
        <Link
          href="/admin/login"
          className="bg-brand-500 hover:bg-brand-600 text-black font-extrabold text-xs uppercase px-8 py-3.5 rounded-xl transition-all shadow-xl"
        >
          Go to Admin Login
        </Link>
      </div>
    );
  }

  // If authenticated as normal CUSTOMER, strictly deny access!
  if (user.role !== "ADMIN") {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white p-6 space-y-6 text-center">
        <div className="w-20 h-20 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-center justify-center mx-auto shadow-2xl">
          <ShieldAlert size={40} />
        </div>

        <div className="space-y-2 max-w-lg">
          <span className="text-[11px] font-mono text-rose-500 font-extrabold uppercase tracking-widest">
            ERROR 403 // INSUFFICIENT PRIVILEGES
          </span>
          <h1 className="font-display font-extrabold text-3xl text-white uppercase tracking-wider">
            ACCESS DENIED. ADMINS ONLY.
          </h1>
          <p className="text-xs text-gray-400 leading-relaxed">
            You are currently signed in as a normal customer (<span className="text-white font-bold">{user.email}</span>).
            This administrative control area is restricted exclusively to authorized SOLE ARCHIVE administrators.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <Link
            href="/"
            className="bg-brand-500 hover:bg-brand-600 text-black font-extrabold text-xs uppercase px-6 py-3.5 rounded-xl transition-all shadow-xl flex items-center gap-2"
          >
            <ArrowLeft size={16} /> Return to Store
          </Link>
          <button
            onClick={async () => {
              await logout();
              router.push("/admin/login");
            }}
            className="bg-zinc-900 hover:bg-zinc-800 text-gray-300 border border-zinc-700 font-bold text-xs uppercase px-6 py-3.5 rounded-xl transition-all flex items-center gap-2"
          >
            <LogOut size={16} /> Switch to Admin Account
          </button>
        </div>
      </div>
    );
  }

  // Only verified ADMIN accounts reach the children!
  return <>{children}</>;
}
