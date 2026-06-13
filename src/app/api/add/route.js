import { NextResponse } from "next/server";
import Friend from "../../../models/Friend";
import dbConnect from "../../../lib/dbConnect";
import User from "../../../models/User";
import { verifyToken } from "../../../lib/auth";

export async function POST(request) {
  await dbConnect();
  const decoded = verifyToken(request);
  if (!decoded) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { name, about } = await request.json();
  try {
    const friend = new Friend({ name, about });
    await friend.save();
    const user = await User.findById(decoded.userId);
    user.friends.push(friend._id);
    await user.save();
    return NextResponse.json(friend, { status: 201 });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ message: "Error saving friend" }, { status: 500 });
  }
}
