import "dotenv/config";
import mongoose from "mongoose";
import Hub from "./models/Hub.js";

const initialHubs = [
  { name: "Ahmedabad Central", city: "Ahmedabad", pincode: "380001", isOperational: true },
  { name: "Vadodara Hub", city: "Vadodara", pincode: "390001", isOperational: true },
  { name: "Surat Hub", city: "Surat", pincode: "395003", isOperational: false },
  { name: "Rajkot Hub", city: "Rajkot", pincode: "360001", isOperational: true },
];

async function seedHubs() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required.");
  }
  await mongoose.connect(process.env.MONGO_URI);
  for (const hub of initialHubs) {
    await Hub.updateOne({ name: hub.name }, { $set: hub }, { upsert: true });
  }
  console.log(`Seeded ${initialHubs.length} starter hubs.`);
}

seedHubs()
  .catch((error) => {
    console.error("Unable to seed hubs:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) {
      await mongoose.disconnect();
    }
  });
