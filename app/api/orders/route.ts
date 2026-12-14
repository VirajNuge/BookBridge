import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/app/lib/db/mongoose";
import Order from "@/app/models/Order";
import Book from "@/app/models/Book";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = (session.user as { id: string }).id;
    await dbConnect();
    const orders = await Order.find({ $or: [{ buyerId: userId }, { sellerId: userId }] })
      .populate("bookId")
      .populate("buyerId", "fname lname username profilepicture")
      .populate("sellerId", "fname lname username profilepicture")
      .sort({ createdAt: -1 });
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { bookId, sellerId, amount } = await request.json();
    const buyerId = (session.user as { id: string }).id;

    if (!bookId || !sellerId || !amount) {
      return NextResponse.json({ error: "bookId, sellerId, and amount are required" }, { status: 400 });
    }

    await dbConnect();

    // Validate book exists and seller matches
    const book = await Book.findById(bookId);
    if (!book) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }
    if (book.userId.toString() !== sellerId) {
      return NextResponse.json({ error: "Seller does not match book owner" }, { status: 400 });
    }
    if (buyerId === sellerId) {
      return NextResponse.json({ error: "Cannot buy your own book" }, { status: 400 });
    }

    const order = await Order.create({
      bookId,
      buyerId,
      sellerId,
      amount,
      escrowStatus: "pending",
      trackingStatus: "order_placed",
      trackingHistory: [{ status: "order_placed", timestamp: new Date(), note: "Order created" }],
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
