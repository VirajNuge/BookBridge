import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import Book from "@/app/models/Book";
import User from "@/app/models/User";
import { requireAuth } from "@/app/lib/auth";
import mongoose from "mongoose";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await dbConnect();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid book id" }, { status: 400 });
    }

    const book = await Book.findById(id).lean();
    if (!book) {
      return NextResponse.json({ success: false, error: "Book not found" }, { status: 404 });
    }

    const seller = await User.findById(book.userId)
      .select("fname lname location contact profilepicture")
      .lean();

    return NextResponse.json({ success: true, book, seller: seller ?? null }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await requireAuth();
    const { id } = await params;
    await dbConnect();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid book id" }, { status: 400 });
    }

    const book = await Book.findById(id);
    if (!book) {
      return NextResponse.json({ success: false, error: "Book not found" }, { status: 404 });
    }

    if (book.userId.toString() !== currentUser.id) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();

    const allowedFields = [
      "book",
      "author",
      "description",
      "condition",
      "daysUsed",
      "price",
      "tags",
      "location",
      "category",
      "isbnnumber",
      "publisher",
      "publishdate",
      "pagescount",
      "binding",
      "uploadedImages",
      "isAuction",
      "auctionStartPrice",
      "auctionEndTime",
      "isAvailableForExchange",
      "wantedBooks",
    ];

    const updates: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (field in body) {
        if (field === "price" || field === "daysUsed" || field === "pagescount") {
          updates[field] = Number(body[field]);
        } else if (field === "tags") {
          if (Array.isArray(body.tags)) {
            updates.tags = body.tags;
          } else if (typeof body.tags === "string") {
            updates.tags = body.tags
              .split(",")
              .map((t: string) => t.trim())
              .filter(Boolean);
          }
        } else {
          updates[field] = body[field];
        }
      }
    }

    const updatedBook = await Book.findByIdAndUpdate(id, updates, { new: true }).lean();

    return NextResponse.json({ success: true, book: updatedBook }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    const status =
      message === "Unauthorized" ? 401 : message === "Forbidden" ? 403 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const currentUser = await requireAuth();
    const { id } = await params;
    await dbConnect();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid book id" }, { status: 400 });
    }

    const book = await Book.findById(id);
    if (!book) {
      return NextResponse.json({ success: false, error: "Book not found" }, { status: 404 });
    }

    const isOwner = book.userId.toString() === currentUser.id;
    const isAdminOrModerator =
      currentUser.role === "admin" || currentUser.role === "moderator";

    if (!isOwner && !isAdminOrModerator) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    await Book.findByIdAndDelete(id);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    const status =
      message === "Unauthorized" ? 401 : message === "Forbidden" ? 403 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
