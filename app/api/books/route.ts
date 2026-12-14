import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import Book from "@/app/models/Book";
import { requireAuth } from "@/app/lib/auth";

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const category = searchParams.get("category");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sort = searchParams.get("sort") ?? "newest";
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
    const limit = Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10));

    const query: Record<string, unknown> = { moderationStatus: "approved" };

    if (search) {
      query.$text = { $search: search };
    }

    if (category) {
      query.category = { $regex: category, $options: "i" };
    }

    if (minPrice || maxPrice) {
      const priceFilter: Record<string, number> = {};
      if (minPrice) priceFilter.$gte = Number(minPrice);
      if (maxPrice) priceFilter.$lte = Number(maxPrice);
      if (!isNaN(priceFilter.$gte as number) || !isNaN(priceFilter.$lte as number)) {
        query.price = priceFilter;
      }
    }

    let sortOption: Record<string, 1 | -1 | { $meta: string }> = {
      createdAt: -1,
    };
    if (sort === "priceAsc") {
      sortOption = { price: 1 };
    } else if (sort === "priceDesc") {
      sortOption = { price: -1 };
    } else if (sort === "newest") {
      sortOption = { createdAt: -1 };
    }

    const skip = (page - 1) * limit;

    const [books, total] = await Promise.all([
      Book.find(query).sort(sortOption).skip(skip).limit(limit).lean(),
      Book.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      { success: true, books, total, page, totalPages },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await requireAuth();
    await dbConnect();

    const body = await request.json();

    const {
      book,
      author,
      description,
      condition,
      daysUsed,
      price,
      tags,
      location,
      category,
      isbnnumber,
      publisher,
      publishdate,
      pagescount,
      binding,
      uploadedImages,
      isAuction,
      auctionStartPrice,
      auctionEndTime,
      isAvailableForExchange,
      wantedBooks,
    } = body;

    let parsedTags: string[] = [];
    if (Array.isArray(tags)) {
      parsedTags = tags;
    } else if (typeof tags === "string") {
      parsedTags = tags.split(",").map((t: string) => t.trim()).filter(Boolean);
    }

    const createdBook = await Book.create({
      userId: currentUser.id,
      book,
      author,
      description,
      condition,
      daysUsed: Number(daysUsed),
      price: Number(price),
      tags: parsedTags,
      location,
      category,
      isbnnumber,
      publisher,
      publishdate,
      pagescount: Number(pagescount),
      binding,
      uploadedImages: Array.isArray(uploadedImages) ? uploadedImages : [],
      moderationStatus: "pending",
      isAuction: Boolean(isAuction),
      auctionStartPrice: isAuction ? Number(auctionStartPrice) || 0 : 0,
      auctionEndTime: isAuction && auctionEndTime ? new Date(auctionEndTime) : null,
      isAvailableForExchange: Boolean(isAvailableForExchange),
      wantedBooks: Array.isArray(wantedBooks) ? wantedBooks : [],
    });

    return NextResponse.json({ success: true, book: createdBook }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
