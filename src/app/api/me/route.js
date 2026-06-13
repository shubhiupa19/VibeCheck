import { NextResponse } from "next/server";
import { verifyToken } from "../../../lib/auth";

export async function GET(request) {
  const decoded = verifyToken(request);
  if (!decoded) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ username: decoded.username, userId: decoded.userId });
}
