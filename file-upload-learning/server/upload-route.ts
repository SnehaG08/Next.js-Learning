import { randomUUID } from "node:crypto";
import { open, unlink } from "node:fs/promises";
import path from "node:path";
import type { Express, Request, Response } from "express";
import multer from "multer";
import { connectDB } from "../src/lib/db";
import {
  cleanOriginalFilename,
  hasValidSignature,
  isAllowedUpload,
  MAX_FILE_SIZE_BYTES,
  storedExtensionFor,
  type AllowedMimeType,
} from "../src/lib/file-types";
import { ensureUploadDirectory, UPLOAD_DIR } from "../src/lib/file-storage";
import { toPublicUpload } from "../src/lib/serialize-upload";
import { UploadModel } from "../src/models/Upload";

class FileTypeError extends Error {}

const storage = multer.diskStorage({
  destination(_req, _file, callback) {
    try {
      ensureUploadDirectory();
      callback(null, UPLOAD_DIR);
    } catch (error) {
      callback(error as Error, "");
    }
  },
  filename(_req, file, callback) {
    const extension = storedExtensionFor(file.mimetype as AllowedMimeType);
    const safeName = `${Date.now()}-${randomUUID()}${extension}`;
    callback(null, safeName);
  },
});

const multerMiddleware = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES, 
    files: 1,                       
    fields: 0,                      
    parts: 1,
  },
  fileFilter(_req, file, callback) {
    if (!isAllowedUpload(file.originalname, file.mimetype)) {
      callback(new FileTypeError("Only PNG, JPG/JPEG, and PDF filename/type combinations are allowed."));
      return;
    }
    callback(null, true);
  },
}).single("file");

async function signatureMatches(filePath: string, mimeType: AllowedMimeType): Promise<boolean> {
  const fileHandle = await open(filePath, "r");
  try {
    const header = Buffer.alloc(8);
    const { bytesRead } = await fileHandle.read(header, 0, 8, 0);
    return hasValidSignature(header.subarray(0, bytesRead), mimeType);
  } finally {
    await fileHandle.close();
  }
}

async function handleSavedUpload(req: Request, res: Response): Promise<void> {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'Select a file. FormData field must be named "file".' });
    return;
  }

  try {
    const mimeType = file.mimetype as AllowedMimeType;
    if (file.size === 0 || !(await signatureMatches(file.path, mimeType))) {
      await unlink(file.path);
      res.status(415).json({ error: "The uploaded file contents do not match its type." });
      return;
    }

    await connectDB();
    const upload = await UploadModel.create({
      originalName: cleanOriginalFilename(file.originalname),
      storedName: file.filename,
      relativePath: path.posix.join("private-uploads", file.filename),
      mimeType,
      size: file.size,
    });
    res.status(201).json({ message: "File uploaded", file: toPublicUpload(upload) });
  } catch (error) {
    try {
      await unlink(file.path);
    } catch (cleanupError) {
      console.error("Unable to clean up a failed upload:", cleanupError);
    }
    console.error("Upload failed:", error);
    res.status(500).json({ error: "Upload could not be saved. Check MongoDB and server logs." });
  }
}

export function registerUploadRoute(app: Express): void {
  app.post("/api/upload", (req: Request, res: Response) => {
    multerMiddleware(req, res, (error: unknown) => {
      if (error) {
        if (error instanceof multer.MulterError) {
          if (error.code === "LIMIT_FILE_SIZE") {
            res.status(413).json({ error: "File is too large. Maximum size: 5 MiB." });
            return;
          }
          res.status(400).json({ error: `Upload rejected by Multer (${error.code}).` });
          return;
        }
        if (error instanceof FileTypeError) {
          res.status(415).json({ error: error.message });
          return;
        }
        console.error("Multer processing error:", error);
        res.status(500).json({ error: "Unable to process this upload." });
        return;
      }
      void handleSavedUpload(req, res);
    });
  });
}
