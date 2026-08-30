"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import {
  Upload,
  Link as LinkIcon,
  X,
  Star,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { extractDirectImageUrl, isValidDirectImageUrl } from "@/lib/utils";

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  singleMode?: boolean; // When used for a single variant image
  label?: string;
}

async function compressImageFile(file: File, maxDim = 1600, quality = 0.85): Promise<File> {
  if (!file.type.startsWith("image/") || file.type.includes("gif") || file.type.includes("svg")) {
    return file;
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob || blob.size >= file.size) {
              resolve(file);
              return;
            }
            const compressedFile = new File(
              [blob],
              file.name.replace(/\.[^/.]+$/, "") + ".webp",
              { type: "image/webp", lastModified: Date.now() }
            );
            resolve(compressedFile);
          },
          "image/webp",
          quality
        );
      };
      img.onerror = () => resolve(file);
      img.src = e.target?.result as string;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}

export default function ImageUploader({
  images,
  onChange,
  singleMode = false,
  label = "Product Images",
}: ImageUploaderProps) {
  const [activeTab, setActiveTab] = useState<"file" | "url">("file");
  const [urlInput, setUrlInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) {
        toast.error(`"${file.name}" is not a valid image format (JPG, PNG, WebP only)`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    setIsUploading(true);
    setUploadProgress(15);

    try {
      // Compress/resize files client-side before upload to prevent oversized payloads
      const compressedFiles = await Promise.all(
        validFiles.map(async (file) => {
          try {
            return await compressImageFile(file, 1600, 0.85);
          } catch {
            return file;
          }
        })
      );

      setUploadProgress(40);
      const formData = new FormData();
      compressedFiles.forEach((f) => formData.append("files", f));

      setUploadProgress(50);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      setUploadProgress(85);
      const data = await res.json();

      if (!res.ok || !data.success) {
        toast.error(data.error || "Failed to upload image");
        return;
      }

      const newUrls: string[] = data.urls || [];
      if (singleMode) {
        onChange([newUrls[0]]);
      } else {
        onChange([...images, ...newUrls]);
      }
      setUploadProgress(100);
      toast.success(`Successfully uploaded ${newUrls.length} image(s)!`);
    } catch (err: any) {
      console.error("Upload error:", err);
      toast.error("Network error during file upload");
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 600);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = urlInput.trim();
    if (!raw) return;

    // Check for Google Images redirect and extract direct URL
    const directUrl = extractDirectImageUrl(raw);

    if (!isValidDirectImageUrl(directUrl)) {
      toast.error("Please enter a direct, usable image URL (Google redirect URLs are automatically resolved or rejected).");
      return;
    }

    if (singleMode) {
      onChange([directUrl]);
    } else {
      onChange([...images, directUrl]);
    }
    setUrlInput("");
    toast.success("Image URL added!");
  };

  const handleRemoveImage = (index: number) => {
    const updated = images.filter((_, idx) => idx !== index);
    onChange(updated);
  };

  const handleSetPrimary = (index: number) => {
    if (index === 0) return;
    const target = images[index];
    const rest = images.filter((_, idx) => idx !== index);
    onChange([target, ...rest]);
    toast.success("Primary image updated!");
  };

  const handleMove = (index: number, direction: "left" | "right") => {
    const newIdx = direction === "left" ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= images.length) return;
    const updated = [...images];
    const temp = updated[index];
    updated[index] = updated[newIdx];
    updated[newIdx] = temp;
    onChange(updated);
  };

  return (
    <div className="space-y-4 bg-brand-card border border-brand-border rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-brand-text">
            {label}
          </label>
          <p className="text-[11px] text-brand-muted mt-0.5">
            Support local file upload (JPG, PNG, WebP) or direct image URLs
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center bg-brand-dark p-1 rounded-xl border border-brand-border text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab("file")}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === "file"
                ? "bg-brand-500 text-black shadow-sm"
                : "text-brand-muted hover:text-brand-text"
            }`}
          >
            <Upload size={13} /> Local File
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("url")}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              activeTab === "url"
                ? "bg-brand-500 text-black shadow-sm"
                : "text-brand-muted hover:text-brand-text"
            }`}
          >
            <LinkIcon size={13} /> Direct URL
          </button>
        </div>
      </div>

      {/* Upload Zone A: Local File Upload with Drag & Drop */}
      {activeTab === "file" && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFileUpload(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
            isDragging
              ? "border-brand-500 bg-brand-500/10 scale-[0.99]"
              : "border-brand-border hover:border-brand-500/50 bg-brand-dark/50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple={!singleMode}
            onChange={(e) => handleFileUpload(e.target.files)}
            className="hidden"
          />

          <div className="w-12 h-12 rounded-2xl bg-brand-card border border-brand-border flex items-center justify-center mx-auto mb-3 text-brand-500 shadow-sm">
            <Upload size={22} />
          </div>

          <p className="text-xs font-bold text-brand-text">
            {singleMode ? "Click or drag & drop to upload image" : "Click to browse or drag & drop shoe images"}
          </p>
          <p className="text-[11px] text-brand-muted mt-1">
            PNG, JPG, JPEG, WebP, AVIF up to 10MB
          </p>

          {/* Upload progress bar */}
          {isUploading && (
            <div className="mt-4 max-w-xs mx-auto">
              <div className="flex justify-between text-[10px] text-brand-muted mb-1 font-mono font-bold">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-brand-border rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-500 transition-all duration-300 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Upload Zone B: Direct Image URL */}
      {activeTab === "url" && (
        <form onSubmit={handleAddUrl} className="flex gap-2">
          <input
            type="text"
            placeholder="Paste direct image URL (https://...jpg, png, webp)..."
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="flex-1 bg-brand-dark text-xs text-brand-text border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-500"
          />
          <button
            type="submit"
            disabled={!urlInput.trim()}
            className="bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-black px-5 py-3 rounded-xl font-extrabold text-xs uppercase transition-all shadow-sm shrink-0"
          >
            Add URL
          </button>
        </form>
      )}

      {/* Image Previews & Management */}
      {images.length > 0 && (
        <div className="space-y-2 pt-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-muted block">
            {images.length} Image(s) Attached (First image is Primary)
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {images.map((imgUrl, idx) => (
              <div
                key={idx}
                className="group relative aspect-square rounded-2xl overflow-hidden border border-brand-border bg-brand-dark shadow-sm flex flex-col justify-between"
              >
                {/* Image */}
                <img
                  src={imgUrl}
                  alt={`Product view ${idx + 1}`}
                  className="w-full h-full object-cover"
                />

                {/* Primary Badge */}
                {idx === 0 ? (
                  <span className="absolute top-2 left-2 z-10 bg-brand-500 text-black text-[9px] font-black uppercase px-2 py-0.5 rounded-md shadow-md flex items-center gap-1">
                    <Star size={10} className="fill-black" /> Primary
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSetPrimary(idx)}
                    className="absolute top-2 left-2 z-10 bg-black/70 hover:bg-brand-500 hover:text-black text-white text-[9px] font-bold uppercase px-2 py-0.5 rounded-md backdrop-blur-sm transition-colors opacity-0 group-hover:opacity-100"
                  >
                    Set Primary
                  </button>
                )}

                {/* Remove Button */}
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="absolute top-2 right-2 z-10 bg-rose-600 text-white p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow"
                  title="Remove image"
                >
                  <X size={13} />
                </button>

                {/* Reorder Buttons */}
                {!singleMode && images.length > 1 && (
                  <div className="absolute bottom-2 inset-x-2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, "left")}
                      className="p-1 bg-black/80 hover:bg-black text-white disabled:opacity-30 rounded-lg text-xs"
                      title="Move left"
                    >
                      <ArrowLeft size={12} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => handleMove(idx, "right")}
                      className="p-1 bg-black/80 hover:bg-black text-white disabled:opacity-30 rounded-lg text-xs"
                      title="Move right"
                    >
                      <ArrowRight size={12} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
