import dbConnect from "../../../lib/dbConnect";
import User from "../../../models/User";
import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export async function POST(request) {
  await dbConnect();
  const { username, email, password } = await request.json();
  try {
    const hash = await bcrypt.hash(password, 10);
    const user = new User({ username, email, password: hash, friends: [] });
    await user.save();
    const token = jwt.sign({ username: user.username, userId: user._id }, process.env.SECRET, { expiresIn: "1d" });
    const response = NextResponse.json({ message: "User created successfully!", username: user.username }, { status: 201 });
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 86400,
      path: "/",
    });
    return response;
  } catch (error) {
    console.log(error);
    return NextResponse.json({ message: "Error creating user" }, { status: 500 });
  }
}
