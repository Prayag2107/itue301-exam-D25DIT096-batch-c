import mongoose from "mongoose";

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hub",
      required: true,
    },
    destinationCity: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
    weightKg: {
      type: Number,
      required: true,
      min: 0.1,
      max: 30,
    },
    serviceType: {
      type: String,
      required: true,
      enum: ["standard", "express"],
      default: "standard",
    },
    charge: {
      type: Number,
      required: true,
      min: 0,
      max: 100000,
    },
    status: {
      type: String,
      required: true,
      enum: ["booked", "in-transit", "out-for-delivery", "delivered", "cancelled"],
      default: "booked",
    },
  },
  {
    timestamps: true,
    collection: "Parcel",
  },
);

parcelSchema.index({ customerId: 1, createdAt: -1 });

const Parcel = mongoose.models.Parcel
  || mongoose.model("Parcel", parcelSchema, "Parcel");

export default Parcel;
