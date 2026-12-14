import { NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import { requireAdmin } from "@/app/lib/auth";
import User from "@/app/models/User";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdmin();
    await dbConnect();

    const users = await User.find({}).select("-password");

    return NextResponse.json({ users });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
