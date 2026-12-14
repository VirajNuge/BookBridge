import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import Order from "@/app/models/Order";
import crypto from "crypto";

const md5 = (s: string) => crypto.createHash("md5").update(s).digest("hex");

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const merchantId = formData.get("merchant_id") as string;
    const orderId = formData.get("order_id") as string;
    const paymentId = formData.get("payment_id") as string;
    const statusCode = formData.get("status_code") as string;
    const md5sig = formData.get("md5sig") as string;
    const amount = formData.get("payhere_amount") as string;
    const currency = formData.get("payhere_currency") as string;

    const secret = process.env.PAYHERE_SECRET ?? "";
    const expectedHash = md5(merchantId + orderId + amount + currency + md5(secret).toUpperCase()).toUpperCase();

    if (expectedHash === md5sig && statusCode === "2") {
      await dbConnect();
      await Order.findOneAndUpdate(
        { payhereOrderId: orderId },
        { escrowStatus: "held", paymentId }
      );
    }

    return new NextResponse("OK", { status: 200 });
  } catch (error) {
    console.error("POST /api/payment/notify error:", error);
    return new NextResponse("OK", { status: 200 });
  }
}
