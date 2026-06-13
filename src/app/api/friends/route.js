import { NextResponse } from "next/server";
import dbConnect from "../../../lib/dbConnect";
import User from "../../../models/User";
import { verifyToken } from "../../../lib/auth";

export async function GET(request) {
  await dbConnect();
  const decoded = verifyToken(request);
  if (!decoded) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  try {
    const user = await User.findById(decoded.userId).populate("friends");
    if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });
    return NextResponse.json(user.friends);
  } catch (error) {
    console.log(error);
    return NextResponse.json({ message: "Error getting friends" }, { status: 500 });
  }
}
