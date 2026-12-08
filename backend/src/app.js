import cors from "cors";
import express from "express";
import authRouter from "./routes/auth.js";
import hubsRouter from "./routes/hubs.js";
import parcelsRouter from "./routes/parcels.js";
import requestLogger from "./middleware/requestLogger.js";
import errorHandler from "./middleware/errorHandler.js";
import notFoundHandler from "./middleware/notFoundHandler.js";

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(requestLogger);
app.use(express.json({ limit: "1mb" }));
app.use(cors({ origin: allowedOrigins }));

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/hubs", hubsRouter);
app.use("/api/v1/parcels", parcelsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
