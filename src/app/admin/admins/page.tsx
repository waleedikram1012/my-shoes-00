"use client";

import React, { useEffect, useState } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { ShieldCheck, UserPlus, Search, UserX, CheckCircle, ShieldAlert, Key, Mail, User } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminManagementPage() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Add Admin Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAdmins = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/admins");
      const data = await res.json();
      setAdmins(data.admins || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load admin accounts");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to create administrator");
        return;
      }

      toast.success(`Administrator account "${email}" created successfully!`);
      setIsAddModalOpen(false);
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      fetchAdmins();
    } catch (err) {
      toast.error("Network error while creating administrator");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (admin: any) => {
    const nextStatus = !admin.isActive;
    const confirmMsg = nextStatus
      ? `Re-activate administrator account "${admin.email}"?`
      : `Deactivate administrator account "${admin.email}"? They will lose dashboard access immediately.`;

    if (!confirm(confirmMsg)) return;

    try {
      const res = await fetch("/api/admin/admins", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: admin.id, isActive: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to update status");
        return;
      }

      toast.success(
        nextStatus ? "Admin account re-activated!" : "Admin account deactivated!"
      );
      fetchAdmins();
    } catch (err) {
      toast.error("Failed to update admin status");
    }
  };

  const filteredAdmins = admins.filter((a) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-8 space-y-8 overflow-y-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-6">
          <div>
            <span className="text-brand-500 font-bold text-xs uppercase tracking-widest flex items-center gap-1.5">
              <ShieldCheck size={16} /> SECURITY & ACCESS CONTROL
            </span>
            <h1 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider mt-0.5">
              AUTHORIZED ADMINISTRATORS
            </h1>
            <p className="text-xs text-brand-muted mt-1">
              Manage authorized administrative operators. Only existing admins can onboard new administrators.
            </p>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-brand-500 hover:bg-brand-600 text-black px-5 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all shadow-lg acid-glow flex items-center gap-2"
          >
            <UserPlus size={16} /> Add New Administrator
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative max-w-sm w-full">
            <input
              type="text"
              placeholder="Search admin by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-brand-card border border-brand-border text-brand-text text-xs rounded-xl py-2.5 pl-3.5 pr-9 focus:outline-none focus:border-brand-500"
            />
            <Search size={15} className="absolute right-3 top-3 text-brand-muted" />
          </div>

          <span className="text-xs text-brand-muted font-bold">
            Total Admins: <span className="text-brand-text">{admins.length}</span>
          </span>
        </div>

        {/* Admins Table */}
        <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden shadow-sm">
          {isLoading ? (
            <div className="p-12 text-center text-xs text-brand-muted">Loading administrators...</div>
          ) : filteredAdmins.length === 0 ? (
            <div className="p-12 text-center text-xs text-brand-muted">No admin accounts found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-brand-dark border-b border-brand-border text-brand-muted uppercase font-bold text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4">Administrator</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Assigned Role</th>
                    <th className="py-3.5 px-4">Onboarded By</th>
                    <th className="py-3.5 px-4">Joined Date</th>
                    <th className="py-3.5 px-4">Access Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/60">
                  {filteredAdmins.map((adm) => (
                    <tr key={adm.id} className="hover:bg-brand-dark/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-500 font-bold text-xs">
                            {adm.name ? adm.name[0].toUpperCase() : "A"}
                          </div>
                          <span className="font-bold text-brand-text">{adm.name}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-brand-muted">{adm.email}</td>

                      <td className="py-3.5 px-4">
                        <span className="bg-brand-500/10 text-brand-500 border border-brand-500/30 px-2 py-0.5 rounded-full font-black text-[10px] uppercase tracking-wider">
                          SYSTEM ADMIN
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-brand-muted">
                        <span className="font-semibold">{adm.creatorName}</span>
                      </td>

                      <td className="py-3.5 px-4 text-brand-muted">
                        {new Date(adm.createdAt).toLocaleDateString()}
                      </td>

                      <td className="py-3.5 px-4">
                        {adm.isActive ? (
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold text-[10px] uppercase">
                            Active
                          </span>
                        ) : (
                          <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded-full font-bold text-[10px] uppercase">
                            Suspended
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleToggleStatus(adm)}
                          className={`p-2 rounded-lg border text-xs font-bold transition-colors inline-flex items-center gap-1 ${
                            adm.isActive
                              ? "bg-rose-500/10 hover:bg-rose-500 hover:text-white border-rose-500/20 text-rose-400"
                              : "bg-emerald-500/10 hover:bg-emerald-500 hover:text-black border-emerald-500/20 text-emerald-400"
                          }`}
                          title={adm.isActive ? "Deactivate Account" : "Reactivate Account"}
                        >
                          {adm.isActive ? (
                            <>
                              <UserX size={13} /> Deactivate
                            </>
                          ) : (
                            <>
                              <CheckCircle size={13} /> Reactivate
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Add Administrator Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-brand-card border border-brand-border rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <div>
                <span className="text-brand-500 text-[10px] font-bold uppercase tracking-widest">
                  ACCESS PROVISIONING
                </span>
                <h3 className="font-display font-bold text-xl text-brand-text uppercase">
                  ADD NEW ADMINISTRATOR
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-brand-muted hover:text-brand-text p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-4 text-xs">
              <div>
                <label className="block text-brand-text font-bold uppercase mb-1 flex items-center gap-1">
                  <User size={13} /> Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sarah Jenkins"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1 flex items-center gap-1">
                  <Mail size={13} /> Administrator Email *
                </label>
                <input
                  type="email"
                  required
                  placeholder="admin@solearchive.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1 flex items-center gap-1">
                  <Key size={13} /> Secure Password (Min 6 chars) *
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1 flex items-center gap-1">
                  <Key size={13} /> Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="p-3 bg-brand-dark border border-brand-border rounded-xl text-[11px] text-brand-muted space-y-1">
                <div className="font-bold text-brand-text flex items-center gap-1">
                  <ShieldAlert size={13} className="text-amber-400" /> Administrative Permissions:
                </div>
                <p>
                  This account will receive full backend privileges (Product management, Sales, Customer support, Order processing). Role is assigned strictly on the server.
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-brand-border">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-brand-border text-brand-muted hover:text-brand-text font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-black px-6 py-2.5 rounded-xl font-extrabold uppercase tracking-wide transition-all shadow-md flex items-center gap-1.5"
                >
                  <UserPlus size={15} /> {isSubmitting ? "Creating..." : "Create Administrator"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
