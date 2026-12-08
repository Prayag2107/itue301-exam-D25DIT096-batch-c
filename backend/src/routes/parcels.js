import crypto from "node:crypto";
import express from "express";
import mongoose from "mongoose";
import Customer from "../models/Customer.js";
import Hub from "../models/Hub.js";
import Parcel from "../models/Parcel.js";
import asyncHandler from "../middleware/asyncHandler.js";
import authGuard from "../middleware/authGuard.js";
import authorize from "../middleware/authorize.js";
import validateParcel from "../middleware/validateParcel.js";
import parcelEvents from "../events/parcelEvents.js";

const router = express.Router();
const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

router.post("/", authGuard, authorize("customer"), validateParcel, asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.user.id).select("email");
  if (!customer) {
    return res.status(401).json({ success: false, message: "Customer account no longer exists." });
  }

  const hub = await Hub.findById(req.body.originHubId);
  if (!hub) {
    return res.status(400).json({ success: false, message: "Origin hub does not exist." });
  }
  if (!hub.isOperational) {
    return res.status(400).json({ success: false, message: "Origin hub is not operational." });
  }

  const baseCharge = 50 + 20 * req.body.weightKg;
  const charge = Math.round(req.body.serviceType === "express" ? baseCharge * 1.5 : baseCharge);
  const trackingId = `SP${Date.now()}${crypto.randomBytes(8).toString("hex").toUpperCase()}`;
  const parcel = await Parcel.create({
    trackingId,
    customerId: req.user.id,
    originHubId: hub._id,
    destinationCity: req.body.destinationCity,
    weightKg: req.body.weightKg,
    serviceType: req.body.serviceType,
    charge,
    status: "booked",
  });

  parcelEvents.emit("parcel-booked", {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    customerEmail: customer.email,
  });

  return res.status(201).json({ success: true, data: { parcel } });
}));

router.get("/my", authGuard, authorize("customer"), asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .populate("originHubId", "name city")
    .sort({ createdAt: -1 })
    .lean();
  return res.status(200).json({ success: true, data: { parcels } });
}));

router.patch("/:id/cancel", authGuard, asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid parcel ID." });
  }

  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({ success: false, message: "Parcel not found." });
  }
  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: "You can only cancel your own parcels." });
  }
  if (parcel.status !== "booked") {
    return res.status(400).json({ success: false, message: "Only booked parcels can be cancelled." });
  }

  const updatedParcel = await Parcel.findOneAndUpdate(
    { _id: parcel._id, customerId: req.user.id, status: "booked" },
    { $set: { status: "cancelled" } },
    { new: true, runValidators: true },
  );
  if (!updatedParcel) {
    return res.status(400).json({ success: false, message: "Only booked parcels can be cancelled." });
  }
  return res.status(200).json({ success: true, data: { parcel: updatedParcel } });
}));

router.patch("/:id/status", authGuard, authorize("agent"), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid parcel ID." });
  }

  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({ success: false, message: "Parcel not found." });
  }

  const currentIndex = FLOW.indexOf(parcel.status);
  const requestedIndex = FLOW.indexOf(req.body?.status);
  if (currentIndex < 0 || requestedIndex !== currentIndex + 1) {
    return res.status(400).json({
      success: false,
      message: "Parcel status must move forward by exactly one step.",
    });
  }

  const updatedParcel = await Parcel.findOneAndUpdate(
    { _id: parcel._id, status: parcel.status },
    { $set: { status: FLOW[requestedIndex] } },
    { new: true, runValidators: true },
  );
  if (!updatedParcel) {
    return res.status(400).json({
      success: false,
      message: "Parcel status must move forward by exactly one step.",
    });
  }
  return res.status(200).json({ success: true, data: { parcel: updatedParcel } });
}));

export default router;
