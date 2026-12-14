import mongoose, { Schema, Document, Model } from "mongoose";

export interface IChat extends Document {
  _id: mongoose.Types.ObjectId;
  buyerId: mongoose.Types.ObjectId;
  sellerId: mongoose.Types.ObjectId;
  lastMessage: string;
  lastMessageTime: Date;
  createdAt: Date;
}

const ChatSchema = new Schema<IChat>(
  {
    buyerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sellerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    lastMessage: { type: String, default: "" },
    lastMessageTime: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

ChatSchema.index({ buyerId: 1, sellerId: 1 }, { unique: true });

const Chat: Model<IChat> =
  mongoose.models.Chat || mongoose.model<IChat>("Chat", ChatSchema);

export default Chat;
