import dbConnect from "../../../lib/dbConnect";
import mongoose from "mongoose";

export async function GET() {
  try {
    await dbConnect();
    await mongoose.connection.db.admin().ping();
    return Response.json({ status: "alive" }, { status: 200 });
  } catch (e) {
    return Response.json(
      { status: "failed", error: e.message },
      { status: 500 },
    );
  }
}
