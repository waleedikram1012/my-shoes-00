"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import toast from "react-hot-toast";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Thank you for reaching out! Our team will respond within 24 hours.");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-dark">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 py-16 w-full space-y-12">
        <div className="text-center space-y-2">
          <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">GET IN TOUCH</span>
          <h1 className="font-display font-extrabold text-4xl text-white uppercase tracking-wider">
            CONTACT CUSTOMER SUPPORT
          </h1>
          <p className="text-xs text-gray-400">Have a question regarding sizing, order tracking, or authentications?</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="bg-brand-card border border-brand-border p-8 rounded-3xl space-y-6 acid-glow">
            <h3 className="font-bold text-white text-lg uppercase">Send us a message</h3>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-300 font-bold uppercase mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Hassan Raza"
                  className="w-full bg-brand-dark border border-brand-border text-white p-3 rounded-xl focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-bold uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-brand-dark border border-brand-border text-white p-3 rounded-xl focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-bold uppercase mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we assist you today?"
                  className="w-full bg-brand-dark border border-brand-border text-white p-3 rounded-xl focus:outline-none focus:border-brand-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-brand-500 hover:bg-brand-600 text-black font-extrabold text-xs uppercase py-3.5 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Send size={16} /> SEND MESSAGE
              </button>
            </form>
          </div>

          <div className="bg-brand-card border border-brand-border p-8 rounded-3xl space-y-6 text-xs text-gray-300">
            <h3 className="font-bold text-white text-lg uppercase">STORE HEADQUARTERS</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <MapPin className="text-brand-500" size={20} />
                <span>Gulberg III, Main Boulevard, Lahore, Pakistan</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="text-brand-500" size={20} />
                <span>+92 (042) 111-765-321</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="text-brand-500" size={20} />
                <span>support@solearchive.com</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
