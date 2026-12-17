import mongoose, { type Model, Schema } from "mongoose";
import { AllowedMimeType } from "../lib/file-types";

export interface UploadDocument {
    originalName: string;
    storedName: string;
    relativePath: string;
    mimeType: AllowedMimeType;
    size: number;
    createdAt: Date;
}

const uploadSchema = new Schema<UploadDocument>(
    {
        originalName: { type: String, required: true, maxlength: 200 },
        storedName: { type: String, required: true, unique: true },
        relativePath: { type: String, required: true },
        mimeType: { type: String, required: true, enum: ["image/png", "image/jpeg", "application/pdf"] },
        size: { type: Number, required: true, min: 1 },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

const existingModel = mongoose.models.Upload as Model<UploadDocument> | undefined;

export const UploadModel: Model<UploadDocument> = 
    existingModel ?? mongoose.model<UploadDocument>("Upload", uploadSchema);