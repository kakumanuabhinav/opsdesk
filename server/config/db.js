import mongoose from 'mongoose';

mongoose.connection.on('disconnected', () => {
  console.error('MongoDB connection lost');
});

mongoose.connection.on('reconnected', () => {
  console.info('MongoDB connection restored');
});

export default async function connectDB() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) throw new Error('MONGODB_URI is not configured');
  try {
    await mongoose.connect(uri);
  } catch (error) {
    const safeMessage = error.message
      .replaceAll(uri, '[redacted MongoDB URI]')
      .replace(/(mongodb(?:\+srv)?:\/\/)[^\s/@:]+:[^\s/@]+@/gi, '$1[redacted]@');
    console.error(`MongoDB connection failed: ${safeMessage}`);
    throw new Error('MongoDB connection failed; check the URI, Atlas network access, and database user permissions.');
  }
  console.log('MongoDB connected');
}
