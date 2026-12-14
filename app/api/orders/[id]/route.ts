import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/app/lib/db/mongoose";
import Order from "@/app/models/Order";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    await dbConnect();
    const order = await Order.findById(id)
      .populate("bookId")
      .populate("buyerId", "fname lname username profilepicture")
      .populate("sellerId", "fname lname username profilepicture");
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    const userId = (session.user as { id: string }).id;
    const buyerIdStr = order.buyerId._id?.toString() ?? order.buyerId.toString();
    const sellerIdStr = order.sellerId._id?.toString() ?? order.sellerId.toString();
    if (buyerIdStr !== userId && sellerIdStr !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("GET /api/orders/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const { escrowStatus } = await request.json();
    await dbConnect();
    const order = await Order.findById(id);
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    const userId = (session.user as { id: string }).id;
    const userRole = (session.user as { role?: string }).role ?? "user";
    const buyerIdStr = order.buyerId.toString();

    if (escrowStatus) {
      // Buyer: held → delivery_confirmed
      if (escrowStatus === "delivery_confirmed" && order.escrowStatus === "held" && buyerIdStr === userId) {
        order.escrowStatus = "delivery_confirmed";
      }
      // Admin/moderator: delivery_confirmed → released
      else if (escrowStatus === "released" && order.escrowStatus === "delivery_confirmed" && ["admin", "moderator"].includes(userRole)) {
        order.escrowStatus = "released";
      }
      // Admin/moderator: any → disputed
      else if (escrowStatus === "disputed" && ["admin", "moderator"].includes(userRole)) {
        order.escrowStatus = "disputed";
      }
      else {
        return NextResponse.json({ error: "Invalid escrow transition" }, { status: 400 });
      }
    }

    await order.save();
    return NextResponse.json({ order });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
