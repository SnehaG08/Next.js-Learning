import { unlink } from "node:fs/promises";
import { isObjectIdOrHexString } from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "../../../../lib/db";
import { getStoredFilePath } from "../../../../lib/file-storage";
import { UploadModel } from "../../../../models/Upload";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!isObjectIdOrHexString(id)) {
    return NextResponse.json({ error: "Invalid file ID." }, { status: 400 });
  }

  try {
    await connectDB();
    const existing = await UploadModel.findById(id);
    if (!existing) return NextResponse.json({ error: "File not found." }, { status: 404 });

    const filePath = getStoredFilePath(existing.storedName);
    try {
      await unlink(filePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    await UploadModel.deleteOne({ _id: id });
    return NextResponse.json({ message: "File and metadata deleted." });
  } catch (error) {
    console.error("Delete failed:", error);
    return NextResponse.json({ error: "Unable to delete file." }, { status: 500 });
  }
}