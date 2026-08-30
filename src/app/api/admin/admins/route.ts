import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized: Admins only" }, { status: 401 });
    }

    const admins = await prisma.user.findMany({
      where: { role: "ADMIN" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdByAdminId: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Populate creator names
    const creatorIds = Array.from(
      new Set(admins.map((a) => a.createdByAdminId).filter(Boolean) as string[])
    );
    const creators = await prisma.user.findMany({
      where: { id: { in: creatorIds } },
      select: { id: true, name: true, email: true },
    });
    const creatorMap = new Map(creators.map((c) => [c.id, c.name]));

    const enriched = admins.map((a) => ({
      ...a,
      creatorName: a.createdByAdminId ? creatorMap.get(a.createdByAdminId) || "System Admin" : "Root Admin",
    }));

    return NextResponse.json({ admins: enriched });
  } catch (error: any) {
    console.error("Admin list GET error:", error);
    return NextResponse.json({ error: "Failed to fetch admin users" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized: Admins only" }, { status: 401 });
    }

    const body = await req.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existing) {
      return NextResponse.json({ error: "A user with this email address already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Strictly enforce role: "ADMIN" on the server
    const newAdmin = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash: hashedPassword,
        role: "ADMIN",
        isActive: true,
        createdByAdminId: session.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, admin: newAdmin });
  } catch (error: any) {
    console.error("Create admin error:", error);
    return NextResponse.json({ error: "Failed to create admin user" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized: Admins only" }, { status: 401 });
    }

    const body = await req.json();
    const { adminId, isActive } = body;

    if (!adminId || typeof isActive !== "boolean") {
      return NextResponse.json({ error: "Admin ID and active status are required" }, { status: 400 });
    }

    if (adminId === session.id) {
      return NextResponse.json({ error: "You cannot deactivate your own administrative account" }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: adminId },
      data: { isActive },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, admin: updated });
  } catch (error: any) {
    console.error("Toggle admin status error:", error);
    return NextResponse.json({ error: "Failed to update admin status" }, { status: 500 });
  }
}
