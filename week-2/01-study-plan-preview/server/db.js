import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connect to MongoDB. If MONGODB_URI is set we use it. Otherwise we start a
 * local in-memory MongoDB so the assignment can be run without any external
 * service. The same Mongoose models and queries run either way.
 */
export async function connectDatabase(uri = process.env.MONGODB_URI) {
  let target = uri;
  if (!target) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({ instance: { dbName: 'studypilot' } });
    target = memoryServer.getUri('studypilot');
  }
  await mongoose.connect(target, { serverSelectionTimeoutMS: 5000 });
  return mongoose.connection;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
