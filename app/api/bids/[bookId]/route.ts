import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/app/lib/db/mongoose";
import Bid from "@/app/models/Bid";
import Book from "@/app/models/Book";
import { getIO } from "@/app/lib/socket/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ bookId: string }> }
) {
  try {
    const { bookId } = await params;
    await dbConnect();
    const bids = await Bid.find({ bookId })
      .populate("userId", "fname lname username")
      .sort({ amount: -1 });
    return NextResponse.json({ bids, currentBid: bids[0]?.amount ?? 0, bidCount: bids.length });
  } catch (error) {
    console.error("GET /api/bids/[bookId] error:", error);
    return NextResponse.json({ error: "Failed to fetch bids" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ bookId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { bookId } = await params;
    const { amount } = await request.json();

    await dbConnect();
    const book = await Book.findById(bookId);
    if (!book) return NextResponse.json({ error: "Book not found" }, { status: 404 });
    if (!book.isAuction) return NextResponse.json({ error: "This book is not listed for auction" }, { status: 400 });
    if (book.auctionEndTime && new Date(book.auctionEndTime) < new Date()) {
      return NextResponse.json({ error: "Auction has ended" }, { status: 400 });
    }
    if (amount <= book.currentBid) {
      return NextResponse.json({ error: `Bid must be higher than current bid of Rs. ${book.currentBid}` }, { status: 400 });
    }
    if (book.userId.toString() === (session.user as { id: string }).id) {
      return NextResponse.json({ error: "Cannot bid on your own book" }, { status: 403 });
    }

    const bid = await Bid.create({ bookId, userId: (session.user as { id: string }).id, amount });
    book.currentBid = amount;
    book.currentBidder = (session.user as { id: string }).id as unknown as typeof book.currentBidder;
    await book.save();

    const allBids = await Bid.countDocuments({ bookId });
    getIO()?.to(`auction:${bookId}`).emit("bid-update", {
      bookId,
      currentBid: amount,
      currentBidder: (session.user as { id: string }).id,
      bidCount: allBids,
    });

    return NextResponse.json({ bid, book }, { status: 201 });
  } catch (error) {
    console.error("POST /api/bids/[bookId] error:", error);
    return NextResponse.json({ error: "Failed to place bid" }, { status: 500 });
  }
}
