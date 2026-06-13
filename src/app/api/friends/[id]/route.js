import dbConnect from "../../../../lib/dbConnect";
import { NextResponse } from "next/server";
import Friend from "../../../../models/Friend";
import { verifyToken } from "../../../../lib/auth";

export async function GET(req, { params }) {
  await dbConnect();
  const decoded = verifyToken(req);
  if (!decoded) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const id = (await params).id;
  try {
    const friend = await Friend.findById(id);
    if (!friend) return NextResponse.json({ message: "Friend not found" }, { status: 404 });
    return NextResponse.json(friend);
  } catch {
    return NextResponse.json({ message: "Friend not found" }, { status: 404 });
  }
}

export async function PUT(req, { params }) {
  await dbConnect();
  const decoded = verifyToken(req);
  if (!decoded) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const id = (await params).id;
  const { name, about } = await req.json();
  try {
    const friend = await Friend.findByIdAndUpdate(id, { name, about }, { new: true });
    if (!friend) return NextResponse.json({ message: "Friend not found" }, { status: 404 });
    return NextResponse.json(friend);
  } catch {
    return NextResponse.json({ message: "Error updating friend" }, { status: 500 });
  }
}
