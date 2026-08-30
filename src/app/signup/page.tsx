"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { UserPlus } from "lucide-react";
import toast from "react-hot-toast";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/account";
  const { signup } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    setIsSubmitting(true);
    const success = await signup(name, email, password, phone);
    setIsSubmitting(false);
    if (success) {
      router.push(redirectUrl);
    }
  };

  return (
    <div className="bg-brand-card border border-brand-border rounded-3xl p-8 max-w-md w-full space-y-6 acid-glow">
      <div className="text-center space-y-2">
        <h1 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider">
          CREATE CUSTOMER ACCOUNT
        </h1>
        <p className="text-xs text-brand-muted">Join SOLE ARCHIVE for exclusive sneaker drops & order tracking</p>
      </div>

      {redirectUrl.includes("checkout") && (
        <div className="bg-brand-500/10 border border-brand-500/30 rounded-xl p-3 text-xs text-brand-500 flex items-center gap-2">
          <span>✨ Create your account to complete checkout. Your cart is preserved!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-brand-text font-bold uppercase mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Hassan Raza"
                className="w-full bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-brand-text font-bold uppercase mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-brand-text font-bold uppercase mb-1">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 300 1234567"
                className="w-full bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-brand-text font-bold uppercase mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-brand-text font-bold uppercase mb-1">Confirm Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-black font-extrabold text-xs uppercase py-4 rounded-xl transition-all shadow-xl acid-glow flex items-center justify-center gap-2"
            >
              <UserPlus size={16} /> {isSubmitting ? "CREATING..." : "REGISTER ACCOUNT"}
            </button>
          </form>

          <div className="text-center text-xs text-brand-muted pt-2 border-t border-brand-border">
            Already registered?{" "}
            <Link
              href={redirectUrl ? `/login?redirect=${encodeURIComponent(redirectUrl)}` : "/login"}
              className="text-brand-500 font-bold hover:underline"
            >
              Sign In
            </Link>
          </div>
        </div>
  );
}

export default function SignupPage() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 py-16">
        <Suspense fallback={<div className="text-white text-sm">Loading...</div>}>
          <SignupForm />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
