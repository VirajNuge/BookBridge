import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import { requireAdmin } from "@/app/lib/auth";
import User from "@/app/models/User";
import { hash } from "bcryptjs";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdmin();
    await dbConnect();

    const moderators = await User.find({
      role: { $in: ["admin", "moderator"] },
    }).select("-password");

    return NextResponse.json({ moderators });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("GET /api/admin/moderators error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    await requireAdmin();
    await dbConnect();

    const body: {
      email?: string;
      password?: string;
      fname?: string;
      lname?: string;
      phone?: string;
      role?: string;
    } = await request.json();

    const { email, password, fname, lname, phone, role } = body;

    if (!email || !password || !fname || !lname || !role) {
      return NextResponse.json(
        { error: "email, password, fname, lname, and role are required" },
        { status: 400 }
      );
    }

    if (!["moderator", "admin"].includes(role)) {
      return NextResponse.json(
        { error: "role must be 'moderator' or 'admin'" },
        { status: 400 }
      );
    }

    const hashedPassword = await hash(password, 12);

    const baseUsername = `${fname}${lname}`.toLowerCase().replace(/\s+/g, "");
    const uniqueSuffix = Date.now().toString().slice(-4);
    const username = `${baseUsername}${uniqueSuffix}`;

    const newUser = await User.create({
      email,
      password: hashedPassword,
      fname,
      lname,
      username,
      contact: phone ?? "",
      role,
    });

    const userWithoutPassword = await User.findById(newUser._id).select(
      "-password"
    );

    return NextResponse.json({ user: userWithoutPassword }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (
      error instanceof Error &&
      "code" in error &&
      (error as NodeJS.ErrnoException).code === "11000"
    ) {
      return NextResponse.json(
        { error: "Email or username already exists" },
        { status: 409 }
      );
    }
    console.error("POST /api/admin/moderators error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
