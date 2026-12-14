import { NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import { requireAdmin } from "@/app/lib/auth";
import User from "@/app/models/User";
import Book from "@/app/models/Book";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdmin();
    await dbConnect();

    const [
      totalUsers,
      totalBooks,
      pendingBooks,
      approvedBooks,
      suspendedUsers,
    ] = await Promise.all([
      User.countDocuments({}),
      Book.countDocuments({}),
      Book.countDocuments({ moderationStatus: "pending" }),
      Book.countDocuments({ moderationStatus: "approved" }),
      User.countDocuments({ moderationStatus: "suspended" }),
    ]);

    return NextResponse.json({
      stats: {
        totalUsers,
        totalBooks,
        pendingBooks,
        approvedBooks,
        suspendedUsers,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
