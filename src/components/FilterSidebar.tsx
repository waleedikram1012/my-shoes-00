"use client";

import React, { useEffect, useState } from "react";
import { SlidersHorizontal, RotateCcw, Check, X } from "lucide-react";

export interface FilterState {
  category: string;
  brand: string;
  gender: string;
  size: string;
  color: string;
  minPrice: string;
  maxPrice: string;
  rating: string;
  inStock: boolean;
  sort: string;
}

interface FilterSidebarProps {
  filters: FilterState;
  onChange: (newFilters: FilterState) => void;
  onReset: () => void;
  isMobileDrawer?: boolean;
  onCloseMobileDrawer?: () => void;
  onApplyMobile?: () => void;
  initialCategories?: Array<{ id: string; name: string; slug: string }>;
  initialBrands?: Array<{ id: string; name: string; slug: string }>;
}

export default function FilterSidebar({
  filters,
  onChange,
  onReset,
  isMobileDrawer = false,
  onCloseMobileDrawer,
  onApplyMobile,
  initialCategories,
  initialBrands,
}: FilterSidebarProps) {
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string }>>(
    initialCategories || []
  );
  const [brands, setBrands] = useState<Array<{ id: string; name: string; slug: string }>>(
    initialBrands || []
  );

  useEffect(() => {
    if (initialCategories && initialCategories.length > 0) {
      setCategories(initialCategories);
    } else {
      fetch("/api/categories")
        .then((res) => res.json())
        .then((data) => setCategories(data.categories || []))
        .catch(console.error);
    }

    if (initialBrands && initialBrands.length > 0) {
      setBrands(initialBrands);
    } else {
      fetch("/api/brands")
        .then((res) => res.json())
        .then((data) => setBrands(data.brands || []))
        .catch(console.error);
    }
  }, [initialCategories, initialBrands]);

  const sizes = ["5", "6", "7", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12"];
  const colors = [
    { name: "Black", code: "#000000" },
    { name: "White", code: "#ffffff" },
    { name: "Red", code: "#ef4444" },
    { name: "Blue", code: "#3b82f6" },
    { name: "Green", code: "#10b981" },
    { name: "Mocha", code: "#3d2817" },
    { name: "Orange", code: "#ea580c" },
    { name: "Pink", code: "#f472b6" },
  ];

  const genders = [
    { label: "All Genders", value: "" },
    { label: "Men", value: "MEN" },
    { label: "Women", value: "WOMEN" },
    { label: "Kids", value: "KIDS" },
    { label: "Unisex", value: "UNISEX" },
  ];

  const content = (
    <div className="space-y-6">
      {/* Category Section */}
      <div className="space-y-3">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-text">Category</h4>
        <div className="space-y-1 text-xs">
          <button
            type="button"
            onClick={() => onChange({ ...filters, category: "" })}
            aria-pressed={!filters.category}
            className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between ${
              !filters.category
                ? "bg-brand-500 text-black font-bold"
                : "text-brand-text hover:bg-brand-dark/50"
            }`}
          >
            <span>All Shoes & Categories</span>
            {!filters.category && <Check size={14} />}
          </button>
          {categories.map((cat) => {
            const isSelected = filters.category === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onChange({ ...filters, category: isSelected ? "" : cat.slug })}
                aria-pressed={isSelected}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between ${
                  isSelected
                    ? "bg-brand-500 text-black font-bold"
                    : "text-brand-text hover:bg-brand-dark/50"
                }`}
              >
                <span>{cat.name}</span>
                {isSelected && <Check size={14} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brand Section */}
      <div className="space-y-3 pt-4 border-t border-brand-border">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-text">Brand</h4>
        <div className="space-y-1 text-xs max-h-48 overflow-y-auto custom-scrollbar pr-1">
          <button
            type="button"
            onClick={() => onChange({ ...filters, brand: "" })}
            aria-pressed={!filters.brand}
            className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between ${
              !filters.brand
                ? "bg-brand-500 text-black font-bold"
                : "text-brand-text hover:bg-brand-dark/50"
            }`}
          >
            <span>All Brands</span>
            {!filters.brand && <Check size={14} />}
          </button>
          {brands.map((b) => {
            const isSelected = filters.brand === b.slug;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onChange({ ...filters, brand: isSelected ? "" : b.slug })}
                aria-pressed={isSelected}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center justify-between ${
                  isSelected
                    ? "bg-brand-500 text-black font-bold"
                    : "text-brand-text hover:bg-brand-dark/50"
                }`}
              >
                <span>{b.name}</span>
                {isSelected && <Check size={14} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gender Filter */}
      <div className="space-y-3 pt-4 border-t border-brand-border">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-text">Gender</h4>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          {genders.map((g) => {
            const isSelected = filters.gender === g.value;
            return (
              <button
                key={g.value}
                type="button"
                onClick={() => onChange({ ...filters, gender: isSelected ? "" : g.value })}
                aria-pressed={isSelected}
                className={`px-3 py-2 rounded-lg border text-center font-bold transition-all ${
                  isSelected
                    ? "bg-brand-500 text-black border-brand-500 shadow-sm"
                    : "border-brand-border text-brand-text hover:border-brand-500/50 bg-brand-card"
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size Grid */}
      <div className="space-y-3 pt-4 border-t border-brand-border">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-text">Size (US)</h4>
        <div className="grid grid-cols-4 gap-1.5">
          {sizes.map((s) => {
            const isSelected = filters.size === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => onChange({ ...filters, size: isSelected ? "" : s })}
                aria-pressed={isSelected}
                aria-label={`Filter by shoe size ${s}`}
                className={`py-2 rounded-lg text-xs font-bold border transition-all ${
                  isSelected
                    ? "bg-brand-500 text-black border-brand-500 shadow-sm"
                    : "border-brand-border text-brand-text hover:border-brand-500/50 bg-brand-card"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Filter */}
      <div className="space-y-3 pt-4 border-t border-brand-border">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-text">Color</h4>
        <div className="grid grid-cols-4 gap-2">
          {colors.map((c) => {
            const isSelected = filters.color.toLowerCase() === c.name.toLowerCase();
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => onChange({ ...filters, color: isSelected ? "" : c.name })}
                aria-pressed={isSelected}
                aria-label={`Filter by color ${c.name}`}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-[10px] transition-all ${
                  isSelected
                    ? "border-brand-500 bg-brand-500/10 font-bold text-brand-text"
                    : "border-brand-border hover:border-brand-500 bg-brand-card text-brand-text"
                }`}
                title={c.name}
              >
                <span
                  className="w-4 h-4 rounded-full border border-black/30 shadow-xs flex items-center justify-center"
                  style={{ backgroundColor: c.code }}
                >
                  {isSelected && (
                    <Check
                      size={10}
                      className={c.name === "White" ? "text-black" : "text-white"}
                    />
                  )}
                </span>
                <span className="truncate max-w-full font-medium text-brand-text">{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-3 pt-4 border-t border-brand-border">
        <label htmlFor="price-range-input" className="block text-xs font-bold uppercase tracking-wider text-brand-text/80">
          Max Price (PKR)
        </label>
        <input
          id="price-range-input"
          type="range"
          min="10000"
          max="80000"
          step="5000"
          value={filters.maxPrice || "80000"}
          onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
          aria-label="Maximum Price in PKR"
          className="w-full accent-brand-500 bg-brand-dark cursor-pointer"
        />
        <div className="flex justify-between text-xs text-brand-muted font-semibold">
          <span>Rs. 10,000</span>
          <span className="text-brand-500 font-bold">
            Up to Rs. {parseInt(filters.maxPrice || "80000").toLocaleString()}
          </span>
        </div>
      </div>

      {/* In Stock Only */}
      <div className="pt-4 border-t border-brand-border">
        <label htmlFor="in-stock-checkbox" className="flex items-center justify-between text-xs font-bold text-brand-text cursor-pointer py-1">
          <span>IN STOCK ONLY</span>
          <input
            id="in-stock-checkbox"
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => onChange({ ...filters, inStock: e.target.checked })}
            aria-label="Filter in stock only"
            className="w-4 h-4 accent-brand-500 rounded cursor-pointer"
          />
        </label>
      </div>
    </div>
  );

  // Mobile Drawer Mode
  if (isMobileDrawer) {
    return (
      <div className="flex flex-col h-full bg-brand-card">
        {/* Sticky Drawer Header */}
        <div className="flex items-center justify-between p-4 border-b border-brand-border sticky top-0 bg-brand-card z-10">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={18} className="text-brand-500" />
            <h3 className="font-display font-bold text-lg text-brand-text uppercase tracking-wider">
              FILTERS
            </h3>
          </div>
          <button
            type="button"
            onClick={onCloseMobileDrawer}
            className="p-2 text-brand-muted hover:text-brand-text rounded-full hover:bg-brand-dark transition-colors"
            aria-label="Close filters drawer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Filter Area */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {content}
        </div>

        {/* Sticky Action Footer */}
        <div className="p-4 border-t border-brand-border bg-brand-card sticky bottom-0 flex gap-3 z-10">
          <button
            type="button"
            onClick={onReset}
            className="flex-1 py-3 px-4 rounded-xl border border-brand-border text-xs font-bold text-brand-text hover:bg-brand-dark transition-colors flex items-center justify-center gap-1.5"
            aria-label="Reset all filters"
          >
            <RotateCcw size={14} /> RESET
          </button>
          <button
            type="button"
            onClick={onApplyMobile}
            className="flex-1 py-3 px-4 rounded-xl bg-brand-500 text-black text-xs font-black uppercase hover:bg-brand-600 transition-colors shadow-lg"
            aria-label="Apply selected filters"
          >
            APPLY FILTERS
          </button>
        </div>
      </div>
    );
  }

  // Desktop Mode with Independent Scroll Area
  return (
    <aside
      aria-label="Product filters"
      className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto overscroll-contain pr-2 custom-scrollbar bg-brand-card border border-brand-border rounded-2xl p-5 shadow-sm"
    >
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-brand-border">
        <span className="font-display font-extrabold text-sm uppercase tracking-wider text-brand-text flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-brand-500" /> FILTERS
        </span>
        <button
          type="button"
          onClick={onReset}
          className="text-xs text-brand-muted hover:text-brand-500 font-bold flex items-center gap-1 transition-colors"
          aria-label="Reset filters"
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      {content}
    </aside>
  );
}
