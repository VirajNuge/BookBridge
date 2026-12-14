import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import { requireAuth } from "@/app/lib/auth";
import Chat from "@/app/models/Chat";
import User from "@/app/models/User";
import mongoose from "mongoose";

export async function GET(): Promise<NextResponse> {
  try {
    const currentUser = await requireAuth();
    await dbConnect();

    const currentUserId = new mongoose.Types.ObjectId(currentUser.id);

    const chats = await Chat.find({
      $or: [{ buyerId: currentUserId }, { sellerId: currentUserId }],
    }).sort({ lastMessageTime: -1 });

    const chatsWithContact = await Promise.all(
      chats.map(async (chat) => {
        const isCurrentUserBuyer =
          chat.buyerId.toString() === currentUser.id;
        const otherUserId = isCurrentUserBuyer ? chat.sellerId : chat.buyerId;

        const otherUser = await User.findById(otherUserId).select(
          "fname lname profilepicture"
        );

        return {
          _id: chat._id,
          buyerId: chat.buyerId,
          sellerId: chat.sellerId,
          lastMessage: chat.lastMessage,
          lastMessageTime: chat.lastMessageTime,
          createdAt: chat.createdAt,
          contact: otherUser
            ? {
                _id: otherUser._id,
                name: `${otherUser.fname} ${otherUser.lname}`,
                profilepicture: otherUser.profilepicture,
              }
            : null,
        };
      })
    );

    return NextResponse.json({ chats: chatsWithContact });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/chat error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const currentUser = await requireAuth();
    await dbConnect();

    const body: { sellerId?: string } = await request.json();
    const { sellerId } = body;

    if (!sellerId) {
      return NextResponse.json({ error: "sellerId is required" }, { status: 400 });
    }

    const buyerId = new mongoose.Types.ObjectId(currentUser.id);
    const sellerObjectId = new mongoose.Types.ObjectId(sellerId);

    const existingChat = await Chat.findOne({ buyerId, sellerId: sellerObjectId });
    if (existingChat) {
      return NextResponse.json({ chat: existingChat });
    }

    const newChat = await Chat.create({
      buyerId,
      sellerId: sellerObjectId,
      lastMessage: "",
      lastMessageTime: new Date(),
    });

    return NextResponse.json({ chat: newChat }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST /api/chat error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
