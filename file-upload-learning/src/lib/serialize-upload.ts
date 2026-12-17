import type { Types } from "mongoose";
import type { UploadDocument } from "../models/Upload";
import type { UploadedFile } from "../types/upload";

type RecordWithId = UploadDocument & { _id: Types.ObjectId };

export function toPublicUpload(record: RecordWithId): UploadedFile {
    return {
        id: record._id.toString(),
        originalName: record.originalName,
        storedName: record.storedName,
        relativePath: record.relativePath,
        mimeType: record.mimeType,
        size: record.size,
        createdAt: record.createdAt.toISOString(),
    };
}