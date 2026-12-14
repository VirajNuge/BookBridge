import { NextResponse } from "next/server";
import dbConnect from "@/app/lib/db/mongoose";
import User from "@/app/models/User";
import { hash } from "bcryptjs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, fname, lname, phone } = body;

    // Validate required fields
    if (!email || !password || !fname || !lname || !phone) {
      return NextResponse.json(
        { success: false, error: "All fields are required" },
        { status: 400 }
      );
    }

    await dbConnect();

    // Check if user with email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "A user with this email already exists" },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hash(password, 12);

    // Generate username from fname + lname
    let username = fname.toLowerCase() + lname.toLowerCase();

    // Check if username already exists, append random 4-digit number if so
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      username = `${username}${randomSuffix}`;
    }

    // Create the user
    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      fname,
      lname,
      username,
      contact: phone,
      location: "",
      aboutme: "",
      profilepicture: "",
      status: "active",
      moderationStatus: "approved",
      joindate: new Date(),
      role: "user",
    });

    return NextResponse.json(
      {
        success: true,
        user: {
          id: user._id,
          email: user.email,
          username: user.username,
          fname: user.fname,
          lname: user.lname,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
