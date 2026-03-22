import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

import { User } from "./models/user.model";
import { OTP } from "./models/otp.model";

const app = express();
app.use(express.json());

mongoose
  .connect("mongodb://127.0.0.1:27017/auth-db")
  .then(() => console.log("MongoDB connected"))
  .catch(() => console.log("DB error"));

app.get("/", (req, res) => {
  res.send("API working");
});

// REGISTER
app.post("/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    const exist = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (exist) {
      return res.json({ message: "Email or phone already exists" });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      phone,
      password: hash,
      isVerified: false,
    });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await OTP.create({
      userId: user._id,
      code: otp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      verified: false,
    });

    res.json({
      message: "Registered",
      otp,
      email: user.email,
    });
  } catch (e) {
    console.log(e);
    res.json({ message: "Error" });
  }
});

// VERIFY OTP
app.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.json({ message: "User not found" });

    const data = await OTP.findOne({ userId: user._id }).sort({
      createdAt: -1,
    });

    if (!data) return res.json({ message: "OTP not found" });

    if (data.code !== otp) {
      return res.json({ message: "Invalid OTP" });
    }

    await User.updateOne(
      { _id: user._id },
      { $set: { isVerified: true } }
    );

    res.json({ message: "OTP verified" });
  } catch (e) {
    console.log(e);
    res.json({ message: "Error" });
  }
});

// LOGIN
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.json({ message: "User not found" });

    if (!user.isVerified)
      return res.json({ message: "Verify OTP first" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.json({ message: "Wrong password" });
res.json({
  message: "Login success",
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
  }
});
    
  } catch (e) {
    res.json({ message: "Error" });
  }
});
app.listen(5000, () => console.log("Server running on 5000"));