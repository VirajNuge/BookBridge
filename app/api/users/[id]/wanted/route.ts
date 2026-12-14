import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/app/lib/db/mongoose";
import User from "@/app/models/User";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await dbConnect();
    const user = await User.findById(id).select("wantedBooks");
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    return NextResponse.json({ wantedBooks: user.wantedBooks ?? [] });
  } catch {
    return NextResponse.json({ error: "Failed to fetch wanted books" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    if ((session.user as { id: string }).id !== id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { book } = await request.json();
    await dbConnect();
    const user = await User.findByIdAndUpdate(
      id,
      { $addToSet: { wantedBooks: book } },
      { new: true }
    ).select("wantedBooks");
    return NextResponse.json({ wantedBooks: user?.wantedBooks ?? [] });
  } catch {
    return NextResponse.json({ error: "Failed to add wanted book" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    if ((session.user as { id: string }).id !== id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { book } = await request.json();
    await dbConnect();
    const user = await User.findByIdAndUpdate(
      id,
      { $pull: { wantedBooks: book } },
      { new: true }
    ).select("wantedBooks");
    return NextResponse.json({ wantedBooks: user?.wantedBooks ?? [] });
  } catch {
    return NextResponse.json({ error: "Failed to remove wanted book" }, { status: 500 });
  }
}
