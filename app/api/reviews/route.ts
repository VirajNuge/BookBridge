import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import Review from "@/app/models/Review";
import { requireAuth } from "@/app/lib/auth";
import mongoose from "mongoose";

export async function POST(request: NextRequest) {
  try {
    const currentUser = await requireAuth();
    await dbConnect();

    const body = await request.json();
    const { sellerId, review, stars, userName } = body;

    if (!sellerId || !mongoose.Types.ObjectId.isValid(sellerId)) {
      return NextResponse.json(
        { success: false, error: "Invalid or missing sellerId" },
        { status: 400 }
      );
    }

    if (!review || typeof review !== "string" || review.trim() === "") {
      return NextResponse.json(
        { success: false, error: "Review text must not be empty" },
        { status: 400 }
      );
    }

    const parsedStars = Number(stars);
    if (!Number.isInteger(parsedStars) || parsedStars < 1 || parsedStars > 5) {
      return NextResponse.json(
        { success: false, error: "Stars must be an integer between 1 and 5" },
        { status: 400 }
      );
    }

    const createdReview = await Review.create({
      sellerId,
      userId: currentUser.id,
      userName,
      review: review.trim(),
      stars: parsedStars,
    });

    return NextResponse.json(
      { success: true, review: createdReview },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
