import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      maxlength: 254,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
    phone: {
      type: String,
      required: true,
      match: /^\+?[0-9]{10,15}$/,
    },
    role: {
      type: String,
      required: true,
      enum: ["customer", "agent", "admin"],
      default: "customer",
    },
  },
  {
    timestamps: true,
    collection: "Customer",
    toJSON: {
      transform(_document, value) {
        delete value.password;
        delete value.__v;
        return value;
      },
    },
  },
);

customerSchema.pre("save", async function hashPassword() {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

const Customer = mongoose.models.Customer
  || mongoose.model("Customer", customerSchema, "Customer");

export default Customer;
