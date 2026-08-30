"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  PackagePlus,
  Package,
  Layers,
  Award,
  ShoppingCart,
  Users,
  Ticket,
  MessageSquare,
  Boxes,
  ArrowLeft,
  ShieldCheck,
  Headphones,
  Flame,
  UserCheck,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const [unreadSupportCount, setUnreadSupportCount] = useState(0);

  useEffect(() => {
    const fetchBadge = async () => {
      try {
        const res = await fetch("/api/admin/support/badge");
        const data = await res.json();
        setUnreadSupportCount(data.unreadCount || 0);
      } catch (err) {
        // quiet error
      }
    };

    fetchBadge();
    const interval = setInterval(fetchBadge, 5000);
    return () => clearInterval(interval);
  }, []);

  const links = [
    { name: "Overview", href: "/admin", icon: LayoutDashboard },
    { name: "Support Desk", href: "/admin/support", icon: Headphones, badge: unreadSupportCount },
    { name: "Flash Sales", href: "/admin/sales", icon: Flame },
    { name: "Add Product", href: "/admin/products/new", icon: PackagePlus },
    { name: "All Products", href: "/admin/products", icon: Package },
    { name: "Categories", href: "/admin/categories", icon: Layers },
    { name: "Brands", href: "/admin/brands", icon: Award },
    { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
    { name: "Customers", href: "/admin/customers", icon: Users },
    { name: "Coupons", href: "/admin/coupons", icon: Ticket },
    { name: "Reviews", href: "/admin/reviews", icon: MessageSquare },
    { name: "Inventory Matrix", href: "/admin/inventory", icon: Boxes },
    { name: "Administrators", href: "/admin/admins", icon: UserCheck },
  ];

  return (
    <aside className="w-64 bg-brand-card border-r border-brand-border flex flex-col justify-between min-h-screen sticky top-0 p-4 shrink-0">
      <div className="space-y-6">
        {/* Brand Admin Title */}
        <div className="flex items-center gap-3 px-2 py-3 border-b border-brand-border">
          <div className="bg-brand-500 text-black p-2 rounded-xl font-bold shadow-sm">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h2 className="font-display font-bold text-brand-text text-base tracking-wider">
              ADMIN CONTROL
            </h2>
            <p className="text-[10px] text-brand-muted font-semibold uppercase">Sole Archive Hub</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? "bg-brand-500 text-black shadow-md font-extrabold"
                    : "text-brand-muted hover:text-brand-text hover:bg-brand-border/40"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} />
                  <span>{link.name}</span>
                </div>
                {Boolean(link.badge && link.badge > 0) && (
                  <span className="bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-sm animate-pulse">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Back to main website button */}
      <div className="pt-6 border-t border-brand-border">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs font-bold text-brand-muted hover:text-brand-500 px-3 py-2 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Customer Store
        </Link>
      </div>
    </aside>
  );
}
