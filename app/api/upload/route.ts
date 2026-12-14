import { NextResponse } from "next/server";
import { requireAuth } from "@/app/lib/auth";

export async function POST() {
  try {
    await requireAuth();

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset =
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "bookimages";

    return NextResponse.json({ cloudName, uploadPreset });
  } catch (error) {
    console.error("POST /api/upload error:", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    if (message === "Unauthorized") {
      return NextResponse.json({ success: false, error: message }, { status: 401 });
    }
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
