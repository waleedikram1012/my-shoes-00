"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { ShieldCheck, Lock, ArrowLeft, LogIn, Key, UserCheck, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();

  const [mode, setMode] = useState<"LOGIN" | "REGISTER">("LOGIN");

  // Login form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Register form
  const [name, setName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [secretKey, setSecretKey] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // If already logged in as ADMIN, go straight to /admin
  useEffect(() => {
    if (user && user.role === "ADMIN") {
      router.push("/admin");
    }
  }, [user, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Admin authentication failed");
        toast.error(data.error || "Admin login failed");
        return;
      }
      await refreshUser();
      toast.success("Administrator access granted!");
      router.push("/admin");
    } catch (err: any) {
      setErrorMessage("Connection error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: regEmail,
          password: regPassword,
          secretKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Admin registration failed");
        toast.error(data.error || "Registration failed");
        return;
      }
      await refreshUser();
      toast.success("Administrator account created successfully!");
      router.push("/admin");
    } catch (err) {
      setErrorMessage("Failed to register administrator");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-gray-100 flex flex-col justify-between p-4 sm:p-8">
      {/* Top Header */}
      <div className="flex items-center justify-between max-w-5xl mx-auto w-full py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="bg-brand-500 text-black p-2 rounded-lg font-bold">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h2 className="font-display font-bold text-white text-lg tracking-wider">
              SOLE_ARCHIVE® // ADMIN CONTROL
            </h2>
            <p className="text-[10px] text-gray-400 uppercase font-mono">Restricted Management Portal</p>
          </div>
        </div>

        <Link
          href="/"
          className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-brand-500 transition-colors"
        >
          <ArrowLeft size={16} /> Return to Store
        </Link>
      </div>

      {/* Main Login Card */}
      <div className="max-w-md w-full mx-auto my-12">
        <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 sm:p-10 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-500/10 border border-brand-500/30 text-brand-500 mb-2">
              <Lock size={26} />
            </div>
            <h1 className="font-display font-extrabold text-2xl uppercase tracking-wider text-white">
              {mode === "LOGIN" ? "ADMIN AUTHENTICATION" : "ADMIN REGISTRATION"}
            </h1>
            <p className="text-xs text-gray-400">
              {mode === "LOGIN"
                ? "Sign in with your verified administrator credentials"
                : "Initial administrator setup for store management"}
            </p>
          </div>

          {/* Mode Switch Tabs */}
          <div className="grid grid-cols-2 p-1 bg-zinc-900 border border-zinc-800 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode("LOGIN");
                setErrorMessage("");
              }}
              className={`py-2 rounded-lg transition-all ${
                mode === "LOGIN" ? "bg-brand-500 text-black shadow" : "text-gray-400 hover:text-white"
              }`}
            >
              Admin Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("REGISTER");
                setErrorMessage("");
              }}
              className={`py-2 rounded-lg transition-all ${
                mode === "REGISTER" ? "bg-brand-500 text-black shadow" : "text-gray-400 hover:text-white"
              }`}
            >
              Admin Setup
            </button>
          </div>

          {errorMessage && (
            <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3.5 text-xs text-rose-400 flex items-start gap-2.5">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {mode === "LOGIN" ? (
            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 font-bold uppercase mb-1">Admin Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@solearchive.com"
                  className="w-full bg-zinc-900 border border-zinc-800 text-white rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-bold uppercase mb-1">Admin Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-900 border border-zinc-800 text-white rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-black font-extrabold text-xs uppercase py-4 rounded-xl transition-all shadow-xl flex items-center justify-center gap-2 mt-2"
              >
                <LogIn size={16} /> {isSubmitting ? "AUTHENTICATING..." : "VERIFY & ENTER CONSOLE"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 font-bold uppercase mb-1">Admin Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="System Administrator"
                  className="w-full bg-zinc-900 border border-zinc-800 text-white rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-bold uppercase mb-1">Admin Email</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="admin@solearchive.com"
                  className="w-full bg-zinc-900 border border-zinc-800 text-white rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-bold uppercase mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-zinc-900 border border-zinc-800 text-white rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-bold uppercase mb-1">
                  Setup Security Key
                </label>
                <input
                  type="password"
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  placeholder="SOLE_ARCHIVE_ADMIN_2026"
                  className="w-full bg-zinc-900 border border-zinc-800 text-white rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">
                  Required if an existing admin is already configured.
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-black font-extrabold text-xs uppercase py-4 rounded-xl transition-all shadow-xl flex items-center justify-center gap-2 mt-2"
              >
                <UserCheck size={16} /> {isSubmitting ? "CONFIGURING..." : "CREATE ADMIN ACCOUNT"}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-zinc-800/80 text-center">
            <p className="text-[11px] text-gray-500 font-mono">
              IP & Session telemetry logged for security compliance.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-gray-600 py-4 border-t border-white/5">
        &copy; {new Date().getFullYear()} SOLE ARCHIVE — All Administrative Rights Reserved.
      </div>
    </div>
  );
}
