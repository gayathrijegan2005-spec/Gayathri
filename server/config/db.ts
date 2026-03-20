import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<username>')) {
    console.error('CRITICAL: MONGODB_URI is missing or contains placeholders.');
    console.error('Please add your MongoDB connection string to the Secrets panel (Settings -> Secrets) with the name MONGODB_URI.');
    return; // Don't exit process in dev, just log error
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error: any) {
    console.error('MongoDB Connection Error:');
    if (error.message.includes('IP address is on your Atlas cluster\'s IP whitelist')) {
      console.error('ACTION REQUIRED: Your current IP is not whitelisted in MongoDB Atlas.');
      console.error('To fix this, go to MongoDB Atlas -> Network Access -> Add IP Address -> "Allow Access From Anywhere" (0.0.0.0/0) for development.');
    } else {
      console.error(`Error: ${error.message}`);
    }
    // In production we might want to exit, but in dev we let the server stay up so the user can see the logs
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

export default connectDB;
