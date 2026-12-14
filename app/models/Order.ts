import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITrackingEntry {
  status: string;
  timestamp: Date;
  note: string;
}

export interface IOrder extends Document {
  _id: mongoose.Types.ObjectId;
  bookId: mongoose.Types.ObjectId;
  buyerId: mongoose.Types.ObjectId;
  sellerId: mongoose.Types.ObjectId;
  amount: number;
  escrowStatus: string;
  payhereOrderId: string;
  paymentId: string;
  trackingStatus: string;
  trackingHistory: ITrackingEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const TrackingEntrySchema = new Schema<ITrackingEntry>(
  {
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String, default: "" },
  },
  { _id: false }
);

const OrderSchema = new Schema<IOrder>(
  {
    bookId: { type: Schema.Types.ObjectId, ref: "Book", required: true, index: true },
    buyerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true },
    escrowStatus: {
      type: String,
      enum: ["pending", "held", "delivery_confirmed", "released", "disputed"],
      default: "pending",
    },
    payhereOrderId: { type: String, default: "" },
    paymentId: { type: String, default: "" },
    trackingStatus: {
      type: String,
      enum: ["order_placed", "picked_up", "in_transit", "out_for_delivery", "delivered"],
      default: "order_placed",
    },
    trackingHistory: { type: [TrackingEntrySchema], default: [] },
  },
  { timestamps: true }
);

const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;
