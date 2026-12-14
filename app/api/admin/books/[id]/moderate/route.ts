import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import { requireAdmin } from "@/app/lib/auth";
import Book from "@/app/models/Book";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    await requireAdmin();
    await dbConnect();

    const { id } = await params;

    const body: { status?: string } = await request.json();
    const { status } = body;

    if (!status || !["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { error: "status must be 'approved' or 'rejected'" },
        { status: 400 }
      );
    }

    const updatedBook = await Book.findByIdAndUpdate(
      id,
      { moderationStatus: status },
      { new: true }
    );

    if (!updatedBook) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    return NextResponse.json({ book: updatedBook });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("PUT /api/admin/books/[id]/moderate error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
