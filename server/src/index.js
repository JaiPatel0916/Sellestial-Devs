import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    const { connectDb } = await import("./config/db.js");
    const { createServer } = await import("./app.js");

    await connectDb(process.env.MONGODB_URI);
    const app = createServer();

    app.listen(PORT, () => {
      console.log(`API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
};

start();

