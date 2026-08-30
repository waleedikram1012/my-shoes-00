"use client";

import React, { useEffect, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import FilterSidebar, { FilterState } from "@/components/FilterSidebar";
import { SlidersHorizontal, PackageX } from "lucide-react";

interface ShopClientProps {
  searchParams?: { [key: string]: string | undefined };
  initialProducts: any[];
  initialPagination: { total: number; page: number; totalPages: number };
  initialCategories: Array<{ id: string; name: string; slug: string }>;
  initialBrands: Array<{ id: string; name: string; slug: string }>;
}

export default function ShopClient({
  searchParams = {},
  initialProducts,
  initialPagination,
  initialCategories,
  initialBrands,
}: ShopClientProps) {
  const [filters, setFilters] = useState<FilterState>({
    category: searchParams.category || "",
    brand: searchParams.brand || "",
    gender: searchParams.gender || "",
    size: searchParams.size || "",
    color: searchParams.color || "",
    minPrice: searchParams.minPrice || "",
    maxPrice: searchParams.maxPrice || "80000",
    rating: searchParams.rating || "",
    inStock: searchParams.inStock === "true",
    sort: searchParams.sort || "newest",
  });

  const [searchQuery, setSearchQuery] = useState(searchParams.search || "");
  const [products, setProducts] = useState<any[]>(initialProducts);
  const [pagination, setPagination] = useState(initialPagination);
  const [isLoading, setIsLoading] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const isFirstRender = useRef(true);

  useEffect(() => {
    setSearchQuery(searchParams?.search || "");
  }, [searchParams]);

  useEffect(() => {
    // Skip re-fetching on the initial mount if filters match default and we already have server data
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    let isMounted = true;
    async function fetchFilteredProducts() {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchQuery) params.set("search", searchQuery);
        if (filters.category) params.set("category", filters.category);
        if (filters.brand) params.set("brand", filters.brand);
        if (filters.gender) params.set("gender", filters.gender);
        if (filters.size) params.set("size", filters.size);
        if (filters.color) params.set("color", filters.color);
        if (filters.minPrice) params.set("minPrice", filters.minPrice);
        if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
        if (filters.rating) params.set("rating", filters.rating);
        if (filters.inStock) params.set("inStock", "true");
        if (filters.sort) params.set("sort", filters.sort);
        params.set("page", pagination.page.toString());
        params.set("limit", "12");

        const res = await fetch(`/api/products?${params.toString()}`);
        const data = await res.json();
        if (isMounted) {
          setProducts(data.products || []);
          setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
        }
      } catch (error) {
        console.error("Failed to load shop products:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchFilteredProducts();
    return () => {
      isMounted = false;
    };
  }, [filters, searchQuery, pagination.page]);

  const handleResetFilters = () => {
    setFilters({
      category: "",
      brand: "",
      gender: "",
      size: "",
      color: "",
      minPrice: "",
      maxPrice: "80000",
      rating: "",
      inStock: false,
      sort: "newest",
    });
    setSearchQuery("");
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  return (
    <div>
      {/* Page Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-brand-border pb-6 mb-8">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-brand-text uppercase tracking-wider">
            {searchQuery ? `SEARCH: "${searchQuery}"` : "ALL SNEAKERS & SHOES"}
          </h1>
          <p className="text-xs text-brand-muted mt-1">
            Showing <span className="text-brand-500 font-bold">{pagination.total}</span> authenticated products
          </p>
        </div>

        {/* Controls: Mobile Filter Button & Sorting */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            aria-label="Open filter sidebar"
            className="lg:hidden flex-1 sm:flex-none flex items-center justify-center gap-2 bg-brand-card border border-brand-border text-xs font-bold text-brand-text px-4 py-2.5 rounded-xl hover:border-brand-500/50 transition-colors"
          >
            <SlidersHorizontal size={16} /> Filters
          </button>

          {/* Accessible Sorting Dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="shop-sort" className="sr-only">
              Sort products by
            </label>
            <select
              id="shop-sort"
              aria-label="Sort products by"
              value={filters.sort}
              onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
              className="bg-brand-card text-brand-text text-xs font-bold border border-brand-border rounded-xl px-4 py-2.5 focus:outline-none focus:border-brand-500 cursor-pointer"
            >
              <option value="newest">Sort: Newest Drops</option>
              <option value="price-low">Price: Low → High</option>
              <option value="price-high">Price: High → Low</option>
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Filter Sidebar */}
        <div className="hidden lg:block">
          <FilterSidebar
            filters={filters}
            onChange={(newF) => {
              setFilters(newF);
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            onReset={handleResetFilters}
            initialCategories={initialCategories}
            initialBrands={initialBrands}
          />
        </div>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 bg-brand-card animate-pulse rounded-2xl border border-brand-border"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-brand-card border border-brand-border rounded-3xl p-12 text-center space-y-4 max-w-md mx-auto my-12">
              <div className="w-16 h-16 bg-brand-dark rounded-full flex items-center justify-center mx-auto text-brand-muted">
                <PackageX size={32} />
              </div>
              <h2 className="text-lg font-bold text-brand-text uppercase">NO SHOES FOUND</h2>
              <p className="text-xs text-brand-muted">
                We couldn&apos;t find any products matching your selected filters or search query.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                aria-label="Clear all filters"
                className="bg-brand-500 text-black font-bold uppercase text-xs px-6 py-3 rounded-xl hover:bg-brand-600 transition-colors shadow"
              >
                CLEAR ALL FILTERS
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={idx === 0}
                />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {pagination.totalPages > 1 && (
            <nav
              aria-label="Product pagination"
              className="flex items-center justify-center gap-2 mt-12 pt-8 border-t border-brand-border"
            >
              {[...Array(pagination.totalPages)].map((_, i) => {
                const pNum = i + 1;
                const isCurrent = pagination.page === pNum;
                return (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => {
                      setPagination({ ...pagination, page: pNum });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    aria-label={`Go to page ${pNum}`}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`w-11 h-11 rounded-xl font-bold text-xs transition-all ${
                      isCurrent
                        ? "bg-brand-500 text-black shadow-lg"
                        : "bg-brand-card text-brand-text border border-brand-border hover:border-brand-500/50"
                    }`}
                  >
                    {pNum}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileFilterOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-sm h-full bg-brand-card shadow-2xl z-10">
            <FilterSidebar
              filters={filters}
              onChange={(newF) => {
                setFilters(newF);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              onReset={handleResetFilters}
              isMobileDrawer={true}
              onCloseMobileDrawer={() => setIsMobileFilterOpen(false)}
              onApplyMobile={() => setIsMobileFilterOpen(false)}
              initialCategories={initialCategories}
              initialBrands={initialBrands}
            />
          </div>
        </div>
      )}
    </div>
  );
}
