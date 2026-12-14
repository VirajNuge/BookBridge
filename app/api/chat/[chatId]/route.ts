import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import { requireAuth } from "@/app/lib/auth";
import Chat from "@/app/models/Chat";
import User from "@/app/models/User";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ chatId: string }> }
): Promise<NextResponse> {
  try {
    const currentUser = await requireAuth();
    await dbConnect();

    const { chatId } = await params;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    }

    const isParticipant =
      chat.buyerId.toString() === currentUser.id ||
      chat.sellerId.toString() === currentUser.id;

    if (!isParticipant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [buyer, seller] = await Promise.all([
      User.findById(chat.buyerId).select("fname lname profilepicture"),
      User.findById(chat.sellerId).select("fname lname profilepicture"),
    ]);

    return NextResponse.json({
      chat: {
        _id: chat._id,
        buyerId: chat.buyerId,
        sellerId: chat.sellerId,
        lastMessage: chat.lastMessage,
        lastMessageTime: chat.lastMessageTime,
        createdAt: chat.createdAt,
        buyer: buyer
          ? {
              _id: buyer._id,
              name: `${buyer.fname} ${buyer.lname}`,
              profilepicture: buyer.profilepicture,
            }
          : null,
        seller: seller
          ? {
              _id: seller._id,
              name: `${seller.fname} ${seller.lname}`,
              profilepicture: seller.profilepicture,
            }
          : null,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/chat/[chatId] error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
