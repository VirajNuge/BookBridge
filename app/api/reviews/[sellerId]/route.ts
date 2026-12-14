import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import Review from "@/app/models/Review";
import mongoose from "mongoose";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sellerId: string }> }
) {
  try {
    const { sellerId } = await params;
    await dbConnect();

    if (!mongoose.Types.ObjectId.isValid(sellerId)) {
      return NextResponse.json(
        { success: false, error: "Invalid sellerId" },
        { status: 400 }
      );
    }

    const reviews = await Review.find({ sellerId }).sort({ createdAt: -1 }).lean();

    const total = reviews.length;
    const averageRating =
      total > 0
        ? reviews.reduce((sum, r) => sum + r.stars, 0) / total
        : 0;

    return NextResponse.json(
      { success: true, reviews, averageRating, total },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
