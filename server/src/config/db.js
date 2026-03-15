import mongoose from "mongoose";

let connectionPromise;
let listenersBound = false;

const bindConnectionListeners = () => {
  if (listenersBound) {
    return;
  }

  listenersBound = true;

  mongoose.connection.on("connected", () => {
    console.log("MongoDB connected");
  });

  mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error", error);
  });

  mongoose.connection.on("disconnected", () => {
    connectionPromise = undefined;
  });
};

export const connectDb = async (uri) => {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  mongoose.set("strictQuery", true);
  bindConnectionListeners();

  connectionPromise = mongoose.connect(uri).catch((error) => {
    connectionPromise = undefined;
    throw error;
  });

  await connectionPromise;
  return mongoose.connection;
};
