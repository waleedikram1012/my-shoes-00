import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import fs from "fs";
import path from "path";
import crypto from "crypto";

export const dynamic = "force-dynamic";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized: Admins only" }, { status: 401 });
    }

    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      // Also check single 'file' field
      const single = formData.get("file") as File;
      if (single) files.push(single);
    }

    if (files.length === 0) {
      return NextResponse.json({ error: "No image files provided" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads", "products");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const savedUrls: string[] = [];

    for (const file of files) {
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: `Invalid file type "${file.type}". Allowed: JPG, PNG, WebP, AVIF.` },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds maximum allowed size of 10MB.` },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Unique filename with extension
      const ext = path.extname(file.name) || `.${file.type.split("/")[1] || "jpg"}`;
      const randomHash = crypto.randomBytes(12).toString("hex");
      const cleanFileName = `shoe_${Date.now()}_${randomHash}${ext}`;
      const filePath = path.join(uploadDir, cleanFileName);

      fs.writeFileSync(filePath, buffer);
      savedUrls.push(`/uploads/products/${cleanFileName}`);
    }

    return NextResponse.json({
      success: true,
      urls: savedUrls,
      url: savedUrls[0], // Convenience for single file uploads
    });
  } catch (error: any) {
    console.error("Image upload error:", error);
    return NextResponse.json(
      { error: "Image upload failed: " + (error.message || "Unknown error") },
      { status: 500 }
    );
  }
}
