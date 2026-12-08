import "dotenv/config";
import mongoose from "mongoose";
import "./listeners/notificationListener.js";
import app from "./app.js";

const port = Number(process.env.PORT || 5000);

async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required.");
  }
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  app.listen(port, () => {
    console.log(`SwiftParcel API listening on port ${port}.`);
  });
}

startServer().catch((error) => {
  console.error("Unable to start SwiftParcel API:", error.message);
  process.exitCode = 1;
});
