import { readFile } from "node:fs/promises";
import { isObjectIdOrHexString } from "mongoose";
import { NextResponse } from "next/server";
import { connectDB } from "../../../../../lib/db";
import { getStoredFilePath } from "../../../../../lib/file-storage";
import { UploadModel } from "../../../../../models/Upload";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!isObjectIdOrHexString(id)) {
    return NextResponse.json({ error: "Invalid file ID." }, { status: 400 });
  }

  try {
    await connectDB();
    const record = await UploadModel.findById(id);
    if (!record) return NextResponse.json({ error: "File not found." }, { status: 404 });

    const fileData = await readFile(getStoredFilePath(record.storedName));
    return new NextResponse(new Uint8Array(fileData), {
      headers: {
        "Content-Type": record.mimeType,
        "Content-Length": String(fileData.length),
        "Content-Disposition": "inline",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json({ error: "File is missing on disk." }, { status: 404 });
    }
    console.error("View failed:", error);
    return NextResponse.json({ error: "Unable to read file." }, { status: 500 });
  }
}