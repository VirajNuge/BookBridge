import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/app/lib/db/mongoose";
import Bid from "@/app/models/Bid";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await dbConnect();
    const bids = await Bid.find({ userId: (session.user as { id: string }).id })
      .populate("bookId")
      .sort({ createdAt: -1 });
    return NextResponse.json({ bids });
  } catch (error) {
    console.error("GET /api/bids/user error:", error);
    return NextResponse.json({ error: "Failed to fetch user bids" }, { status: 500 });
  }
}
