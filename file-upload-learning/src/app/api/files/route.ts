import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";
import { UploadModel } from "../../../models/Upload";
import { toPublicUpload } from "../../../lib/serialize-upload";


export async function GET() {
  try {
    await connectDB();
    const records = await UploadModel.find({}).sort({ createdAt: -1 }).lean();
    const files = records.map((record) => toPublicUpload(record));
    return NextResponse.json({ files }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("List failed:", error);
    return NextResponse.json({ error: "Unable to load uploads." }, { status: 500 });
  }
}
