import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/app/lib/db/mongoose";
import Order from "@/app/models/Order";

const TRACKING_PROGRESSION = [
  "order_placed",
  "picked_up",
  "in_transit",
  "out_for_delivery",
  "delivered",
] as const;

const STATUS_NOTES: Record<string, string> = {
  order_placed: "Order has been placed",
  picked_up: "Package picked up by courier",
  in_transit: "Package is in transit",
  out_for_delivery: "Package is out for delivery",
  delivered: "Package has been delivered",
};

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    await dbConnect();
    const order = await Order.findById(id);
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    const userId = (session.user as { id: string }).id;
    const userRole = (session.user as { role?: string }).role ?? "user";
    const sellerIdStr = order.sellerId.toString();

    if (sellerIdStr !== userId && !["admin", "moderator"].includes(userRole)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const currentIndex = TRACKING_PROGRESSION.indexOf(order.trackingStatus as typeof TRACKING_PROGRESSION[number]);
    if (currentIndex === TRACKING_PROGRESSION.length - 1) {
      return NextResponse.json({ error: "Already at final tracking status" }, { status: 400 });
    }

    const nextStatus = TRACKING_PROGRESSION[currentIndex + 1];
    order.trackingStatus = nextStatus;
    order.trackingHistory.push({
      status: nextStatus,
      timestamp: new Date(),
      note: STATUS_NOTES[nextStatus],
    });

    await order.save();
    return NextResponse.json({ order });
  } catch (error) {
    console.error("PATCH /api/orders/[id]/tracking error:", error);
    return NextResponse.json({ error: "Failed to update tracking" }, { status: 500 });
  }
}
