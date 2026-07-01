import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  try {
    const connString = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/school-erp';
    console.log(`Connecting to MongoDB at: ${connString}...`);
    await mongoose.connect(connString);
    console.log('MongoDB Connected Successfully.');
  } catch (error) {
    console.error('Error connecting to MongoDB (Server will run in fallback mock in-memory mode):', error);
  }
};
