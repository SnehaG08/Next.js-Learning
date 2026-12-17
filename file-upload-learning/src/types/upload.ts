export interface UploadedFile {
    id: string;
    originalName: string;
    storedName: string;
    relativePath: string;
    mimeType: string;
    size: number;
    createdAt: string;
}

export interface ListFilesResponse { files: UploadedFile[] }
export interface ApiErrorResponse { error: string }