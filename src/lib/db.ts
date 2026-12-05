import mongoose from "mongoose";

const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/terraform_cloud_ref";

const globalMongo = globalThis as typeof globalThis & { __terraformMongo?: Promise<typeof mongoose> };

export async function connectDB() {
  if (!globalMongo.__terraformMongo) {
    globalMongo.__terraformMongo = mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  }
  return globalMongo.__terraformMongo;
}
