"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useTheme } from "@/context/ThemeContext";
import {
  ShoppingBag,
  Heart,
  User as UserIcon,
  Search,
  Menu,
  X,
  LogOut,
  ShieldAlert,
  ChevronDown,
  Sun,
  Moon,
} from "lucide-react";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { theme, toggleTheme } = useTheme();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Shop All", href: "/shop" },
    { name: "Men", href: "/men" },
    { name: "Women", href: "/women" },
    { name: "Kids", href: "/kids" },
    { name: "New Arrivals", href: "/new-arrivals" },
    { name: "Sale", href: "/sale" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-brand-border">
      {/* Top Banner */}
      <div className="bg-brand-500 text-black text-xs font-bold py-1.5 px-4 text-center tracking-wider uppercase">
        ⚡ FREE SHIPPING ON ORDERS OVER RS. 25,000 | CODE: <span className="underline">SOLE10</span> FOR 10% OFF
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-brand-muted hover:text-brand-text rounded-lg"
              aria-label="Toggle navigation menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <Link href="/" className="flex items-center gap-2 group" aria-label="SOLE ARCHIVE Home">
              <div className="bg-brand-500 text-black font-display font-bold text-xl px-2.5 py-1 rounded tracking-tighter transform group-hover:scale-105 transition-transform">
                SOLE
              </div>
              <span className="font-display font-extrabold text-xl tracking-widest text-brand-text">
                ARCHIVE<span className="text-brand-500">®</span>
              </span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-semibold tracking-wide transition-colors ${
                    isActive
                      ? "text-brand-500 font-bold"
                      : "text-brand-muted hover:text-brand-text"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Items */}
          <div className="flex items-center gap-4">
            {/* Search Bar */}
            <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative" role="search">
              <label htmlFor="nav-desktop-search" className="sr-only">
                Search sneakers and footwear
              </label>
              <input
                id="nav-desktop-search"
                type="text"
                placeholder="Search sneakers, brands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search sneakers and footwear"
                className="bg-brand-card text-xs text-brand-text placeholder-brand-muted border border-brand-border rounded-full py-2 pl-4 pr-10 focus:outline-none focus:border-brand-500 w-48 focus:w-64 transition-all"
              />
              <button
                type="submit"
                className="absolute right-3 text-brand-muted hover:text-brand-500"
                aria-label="Submit search"
              >
                <Search size={16} />
              </button>
            </form>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="relative p-2 text-brand-muted hover:text-brand-500 transition-colors"
              title="Wishlist"
              aria-label={`View wishlist (${wishlistCount} saved items)`}
            >
              <Heart size={22} />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 bg-rose-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-full border border-brand-border text-brand-text hover:text-brand-500 bg-brand-card hover:bg-brand-border/40 transition-all flex items-center justify-center"
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle Light and Dark Theme"
            >
              {theme === "dark" ? (
                <Sun size={19} className="text-amber-400" />
              ) : (
                <Moon size={19} className="text-slate-800" />
              )}
            </button>

            {/* Cart Drawer Icon */}
            <Link
              href="/cart"
              className="relative p-2 text-brand-muted hover:text-brand-500 transition-colors flex items-center gap-1.5"
              title="Shopping Cart"
              aria-label={`Shopping cart with ${cartCount} items`}
            >
              <ShoppingBag size={22} />
              {cartCount > 0 && (
                <span className="bg-brand-500 text-black text-[11px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Account / Admin Badge */}
            <div className="relative">
              {user ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    aria-label="User profile and account options"
                    aria-expanded={isUserDropdownOpen}
                    className="flex items-center gap-2 p-1.5 rounded-full border border-brand-border hover:border-brand-500 transition-all bg-brand-card"
                  >
                    <div className="w-8 h-8 rounded-full bg-brand-500 text-black font-bold flex items-center justify-center text-sm uppercase">
                      {user.name.charAt(0)}
                    </div>
                    <ChevronDown size={14} className="text-brand-muted hidden sm:block" />
                  </button>

                  {/* User Dropdown */}
                  {isUserDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-56 bg-brand-card border border-brand-border rounded-xl shadow-2xl py-2 z-50"
                      onClick={() => setIsUserDropdownOpen(false)}
                    >
                      <div className="px-4 py-2 border-b border-brand-border">
                        <p className="text-sm font-bold text-brand-text truncate">{user.name}</p>
                        <p className="text-xs text-brand-muted truncate">{user.email}</p>
                        {user.role === "ADMIN" && (
                          <span className="inline-block mt-1 bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[10px] font-bold px-2 py-0.5 rounded">
                            ADMINISTRATOR
                          </span>
                        )}
                      </div>

                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-brand-500 hover:bg-brand-dark font-semibold"
                        >
                          <ShieldAlert size={16} /> Admin Dashboard
                        </Link>
                      )}

                      <Link
                        href="/account"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-brand-text hover:bg-brand-dark"
                      >
                        <UserIcon size={16} /> My Profile & Orders
                      </Link>

                      <button
                        type="button"
                        onClick={logout}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-rose-400 hover:bg-brand-dark text-left"
                      >
                        <LogOut size={16} /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  aria-label="Log in to your account"
                  className="bg-brand-card hover:bg-brand-border text-brand-text text-xs font-bold px-4 py-2 rounded-full border border-brand-border hover:border-brand-500 transition-all"
                >
                  LOGIN
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-brand-dark border-b border-brand-border px-4 pt-4 pb-6 space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative" role="search">
            <label htmlFor="nav-mobile-search" className="sr-only">
              Search sneakers
            </label>
            <input
              id="nav-mobile-search"
              type="text"
              placeholder="Search sneakers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search sneakers"
              className="w-full bg-brand-card text-brand-text text-sm border border-brand-border rounded-lg py-2.5 pl-4 pr-10 focus:outline-none focus:border-brand-500"
            />
            <button
              type="submit"
              className="absolute right-3 top-3 text-brand-muted"
              aria-label="Search submit"
            >
              <Search size={18} />
            </button>
          </form>

          <div className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-brand-text font-semibold py-2 border-b border-brand-border/50 hover:text-brand-500"
              >
                {link.name}
              </Link>
            ))}

            <button
              type="button"
              onClick={() => {
                toggleTheme();
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center justify-between py-2.5 text-brand-text font-semibold hover:text-brand-500 text-left"
              aria-label="Toggle light or dark theme"
            >
              <span>Switch Theme ({theme === "dark" ? "Dark Mode" : "Light Mode"})</span>
              {theme === "dark" ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-slate-800" />}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
