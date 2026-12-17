import mongoose from "mongoose"

type ConnectionCache = {
    connection: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
}

declare global {
    var classroomMongooseCache: ConnectionCache | undefined;
}

const cache: ConnectionCache = globalThis.classroomMongooseCache ?? {
    connection: null,
    promise: null,
};

globalThis.classroomMongooseCache = cache;

export async function connectDB(): Promise<typeof mongoose> {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is missing. Configure .env.local.");

    if(cache.connection) return cache.connection;

    if(!cache.promise) {
        cache.promise = mongoose.connect(uri, {
            dbName: process.env.MONGODB_DB_NAME || "multer_classroom",
            serverSelectionTimeoutMS: 7000,
        });
    }

    try {

        cache.connection = await cache.promise;
        return cache.connection;
        
    } catch (error) {
        cache.promise = null;
        throw error;
    }
}