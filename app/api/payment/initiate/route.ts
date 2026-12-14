import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/app/lib/db/mongoose";
import Order from "@/app/models/Order";
import crypto from "crypto";

const md5 = (s: string) => crypto.createHash("md5").update(s).digest("hex");

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { orderId } = await request.json();
    await dbConnect();
    const order = await Order.findById(orderId)
      .populate("bookId", "book")
      .populate("buyerId", "fname lname email contact");
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    // Ensure the authenticated user is the buyer
    const userId = (session.user as { id: string }).id;
    const orderBuyerId = (order.buyerId as unknown as { _id?: { toString(): string } })?._id?.toString()
      ?? String(order.buyerId);
    if (userId !== orderBuyerId) {
      return NextResponse.json({ error: "Forbidden: only the buyer can initiate payment" }, { status: 403 });
    }

    const merchantId = process.env.PAYHERE_MERCHANT_ID ?? "";
    const secret = process.env.PAYHERE_SECRET ?? "";
    const payhereOrderId = order._id.toString();
    const amount = order.amount.toFixed(2);
    const currency = "LKR";

    const hash = md5(merchantId + payhereOrderId + amount + currency + md5(secret).toUpperCase()).toUpperCase();

    const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
    const buyer = order.buyerId as unknown as { fname: string; lname: string; email?: string; contact?: string };
    const book = order.bookId as unknown as { book: string };

    const params = {
      merchant_id: merchantId,
      return_url: `${baseUrl}/pages/orders/${orderId}`,
      cancel_url: `${baseUrl}/pages/orders/${orderId}`,
      notify_url: `${baseUrl}/api/payment/notify`,
      order_id: payhereOrderId,
      items: book.book,
      currency,
      amount,
      first_name: buyer.fname,
      last_name: buyer.lname,
      email: buyer.email ?? "",
      phone: buyer.contact ?? "",
      address: "N/A",
      city: "Colombo",
      country: "Sri Lanka",
      hash,
    };

    const checkoutUrl =
      process.env.PAYHERE_SANDBOX === "true"
        ? "https://sandbox.payhere.lk/pay/checkout"
        : "https://www.payhere.lk/pay/checkout";

    // Save the payhereOrderId on the order
    order.payhereOrderId = payhereOrderId;
    await order.save();

    return NextResponse.json({ checkoutUrl, params });
  } catch (error) {
    console.error("POST /api/payment/initiate error:", error);
    return NextResponse.json({ error: "Failed to initiate payment" }, { status: 500 });
  }
}
