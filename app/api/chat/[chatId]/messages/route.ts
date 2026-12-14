import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import { requireAuth } from "@/app/lib/auth";
import Chat from "@/app/models/Chat";
import Message from "@/app/models/Message";
import mongoose from "mongoose";

export async function GET(
  request: NextRequest,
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

    const afterParam = request.nextUrl.searchParams.get("after");

    const query: {
      chatId: mongoose.Types.ObjectId;
      createdAt?: { $gt: Date };
    } = { chatId: new mongoose.Types.ObjectId(chatId) };

    if (afterParam) {
      query.createdAt = { $gt: new Date(afterParam) };
    }

    const messages = await Message.find(query).sort({ createdAt: 1 });

    return NextResponse.json({ messages });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/chat/[chatId]/messages error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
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

    const body: { text?: string } = await request.json();
    const { text } = body;

    if (!text || text.trim() === "") {
      return NextResponse.json({ error: "text is required" }, { status: 400 });
    }

    const message = await Message.create({
      chatId: new mongoose.Types.ObjectId(chatId),
      senderId: new mongoose.Types.ObjectId(currentUser.id),
      text: text.trim(),
    });

    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: text.trim(),
      lastMessageTime: new Date(),
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST /api/chat/[chatId]/messages error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
