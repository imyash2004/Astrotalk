import mongoose from 'mongoose';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/horoscope_api';

export const connectDB = async (retries = 5, delayMs = 3000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await mongoose.connect(MONGO_URI, { autoIndex: true });
      console.log('MongoDB connected');
      return mongoose.connection;
    } catch (err) {
      console.error(`MongoDB connection error (attempt ${attempt}/${retries}):`, err.message);
      if (attempt === retries) throw err;
      await new Promise((res) => setTimeout(res, delayMs));
    }
  }
};
