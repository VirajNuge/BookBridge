import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import { requireAdmin } from "@/app/lib/auth";
import User from "@/app/models/User";
import Book from "@/app/models/Book";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    await requireAdmin();
    await dbConnect();

    const { id } = await params;

    const body: { moderationStatus?: string } = await request.json();
    const { moderationStatus } = body;

    if (!moderationStatus || !["approved", "suspended"].includes(moderationStatus)) {
      return NextResponse.json(
        { error: "moderationStatus must be 'approved' or 'suspended'" },
        { status: 400 }
      );
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { moderationStatus },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (moderationStatus === "suspended") {
      await Book.updateMany({ userId: id }, { moderationStatus: "rejected" });
    } else if (moderationStatus === "approved") {
      await Book.updateMany({ userId: id }, { moderationStatus: "approved" });
    }

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("PUT /api/admin/users/[id]/moderate error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
