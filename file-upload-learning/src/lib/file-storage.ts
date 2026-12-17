import path from "node:path";
import fs from "node:fs";

export const UPLOAD_DIR = path.resolve(process.cwd(), "private-uploads");

export function ensureUploadDirectory(): void{
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export function getStoredFilePath(storedName: string): string{

    if(!storedName || path.basename(storedName) !== storedName) {
        throw new Error("Unsafe stored filename in database");
    }

    return path.join(UPLOAD_DIR, storedName);
    
}