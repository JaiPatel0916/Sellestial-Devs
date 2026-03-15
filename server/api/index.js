import { createServer } from "../src/app.js";
import { connectDb } from "../src/config/db.js";

let appPromise;

const getServer = async () => {
  if (!appPromise) {
    appPromise = (async () => {
      await connectDb(process.env.MONGODB_URI);
      return createServer();
    })();
  }

  return appPromise;
};

export default async function handler(req, res) {
  try {
    const app = await getServer();
    return app(req, res);
  } catch (error) {
    console.error("Failed to initialize API", error);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Server initialization failed" }));
    return undefined;
  }
}
