import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import { requireAdmin } from "@/app/lib/auth";
import Book from "@/app/models/Book";
import User from "@/app/models/User";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    await requireAdmin();
    await dbConnect();

    const status = request.nextUrl.searchParams.get("status");

    const filter: { moderationStatus?: string } = {};
    if (status && ["pending", "approved", "rejected"].includes(status)) {
      filter.moderationStatus = status;
    }

    const books = await Book.find(filter).sort({ createdAt: -1 });

    const booksWithSeller = await Promise.all(
      books.map(async (book) => {
        const seller = await User.findById(book.userId).select("fname lname");
        return {
          ...book.toObject(),
          seller: seller
            ? { fname: seller.fname, lname: seller.lname }
            : null,
        };
      })
    );

    return NextResponse.json({ books: booksWithSeller });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("GET /api/admin/books error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
