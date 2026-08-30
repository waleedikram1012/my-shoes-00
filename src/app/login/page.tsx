"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { LogIn, KeyRound, CheckCircle2, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/account";
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const success = await login(email, password);
    setIsSubmitting(false);
    if (success) {
      router.push(redirectUrl);
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) {
      toast.error("Please enter your registered email address.");
      return;
    }
    setResetSent(true);
    toast.success("Password reset instructions have been sent to your email!");
  };

  return (
    <div className="bg-brand-card border border-brand-border rounded-3xl p-8 max-w-md w-full space-y-6 acid-glow">
      <div className="text-center space-y-2">
        <h1 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider">
          CUSTOMER SIGN IN
        </h1>
        <p className="text-xs text-brand-muted">
          Sign in to access your orders, track drops, and manage your account
        </p>
      </div>

      {redirectUrl.includes("checkout") && (
        <div className="bg-brand-500/10 border border-brand-500/30 rounded-xl p-3 text-xs text-brand-500 flex items-center gap-2">
          <span>✨ Please sign in to proceed with your checkout. Your cart is saved!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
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
          <div className="flex items-center justify-between mb-1">
            <label className="text-brand-text font-bold uppercase">Password</label>
            <button
              type="button"
              onClick={() => {
                setResetEmail(email);
                setShowForgotPassword(true);
                setResetSent(false);
              }}
              className="text-[11px] text-brand-500 hover:underline font-semibold"
            >
              Forgot Password?
            </button>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-black font-extrabold text-xs uppercase py-4 rounded-xl transition-all shadow-xl acid-glow flex items-center justify-center gap-2"
        >
          <LogIn size={16} /> {isSubmitting ? "SIGNING IN..." : "SIGN IN"}
        </button>
      </form>

      <div className="text-center text-xs text-brand-muted pt-2 border-t border-brand-border">
        Don&apos;t have an account?{" "}
        <Link
          href={redirectUrl ? `/signup?redirect=${encodeURIComponent(redirectUrl)}` : "/signup"}
          className="text-brand-500 font-bold hover:underline"
        >
          Create Customer Account
        </Link>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-brand-card border border-brand-border rounded-3xl p-6 max-w-sm w-full space-y-4 acid-glow animate-scale-up">
            <div className="flex items-center gap-3 text-brand-500">
              <KeyRound size={22} />
              <h3 className="font-display font-extrabold text-xl text-brand-text uppercase">Reset Password</h3>
            </div>
            {!resetSent ? (
              <form onSubmit={handleForgotPassword} className="space-y-4 text-xs">
                <p className="text-brand-text">
                  Enter your email address and we&apos;ll send you instructions to reset your customer account password.
                </p>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-brand-dark border border-brand-border text-brand-text placeholder-brand-muted rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
                />
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(false)}
                    className="flex-1 bg-brand-card border border-brand-border hover:bg-brand-border text-brand-text py-2.5 rounded-xl font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-brand-500 hover:bg-brand-600 text-black py-2.5 rounded-xl font-bold uppercase shadow-sm"
                  >
                    Send Link
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4 text-center py-2">
                <CheckCircle2 size={40} className="text-brand-500 mx-auto" />
                <p className="text-xs text-brand-text">
                  We sent an email to <span className="text-brand-text font-bold underline">{resetEmail}</span> with a secure link to reset your password.
                </p>
                <button
                  onClick={() => setShowForgotPassword(false)}
                  className="w-full bg-brand-500 hover:bg-brand-600 text-black py-2.5 rounded-xl font-bold uppercase text-xs shadow-sm"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 flex items-center justify-center p-4 py-16">
        <Suspense fallback={<div className="text-white text-sm">Loading...</div>}>
          <LoginForm />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}

