import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  password: string;
  fname: string;
  lname: string;
  username: string;
  contact: string;
  location: string;
  aboutme: string;
  profilepicture: string;
  status: string;
  moderationStatus: string;
  joindate: Date;
  role: "user" | "admin" | "moderator";
  wantedBooks: string[];
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    fname: { type: String, required: true },
    lname: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    contact: { type: String, default: "" },
    location: { type: String, default: "" },
    aboutme: { type: String, default: "" },
    profilepicture: { type: String, default: "" },
    status: { type: String, default: "active" },
    moderationStatus: { type: String, default: "approved" },
    joindate: { type: Date, default: Date.now },
    role: {
      type: String,
      enum: ["user", "admin", "moderator"],
      default: "user",
    },
    wantedBooks: { type: [String], default: [] },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
