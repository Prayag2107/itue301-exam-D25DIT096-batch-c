import mongoose from "mongoose";

const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    pincode: {
      type: String,
      required: true,
      unique: true,
      match: /^\d{6}$/,
    },
    isOperational: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "Hub",
  },
);

const Hub = mongoose.models.Hub || mongoose.model("Hub", hubSchema, "Hub");

export default Hub;
