import mongoose from 'mongoose';
import { env } from './env.js';

const connectionStates = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting'
};

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000 // 5 seconds timeout
    });

    console.log(`[MongoDB] Connected successfully to host: ${conn.connection.host}, database: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB] Connection error: ${error.message}`);
    // Do not crash the entire server immediately in dev so health endpoint can report DB down status
    if (env.nodeEnv === 'production') {
      process.exit(1);
    }
    return null;
  }
};

mongoose.connection.on('disconnected', () => {
  console.warn('[MongoDB] Connection disconnected.');
});

mongoose.connection.on('error', (err) => {
  console.error(`[MongoDB] Runtime connection error: ${err.message}`);
});

export const getDatabaseStatus = () => {
  const readyState = mongoose.connection.readyState;
  return {
    status: connectionStates[readyState] || 'unknown',
    readyState,
    isConnected: readyState === 1,
    name: mongoose.connection.name || null,
    host: mongoose.connection.host || null
  };
};

export const closeDB = async () => {
  await mongoose.connection.close();
};
