import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import { requireAuth } from "@/app/lib/auth";
import Wishlist from "@/app/models/Wishlist";
import mongoose from "mongoose";

interface PopulatedBook {
  _id: mongoose.Types.ObjectId;
  book: string;
  author: string;
  price: string;
  uploadedImages?: string[];
  condition: string;
  moderationStatus: string;
}

interface WishlistItemWithPopulatedBook {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  bookId: PopulatedBook;
  createdAt: Date;
  updatedAt: Date;
}

export async function GET(): Promise<NextResponse> {
  try {
    const currentUser = await requireAuth();
    await dbConnect();

    const userId = new mongoose.Types.ObjectId(currentUser.id);

    const items = await Wishlist.find({ userId })
      .populate("bookId", "book author price uploadedImages condition moderationStatus")
      .sort({ createdAt: -1 });

    const approvedItems = (items as unknown as WishlistItemWithPopulatedBook[]).filter(
      (item) => item.bookId && item.bookId.moderationStatus === "approved"
    );

    return NextResponse.json({ success: true, items: approvedItems });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/wishlist error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const currentUser = await requireAuth();
    await dbConnect();

    const body: { bookId?: string } = await request.json();
    const { bookId } = body;

    if (!bookId) {
      return NextResponse.json({ error: "bookId is required" }, { status: 400 });
    }

    const userId = new mongoose.Types.ObjectId(currentUser.id);
    const bookObjectId = new mongoose.Types.ObjectId(bookId);

    const existing = await Wishlist.findOne({ userId, bookId: bookObjectId });
    if (existing) {
      return NextResponse.json({ success: true, item: existing });
    }

    const item = await Wishlist.create({ userId, bookId: bookObjectId });

    return NextResponse.json({ success: true, item }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST /api/wishlist error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest): Promise<NextResponse> {
  try {
    const currentUser = await requireAuth();
    await dbConnect();

    const body: { bookId?: string } = await request.json();
    const { bookId } = body;

    if (!bookId) {
      return NextResponse.json({ error: "bookId is required" }, { status: 400 });
    }

    const userId = new mongoose.Types.ObjectId(currentUser.id);
    const bookObjectId = new mongoose.Types.ObjectId(bookId);

    await Wishlist.deleteOne({ userId, bookId: bookObjectId });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("DELETE /api/wishlist error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
