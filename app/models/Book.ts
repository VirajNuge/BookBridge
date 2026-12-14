import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBook extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  book: string;
  author: string;
  description: string;
  condition: string;
  daysUsed: number;
  price: number;
  tags: string[];
  location: string;
  category: string;
  isbnnumber: string;
  publisher: string;
  publishdate: string;
  pagescount: number;
  binding: string;
  uploadedImages: string[];
  moderationStatus: string;
  // Auction fields
  isAuction: boolean;
  auctionStartPrice: number;
  auctionEndTime: Date | null;
  currentBid: number;
  currentBidder: mongoose.Types.ObjectId | null;
  auctionStatus: string;
  // Exchange fields
  isAvailableForExchange: boolean;
  wantedBooks: string[];
  createdAt: Date;
  updatedAt: Date;
}

const BookSchema = new Schema<IBook>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    book: { type: String, required: true },
    author: { type: String, required: true },
    description: { type: String, default: "" },
    condition: { type: String, default: "" },
    daysUsed: { type: Number, default: 0 },
    price: { type: Number, required: true },
    tags: { type: [String], default: [] },
    location: { type: String, default: "" },
    category: { type: String, default: "", index: true },
    isbnnumber: { type: String, default: "" },
    publisher: { type: String, default: "" },
    publishdate: { type: String, default: "" },
    pagescount: { type: Number, default: 0 },
    binding: { type: String, default: "" },
    uploadedImages: { type: [String], default: [] },
    moderationStatus: {
      type: String,
      default: "pending",
      index: true,
    },
    // Auction fields
    isAuction: { type: Boolean, default: false },
    auctionStartPrice: { type: Number, default: 0 },
    auctionEndTime: { type: Date, default: null },
    currentBid: { type: Number, default: 0 },
    currentBidder: { type: Schema.Types.ObjectId, ref: "User", default: null },
    auctionStatus: {
      type: String,
      enum: ["active", "ended", "cancelled"],
      default: "active",
    },
    // Exchange fields
    isAvailableForExchange: { type: Boolean, default: false },
    wantedBooks: { type: [String], default: [] },
  },
  { timestamps: true }
);

BookSchema.index({ book: "text", author: "text", description: "text" });

const Book: Model<IBook> =
  mongoose.models.Book || mongoose.model<IBook>("Book", BookSchema);

export default Book;
