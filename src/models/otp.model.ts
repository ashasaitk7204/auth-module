import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    code: String,
    expiresAt: Date,
    verified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const OTP = mongoose.model("OTP", otpSchema);