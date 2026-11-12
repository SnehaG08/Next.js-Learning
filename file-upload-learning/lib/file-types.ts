import path from "node:path";


export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export const allowedTypes = {
    "image/png" : { extentions:[".png"], storedExtention: ".png" },
    "image/jpg" : { extentions:[".jpg", ".jpeg"], storedExtention: ".jpg" },
    "application/pdf" : { extentions: [".pdf"], storedExtentions: ".pdf" },
} as const;

export type AllowedMimeType = keyof typeof allowedTypes;

export function isAllowedUpload(filename: string, mimeType: string): mimeType is AllowedMimeType {
    if (!(mimeType in allowedTypes)) return false;
    
    const type = allowedTypes[mimeType as AllowedMimeType];
    const extension = path.extname(filename).toLowerCase();

    return (type.extentions as readonly string[]).includes(extension)
}