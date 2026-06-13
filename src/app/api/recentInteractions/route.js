import dbConnect from "../../../lib/dbConnect";
import { NextResponse } from "next/server";
import User from "../../../models/User";
import { verifyToken } from "../../../lib/auth";

export async function GET(req) {
  await dbConnect();
  const decoded = verifyToken(req);
  if (!decoded) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
    const user = await User.findById(decoded.userId);
    return NextResponse.json(user?.recentInteractions || []);
  } catch {
    return NextResponse.json({ message: "Error fetching recent interactions" }, { status: 500 });
  }
}
