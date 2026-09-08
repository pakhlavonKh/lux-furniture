// backend/src/config/mongodb_connection.js
import mongoose from 'mongoose';
import { config } from './config.js';

let isConnected = false;

export const connectDB = async () => {
  if (isConnected) {
    console.log('MongoDB already connected');
    return;
  }

  try {
    const uri = config.MONGO_URI;

    if (!uri) {
      throw new Error('MONGO_URI environment variable is not set');
    }

    // Local networks with SSL inspection (antivirus/proxy) break Atlas TLS
    // verification and surface as a misleading "IP not whitelisted" error.
    const allowInvalidTls =
      process.env.MONGO_TLS_ALLOW_INVALID === "true" ||
      process.env.NODE_ENV !== "production";

    await mongoose.connect(uri, {
      retryWrites: true,
      w: "majority",
      socketTimeoutMS: 45000,
      ...(allowInvalidTls ? { tlsAllowInvalidCertificates: true } : {}),
    });

    isConnected = true;
    console.log("✓ MongoDB Atlas connected successfully");
  } catch (error) {
    console.error("✗ MongoDB connection failed:", error.message);
    console.error(`
Backend cannot start without MongoDB, so Vite proxy calls to /api/* will fail with ECONNREFUSED.

If your network uses SSL inspection, set MONGO_TLS_ALLOW_INVALID=true in backend/.env.
Otherwise check MongoDB Atlas → Network Access and allow your current IP.
`);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  if (!isConnected) return;

  try {
    await mongoose.disconnect();
    isConnected = false;
    console.log('✓ MongoDB disconnected');
  } catch (error) {
    console.error('✗ MongoDB disconnection failed:', error.message);
    process.exit(1);
  }
};

export default mongoose;
