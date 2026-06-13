import dbConnect from "../../../../../lib/dbConnect";
import Friend from "../../../../../models/Friend";
import User from "../../../../../models/User";
import { NextResponse } from "next/server";
import { verifyToken } from "../../../../../lib/auth";

export async function POST(req, { params }) {
  await dbConnect();
  const decoded = verifyToken(req);
  if (!decoded) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const user = await User.findById(decoded.userId);
  const { id } = await params;
  const interaction = await req.json();

  try {
    const friend = await Friend.findById(id);
    friend.interactions.push(interaction);
    if (interaction.newDetail) {
      friend.about.push(interaction.newDetail);
    }
    await friend.save();

    user.recentInteractions.unshift({ friendId: id, friendName: friend.name, ...interaction });
    if (user.recentInteractions.length > 5) user.recentInteractions.pop();
    await user.save();

    return NextResponse.json(friend, { status: 201 });
  } catch (err) {
    console.log(err);
    return NextResponse.json({ message: "Error saving interaction" }, { status: 500 });
  }
}
