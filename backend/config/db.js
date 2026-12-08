import mongoose from 'mongoose';

export async function connectDB(uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swiftparcel') {
  await mongoose.connect(uri);
  return mongoose.connection;
}
