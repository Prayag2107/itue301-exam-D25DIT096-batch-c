import bcrypt from "bcryptjs";
import express from "express";
import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";
import asyncHandler from "../middleware/asyncHandler.js";

const router = express.Router();

function safeCustomer(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role,
  };
}

router.post("/register", asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (![name, email, password, phone].every((value) => typeof value === "string" && value.trim())) {
    return res.status(400).json({
      success: false,
      message: "Name, email, password, and phone are required.",
    });
  }

  const customer = await Customer.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    phone: phone.trim(),
    role: "customer",
  });

  return res.status(201).json({
    success: true,
    message: "Customer registered.",
    data: { customer: safeCustomer(customer) },
  });
}));

router.post("/login", asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required." });
  }

  const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!customer || !(await bcrypt.compare(password, customer.password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password." });
  }

  const token = jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );

  return res.status(200).json({
    success: true,
    data: { token, customer: safeCustomer(customer) },
  });
}));

export default router;
