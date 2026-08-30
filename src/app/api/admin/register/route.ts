import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { signJWT, setSessionCookie, getSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { name, email, password, phone, secretKey } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }

    // Check if an admin already exists in the system
    const existingAdminCount = await prisma.user.count({ where: { role: "ADMIN" } });

    // Once an admin exists in the database, ONLY an authenticated admin session can create other admins
    if (existingAdminCount > 0) {
      const session = await getSession();
      if (!session || session.role !== "ADMIN") {
        return NextResponse.json(
          {
            error:
              "Public admin registration is locked. New administrators can only be onboarded from within the Admin Dashboard by an existing authorized admin.",
          },
          { status: 403 }
        );
      }
    }

    const existingUser = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existingUser) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newAdmin = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        passwordHash,
        phone: phone || null,
        role: "ADMIN",
      },
    });

    const token = await signJWT({
      id: newAdmin.id,
      name: newAdmin.name,
      email: newAdmin.email,
      role: "ADMIN",
    });

    setSessionCookie(token);

    return NextResponse.json({
      success: true,
      user: {
        id: newAdmin.id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: "ADMIN",
      },
    });
  } catch (error: any) {
    console.error("Admin registration error:", error);
    return NextResponse.json({ error: "Failed to create administrator account" }, { status: 500 });
  }
}
