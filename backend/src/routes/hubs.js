import express from "express";
import mongoose from "mongoose";
import Hub from "../models/Hub.js";
import asyncHandler from "../middleware/asyncHandler.js";
import authGuard from "../middleware/authGuard.js";
import authorize from "../middleware/authorize.js";
import hubCache, { HUBS_CACHE_KEY } from "../cache/hubCache.js";

const router = express.Router();

router.get("/", asyncHandler(async (_req, res) => {
  const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
  if (cachedHubs !== undefined) {
    res.set("X-Cache", "HIT");
    return res.status(200).json({
      success: true,
      data: { hubs: cachedHubs },
    });
  }

  const hubs = await Hub.find().sort({ name: 1 }).lean();
  hubCache.set(HUBS_CACHE_KEY, hubs);
  res.set("X-Cache", "MISS");
  return res.status(200).json({ success: true, data: { hubs } });
}));

router.patch("/:id", authGuard, authorize("agent"), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid hub ID." });
  }

  const hub = await Hub.findById(req.params.id);
  if (!hub) {
    return res.status(404).json({ success: false, message: "Hub not found." });
  }

  hub.isOperational = !hub.isOperational;
  await hub.save();
  hubCache.del(HUBS_CACHE_KEY);
  return res.status(200).json({ success: true, data: { hub } });
}));

export default router;
