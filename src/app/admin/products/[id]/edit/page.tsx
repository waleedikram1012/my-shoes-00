"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import ImageUploader from "@/components/admin/ImageUploader";
import { Save, Plus, Trash2, ArrowLeft, Layers, Flame, Calendar, Image as ImageIcon } from "lucide-react";
import toast from "react-hot-toast";
import { cleanImageUrls } from "@/lib/utils";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [gender, setGender] = useState("UNISEX");
  const [description, setDescription] = useState("");

  // Pricing & Sale State
  const [regularPrice, setRegularPrice] = useState("");
  const [isSale, setIsSale] = useState(false);
  const [salePrice, setSalePrice] = useState("");
  const [saleStart, setSaleStart] = useState("");
  const [saleEnd, setSaleEnd] = useState("");

  // Product Images
  const [images, setImages] = useState<string[]>([]);

  const [material, setMaterial] = useState("Leather & Suede");
  const [tags, setTags] = useState("");

  const [isPublished, setIsPublished] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(false);

  // Variants state
  const [variants, setVariants] = useState<
    Array<{ color: string; colorCode: string; size: string; stock: number; image?: string }>
  >([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/brands").then((r) => r.json()),
      fetch(`/api/admin/products/${productId}`).then((r) => r.json()),
    ])
      .then(([catData, brandData, productData]) => {
        setCategories(catData.categories || []);
        setBrands(brandData.brands || []);

        if (productData.product) {
          const p = productData.product;
          setName(p.name || "");
          setSku(p.sku || "");
          setBrandId(p.brandId || "");
          setCategoryId(p.categoryId || "");
          setGender(p.gender || "UNISEX");
          setDescription(p.description || "");

          const reg = p.regularPrice || p.originalPrice || p.price;
          setRegularPrice(reg ? reg.toString() : "");
          setIsSale(p.isSale ?? false);
          setSalePrice(p.salePrice ? p.salePrice.toString() : "");
          setSaleStart(p.saleStart ? new Date(p.saleStart).toISOString().slice(0, 16) : "");
          setSaleEnd(p.saleEnd ? new Date(p.saleEnd).toISOString().slice(0, 16) : "");

          setMaterial(p.material || "");
          setTags(typeof p.tags === "string" ? p.tags : "");
          setIsPublished(p.isPublished ?? true);
          setIsFeatured(p.isFeatured ?? false);
          setIsNewArrival(p.isNewArrival ?? false);

          setImages(cleanImageUrls(p.images));

          if (p.variants && p.variants.length > 0) {
            setVariants(
              p.variants.map((v: any) => ({
                color: v.color,
                colorCode: v.colorCode || "#000000",
                size: v.size,
                stock: v.stock,
                image: v.image || "",
              }))
            );
          }
        } else {
          toast.error("Product not found");
          router.push("/admin/products");
        }
      })
      .catch((err) => {
        toast.error("Failed to load product details");
        console.error(err);
      })
      .finally(() => setIsLoading(false));
  }, [productId, router]);

  const handleAddVariantRow = () => {
    setVariants([
      ...variants,
      { color: "Black", colorCode: "#000000", size: "9", stock: 10, image: "" },
    ]);
  };

  const handleRemoveVariantRow = (idx: number) => {
    setVariants(variants.filter((_, i) => i !== idx));
  };

  const handleVariantChange = (idx: number, field: string, value: any) => {
    const copy = [...variants];
    copy[idx] = { ...copy[idx], [field]: value };
    setVariants(copy);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !sku || !brandId || !categoryId || !regularPrice) {
      toast.error("Please fill in all required fields (Name, SKU, Brand, Category, Regular Price)");
      return;
    }

    if (images.length === 0) {
      toast.error("Please provide at least one product image.");
      return;
    }

    if (isSale && (!salePrice || parseFloat(salePrice) >= parseFloat(regularPrice))) {
      toast.error("Sale price must be lower than the regular price!");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name,
        sku,
        brandId,
        categoryId,
        gender,
        description,
        regularPrice: parseFloat(regularPrice),
        price: isSale && salePrice ? parseFloat(salePrice) : parseFloat(regularPrice),
        salePrice: isSale && salePrice ? parseFloat(salePrice) : null,
        saleStart: isSale && saleStart ? saleStart : null,
        saleEnd: isSale && saleEnd ? saleEnd : null,
        isSale,
        images,
        material,
        tags,
        isPublished,
        isFeatured,
        isNewArrival,
        variants,
      };

      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to update product");
        return;
      }

      toast.success("Product updated successfully!");
      router.push("/admin/products");
    } catch (err: any) {
      console.error(err);
      toast.error("An unexpected error occurred while updating product");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-dark flex">
        <AdminSidebar />
        <main className="flex-1 p-8 flex items-center justify-center text-brand-muted">
          Loading product editor...
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-8 overflow-y-auto space-y-8 max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-brand-border pb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-xl border border-brand-border bg-brand-card hover:bg-brand-border text-brand-muted hover:text-brand-text transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <span className="text-brand-500 font-bold text-xs uppercase tracking-widest">
                PRODUCT INVENTORY
              </span>
              <h1 className="font-display font-extrabold text-3xl text-brand-text uppercase tracking-wider mt-0.5">
                EDIT PRODUCT: {name}
              </h1>
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveProduct} className="space-y-8">
          {/* Section 1: Core Details */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-bold text-brand-text uppercase text-base tracking-wide border-b border-brand-border pb-3">
              1. BASIC INFORMATION
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-brand-text font-bold uppercase mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3.5 focus:outline-none focus:border-brand-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1">SKU / Model Code *</label>
                <input
                  type="text"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3.5 focus:outline-none focus:border-brand-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3.5 focus:outline-none focus:border-brand-500 font-bold"
                >
                  <option value="UNISEX">Unisex</option>
                  <option value="MEN">Men</option>
                  <option value="WOMEN">Women</option>
                  <option value="KIDS">Kids</option>
                </select>
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1">Brand *</label>
                <select
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3.5 focus:outline-none focus:border-brand-500 font-bold"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1">Category *</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3.5 focus:outline-none focus:border-brand-500 font-bold"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-brand-text font-bold uppercase mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3.5 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Pricing & Sale Configuration */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <h3 className="font-display font-bold text-brand-text uppercase text-base tracking-wide flex items-center gap-2">
                <Flame size={18} className="text-rose-500" />
                2. PRICING & DYNAMIC SALE ENGINE
              </h3>
              <label className="flex items-center gap-2 text-xs font-bold text-brand-text cursor-pointer">
                <span>ENABLE SALE DISCOUNT</span>
                <input
                  type="checkbox"
                  checked={isSale}
                  onChange={(e) => setIsSale(e.target.checked)}
                  className="w-4 h-4 accent-brand-500 rounded cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block text-brand-text font-bold uppercase mb-1">Regular Price (PKR) *</label>
                <input
                  type="number"
                  required
                  value={regularPrice}
                  onChange={(e) => setRegularPrice(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text font-bold rounded-xl p-3.5 focus:outline-none focus:border-brand-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1">
                  Sale Price (PKR) {isSale && "*"}
                </label>
                <input
                  type="number"
                  disabled={!isSale}
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text font-bold rounded-xl p-3.5 focus:outline-none focus:border-brand-500 disabled:opacity-40 text-sm"
                />
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1 flex items-center gap-1">
                  <Calendar size={13} /> Sale Starts (Optional)
                </label>
                <input
                  type="datetime-local"
                  disabled={!isSale}
                  value={saleStart}
                  onChange={(e) => setSaleStart(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3 focus:outline-none focus:border-brand-500 disabled:opacity-40"
                />
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1 flex items-center gap-1">
                  <Calendar size={13} /> Sale Ends (Auto-Revert)
                </label>
                <input
                  type="datetime-local"
                  disabled={!isSale}
                  value={saleEnd}
                  onChange={(e) => setSaleEnd(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3 focus:outline-none focus:border-brand-500 disabled:opacity-40"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Product Images */}
          <div className="space-y-2">
            <h3 className="font-display font-bold text-brand-text uppercase text-base tracking-wide">
              3. PRODUCT GALLERY IMAGES
            </h3>
            <ImageUploader
              images={images}
              onChange={(newImages) => setImages(newImages)}
              label="Product Images (Local File or Direct URL)"
            />
          </div>

          {/* Section 4: Color & Size Variant Stock Matrix */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <div>
                <h3 className="font-display font-bold text-brand-text uppercase text-base tracking-wide flex items-center gap-2">
                  <Layers size={18} className="text-brand-500" />
                  4. COLOR & SIZE VARIANTS MATRIX
                </h3>
                <p className="text-[11px] text-brand-muted">
                  Specify color variant name, hex swatch, size, stock, and individual variant image URL
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddVariantRow}
                className="bg-brand-500 text-black text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm"
              >
                <Plus size={14} /> Add Variant Size
              </button>
            </div>

            <div className="space-y-3">
              {variants.map((v, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center gap-3 bg-brand-dark p-3.5 rounded-xl border border-brand-border text-xs"
                >
                  <div className="flex-1 min-w-[120px]">
                    <label className="block text-[10px] text-brand-muted uppercase font-bold mb-0.5">
                      Color Name
                    </label>
                    <input
                      type="text"
                      value={v.color}
                      onChange={(e) => handleVariantChange(idx, "color", e.target.value)}
                      className="w-full bg-brand-card border border-brand-border text-brand-text p-2 rounded-lg"
                    />
                  </div>

                  <div className="w-16">
                    <label className="block text-[10px] text-brand-muted uppercase font-bold mb-0.5">Hex</label>
                    <input
                      type="color"
                      value={v.colorCode || "#000000"}
                      onChange={(e) => handleVariantChange(idx, "colorCode", e.target.value)}
                      className="w-full h-8 bg-transparent cursor-pointer rounded"
                    />
                  </div>

                  <div className="w-24">
                    <label className="block text-[10px] text-brand-muted uppercase font-bold mb-0.5">
                      Size (US)
                    </label>
                    <select
                      value={v.size}
                      onChange={(e) => handleVariantChange(idx, "size", e.target.value)}
                      className="w-full bg-brand-card border border-brand-border text-brand-text p-2 rounded-lg"
                    >
                      {["5", "6", "7", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12", "13"].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-24">
                    <label className="block text-[10px] text-brand-muted uppercase font-bold mb-0.5">Stock</label>
                    <input
                      type="number"
                      value={v.stock}
                      onChange={(e) => handleVariantChange(idx, "stock", parseInt(e.target.value || "0"))}
                      className="w-full bg-brand-card border border-brand-border text-brand-text p-2 rounded-lg font-bold"
                    />
                  </div>

                  <div className="flex-1 min-w-[150px]">
                    <label className="block text-[10px] text-brand-muted uppercase font-bold mb-0.5 flex items-center gap-1">
                      <ImageIcon size={10} /> Variant Image URL (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Variant direct image URL..."
                      value={v.image || ""}
                      onChange={(e) => handleVariantChange(idx, "image", e.target.value)}
                      className="w-full bg-brand-card border border-brand-border text-brand-text p-2 rounded-lg text-xs"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveVariantRow(idx)}
                    className="text-brand-muted hover:text-rose-500 p-2 mt-4 transition-colors"
                    title="Remove variant row"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Section 5: Visibility & Attributes */}
          <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
            <h3 className="font-display font-bold text-brand-text uppercase text-base tracking-wide border-b border-brand-border pb-3">
              5. VISIBILITY & TAGS
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-brand-text font-bold uppercase mb-1">Materials Used</label>
                <input
                  type="text"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-brand-text font-bold uppercase mb-1">Tags</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text rounded-xl p-3 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-brand-border text-xs">
              <label className="flex items-center gap-2 text-brand-text font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="w-4 h-4 accent-brand-500 rounded cursor-pointer"
                />
                <span>Published in Storefront</span>
              </label>

              <label className="flex items-center gap-2 text-brand-text font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNewArrival}
                  onChange={(e) => setIsNewArrival(e.target.checked)}
                  className="w-4 h-4 accent-brand-500 rounded cursor-pointer"
                />
                <span>Mark as New Arrival</span>
              </label>

              <label className="flex items-center gap-2 text-brand-text font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-brand-500 rounded cursor-pointer"
                />
                <span>Featured Showcase Item</span>
              </label>
            </div>
          </div>

          {/* Submit Action */}
          <div className="flex items-center justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-3.5 rounded-xl border border-brand-border text-brand-text font-bold text-xs uppercase hover:bg-brand-card transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-black px-8 py-3.5 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all shadow-xl acid-glow flex items-center gap-2"
            >
              <Save size={16} /> {isSubmitting ? "SAVING CHANGES..." : "SAVE PRODUCT CHANGES"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
