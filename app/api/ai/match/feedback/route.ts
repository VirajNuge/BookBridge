import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const FeedbackSchema = z.object({
  bookId: z.string().min(1),
  event: z.enum(["match_view", "match_click", "chat_start", "not_interested", "exchange_completed"]),
  score: z.number().min(0).max(100).optional(),
  source: z.string().max(100).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await request.json();
    const parsed = FeedbackSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid feedback payload" }, { status: 400 });
    }

    const userId = (session.user as { id: string }).id;

    // TODO: Persist to analytics store when telemetry pipeline is added.
    console.log("exchange_feedback", {
      userId,
      ...parsed.data,
      at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/ai/match/feedback error:", error);
    return NextResponse.json({ error: "Failed to record feedback" }, { status: 500 });
  }
}
