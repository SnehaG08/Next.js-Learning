import path from "node:path";


export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export const allowedTypes = {
    "image/png" : { extentions:[".png"], storedExtention: ".png" },
    "image/jpeg" : { extentions:[".jpg", ".jpeg"], storedExtention: ".jpg" },
    "application/pdf" : { extentions: [".pdf"], storedExtention: ".pdf" },
} as const;

export type AllowedMimeType = keyof typeof allowedTypes;

export function isAllowedUpload(filename: string, mimeType: string): mimeType is AllowedMimeType {
    if (!(mimeType in allowedTypes)) return false;
    
    const type = allowedTypes[mimeType as AllowedMimeType];
    const extension = path.extname(filename).toLowerCase();

    return (type.extentions as readonly string[]).includes(extension);
}

export function storedExtensionFor(mimeType: AllowedMimeType): string {
    return allowedTypes[mimeType].storedExtention;
}

export function hasValidSignature(bytes: Uint8Array, mimeType: AllowedMimeType): boolean {

    if (mimeType === "image/png") {

        const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

        return png.every((byte, index) => bytes[index] === byte);

    }

    if (mimeType === "image/jpeg") {
        return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    }

    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d;
}

export function cleanOriginalFilename(raw: string): string {
    const lastPart = raw.replace(/\\/g, "/").split("/").pop() || "untitled";
    return lastPart.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 200) || "untitled";
}